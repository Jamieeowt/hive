<?php
require_once __DIR__ . '/_bootstrap.php';
/** @var mysqli $conn */
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonError('Method not allowed.', 405);
}

$sql = "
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
    WHERE l.status = 'Available' AND u.account_status = 'Active'
    ORDER BY l.is_featured DESC, l.listing_id DESC
";

$result = $conn->query($sql);
if (!$result) {
    jsonError('Failed to load listings.', 500);
}

$listings = [];
while ($row = $result->fetch_assoc()) {
    $listingId = (int) $row['listing_id'];

    // Fetch inclusions
    $inclusions = [];
    $incStmt = $conn->prepare("SELECT i.inclusion_name FROM listing_inclusion li JOIN inclusion i ON li.inclusion_id = i.inclusion_id WHERE li.listing_id = ?");
    $incStmt->bind_param("i", $listingId);
    $incStmt->execute();
    $incRes = $incStmt->get_result();
    while ($inc = $incRes->fetch_assoc()) {
        $inclusions[] = $inc['inclusion_name'];
    }
    $incStmt->close();

    // Fetch house rules
    $houseRules = [];
    $ruleStmt = $conn->prepare("SELECT hr.rule_name FROM listing_rule lr JOIN house_rule hr ON lr.rule_id = hr.rule_id WHERE lr.listing_id = ?");
    $ruleStmt->bind_param("i", $listingId);
    $ruleStmt->execute();
    $ruleRes = $ruleStmt->get_result();
    while ($rule = $ruleRes->fetch_assoc()) {
        $houseRules[] = $rule['rule_name'];
    }
    $ruleStmt->close();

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
        'inclusions'          => $inclusions,
        'houseRules'          => $houseRules,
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

jsonSuccess(['listings' => $listings]);