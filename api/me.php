<?php
require_once __DIR__ . '/_bootstrap.php';
/** @var mysqli $conn */
if (!isset($_SESSION['user_id'])) {
    jsonSuccess(['user' => null, 'csrfToken' => $_SESSION['csrf_token']]);
}

$userId = (int) $_SESSION['user_id'];
$stmt = $conn->prepare("SELECT user_id, user_code, username, email, first_name, last_name, contact_no, sex, id_document_url, is_id_verified, account_status FROM user WHERE user_id = ? LIMIT 1");
$stmt->bind_param("i", $userId);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$row || $row['account_status'] !== 'Active') {
    session_unset();
    session_destroy();
    jsonSuccess(['user' => null]);
}

// Update last_active_at for offline Brevo email alerts
$upd = $conn->prepare("UPDATE user SET last_active_at = NOW() WHERE user_id = ?");
$upd->bind_param("i", $userId);
$upd->execute();
$upd->close();

jsonSuccess([
    'user'      => formatUserForFrontend($conn, $row),
    'csrfToken' => $_SESSION['csrf_token'],
]);