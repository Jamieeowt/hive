<?php
session_start();
require_once 'db_connect.php';
require_once 'r2_storage.php';

// 1. Restrict access strictly to Keepers (user_code = 2)
if (!isset($_SESSION['user_id']) || (int)$_SESSION['user_code'] !== 2) {
    header("Location: login.php");
    exit();
}

$keeper_id = (int) $_SESSION['user_id'];
$error     = "";

// Fetch Keeper verification & account status
$keeper_stmt = $conn->prepare("SELECT is_id_verified, account_status FROM user WHERE user_id = ?");
$keeper_stmt->bind_param("i", $keeper_id);
$keeper_stmt->execute();
$keeper_info = $keeper_stmt->get_result()->fetch_assoc();
$keeper_stmt->close();

// Fetch lookup tables directly from DB
$housing_types = $conn->query("SELECT type_id, housing_name FROM housing_type ORDER BY type_id ASC")->fetch_all(MYSQLI_ASSOC);
$inclusions    = $conn->query("SELECT inclusion_id, inclusion_name FROM inclusion ORDER BY inclusion_id ASC")->fetch_all(MYSQLI_ASSOC);
$house_rules   = $conn->query("SELECT rule_id, rule_name FROM house_rule ORDER BY rule_id ASC")->fetch_all(MYSQLI_ASSOC);

// Build valid housing type ID list for server-side validation
$valid_type_ids = array_map(static fn($row) => (int) $row['type_id'], $housing_types);

// Standardized Property Locations (5 Condos + 2 Streets)
// 1 = Apartment, 2 = Condominium
$allowed_condos = [
    'El Pueblo Condominium' => ['address' => 'Anonas St., Sta. Mesa, Manila',            'type_id' => 2],
    'Teresa Condominium'    => ['address' => '123 Teresa St., Sta. Mesa, Manila',        'type_id' => 2],
    'Silk Residences'       => ['address' => 'Ramon Magsaysay Blvd., Sta. Mesa, Manila', 'type_id' => 2],
    'Covent Garden'         => ['address' => 'Santol St., Sta. Mesa, Manila',            'type_id' => 2],
    'Maui Oasis'            => ['address' => 'Anonas St., Sta. Mesa, Manila',            'type_id' => 2],
];

$allowed_streets = [
    'Teresa Street' => ['address' => 'Teresa St., Brgy. 630, Sta. Mesa, Manila', 'type_id' => 1],
    'Pureza Street' => ['address' => 'Pureza St., Brgy. 628, Sta. Mesa, Manila', 'type_id' => 1],
];

$allowed_locations = array_merge($allowed_condos, $allowed_streets);

// Allowed ENUM values for `listing`
$allowed_purposes = ['Lessor', 'Sharer'];
$allowed_furnish  = ['Unfurnished', 'Semi-furnished', 'Furnished'];

// Track posted selections so checkboxes stay checked on validation error
$posted_inclusions = array_map('intval', $_POST['inclusion_ids'] ?? []);
$posted_rules      = array_map('intval', $_POST['rule_ids'] ?? []);

// 2. HANDLE FORM SUBMISSION
if ($_SERVER["REQUEST_METHOD"] === "POST") {
    if (!$keeper_info || (int)$keeper_info['is_id_verified'] !== 1 || $keeper_info['account_status'] !== 'Active') {
        $error = "Your Keeper ID must be verified and your account Active before you can post listings.";
    } else {
        $property_name = trim($_POST['property_name'] ?? '');
        $location_meta = $allowed_locations[$property_name] ?? null;
        $address       = $location_meta['address'] ?? '';
        $type_id       = (int) ($location_meta['type_id'] ?? 0);

        // Listing fields (matches `listing` columns)
        $title                = trim($_POST['title'] ?? '');
        $purpose              = trim($_POST['purpose'] ?? 'Lessor');
        $description          = trim($_POST['description'] ?? '');
        $monthly_rent         = (float) ($_POST['monthly_rent'] ?? 0);
        $assoc_dues           = (float) ($_POST['assoc_dues'] ?? 0);
        $advance_months       = (int) ($_POST['advance_months'] ?? 1);
        $deposit_months       = (int) ($_POST['deposit_months'] ?? 1);
        $water_included       = isset($_POST['water_included']) ? 1 : 0;
        $electricity_included = isset($_POST['electricity_included']) ? 1 : 0;
        $wifi_included        = isset($_POST['wifi_included']) ? 1 : 0;
        $no_tenant            = (int) ($_POST['no_tenant'] ?? 1);
        $is_long_term         = isset($_POST['is_long_term']) ? 1 : 0;
        $furnish              = trim($_POST['furnish'] ?? 'Semi-furnished');

        // Strict Whitelist & ENUM Validation
        if ($title === '' || $monthly_rent <= 0 || $no_tenant < 1) {
            $error = "Please fill in Title, Monthly Rent, and Number of Tenants.";
        } elseif (!array_key_exists($property_name, $allowed_locations)) {
            $error = "Please select a valid Condo or Street location from the dropdown.";
        } elseif (!in_array($type_id, $valid_type_ids, true)) {
            $error = "Invalid Housing Type mapped to the selected location.";
        } elseif (!in_array($purpose, $allowed_purposes, true)) {
            $error = "Invalid Purpose selected.";
        } elseif (!in_array($furnish, $allowed_furnish, true)) {
            $error = "Invalid Furnishing option selected.";
        } elseif (!isset($_FILES['room_photos']) || empty($_FILES['room_photos']['name'][0])) {
            $error = "Please upload at least one room photo.";
        } else {
            // Validate images & binary MIME types before starting transaction
            $allowed_ext   = ['jpg', 'jpeg', 'png', 'webp'];
            $allowed_mimes = ['image/jpeg', 'image/png', 'image/webp'];
            $valid_files   = [];
            $total_files   = count($_FILES['room_photos']['name']);
            $finfo         = finfo_open(FILEINFO_MIME_TYPE);

            for ($i = 0; $i < $total_files; $i++) {
                if ($_FILES['room_photos']['error'][$i] === UPLOAD_ERR_NO_FILE) continue;
                if ($_FILES['room_photos']['error'][$i] !== UPLOAD_ERR_OK) {
                    $error = "Error uploading image #" . ($i + 1) . ".";
                    break;
                }

                $ext       = strtolower(pathinfo($_FILES['room_photos']['name'][$i], PATHINFO_EXTENSION));
                $mime_type = finfo_file($finfo, $_FILES['room_photos']['tmp_name'][$i]);

                if (!in_array($ext, $allowed_ext, true) || !in_array($mime_type, $allowed_mimes, true)) {
                    $error = "Invalid format for '{$_FILES['room_photos']['name'][$i]}'. Use a valid JPG, PNG, or WEBP image.";
                    break;
                }
                if ($_FILES['room_photos']['size'][$i] > 5 * 1024 * 1024) {
                    $error = "Image '{$_FILES['room_photos']['name'][$i]}' exceeds 5MB.";
                    break;
                }

                $valid_files[] = [
                    'tmp_name' => $_FILES['room_photos']['tmp_name'][$i],
                    'ext'      => $ext,
                    'mime'     => $mime_type
                ];
            }
            finfo_close($finfo);

            if ($error === '' && empty($valid_files)) {
                $error = "Please select at least one valid room photo.";
            }

            // Execute Atomic DB Transaction
            if ($error === '') {
                $conn->begin_transaction();
                $saved_paths = [];

                try {
                    // Step A: Reuse existing `property` row if (name, type_id) exists, otherwise insert once
                    $find_prop = $conn->prepare("
                        SELECT property_id FROM property
                        WHERE name = ? AND type_id = ?
                        LIMIT 1
                    ");
                    $find_prop->bind_param("si", $property_name, $type_id);
                    $find_prop->execute();
                    $existing_prop = $find_prop->get_result()->fetch_assoc();
                    $find_prop->close();

                    if ($existing_prop) {
                        $property_id = (int) $existing_prop['property_id'];
                    } else {
                        $stmt_prop = $conn->prepare("
                            INSERT INTO property (type_id, name, address)
                            VALUES (?, ?, ?)
                        ");
                        $stmt_prop->bind_param("iss", $type_id, $property_name, $address);
                        $stmt_prop->execute();
                        $property_id = (int) $conn->insert_id;
                        $stmt_prop->close();
                    }

                    // Step B: Insert into `listing`
                    $stmt_list = $conn->prepare("
                        INSERT INTO listing (
                            property_id, keeper_id, title, purpose, description,
                            monthly_rent, assoc_dues, advance_months, deposit_months,
                            water_included, electricity_included, wifi_included,
                            status, is_featured, no_tenant, is_long_term, furnish
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Available', 0, ?, ?, ?)
                    ");
                    $stmt_list->bind_param(
                        "iisssddiiiiiiis",
                        $property_id, $keeper_id, $title, $purpose, $description,
                        $monthly_rent, $assoc_dues, $advance_months, $deposit_months,
                        $water_included, $electricity_included, $wifi_included,
                        $no_tenant, $is_long_term, $furnish
                    );
                    $stmt_list->execute();
                    $listing_id = (int) $conn->insert_id;
                    $stmt_list->close();

                    // Step C: Upload photos to Cloudflare R2 ('listings/') and insert into `listing_photo`
                    $stmt_photo = $conn->prepare("
                        INSERT INTO listing_photo (listing_id, image_url, is_primary)
                        VALUES (?, ?, ?)
                    ");

                    foreach ($valid_files as $idx => $file) {
                        $r2_object_key = uploadToR2($file['tmp_name'], 'listings', $file['ext'], $file['mime']);
                        if ($r2_object_key === false) {
                            throw new Exception("Failed to upload image #" . ($idx + 1) . " to cloud storage.");
                        }

                        $saved_paths[] = $r2_object_key;
                        $is_primary    = ($idx === 0) ? 1 : 0;

                        $stmt_photo->bind_param("isi", $listing_id, $r2_object_key, $is_primary);
                        $stmt_photo->execute();
                    }
                    $stmt_photo->close();

                    // Step D: Insert into junction table `listing_inclusion` (deduplicated)
                    if (!empty($posted_inclusions)) {
                        $stmt_inc = $conn->prepare("INSERT INTO listing_inclusion (listing_id, inclusion_id) VALUES (?, ?)");
                        foreach (array_unique($posted_inclusions) as $inc_id_int) {
                            if ($inc_id_int > 0) {
                                $stmt_inc->bind_param("ii", $listing_id, $inc_id_int);
                                $stmt_inc->execute();
                            }
                        }
                        $stmt_inc->close();
                    }

                    // Step E: Insert into junction table `listing_rule` (deduplicated)
                    if (!empty($posted_rules)) {
                        $stmt_rule = $conn->prepare("INSERT INTO listing_rule (listing_id, rule_id, rule_value) VALUES (?, ?, 'Allowed')");
                        foreach (array_unique($posted_rules) as $r_id_int) {
                            if ($r_id_int > 0) {
                                $stmt_rule->bind_param("ii", $listing_id, $r_id_int);
                                $stmt_rule->execute();
                            }
                        }
                        $stmt_rule->close();
                    }

                    $conn->commit();
                    header("Location: room_details.php?id=" . $listing_id);
                    exit();

                } catch (Exception $e) {
                    $conn->rollback();
                    foreach ($saved_paths as $path) {
                        deleteFromR2($path);
                    }
                    $error = "Failed to publish listing: " . $e->getMessage();
                }
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Hive - Post a New Listing</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f3f4f6; color: #1f2937; }
        .topbar { display: flex; justify-content: space-between; align-items: center; background: #111827; color: #fff; padding: 14px 20px; border-radius: 8px; margin-bottom: 20px; }
        .topbar a { color: #fbbf24; text-decoration: none; margin-left: 14px; font-size: 14px; }
        .container { max-width: 820px; margin: 0 auto; background: #fff; padding: 24px; border-radius: 8px; border: 1px solid #e5e7eb; }
        h2 { margin-top: 0; }
        h3 { border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; margin-top: 24px; color: #111827; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 14px; }
        label { display: block; font-size: 13px; font-weight: bold; margin-bottom: 5px; margin-top: 12px; }
        input[type="text"], input[type="number"], select, textarea {
            width: 100%; padding: 9px; border: 1px solid #d1d5db; border-radius: 6px; box-sizing: border-box; font-size: 14px;
        }
        input[readonly], select:disabled { background: #f9fafb; color: #4b5563; cursor: not-allowed; }
        .checkbox-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 8px; margin-top: 8px; }
        .checkbox-grid label { font-weight: normal; margin: 0; display: flex; align-items: center; gap: 6px; }
        .btn-submit { background: #d97706; color: #fff; border: none; padding: 12px 20px; border-radius: 6px; font-size: 15px; font-weight: bold; cursor: pointer; margin-top: 24px; width: 100%; }
        .btn-submit:hover { background: #b45309; }
        .alert-error { background: #fee2e2; color: #991b1b; padding: 12px; border-radius: 6px; margin-bottom: 16px; }
        .alert-warn { background: #fef3c7; color: #92400e; padding: 12px; border-radius: 6px; margin-bottom: 16px; }
    </style>
</head>
<body>

<div class="topbar">
    <div><strong>HIVE KEEPER PORTAL</strong> — Create Listing</div>
    <div>
        <a href="hives_hub.php">Hives Hub</a>
        <a href="my_listings.php">My Listings</a>
        <a href="logout.php">Log Out</a>
    </div>
</div>

<div class="container">
    <h2>Post a Room / Bedspace Listing</h2>

    <?php if (!$keeper_info || (int)$keeper_info['is_id_verified'] !== 1): ?>
        <div class="alert-warn">
            <strong>Verification Pending:</strong> Your Keeper ID has not been approved by an Admin yet. You will be able to publish listings once verified.
        </div>
    <?php endif; ?>

    <?php if ($error): ?>
        <div class="alert-error"><?= htmlspecialchars($error) ?></div>
    <?php endif; ?>

    <form method="POST" enctype="multipart/form-data">
        <!-- 1. STANDARDIZED PROPERTY LOCATION -->
        <h3>1. Property Location</h3>
        <div class="grid-2">
            <div>
                <label>Property / Street Location *</label>
                <select name="property_name" id="propertySelect" required onchange="syncLocationFields()">
                    <option value="">-- Select Building or Street --</option>
                    <optgroup label="Condominiums">
                        <?php foreach ($allowed_condos as $locName => $locMeta): ?>
                            <option value="<?= htmlspecialchars($locName) ?>"
                                    data-address="<?= htmlspecialchars($locMeta['address']) ?>"
                                    data-type="<?= (int) $locMeta['type_id'] ?>"
                                    <?= (($_POST['property_name'] ?? '') === $locName) ? 'selected' : '' ?>>
                                <?= htmlspecialchars($locName) ?>
                            </option>
                        <?php endforeach; ?>
                    </optgroup>
                    <optgroup label="Streets">
                        <?php foreach ($allowed_streets as $locName => $locMeta): ?>
                            <option value="<?= htmlspecialchars($locName) ?>"
                                    data-address="<?= htmlspecialchars($locMeta['address']) ?>"
                                    data-type="<?= (int) $locMeta['type_id'] ?>"
                                    <?= (($_POST['property_name'] ?? '') === $locName) ? 'selected' : '' ?>>
                                <?= htmlspecialchars($locName) ?>
                            </option>
                        <?php endforeach; ?>
                    </optgroup>
                </select>
            </div>
            <div>
                <label>Housing Type (Auto-assigned)</label>
                <select id="housingTypeSelect" disabled>
                    <option value="">-- Auto-filled from location --</option>
                    <?php foreach ($housing_types as $ht): ?>
                        <?php $ht_id = (int) $ht['type_id']; ?>
                        <option value="<?= $ht_id ?>">
                            <?= htmlspecialchars($ht['housing_name']) ?>
                        </option>
                    <?php endforeach; ?>
                </select>
            </div>
        </div>

        <label>Standardized Address</label>
        <input type="text" id="addressPreview" readonly placeholder="Select a building or street above to auto-fill address">

        <!-- 2. LISTING DETAILS -->
        <h3>2. Listing Details & Pricing</h3>
        <label>Listing Title *</label>
        <input type="text" name="title" placeholder="e.g., Bedspace near PUP Teresa Gate (With WiFi & Submeter)" value="<?= htmlspecialchars($_POST['title'] ?? '') ?>" required>

        <div class="grid-3">
            <div>
                <label>Purpose *</label>
                <select name="purpose" required>
                    <option value="Lessor" <?= (($_POST['purpose'] ?? 'Lessor') === 'Lessor') ? 'selected' : '' ?>>Lessor (Renting out a room/unit)</option>
                    <option value="Sharer" <?= (($_POST['purpose'] ?? '') === 'Sharer') ? 'selected' : '' ?>>Sharer (Looking for a roommate/bedspacer)</option>
                </select>
            </div>
            <div>
                <label>Furnishing *</label>
                <select name="furnish" required>
                    <option value="Unfurnished" <?= (($_POST['furnish'] ?? '') === 'Unfurnished') ? 'selected' : '' ?>>Unfurnished</option>
                    <option value="Semi-furnished" <?= (($_POST['furnish'] ?? 'Semi-furnished') === 'Semi-furnished') ? 'selected' : '' ?>>Semi-furnished</option>
                    <option value="Furnished" <?= (($_POST['furnish'] ?? '') === 'Furnished') ? 'selected' : '' ?>>Furnished</option>
                </select>
            </div>
            <div>
                <label>Max Tenants *</label>
                <input type="number" name="no_tenant" min="1" value="<?= (int)($_POST['no_tenant'] ?? 1) ?>" required>
            </div>
        </div>

        <div class="grid-2">
            <div>
                <label>Monthly Rent (₱) *</label>
                <input type="number" name="monthly_rent" min="500" step="50" placeholder="3500" value="<?= htmlspecialchars($_POST['monthly_rent'] ?? '') ?>" required>
            </div>
            <div>
                <label>Association Dues (₱)</label>
                <input type="number" name="assoc_dues" min="0" step="50" value="<?= htmlspecialchars($_POST['assoc_dues'] ?? '0') ?>">
            </div>
        </div>

        <div class="grid-2">
            <div>
                <label>Advance Payment (Months)</label>
                <input type="number" name="advance_months" min="0" max="12" value="<?= (int)($_POST['advance_months'] ?? 1) ?>">
            </div>
            <div>
                <label>Security Deposit (Months)</label>
                <input type="number" name="deposit_months" min="0" max="12" value="<?= (int)($_POST['deposit_months'] ?? 1) ?>">
            </div>
        </div>

        <div class="checkbox-grid" style="margin-top:14px;">
            <label><input type="checkbox" name="water_included" value="1" <?= isset($_POST['water_included']) ? 'checked' : '' ?>> Water Included in Rent</label>
            <label><input type="checkbox" name="electricity_included" value="1" <?= isset($_POST['electricity_included']) ? 'checked' : '' ?>> Electricity Included in Rent</label>
            <label><input type="checkbox" name="wifi_included" value="1" <?= isset($_POST['wifi_included']) ? 'checked' : '' ?>> Wi-Fi Included in Rent</label>
            <label><input type="checkbox" name="is_long_term" value="1" <?= ($_SERVER['REQUEST_METHOD'] !== 'POST' || isset($_POST['is_long_term'])) ? 'checked' : '' ?>> Long-Term Stay Allowed</label>
        </div>

        <label>Description</label>
        <textarea name="description" rows="4" placeholder="Describe ventilation, bed setup, study area, flood-free access, etc."><?= htmlspecialchars($_POST['description'] ?? '') ?></textarea>

        <!-- 3. INCLUSIONS & HOUSE RULES -->
        <h3>3. Additional Inclusions & House Rules</h3>
        <?php if (!empty($inclusions)): ?>
            <label>Select Included Inclusions</label>
            <div class="checkbox-grid">
                <?php foreach ($inclusions as $inc): ?>
                    <?php $inc_id = (int) $inc['inclusion_id']; ?>
                    <label>
                        <input type="checkbox" name="inclusion_ids[]" value="<?= $inc_id ?>" <?= in_array($inc_id, $posted_inclusions, true) ? 'checked' : '' ?>>
                        <?= htmlspecialchars($inc['inclusion_name']) ?>
                    </label>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>

        <?php if (!empty($house_rules)): ?>
            <label style="margin-top:16px;">House Rules (Check all that are allowed)</label>
            <div class="checkbox-grid">
                <?php foreach ($house_rules as $hr): ?>
                    <?php $hr_id = (int) $hr['rule_id']; ?>
                    <label>
                        <input type="checkbox" name="rule_ids[]" value="<?= $hr_id ?>" <?= in_array($hr_id, $posted_rules, true) ? 'checked' : '' ?>>
                        <?= htmlspecialchars($hr['rule_name']) ?>
                    </label>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>

        <!-- 4. PHOTOS -->
        <h3>4. Room Photos</h3>
        <label>Upload Room Photos * (First image becomes the primary cover photo; JPG/PNG/WEBP, max 5MB each)</label>
        <input type="file" name="room_photos[]" accept=".jpg,.jpeg,.png,.webp" multiple required>

        <button type="submit" class="btn-submit">Publish Room Listing</button>
    </form>
</div>

<script>
function syncLocationFields() {
    const select = document.getElementById('propertySelect');
    const preview = document.getElementById('addressPreview');
    const housingSelect = document.getElementById('housingTypeSelect');
    const selectedOption = select.options[select.selectedIndex];

    preview.value = selectedOption ? (selectedOption.getAttribute('data-address') || '') : '';
    housingSelect.value = selectedOption ? (selectedOption.getAttribute('data-type') || '') : '';
}
syncLocationFields();
</script>
</body>
</html>