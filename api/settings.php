<?php
require_once __DIR__ . '/_bootstrap.php';
require_once dirname(__DIR__) . '/r2_storage.php';

/** @var mysqli $conn */

$auth   = requireAuth();
$userId = (int) $auth['user_id'];
$message = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $contentType = (string) ($_SERVER['CONTENT_TYPE'] ?? '');
    $isMultipart = stripos($contentType, 'multipart/form-data') !== false
        || isset($_FILES['id_document'])
        || isset($_POST['reupload_verification']);

    if ($isMultipart) {
        // Handle COR / Valid ID Re-Upload for Rejected / Unverified Users
        $chk = $conn->prepare("
            SELECT user_code, is_id_verified, id_document_url
            FROM user
            WHERE user_id = ?
            LIMIT 1
        ");
        $chk->bind_param("i", $userId);
        $chk->execute();
        $curr = $chk->get_result()->fetch_assoc();
        $chk->close();

        if (!$curr) {
            jsonError('Account not found.', 404);
        }

        $userCode = (int) $curr['user_code']; // 1 = Seeker, 2 = Keeper, 3 = Admin

        if ((int) $curr['is_id_verified'] === 1) {
            jsonError('Your account is already verified.', 422);
        }

        if ($userCode === 2 && trim((string) ($_POST['id_type'] ?? '')) === '') {
            jsonError('Please select a valid ID type.', 422);
        }

        if (!isset($_FILES['id_document']) || $_FILES['id_document']['error'] !== UPLOAD_ERR_OK) {
            $errMsg = ($userCode === 1)
                ? 'Please select a valid PUP Certificate of Registration (COR) file to upload.'
                : 'Please select a valid ID document to upload.';
            jsonError($errMsg, 422);
        }

        $allowedExt   = ['jpg', 'jpeg', 'png', 'pdf'];
        $allowedMimes = ['image/jpeg', 'image/png', 'application/pdf'];

        $ext       = strtolower(pathinfo($_FILES['id_document']['name'], PATHINFO_EXTENSION));
        $finfo     = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType  = finfo_file($finfo, $_FILES['id_document']['tmp_name']);
        finfo_close($finfo);

        if (!in_array($ext, $allowedExt, true) || !in_array($mimeType, $allowedMimes, true)) {
            jsonError('Invalid file format. Please upload a valid JPG, PNG, or PDF.', 422);
        }

        if ((int) $_FILES['id_document']['size'] > 5 * 1024 * 1024) {
            jsonError('Uploaded document exceeds the 5MB limit.', 422);
        }

        $newR2Key = uploadToR2($_FILES['id_document']['tmp_name'], 'ids', $ext, $mimeType);
        if ($newR2Key === false) {
            jsonError('Failed to upload document to cloud storage. Please try again.', 500);
        }

        $newIdType = ($userCode === 1)
            ? 'PUP Certificate of Registration (COR)'
            : trim((string) $_POST['id_type']);

        // Reset is_id_verified back to 0 (Pending) so Admin can review again
        $upd = $conn->prepare("
            UPDATE user
            SET id_type = ?, id_document_url = ?, is_id_verified = 0
            WHERE user_id = ?
        ");
        $upd->bind_param("ssi", $newIdType, $newR2Key, $userId);

        if (!$upd->execute()) {
            $upd->close();
            deleteFromR2($newR2Key);
            jsonError('Database error while updating verification document.', 500);
        }
        $upd->close();

        // Remove previous rejected file from R2 (or legacy local uploads/)
        if (!empty($curr['id_document_url']) && $curr['id_document_url'] !== $newR2Key) {
            deleteFromR2($curr['id_document_url']);
        }

        $message = 'Document re-uploaded! Your verification is now Pending Admin Review.';
    } else {
        // Handle JSON Profile Update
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

        $message = 'Profile updated successfully.';
    }
}

$stmt = $conn->prepare("
    SELECT user_id, user_code, username, email, first_name, last_name,
           contact_no, sex, id_type, is_id_verified, id_document_url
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

$formattedUser = formatUserForFrontend($conn, $row);
if (!empty($row['id_document_url']) && empty($formattedUser['idDocumentUrl'])) {
    $formattedUser['idDocumentUrl'] = getR2SignedUrl($row['id_document_url'], '+15 minutes');
}
if (!isset($formattedUser['idType'])) {
    $formattedUser['idType'] = $row['id_type'] ?? null;
}

$payload = ['user' => $formattedUser];
if ($message !== '') {
    $payload['message'] = $message;
}

jsonSuccess($payload);