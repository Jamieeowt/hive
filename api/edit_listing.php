<?php
require_once __DIR__ . '/_bootstrap.php';

/** @var mysqli $conn */

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonError('Method not allowed.', 405);
}

$auth = requireAuth();
if ((int) $auth['user_code'] !== 2) {
    jsonError('Only Keepers can edit listings.', 403);
}

$keeperId  = (int) $auth['user_id'];
$listingId = isset($_POST['listingId']) ? (int) $_POST['listingId'] : 0;

if ($listingId <= 0) {
    jsonError('Invalid listing ID.', 422);
}

// Verify ownership and ensure not Taken Down
$chk = $conn->prepare("SELECT status FROM listing WHERE listing_id = ? AND keeper_id = ? LIMIT 1");
$chk->bind_param("ii", $listingId, $keeperId);
$chk->execute();
$existing = $chk->get_result()->fetch_assoc();
$chk->close();

if (!$existing) {
    jsonError('Listing not found.', 404);
}
if ($existing['status'] === 'Taken Down') {
    jsonError('This listing was taken down by an Admin and cannot be modified.', 403);
}

$propertyName  = trim($_POST['propertyName'] ?? '');
$housingType   = trim($_POST['housingType'] ?? '');
$address       = trim($_POST['address'] ?? '');
$title         = trim($_POST['title'] ?? '');
$purpose       = trim($_POST['purpose'] ?? 'Lessor');
$furnish       = trim($_POST['furnish'] ?? 'Semi-furnished');
$noTenant      = isset($_POST['noTenant']) ? (int) $_POST['noTenant'] : 1;
$monthlyRent   = isset($_POST['monthlyRent']) ? (float) $_POST['monthlyRent'] : 0;
$assocDues     = isset($_POST['assocDues']) ? (float) $_POST['assocDues'] : 0;
$advanceMonths = isset($_POST['advanceMonths']) ? (int) $_POST['advanceMonths'] : 0;
$depositMonths = isset($_POST['depositMonths']) ? (int) $_POST['depositMonths'] : 0;
$waterInc      = ($_POST['waterIncluded'] ?? '0') === '1' ? 1 : 0;
$elecInc       = ($_POST['electricityIncluded'] ?? '0') === '1' ? 1 : 0;
$wifiInc       = ($_POST['wifiIncluded'] ?? '0') === '1' ? 1 : 0;
$isLongTerm    = ($_POST['isLongTerm'] ?? '1') === '1' ? 1 : 0;
$description   = trim($_POST['description'] ?? '');
$inclusions    = json_decode($_POST['inclusions'] ?? '[]', true);
$houseRules    = json_decode($_POST['houseRules'] ?? '[]', true);

if ($propertyName === '' || $title === '' || $monthlyRent <= 0 || $noTenant < 1) {
    jsonError('Please fill in all required listing fields.', 422);
}

// Resolve or insert property_id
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
    $insProp->execute();
    $propertyId = (int) $insProp->insert_id;
    $insProp->close();
}

$upd = $conn->prepare("
    UPDATE listing SET
        property_id = ?, title = ?, purpose = ?, furnish = ?, no_tenant = ?,
        monthly_rent = ?, assoc_dues = ?, advance_months = ?, deposit_months = ?,
        water_included = ?, electricity_included = ?, wifi_included = ?, is_long_term = ?,
        description = ?
    WHERE listing_id = ? AND keeper_id = ?
");
$upd->bind_param(
    "isssiddiiiiiisii",
    $propertyId, $title, $purpose, $furnish, $noTenant,
    $monthlyRent, $assocDues, $advanceMonths, $depositMonths,
    $waterInc, $elecInc, $wifiInc, $isLongTerm, $description,
    $listingId, $keeperId
);
if (!$upd->execute()) {
    $upd->close();
    jsonError('Failed to save listing changes.', 500);
}
$upd->close();

// Replace inclusions
$delInc = $conn->prepare("DELETE FROM listing_inclusion WHERE listing_id = ?");
$delInc->bind_param("i", $listingId);
$delInc->execute();
$delInc->close();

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

// Replace house rules
$delRule = $conn->prepare("DELETE FROM listing_rule WHERE listing_id = ?");
$delRule->bind_param("i", $listingId);
$delRule->execute();
$delRule->close();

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

// Append any new photos uploaded during edit
if (isset($_FILES['photos']) && !empty($_FILES['photos']['name'][0])) {
    $allowedMimes = ['image/png' => 'png', 'image/jpeg' => 'jpg', 'image/webp' => 'webp'];
    $hasPrimaryStmt = $conn->prepare("SELECT 1 FROM listing_photo WHERE listing_id = ? AND is_primary = 1 LIMIT 1");
    $hasPrimaryStmt->bind_param("i", $listingId);
    $hasPrimaryStmt->execute();
    $hasPrimary = (bool) $hasPrimaryStmt->get_result()->fetch_row();
    $hasPrimaryStmt->close();

    $insPhoto = $conn->prepare("INSERT INTO listing_photo (listing_id, image_url, is_primary) VALUES (?, ?, ?)");
    $count = count($_FILES['photos']['name']);
    for ($i = 0; $i < $count; $i++) {
        if ($_FILES['photos']['error'][$i] !== UPLOAD_ERR_OK) continue;
        $tmp  = $_FILES['photos']['tmp_name'][$i];
        $size = $_FILES['photos']['size'][$i];
        if ($size > 5 * 1024 * 1024) continue;
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mime  = finfo_file($finfo, $tmp);
        finfo_close($finfo);
        if (!isset($allowedMimes[$mime])) continue;

        $key = uploadToR2($tmp, 'listings', $allowedMimes[$mime], $mime);
        if ($key !== false) {
            $isPrimary = !$hasPrimary ? 1 : 0;
            $hasPrimary = true;
            $insPhoto->bind_param("isi", $listingId, $key, $isPrimary);
            $insPhoto->execute();
        }
    }
    $insPhoto->close();
}

jsonSuccess(['listingId' => $listingId]);