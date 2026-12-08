<?php
require_once __DIR__ . '/_bootstrap.php';
/** @var mysqli $conn */
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('Method not allowed.', 405);
}

$input    = getJsonInput();
$username = trim($input['username'] ?? '');
$password = (string) ($input['password'] ?? '');

if ($username === '' || $password === '') {
    jsonError('Please enter your username/email and password.', 422);
}

$stmt = $conn->prepare("SELECT user_id, user_code, username, email, password_hash, first_name, last_name, contact_no, sex, id_document_url, is_id_verified, account_status FROM user WHERE username = ? OR email = ? LIMIT 1");
$stmt->bind_param("ss", $username, $username);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$row || !password_verify($password, $row['password_hash'])) {
    jsonError('Invalid username/email or password.', 401);
}

if ($row['account_status'] !== 'Active') {
    jsonError('Your account is currently ' . strtolower($row['account_status']) . '.', 403);
}

session_regenerate_id(true);
$_SESSION['user_id']        = (int) $row['user_id'];
$_SESSION['user_code']      = (int) $row['user_code'];
$_SESSION['is_id_verified'] = (int) $row['is_id_verified'];
$_SESSION['first_name'] = $row['first_name'] ?? 'Admin';

$upd = $conn->prepare("UPDATE user SET last_active_at = NOW() WHERE user_id = ?");
$upd->bind_param("i", $_SESSION['user_id']);
$upd->execute();
$upd->close();

jsonSuccess([
    'user'      => formatUserForFrontend($conn, $row),
    'csrfToken' => $_SESSION['csrf_token'],
]);