<?php
require_once __DIR__ . '/_bootstrap.php';
/** @var mysqli $conn */

$auth = requireAuth();
if ((int) $auth['user_code'] !== 2) {
    jsonError('Only Keepers can manage listings.', 403);
}

$keeperId = (int) $auth['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input     = getJsonInput();
    $listingId = isset($input['listingId']) ? (int) $input['listingId'] : 0;
    $status    = trim($input['status'] ?? '');

    if ($listingId <= 0 || !in_array($status, ['Available', 'Occupied', 'Removed'], true)) {
        jsonError('Invalid listing or status.', 422);
    }

    // Prevent changing status of Admin-locked listings
    $chk = $conn->prepare("SELECT status FROM listing WHERE listing_id = ? AND keeper_id = ? LIMIT 1");
    $chk->bind_param("ii", $listingId, $keeperId);
    $chk->execute();
    $row = $chk->get_result()->fetch_assoc();
    $chk->close();

    if (!$row) {
        jsonError('Listing not found.', 404);
    }
    if ($row['status'] === 'Taken Down') {
        jsonError('This listing was taken down by an Admin and cannot be modified.', 403);
    }

    $upd = $conn->prepare("UPDATE listing SET status = ? WHERE listing_id = ? AND keeper_id = ?");
    $upd->bind_param("sii", $status, $listingId, $keeperId);
    if (!$upd->execute()) {
        $upd->close();
        jsonError('Failed to update listing status.', 500);
    }
    $upd->close();

    jsonSuccess(['listingId' => $listingId, 'status' => $status]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonError('Method not allowed.', 405);
}

$stmt = $conn->prepare("
    SELECT 
        l.listing_id, l.title, l.purpose, l.status, l.is_featured, l.description,
        l.monthly_rent, l.assoc_dues, l.advance_months, l.deposit_months,
        l.water_included, l.electricity_included, l.wifi_included,
        l.no_tenant, l.is_long_term, l.furnish,
        p.name AS property_name, p.address, ht.housing_name AS housing_type,
        u.user_id AS keeper_id, u.first_name, u.last_name, u.is_id_verified, u.contact_no,
        (SELECT lp.image_url FROM listing_photo lp WHERE lp.listing_id = l.listing_id ORDER BY lp.is_primary DESC, lp.photo_id ASC LIMIT 1) AS cover_photo,
        (SELECT COALESCE(AVG(r.rating), 0) FROM review r WHERE r.listing_id = l.listing_id AND r.verification_status = 'Verified') AS avg_rating,
        (SELECT COUNT(*) FROM review r WHERE r.listing_id = l.listing_id AND r.verification_status = 'Verified') AS review_count
    FROM listing l
    JOIN property p ON l.property_id = p.property_id
    JOIN housing_type ht ON p.type_id = ht.type_id
    JOIN user u ON l.keeper_id = u.user_id
    WHERE l.keeper_id = ? AND l.status != 'Removed'
    ORDER BY l.listing_id DESC
");
$stmt->bind_param("i", $keeperId);
$stmt->execute();
$res = $stmt->get_result();

$listings = [];
while ($row = $res->fetch_assoc()) {
    $listingId = (int) $row['listing_id'];

    $photos = [];
    if (!empty($row['cover_photo'])) {
        $signed = getR2SignedUrl($row['cover_photo'], '+60 minutes');
        if ($signed) {
            $photos[] = $signed;
        }
    }

    $listings[] = [
        'id'                  => $listingId,
        'title'               => $row['title'],
        'purpose'             => $row['purpose'],
        'status'              => $row['status'],
        'isFeatured'          => ((int) $row['is_featured'] === 1),
        'description'         => $row['description'] ?? '',
        'property'            => [
            'name'        => $row['property_name'],
            'address'     => $row['address'],
            'housingType' => $row['housing_type'],
        ],
        'monthlyRent'         => (float) $row['monthly_rent'],
        'assocDues'           => (float) ($row['assoc_dues'] ?? 0),
        'advanceMonths'       => (int) ($row['advance_months'] ?? 0),
        'depositMonths'       => (int) ($row['deposit_months'] ?? 0),
        'waterIncluded'       => ((int) $row['water_included'] === 1),
        'electricityIncluded' => ((int) $row['electricity_included'] === 1),
        'wifiIncluded'        => ((int) $row['wifi_included'] === 1),
        'noTenant'            => (int) $row['no_tenant'],
        'isLongTerm'          => ((int) $row['is_long_term'] === 1),
        'furnish'             => $row['furnish'],
        'inclusions'          => [],
        'houseRules'          => [],
        'photos'              => $photos,
        'keeper'              => [
            'id'         => (int) $row['keeper_id'],
            'name'       => trim($row['first_name'] . ' ' . $row['last_name']),
            'isVerified' => ((int) $row['is_id_verified'] === 1),
            'contactNo'  => $row['contact_no'],
        ],
        'rating'              => [
            'average' => round((float) $row['avg_rating'], 2),
            'count'   => (int) $row['review_count'],
        ],
    ];
}
$stmt->close();

jsonSuccess(['listings' => $listings]);