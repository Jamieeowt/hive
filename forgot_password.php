<?php
require_once __DIR__ . '/_bootstrap.php';
/** @var mysqli $conn */

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('Method not allowed.', 405);
}

$input = getJsonInput();
$email = strtolower(trim((string) ($input['email'] ?? '')));

if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonError('Please enter a valid email address.', 422);
}

$stmt = $conn->prepare("SELECT user_id, email, first_name FROM `user` WHERE LOWER(email) = ? LIMIT 1");
$stmt->bind_param("s", $email);
$stmt->execute();
$user = $stmt->get_result()->fetch_assoc();
$stmt->close();

if ($user) {
    $plainOtp = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    $otpHash  = hash('sha256', $plainOtp);
    $userId   = (int) $user['user_id'];

    $upsert = $conn->prepare("
        INSERT INTO password_resets (user_id, otp_hash, otp_expires_at, attempts, reset_token_hash, reset_token_expires_at)
        VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), 0, NULL, NULL)
        ON DUPLICATE KEY UPDATE
            otp_hash = VALUES(otp_hash),
            otp_expires_at = VALUES(otp_expires_at),
            attempts = 0,
            reset_token_hash = NULL,
            reset_token_expires_at = NULL
    ");
    $upsert->bind_param("is", $userId, $otpHash);
    $upsert->execute();
    $upsert->close();

    // Send via your existing Brevo / PHPMailer helper (e.g. sendPasswordResetOtpEmail)
    if (function_exists('sendPasswordResetOtpEmail')) {
        sendPasswordResetOtpEmail($user['email'], $user['first_name'] ?? 'HIVE Member', $plainOtp);
    }
}

jsonSuccess([
    'message' => 'An OTP will be sent if the email is connected to an account.',
]);