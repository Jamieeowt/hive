<?php
require_once __DIR__ . '/_bootstrap.php';
/** @var mysqli $conn */
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('Method not allowed.', 405);
}

if (empty($_POST) && empty($_FILES) && isset($_SERVER['CONTENT_LENGTH']) && (int) $_SERVER['CONTENT_LENGTH'] > 0) {
    jsonError('Uploaded file is too large. Maximum allowed size is 5MB.', 413);
}

$accountType   = trim($_POST['account_type'] ?? '');
$firstName     = trim($_POST['first_name'] ?? '');
$lastName      = trim($_POST['last_name'] ?? '');
$username      = trim($_POST['username'] ?? '');
$email         = trim($_POST['email'] ?? '');
$contactNo     = trim($_POST['contact_no'] ?? '');
$sex           = trim($_POST['sex'] ?? '');
$password      = (string) ($_POST['password'] ?? '');
$termsAccepted = trim($_POST['terms_accepted'] ?? '');

if ($termsAccepted !== 'yes') {
    jsonError('You must agree to the Terms & Conditions and Data Privacy Policy.', 422);
}
if (!in_array($accountType, ['seeker', 'keeper'], true)) {
    jsonError('Please choose a valid account type.', 422);
}
if ($firstName === '' || $lastName === '' || strlen($username) < 3 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
    jsonError('Please complete all required fields properly.', 422);
}

// Check duplicate username or email
$dup = $conn->prepare("SELECT user_id FROM user WHERE username = ? OR email = ? LIMIT 1");
$dup->bind_param("ss", $username, $email);
$dup->execute();
if ($dup->get_result()->fetch_row()) {
    $dup->close();
    jsonError('Username or email is already registered.', 409);
}
$dup->close();

// Validate COR (seeker) or Valid ID (keeper)
$userCode = ($accountType === 'keeper') ? 2 : 1;
$fileKey  = ($accountType === 'keeper') ? 'valid_id_file' : 'cor_file';
$idType   = ($accountType === 'keeper') ? trim($_POST['valid_id_type'] ?? '') : 'PUP COR / Student ID';

if ($accountType === 'keeper' && $idType === '') {
    jsonError('Please select your valid ID type.', 422);
}
if (!isset($_FILES[$fileKey]) || $_FILES[$fileKey]['error'] !== UPLOAD_ERR_OK) {
    jsonError('Please upload your verification document.', 422);
}

$file = $_FILES[$fileKey];
if ($file['size'] > 5 * 1024 * 1024) {
    jsonError('Document size must not exceed 5MB.', 422);
}

$finfo    = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

$allowedMimes = ['image/png' => 'png', 'image/jpeg' => 'jpg', 'application/pdf' => 'pdf'];
if (!isset($allowedMimes[$mimeType])) {
    jsonError('Only PNG, JPG, JPEG, and PDF files are allowed.', 422);
}

// Upload privately to Cloudflare R2
$r2Key = uploadToR2($file['tmp_name'], 'ids', $allowedMimes[$mimeType], $mimeType);
if ($r2Key === false) {
    jsonError('Failed to upload verification document. Please try again.', 500);
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);
$termsVersion = 'v1.0';

$stmt = $conn->prepare("INSERT INTO user (user_code, username, email, password_hash, first_name, last_name, contact_no, sex, id_type, id_document_url, is_id_verified, account_status, terms_accepted_at, terms_version) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'Active', NOW(), ?)");
$stmt->bind_param("issssssssss", $userCode, $username, $email, $passwordHash, $firstName, $lastName, $contactNo, $sex, $idType, $r2Key, $termsVersion);

if (!$stmt->execute()) {
    $stmt->close();
    jsonError('Database error while creating account.', 500);
}
$stmt->close();

jsonSuccess(['message' => 'Account successfully created!'], 201);