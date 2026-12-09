<?php
require_once __DIR__ . '/_bootstrap.php';
/** @var mysqli $conn */

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('Method not allowed.', 405);
}

$input       = getJsonInput();
$resetToken  = trim((string) ($input['resetToken'] ?? ''));
$newPassword = (string) ($input['newPassword'] ?? '');

if ($resetToken === '' || strlen($newPassword) < 8) {
    jsonError('Please provide a valid reset token and a password of at least 8 characters.', 422);
}

$tokenHash = hash('sha256', $resetToken);

$stmt = $conn->prepare("
    SELECT user_id, reset_token_expires_at
    FROM password_resets
    WHERE reset_token_hash = ?
    LIMIT 1
");
$stmt->bind_param("s", $tokenHash);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$row || empty($row['reset_token_expires_at']) || strtotime($row['reset_token_expires_at']) < time()) {
    jsonError('Reset session has expired. Please start password recovery again.', 400);
}

$userId       = (int) $row['user_id'];
$passwordHash = password_hash($newPassword, PASSWORD_DEFAULT);

$updUser = $conn->prepare("UPDATE `user` SET password_hash = ? WHERE user_id = ?");
$updUser->bind_param("si", $passwordHash, $userId);
$updUser->execute();
$updUser->close();

$delReset = $conn->prepare("DELETE FROM password_resets WHERE user_id = ?");
$delReset->bind_param("i", $userId);
$delReset->execute();
$delReset->close();

jsonSuccess(['message' => 'Your password has been reset. You can now log in.']);