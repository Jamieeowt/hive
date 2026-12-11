<?php
require_once __DIR__ . '/_bootstrap.php';
require_once __DIR__ . '/../r2_storage.php';
/** @var mysqli $conn */

// Strictly restrict to Admin (user_code = 3)
if (!isset($_SESSION['user_id']) || (int) ($_SESSION['user_code'] ?? 0) !== 3) {
    jsonError('Administrator access required.', 403);
}

$adminId = (int) $_SESSION['user_id'];

// ─── POST: Execute Admin Moderation Actions ──────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (function_exists('verifyCsrf')) {
        verifyCsrf();
    } elseif (function_exists('requireCsrf')) {
        requireCsrf();
    } elseif (function_exists('validateCsrf')) {
        validateCsrf();
    } else {
        $csrfHeader = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        $sessionCsrf = $_SESSION['csrf_token'] ?? '';
        if ($sessionCsrf === '' || !hash_equals($sessionCsrf, $csrfHeader)) {
            jsonError('Invalid CSRF token.', 403);
        }
    }
    $input  = getJsonInput();
    $action = (string) ($input['action'] ?? '');

    // A. Approve Seeker COR or Keeper ID
    if ($action === 'approve_id') {
        $targetId = (int) ($input['target_user_id'] ?? 0);
        if ($targetId <= 0) {
            jsonError('Invalid user ID.', 422);
        }

        $stmt = $conn->prepare("UPDATE user SET is_id_verified = 1, account_status = 'Active' WHERE user_id = ? AND user_code IN (1, 2)");
        $stmt->bind_param('i', $targetId);
        $stmt->execute();
        $stmt->close();

        jsonSuccess(['message' => 'User verification document approved successfully.']);
    }

    // B. Reject Seeker COR or Keeper ID
    if ($action === 'reject_id') {
        $targetId = (int) ($input['target_user_id'] ?? 0);
        if ($targetId <= 0) {
            jsonError('Invalid user ID.', 422);
        }

        $fetchDoc = $conn->prepare('SELECT id_document_url FROM user WHERE user_id = ? AND user_code IN (1, 2) LIMIT 1');
        $fetchDoc->bind_param('i', $targetId);
        $fetchDoc->execute();
        $docRow = $fetchDoc->get_result()->fetch_assoc();
        $fetchDoc->close();

        $stmt = $conn->prepare("
            UPDATE user
            SET is_id_verified = 0,
                id_document_url = NULL,
                account_status = CASE WHEN user_code = 2 THEN 'Suspended' ELSE 'Active' END
            WHERE user_id = ? AND user_code IN (1, 2)
        ");
        $stmt->bind_param('i', $targetId);
        $stmt->execute();
        $stmt->close();

        if (!empty($docRow['id_document_url']) && function_exists('deleteFromR2')) {
            deleteFromR2($docRow['id_document_url']);
        }

        jsonSuccess(['message' => 'Verification document rejected and removed. User must re-submit a valid document.']);
    }

    // C. Moderate Tenant Review Proof
    if ($action === 'moderate_review') {
        $reviewId = (int) ($input['review_id'] ?? 0);
        $decision = (string) ($input['decision'] ?? '');

        if ($reviewId <= 0 || !in_array($decision, ['Verified', 'Unverified'], true)) {
            jsonError('Invalid review moderation request.', 422);
        }

        $isVerified = ($decision === 'Verified') ? 1 : 0;
        $stmt = $conn->prepare('UPDATE review SET is_verified_tenant = ?, verification_status = ? WHERE review_id = ?');
        $stmt->bind_param('isi', $isVerified, $decision, $reviewId);
        $stmt->execute();
        $stmt->close();

        jsonSuccess(['message' => "Review #{$reviewId} marked as {$decision}."]);
    }

    // D. Resolve Listing Fraud Report
    if ($action === 'resolve_report') {
        $reportId        = (int) ($input['report_id'] ?? 0);
        $resolution      = (string) ($input['resolution'] ?? '');
        $listingId       = (int) ($input['listing_id'] ?? 0);
        $keeperId        = (int) ($input['keeper_id'] ?? 0);
        $resolutionNotes = trim((string) ($input['resolution_notes'] ?? "Resolved as {$resolution}"));

        if ($reportId <= 0 || !in_array($resolution, ['Confirmed Fraud', 'Dismissed'], true)) {
            jsonError('Invalid report resolution request.', 422);
        }

        $conn->begin_transaction();
        try {
            $stmt = $conn->prepare('
                UPDATE report
                SET status = ?, reviewed_by = ?, reviewed_at = NOW(), resolution_notes = ?
                WHERE report_id = ?
            ');
            $stmt->bind_param('sisi', $resolution, $adminId, $resolutionNotes, $reportId);
            $stmt->execute();
            $stmt->close();

            if ($resolution === 'Confirmed Fraud') {
                if ($listingId > 0) {
                    $stmt2 = $conn->prepare("UPDATE listing SET status = 'Taken Down' WHERE listing_id = ?");
                    $stmt2->bind_param('i', $listingId);
                    $stmt2->execute();
                    $stmt2->close();
                }
                if ($keeperId > 0) {
                    $stmt3 = $conn->prepare("UPDATE user SET account_status = 'Banned' WHERE user_id = ? AND user_code != 3");
                    $stmt3->bind_param('i', $keeperId);
                    $stmt3->execute();
                    $stmt3->close();
                }
            }

            $conn->commit();
            jsonSuccess([
                'message' => ($resolution === 'Confirmed Fraud')
                    ? 'Report confirmed: Listing taken down and Keeper banned.'
                    : 'Report marked as Dismissed.',
            ]);
        } catch (Throwable $e) {
            $conn->rollback();
            jsonError('Failed to process report: ' . $e->getMessage(), 500);
        }
    }

    // E. Update User Account Status
    if ($action === 'update_user_status') {
        $targetId  = (int) ($input['target_user_id'] ?? 0);
        $newStatus = (string) ($input['new_status'] ?? '');

        if ($targetId <= 0 || !in_array($newStatus, ['Active', 'Suspended', 'Banned'], true)) {
            jsonError('Invalid status update request.', 422);
        }

        $stmt = $conn->prepare('UPDATE user SET account_status = ? WHERE user_id = ? AND user_code != 3');
        $stmt->bind_param('si', $newStatus, $targetId);
        $stmt->execute();
        $stmt->close();

        jsonSuccess(['message' => "User account status updated to {$newStatus}."]);
    }

    jsonError('Unknown admin action.', 400);
}

// ─── GET: Fetch Live Dashboard Metrics & Queues ────────────────────
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonError('Method not allowed.', 405);
}

$statsRow = $conn->query("
    SELECT
        (SELECT COUNT(*) FROM user WHERE user_code != 3 AND account_status = 'Active') AS active_users,
        (SELECT COUNT(*) FROM user WHERE user_code IN (1, 2) AND is_id_verified = 0 AND id_document_url IS NOT NULL AND id_document_url != '') AS pending_ids,
        (SELECT COUNT(*) FROM listing WHERE status = 'Available') AS active_listings,
        (SELECT COUNT(*) FROM report WHERE status = 'Pending') AS pending_reports
")->fetch_assoc();

// All non-admin users (includes pending verification info)
$users = [];
$userRes = $conn->query('
    SELECT u.user_id, u.user_code, u.username, u.email, u.first_name, u.last_name,
           u.id_type, u.id_document_url, u.is_id_verified, u.account_status
    FROM user u
    WHERE u.user_code != 3
    ORDER BY u.user_id DESC
');
if ($userRes) {
    while ($u = $userRes->fetch_assoc()) {
        $hasDoc = !empty($u['id_document_url']);
        $signedDocUrl = ($hasDoc && function_exists('getR2SignedUrl'))
            ? getR2SignedUrl($u['id_document_url'], '+15 minutes')
            : null;

        $users[] = [
            'id'                  => (int) $u['user_id'],
            'userCode'            => (int) $u['user_code'],
            'role'                => ((int) $u['user_code'] === 2) ? 'keeper' : 'seeker',
            'username'            => $u['username'],
            'email'               => $u['email'],
            'firstName'           => $u['first_name'],
            'lastName'            => $u['last_name'],
            'idType'              => $u['id_type'] ?? (((int) $u['user_code'] === 2) ? 'Valid ID' : 'PUP COR'),
            'isVerified'          => ((int) $u['is_id_verified'] === 1),
            'hasUploadedDocument' => $hasDoc,
            'documentUrl'         => $signedDocUrl,
            'accountStatus'       => $u['account_status'],
        ];
    }
    $userRes->free();
}

// Pending tenant reviews
$reviews = [];
$revRes = $conn->query("
    SELECT r.review_id, r.listing_id, r.rating, r.comment, r.proof_document_url,
           r.tenant_status, r.verification_status,
           l.title AS listing_title, u.first_name, u.last_name
    FROM review r
    JOIN listing l ON r.listing_id = l.listing_id
    JOIN user u ON r.reviewer_id = u.user_id
    WHERE r.verification_status = 'Pending'
    ORDER BY r.review_id DESC
");
if ($revRes) {
    while ($rev = $revRes->fetch_assoc()) {
        $signedProofUrl = (!empty($rev['proof_document_url']) && function_exists('getR2SignedUrl'))
            ? getR2SignedUrl($rev['proof_document_url'], '+15 minutes')
            : null;

        $reviews[] = [
            'id'                 => (int) $rev['review_id'],
            'listingId'          => (int) $rev['listing_id'],
            'listingTitle'       => $rev['listing_title'],
            'reviewerName'       => trim($rev['first_name'] . ' ' . $rev['last_name']),
            'tenantStatus'       => $rev['tenant_status'],
            'rating'             => (int) $rev['rating'],
            'comment'            => $rev['comment'],
            'proofUrl'           => $signedProofUrl,
            'verificationStatus' => $rev['verification_status'],
        ];
    }
    $revRes->free();
}

// Fraud reports
$reports = [];
$repRes = $conn->query("
    SELECT r.report_id, r.reason, r.status AS report_status,
           l.listing_id, l.title AS listing_title, l.status AS listing_status,
           reporter.username AS reporter_username,
           keeper.user_id AS keeper_id, keeper.username AS keeper_username,
           keeper.first_name AS keeper_first_name, keeper.last_name AS keeper_last_name,
           keeper.account_status AS keeper_status
    FROM report r
    JOIN listing l ON r.listing_id = l.listing_id
    JOIN user reporter ON r.reporter_id = reporter.user_id
    JOIN user keeper ON l.keeper_id = keeper.user_id
    ORDER BY FIELD(r.status, 'Pending', 'Confirmed Fraud', 'Dismissed'), r.report_id DESC
");
if ($repRes) {
    while ($rep = $repRes->fetch_assoc()) {
        $reports[] = [
            'id'            => (int) $rep['report_id'],
            'listingId'     => (int) $rep['listing_id'],
            'listingTitle'  => $rep['listing_title'],
            'listingStatus' => $rep['listing_status'],
            'keeperId'      => (int) $rep['keeper_id'],
            'keeperName'    => trim($rep['keeper_first_name'] . ' ' . $rep['keeper_last_name']) ?: $rep['keeper_username'],
            'keeperStatus'  => $rep['keeper_status'],
            'reporter'      => $rep['reporter_username'],
            'reason'        => $rep['reason'],
            'status'        => $rep['report_status'],
        ];
    }
    $repRes->free();
}

jsonSuccess([
    'csrfToken' => $_SESSION['csrf_token'] ?? '',
    'stats'     => [
        'activeUsers'     => (int) ($statsRow['active_users'] ?? 0),
        'pendingIds'      => (int) ($statsRow['pending_ids'] ?? 0),
        'activeListings'  => (int) ($statsRow['active_listings'] ?? 0),
        'pendingReports'  => (int) ($statsRow['pending_reports'] ?? 0),
    ],
    'users'   => $users,
    'reviews' => $reviews,
    'reports' => $reports,
]);