<?php
require_once __DIR__ . '/_bootstrap.php';

/** @var mysqli $conn */

$auth   = requireAuth();
$userId = (int) $auth['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input     = getJsonInput();
    $firstName = trim((string) ($input['firstName'] ?? ''));
    $lastName  = trim((string) ($input['lastName'] ?? ''));
    $sex       = trim((string) ($input['sex'] ?? ''));

    if ($firstName === '' || mb_strlen($firstName) > 50) {
        jsonError('Please enter a valid first name (1–50 characters).', 422);
    }
    if ($lastName === '' || mb_strlen($lastName) > 50) {
        jsonError('Please enter a valid last name (1–50 characters).', 422);
    }

    if (!in_array($sex, ['Male', 'Female', 'Non-binary/Other'], true)) {
        jsonError('Please select a valid sex option.', 422);
    }

    $upd = $conn->prepare("UPDATE user SET first_name = ?, last_name = ?, sex = ? WHERE user_id = ?");
    $upd->bind_param("sssi", $firstName, $lastName, $sex, $userId);
    if (!$upd->execute()) {
        $upd->close();
        jsonError('Failed to save profile changes.', 500);
    }
    $upd->close();
}

$stmt = $conn->prepare("
    SELECT user_id, user_code, username, email, first_name, last_name,
           contact_no, sex, is_id_verified, id_document_url
    FROM user
    WHERE user_id = ?
    LIMIT 1
");
$stmt->bind_param("i", $userId);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$row) {
    jsonError('Account not found.', 404);
}

jsonSuccess(['user' => formatUserForFrontend($conn, $row)]);