<?php
require_once __DIR__ . '/_bootstrap.php';
/** @var mysqli $conn */
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonError('Method not allowed.', 405);
}

$listingId = isset($_GET['id']) ? (int) $_GET['id'] : 0;
if ($listingId <= 0) {
    jsonError('Invalid listing ID.', 400);
}

$stmt = $conn->prepare("
    SELECT 
        l.listing_id, l.title, l.purpose, l.status, l.is_featured, l.description,
        l.monthly_rent, l.assoc_dues, l.advance_months, l.deposit_months,
        l.water_included, l.electricity_included, l.wifi_included,
        l.no_tenant, l.is_long_term, l.furnish,
        p.name AS property_name, p.address, ht.housing_name AS housing_type,
        u.user_id AS keeper_id, u.first_name, u.last_name, u.is_id_verified, u.contact_no
    FROM listing l
    JOIN property p ON l.property_id = p.property_id
    JOIN housing_type ht ON p.type_id = ht.type_id
    JOIN user u ON l.keeper_id = u.user_id
    WHERE l.listing_id = ? AND l.status != 'Removed' AND l.status != 'Taken Down'
    LIMIT 1
");
$stmt->bind_param("i", $listingId);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$row) {
    jsonError('Listing not found.', 404);
}

// Photos (primary first)
$photos = [];
$pStmt = $conn->prepare("SELECT image_url FROM listing_photo WHERE listing_id = ? ORDER BY is_primary DESC, photo_id ASC");
$pStmt->bind_param("i", $listingId);
$pStmt->execute();
$pRes = $pStmt->get_result();
while ($p = $pRes->fetch_assoc()) {
    $signed = getR2SignedUrl($p['image_url'], '+60 minutes');
    if ($signed) {
        $photos[] = $signed;
    }
}
$pStmt->close();

// Inclusions
$inclusions = [];
$incStmt = $conn->prepare("SELECT i.inclusion_name FROM listing_inclusion li JOIN inclusion i ON li.inclusion_id = i.inclusion_id WHERE li.listing_id = ?");
$incStmt->bind_param("i", $listingId);
$incStmt->execute();
$incRes = $incStmt->get_result();
while ($inc = $incRes->fetch_assoc()) {
    $inclusions[] = $inc['inclusion_name'];
}
$incStmt->close();

// House Rules
$houseRules = [];
$ruleStmt = $conn->prepare("SELECT hr.rule_name FROM listing_rule lr JOIN house_rule hr ON lr.rule_id = hr.rule_id WHERE lr.listing_id = ?");
$ruleStmt->bind_param("i", $listingId);
$ruleStmt->execute();
$ruleRes = $ruleStmt->get_result();
while ($rule = $ruleRes->fetch_assoc()) {
    $houseRules[] = $rule['rule_name'];
}
$ruleStmt->close();

// Reviews
$reviews = [];
$revStmt = $conn->prepare("
    SELECT r.review_id, r.rating, r.tenant_status, r.verification_status, r.comment, DATE(r.created_at) AS created_date,
           u.first_name, u.last_name
    FROM review r
    JOIN user u ON r.reviewer_id = u.user_id
    WHERE r.listing_id = ?
    ORDER BY r.created_at DESC
");
$revStmt->bind_param("i", $listingId);
$revStmt->execute();
$revRes = $revStmt->get_result();
while ($rev = $revRes->fetch_assoc()) {
    $lastInitial = strtoupper(substr(trim($rev['last_name']), 0, 1));
    $reviews[] = [
        'id'                 => (int) $rev['review_id'],
        'listingId'          => $listingId,
        'reviewerName'       => trim($rev['first_name']) . ' ' . $lastInitial . '.',
        'rating'             => (int) $rev['rating'],
        'tenantStatus'       => $rev['tenant_status'] ?: 'None',
        'verificationStatus' => $rev['verification_status'] ?: 'Pending',
        'comment'            => $rev['comment'] ?? '',
        'createdAt'          => $rev['created_date'],
    ];
}
$revStmt->close();

$listing = [
    'id'                  => (int) $row['listing_id'],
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
    'inclusions'          => $inclusions,
    'houseRules'          => $houseRules,
    'photos'              => $photos,
    'keeper'              => [
        'id'         => (int) $row['keeper_id'],
        'name'       => trim($row['first_name'] . ' ' . $row['last_name']),
        'isVerified' => ((int) $row['is_id_verified'] === 1),
        'contactNo'  => $row['contact_no'],
    ],
];

jsonSuccess(['listing' => $listing, 'reviews' => $reviews]);