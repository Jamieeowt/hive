<?php
require_once __DIR__ . '/_bootstrap.php';
/** @var mysqli $conn */

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('Method not allowed.', 405);
}

if (!isset($_SESSION['user_id'])) {
    jsonError('Please log in to report a listing.', 401);
}

$reporterId = (int) $_SESSION['user_id'];
$userCode   = (int) ($_SESSION['user_code'] ?? 0);

// Admins do not submit public reports; Seekers/Keepers must be verified
if ($userCode === 3) {
    jsonError('Administrators cannot submit public listing reports.', 403);
}

if ((int) ($_SESSION['is_id_verified'] ?? 0) !== 1) {
    jsonError('Your account must be verified before reporting a listing.', 403);
}

// Validate CSRF token if present
$csrfHeader  = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
$sessionCsrf = $_SESSION['csrf_token'] ?? '';
if ($sessionCsrf !== '' && $csrfHeader !== '' && !hash_equals($sessionCsrf, $csrfHeader)) {
    jsonError('Invalid CSRF token.', 403);
}

$input     = getJsonInput();
$listingId = (int) ($input['listingId'] ?? 0);
$reason    = trim((string) ($input['reason'] ?? ''));
$details   = trim((string) ($input['details'] ?? ''));

if ($listingId <= 0) {
    jsonError('Invalid listing ID.', 422);
}

if ($reason === '') {
    jsonError('Please select a reason for your report.', 422);
}

if (mb_strlen($details) > 500) {
    jsonError('Additional details must be 500 characters or fewer.', 422);
}

// Check listing exists and reporter is not the Keeper
$lStmt = $conn->prepare("SELECT listing_id, keeper_id, status FROM listing WHERE listing_id = ? LIMIT 1");
$lStmt->bind_param("i", $listingId);
$lStmt->execute();
$listing = $lStmt->get_result()->fetch_assoc();
$lStmt->close();

if (!$listing || in_array($listing['status'], ['Removed', 'Taken Down'], true)) {
    jsonError('This listing is no longer available.', 404);
}

if ((int) $listing['keeper_id'] === $reporterId) {
    jsonError('You cannot report your own listing.', 403);
}

// Prevent duplicate pending reports by the same user on the same listing
$dupStmt = $conn->prepare("SELECT report_id FROM report WHERE listing_id = ? AND reporter_id = ? AND status = 'Pending' LIMIT 1");
$dupStmt->bind_param("ii", $listingId, $reporterId);
$dupStmt->execute();
$existing = $dupStmt->get_result()->fetch_assoc();
$dupStmt->close();

if ($existing) {
    jsonError('You already have a pending report for this listing.', 409);
}

// Combine reason and optional details cleanly so Admin sees both in the queue
$fullReason = ($details !== '') ? "{$reason} — {$details}" : $reason;

$ins = $conn->prepare("INSERT INTO report (listing_id, reporter_id, reason, status, created_at) VALUES (?, ?, ?, 'Pending', NOW())");
$ins->bind_param("iis", $listingId, $reporterId, $fullReason);

if (!$ins->execute()) {
    $ins->close();
    jsonError('Failed to submit your report. Please try again.', 500);
}

$reportId = (int) $ins->insert_id;
$ins->close();

jsonSuccess([
    'reportId' => $reportId,
    'message'  => 'Report submitted successfully.',
]);