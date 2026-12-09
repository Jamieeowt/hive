<?php
require_once __DIR__ . '/_bootstrap.php';
/** @var mysqli $conn */
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonError('Method not allowed.', 405);
}

// Check whether latitude/longitude columns exist on `property`
$hasCoords = false;
$colCheck = $conn->query("SHOW COLUMNS FROM property LIKE 'latitude'");
if ($colCheck && $colCheck->num_rows > 0) {
    $hasCoords = true;
}

$coordSelect = $hasCoords ? "p.latitude, p.longitude," : "NULL AS latitude, NULL AS longitude,";

/**
 * Fallback coordinate resolver for Sta. Mesa / Sampaloc / PUP vicinity
 * when a property row does not yet have explicit lat/lng saved.
 */
function resolveListingCoordinates(?float $lat, ?float $lng, string $address, string $propertyName, int $listingId): array
{
    if ($lat !== null && $lng !== null && $lat != 0.0 && $lng != 0.0) {
        return [
            'lat'       => $lat,
            'lng'       => $lng,
            'area'      => detectStaMesaArea($address . ' ' . $propertyName),
            'isApprox'  => false,
        ];
    }

    $haystack = strtolower($address . ' ' . $propertyName);
    $zones = [
        ['keys' => ['teresa', 'pup main', 'mabini campus', 'condotel', 'futura'], 'area' => 'Teresa St. / PUP Main', 'lat' => 14.5989, 'lng' => 121.0124],
        ['keys' => ['anonas', 'ndc', 'pureza', 'lrt', 'magsaysay'],             'area' => 'Pureza / Anonas',       'lat' => 14.6016, 'lng' => 121.0056],
        ['keys' => ['old sta. mesa', 'old sta mesa', 'valenzuela', 'victoria'],   'area' => 'Old Sta. Mesa',         'lat' => 14.5964, 'lng' => 121.0165],
        ['keys' => ['stop & shop', 'stop and shop', 'altura', 'v. mapa', 'v mapa', 'sm sta'], 'area' => 'Altura / V. Mapa', 'lat' => 14.6038, 'lng' => 121.0182],
        ['keys' => ['nagtahan', 'legarda', 'sampaloc', 'earist'],                 'area' => 'Nagtahan / Sampaloc',   'lat' => 14.6011, 'lng' => 120.9992],
        ['keys' => ['bacood', 'lubiran', 'san juan'],                             'area' => 'Bacood / San Juan',     'lat' => 14.5928, 'lng' => 121.0195],
    ];

    $matched = ['area' => 'PUP Sta. Mesa Vicinity', 'lat' => 14.5984, 'lng' => 121.0112];
    foreach ($zones as $z) {
        foreach ($z['keys'] as $kw) {
            if (str_contains($haystack, $kw)) {
                $matched = $z;
                break 2;
            }
        }
    }

    // Small deterministic jitter (~35–80m) per listing_id so nearby dorms don't stack on one pixel
    $angle  = ($listingId * 137.5) * (M_PI / 180);
    $radius = 0.00045 + (($listingId % 5) * 0.00012);

    return [
        'lat'      => round($matched['lat'] + cos($angle) * $radius, 6),
        'lng'      => round($matched['lng'] + sin($angle) * $radius, 6),
        'area'     => $matched['area'],
        'isApprox' => true,
    ];
}

function detectStaMesaArea(string $text): string
{
    $t = strtolower($text);
    if (str_contains($t, 'teresa') || str_contains($t, 'pup') || str_contains($t, 'futura')) return 'Teresa St. / PUP Main';
    if (str_contains($t, 'pureza') || str_contains($t, 'anonas') || str_contains($t, 'magsaysay')) return 'Pureza / Anonas';
    if (str_contains($t, 'old sta')) return 'Old Sta. Mesa';
    if (str_contains($t, 'v. mapa') || str_contains($t, 'v mapa') || str_contains($t, 'altura') || str_contains($t, 'stop')) return 'Altura / V. Mapa';
    if (str_contains($t, 'nagtahan') || str_contains($t, 'sampaloc') || str_contains($t, 'legarda')) return 'Nagtahan / Sampaloc';
    if (str_contains($t, 'bacood') || str_contains($t, 'san juan')) return 'Bacood / San Juan';
    return 'PUP Sta. Mesa Vicinity';
}

$sql = "
    SELECT 
        l.listing_id, l.title, l.purpose, l.status, l.is_featured, l.description,
        l.monthly_rent, l.assoc_dues, l.advance_months, l.deposit_months,
        l.water_included, l.electricity_included, l.wifi_included,
        l.no_tenant, l.is_long_term, l.furnish,
        p.name AS property_name, p.address, {$coordSelect} ht.housing_name AS housing_type,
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

    $inclusions = [];
    $incStmt = $conn->prepare("SELECT i.inclusion_name FROM listing_inclusion li JOIN inclusion i ON li.inclusion_id = i.inclusion_id WHERE li.listing_id = ?");
    $incStmt->bind_param("i", $listingId);
    $incStmt->execute();
    $incRes = $incStmt->get_result();
    while ($inc = $incRes->fetch_assoc()) {
        $inclusions[] = $inc['inclusion_name'];
    }
    $incStmt->close();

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

    $coords = resolveListingCoordinates(
        $row['latitude'] !== null ? (float) $row['latitude'] : null,
        $row['longitude'] !== null ? (float) $row['longitude'] : null,
        (string) $row['address'],
        (string) $row['property_name'],
        $listingId
    );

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
            'lat'         => $coords['lat'],
            'lng'         => $coords['lng'],
            'area'        => $coords['area'],
            'isApprox'    => $coords['isApprox'],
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