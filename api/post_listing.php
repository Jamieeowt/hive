<?php
require_once __DIR__ . '/_bootstrap.php';
/** @var mysqli $conn */

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('Method not allowed.', 405);
}

$auth = requireAuth();
if ((int) $auth['user_code'] !== 2) {
    jsonError('Only Keepers can post listings.', 403);
}

$keeperId = (int) $auth['user_id'];

// Ensure Keeper is ID-verified
$vStmt = $conn->prepare("SELECT is_id_verified FROM user WHERE user_id = ? LIMIT 1");
$vStmt->bind_param("i", $keeperId);
$vStmt->execute();
$vRow = $vStmt->get_result()->fetch_assoc();
$vStmt->close();

if (!$vRow || (int) $vRow['is_id_verified'] !== 1) {
    jsonError('Your Keeper account must be ID-verified before posting a listing.', 403);
}

$propertyName = trim($_POST['propertyName'] ?? '');
$housingType  = trim($_POST['housingType'] ?? '');
$address      = trim($_POST['address'] ?? '');
$title        = trim($_POST['title'] ?? '');
$purpose      = trim($_POST['purpose'] ?? 'Lessor');
$furnish      = trim($_POST['furnish'] ?? 'Semi-furnished');
$noTenant     = isset($_POST['noTenant']) ? (int) $_POST['noTenant'] : 1;
$monthlyRent  = isset($_POST['monthlyRent']) ? (float) $_POST['monthlyRent'] : 0;
$assocDues    = isset($_POST['assocDues']) ? (float) $_POST['assocDues'] : 0;
$advanceMonths = isset($_POST['advanceMonths']) ? (int) $_POST['advanceMonths'] : 0;
$depositMonths = isset($_POST['depositMonths']) ? (int) $_POST['depositMonths'] : 0;
$waterInc     = ($_POST['waterIncluded'] ?? '0') === '1' ? 1 : 0;
$elecInc      = ($_POST['electricityIncluded'] ?? '0') === '1' ? 1 : 0;
$wifiInc      = ($_POST['wifiIncluded'] ?? '0') === '1' ? 1 : 0;
$isLongTerm   = ($_POST['isLongTerm'] ?? '1') === '1' ? 1 : 0;
$description  = trim($_POST['description'] ?? '');
$inclusions   = json_decode($_POST['inclusions'] ?? '[]', true);
$houseRules   = json_decode($_POST['houseRules'] ?? '[]', true);

if ($propertyName === '' || $title === '' || $monthlyRent <= 0 || $noTenant < 1) {
    jsonError('Please fill in all required listing fields.', 422);
}

if (!in_array($purpose, ['Lessor', 'Sharer'], true)) {
    $purpose = 'Lessor';
}
if (!in_array($furnish, ['Unfurnished', 'Semi-furnished', 'Furnished'], true)) {
    $furnish = 'Semi-furnished';
}

if (!isset($_FILES['photos']) || empty($_FILES['photos']['name'][0])) {
    jsonError('Please upload at least one room photo.', 422);
}

// Validate photos before touching DB
$allowedMimes = ['image/png' => 'png', 'image/jpeg' => 'jpg', 'image/webp' => 'webp'];
$photoFiles = [];
$fileCount = count($_FILES['photos']['name']);

for ($i = 0; $i < $fileCount; $i++) {
    if ($_FILES['photos']['error'][$i] !== UPLOAD_ERR_OK) {
        continue;
    }
    $tmpName = $_FILES['photos']['tmp_name'][$i];
    $size    = $_FILES['photos']['size'][$i];
    if ($size > 5 * 1024 * 1024) {
        jsonError('Each photo must not exceed 5 MB.', 422);
    }
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime  = finfo_file($finfo, $tmpName);
    finfo_close($finfo);
    if (!isset($allowedMimes[$mime])) {
        jsonError('Only PNG, JPG, JPEG, and WEBP images are allowed.', 422);
    }
    $photoFiles[] = ['tmp' => $tmpName, 'ext' => $allowedMimes[$mime], 'mime' => $mime];
}

if (empty($photoFiles)) {
    jsonError('Please upload at least one valid room photo.', 422);
}

// 1. Resolve or insert property_id
$propStmt = $conn->prepare("SELECT property_id FROM property WHERE name = ? LIMIT 1");
$propStmt->bind_param("s", $propertyName);
$propStmt->execute();
$propRow = $propStmt->get_result()->fetch_assoc();
$propStmt->close();

if ($propRow) {
    $propertyId = (int) $propRow['property_id'];
} else {
    $htStmt = $conn->prepare("SELECT type_id FROM housing_type WHERE housing_name = ? LIMIT 1");
    $htStmt->bind_param("s", $housingType);
    $htStmt->execute();
    $htRow = $htStmt->get_result()->fetch_assoc();
    $htStmt->close();

    $typeId = $htRow ? (int) $htRow['type_id'] : 1;
    $insProp = $conn->prepare("INSERT INTO property (type_id, name, address) VALUES (?, ?, ?)");
    $insProp->bind_param("iss", $typeId, $propertyName, $address);
    if (!$insProp->execute()) {
        $insProp->close();
        jsonError('Failed to save property location.', 500);
    }
    $propertyId = (int) $insProp->insert_id;
    $insProp->close();
}

// 2. Insert listing
$insList = $conn->prepare("
    INSERT INTO listing (
        keeper_id, property_id, title, purpose, furnish, no_tenant,
        monthly_rent, assoc_dues, advance_months, deposit_months,
        water_included, electricity_included, wifi_included, is_long_term,
        description, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Available')
");
$insList->bind_param(
    "iisssiddiiiiiis",
    $keeperId, $propertyId, $title, $purpose, $furnish, $noTenant,
    $monthlyRent, $assocDues, $advanceMonths, $depositMonths,
    $waterInc, $elecInc, $wifiInc, $isLongTerm, $description
);
if (!$insList->execute()) {
    $insList->close();
    jsonError('Failed to publish listing.', 500);
}
$listingId = (int) $insList->insert_id;
$insList->close();

// 3. Insert inclusions by name
if (is_array($inclusions) && !empty($inclusions)) {
    $findInc = $conn->prepare("SELECT inclusion_id FROM inclusion WHERE inclusion_name = ? LIMIT 1");
    $insInc  = $conn->prepare("INSERT IGNORE INTO listing_inclusion (listing_id, inclusion_id) VALUES (?, ?)");
    foreach ($inclusions as $incName) {
        $incName = trim((string) $incName);
        if ($incName === '') continue;
        $findInc->bind_param("s", $incName);
        $findInc->execute();
        if ($r = $findInc->get_result()->fetch_assoc()) {
            $incId = (int) $r['inclusion_id'];
            $insInc->bind_param("ii", $listingId, $incId);
            $insInc->execute();
        }
    }
    $findInc->close();
    $insInc->close();
}

// 4. Insert house rules by name
if (is_array($houseRules) && !empty($houseRules)) {
    $findRule = $conn->prepare("SELECT rule_id FROM house_rule WHERE rule_name = ? LIMIT 1");
    $insRule  = $conn->prepare("INSERT IGNORE INTO listing_rule (listing_id, rule_id) VALUES (?, ?)");
    foreach ($houseRules as $ruleName) {
        $ruleName = trim((string) $ruleName);
        if ($ruleName === '') continue;
        $findRule->bind_param("s", $ruleName);
        $findRule->execute();
        if ($r = $findRule->get_result()->fetch_assoc()) {
            $ruleId = (int) $r['rule_id'];
            $insRule->bind_param("ii", $listingId, $ruleId);
            $insRule->execute();
        }
    }
    $findRule->close();
    $insRule->close();
}

// 5. Upload photos to Cloudflare R2 (index 0 = primary cover)
$insPhoto = $conn->prepare("INSERT INTO listing_photo (listing_id, image_url, is_primary) VALUES (?, ?, ?)");
foreach ($photoFiles as $idx => $pf) {
    $objectKey = uploadToR2($pf['tmp'], 'listings', $pf['ext'], $pf['mime']);
    if ($objectKey !== false) {
        $isPrimary = ($idx === 0) ? 1 : 0;
        $insPhoto->bind_param("isi", $listingId, $objectKey, $isPrimary);
        $insPhoto->execute();
    }
}
$insPhoto->close();

jsonSuccess(['listingId' => $listingId], 201);