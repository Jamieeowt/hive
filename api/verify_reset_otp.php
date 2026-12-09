<?php
require_once __DIR__ . '/_bootstrap.php';
/** @var mysqli $conn */

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('Method not allowed.', 405);
}

$input = getJsonInput();
$email = strtolower(trim((string) ($input['email'] ?? '')));
$otp   = trim((string) ($input['otp'] ?? ''));

if ($email === '' || !preg_match('/^\d{6}$/', $otp)) {
    jsonError('Please enter a valid 6-digit OTP.', 422);
}

$stmt = $conn->prepare("
    SELECT u.user_id, pr.otp_hash, pr.otp_expires_at, pr.attempts
    FROM `user` u
    LEFT JOIN password_resets pr ON pr.user_id = u.user_id
    WHERE LOWER(u.email) = ?
    LIMIT 1
");
$stmt->bind_param("s", $email);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$row || empty($row['otp_hash']) || empty($row['otp_expires_at'])) {
    jsonError('Invalid or expired OTP.', 400);
}

$userId = (int) $row['user_id'];
if ((int) $row['attempts'] >= 5 || strtotime($row['otp_expires_at']) < time()) {
    jsonError('This OTP has expired or reached maximum attempts. Please request a new one.', 400);
}

$submittedHash = hash('sha256', $otp);
if (!hash_equals($row['otp_hash'], $submittedHash)) {
    $inc = $conn->prepare("UPDATE password_resets SET attempts = attempts + 1 WHERE user_id = ?");
    $inc->bind_param("i", $userId);
    $inc->execute();
    $inc->close();
    jsonError('Incorrect OTP. Please try again.', 400);
}

$resetToken     = bin2hex(random_bytes(32));
$resetTokenHash = hash('sha256', $resetToken);

$upd = $conn->prepare("
    UPDATE password_resets
    SET otp_hash = NULL,
        otp_expires_at = NULL,
        reset_token_hash = ?,
        reset_token_expires_at = DATE_ADD(NOW(), INTERVAL 10 MINUTE)
    WHERE user_id = ?
");
$upd->bind_param("si", $resetTokenHash, $userId);
$upd->execute();
$upd->close();

jsonSuccess(['resetToken' => $resetToken]);