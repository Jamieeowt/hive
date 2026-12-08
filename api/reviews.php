<?php
require_once __DIR__ . '/_bootstrap.php';
/** @var mysqli $conn */
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('Method not allowed.', 405);
}

$auth = requireAuth();
$reviewerId = $auth['user_id'];

$listingId    = isset($_POST['listingId']) ? (int) $_POST['listingId'] : 0;
$rating       = isset($_POST['rating']) ? (int) $_POST['rating'] : 0;
$tenantStatus = trim($_POST['tenantStatus'] ?? 'None');
$comment      = trim($_POST['comment'] ?? '');

if ($listingId <= 0 || $rating < 1 || $rating > 5 || $comment === '') {
    jsonError('Please provide a valid rating and comment.', 422);
}

if (!in_array($tenantStatus, ['Current', 'Past', 'None'], true)) {
    $tenantStatus = 'None';
}

// Prevent reviewing own listing
$own = $conn->prepare("SELECT keeper_id FROM listing WHERE listing_id = ? LIMIT 1");
$own->bind_param("i", $listingId);
$own->execute();
$lRow = $own->get_result()->fetch_assoc();
$own->close();

if (!$lRow) {
    jsonError('Listing not found.', 404);
}
if ((int) $lRow['keeper_id'] === $reviewerId) {
    jsonError('You cannot review your own listing.', 403);
}

// Check duplicate review
$dup = $conn->prepare("SELECT review_id FROM review WHERE listing_id = ? AND reviewer_id = ? LIMIT 1");
$dup->bind_param("ii", $listingId, $reviewerId);
$dup->execute();
if ($dup->get_result()->fetch_row()) {
    $dup->close();
    jsonError('You have already submitted a review for this listing.', 409);
}
$dup->close();

// Optional proof document upload to R2
$proofKey = null;
if (isset($_FILES['proofFile']) && $_FILES['proofFile']['error'] === UPLOAD_ERR_OK) {
    $file = $_FILES['proofFile'];
    if ($file['size'] > 5 * 1024 * 1024) {
        jsonError('Proof file size must not exceed 5MB.', 422);
    }
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime  = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);

    $allowed = ['image/png' => 'png', 'image/jpeg' => 'jpg', 'application/pdf' => 'pdf'];
    if (!isset($allowed[$mime])) {
        jsonError('Only PNG, JPG, JPEG, and PDF files are allowed.', 422);
    }
    $proofKey = uploadToR2($file['tmp_name'], 'proofs', $allowed[$mime], $mime);
    if ($proofKey === false) {
        jsonError('Failed to upload proof document.', 500);
    }
}

$stmt = $conn->prepare("INSERT INTO review (listing_id, reviewer_id, rating, comment, proof_document_url, tenant_status, verification_status) VALUES (?, ?, ?, ?, ?, ?, 'Pending')");
$stmt->bind_param("iiisss", $listingId, $reviewerId, $rating, $comment, $proofKey, $tenantStatus);

if (!$stmt->execute()) {
    $stmt->close();
    jsonError('Failed to save review.', 500);
}
$newId = $stmt->insert_id;
$stmt->close();

jsonSuccess(['reviewId' => $newId], 201);