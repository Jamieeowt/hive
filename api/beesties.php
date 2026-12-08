<?php
require_once __DIR__ . '/_bootstrap.php';

/** @var mysqli $conn */

$auth   = requireAuth();
$userId = (int) $auth['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input        = getJsonInput();
    $avatarKey    = trim((string) ($input['avatarId'] ?? $input['avatarKey'] ?? 'bee-1'));
    $rawMin       = $input['rentMin'] ?? $input['budgetMin'] ?? $input['minBudget'] ?? 0;
    $rawMax       = $input['rentMax'] ?? $input['budgetMax'] ?? $input['maxBudget'] ?? 0;
    $budgetMin    = ($rawMin !== '' && $rawMin !== null) ? (float) $rawMin : 0.0;
    $budgetMax    = ($rawMax !== '' && $rawMax !== null) ? (float) $rawMax : 0.0;
    $preferredSex = trim((string) ($input['preferredSex'] ?? 'Any'));
    $bio          = trim((string) ($input['bio'] ?? ''));

    // Support isPublic or isActive boolean toggle (defaults to true/1)
    if (array_key_exists('isPublic', $input)) {
        $isActive = $input['isPublic'] ? 1 : 0;
    } elseif (array_key_exists('isActive', $input)) {
        $isActive = $input['isActive'] ? 1 : 0;
    } else {
        $isActive = 1;
    }

    if (strcasecmp($preferredSex, 'Same Sex') === 0 || strcasecmp($preferredSex, 'same') === 0) {
        $dbPreferredSex = 'Same Sex';
    } else {
        $dbPreferredSex = 'Any';
    }

    if ($budgetMin < 0 || ($budgetMax > 0 && $budgetMax < $budgetMin)) {
        jsonError('Please enter a valid monthly budget range.', 422);
    }

    $chk = $conn->prepare("SELECT profile_id FROM roommate_profile WHERE user_id = ? LIMIT 1");
    $chk->bind_param("i", $userId);
    $chk->execute();
    $existing = $chk->get_result()->fetch_assoc();
    $chk->close();

    if ($existing) {
        $profileId = (int) $existing['profile_id'];
        $upd = $conn->prepare("
            UPDATE roommate_profile
            SET avatar_id = ?, budget_min = ?, budget_max = ?, preferred_sex = ?, bio = ?, is_active = ?
            WHERE profile_id = ?
        ");
        $upd->bind_param("sddssii", $avatarKey, $budgetMin, $budgetMax, $dbPreferredSex, $bio, $isActive, $profileId);
        if (!$upd->execute()) {
            $upd->close();
            jsonError('Failed to update Beestie profile.', 500);
        }
        $upd->close();
    } else {
        $ins = $conn->prepare("
            INSERT INTO roommate_profile (user_id, avatar_id, budget_min, budget_max, preferred_sex, bio, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        $ins->bind_param("isddssi", $userId, $avatarKey, $budgetMin, $budgetMax, $dbPreferredSex, $bio, $isActive);
        if (!$ins->execute()) {
            $ins->close();
            jsonError('Failed to save Beestie profile.', 500);
        }
        $ins->close();
    }

    $isPublic = ($isActive === 1);

    jsonSuccess([
        'profile' => [
            'avatarId'     => $avatarKey,
            'avatarKey'    => $avatarKey,
            'rentMin'      => $budgetMin,
            'rentMax'      => $budgetMax,
            'budgetMin'    => $budgetMin,
            'budgetMax'    => $budgetMax,
            'preferredSex' => $dbPreferredSex,
            'bio'          => $bio,
            'isPublic'     => $isPublic,
            'isActive'     => $isPublic,
        ],
    ]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonError('Method not allowed.', 405);
}

$sql = "
    SELECT 
        rp.profile_id, rp.user_id, rp.avatar_id, rp.budget_min, rp.budget_max,
        rp.preferred_sex, rp.bio, rp.is_active,
        u.first_name, u.last_name, u.username, u.sex, u.user_code, u.is_id_verified,
        (
            SELECT l.listing_id
            FROM listing l
            WHERE l.keeper_id = u.user_id AND l.purpose = 'Sharer' AND l.status = 'Available'
            ORDER BY l.listing_id DESC
            LIMIT 1
        ) AS sharer_listing_id,
        (
            SELECT l.title
            FROM listing l
            WHERE l.keeper_id = u.user_id AND l.purpose = 'Sharer' AND l.status = 'Available'
            ORDER BY l.listing_id DESC
            LIMIT 1
        ) AS sharer_listing_title
    FROM roommate_profile rp
    JOIN user u ON rp.user_id = u.user_id
    WHERE u.account_status = 'Active'
      AND (rp.is_active = 1 OR rp.user_id = ?)
    ORDER BY rp.profile_id DESC
";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

$beesties  = [];
$myProfile = null;

while ($row = $result->fetch_assoc()) {
    $uid      = (int) $row['user_id'];
    $role     = ((int) $row['user_code'] === 2) ? 'keeper' : 'seeker';
    $lastInit = $row['last_name'] !== '' ? mb_strtoupper(mb_substr($row['last_name'], 0, 1)) . '.' : '';
    $dispName = trim($row['first_name'] . ' ' . $lastInit);
    $isPublic = ((int) $row['is_active'] === 1);
    $minB     = (float) $row['budget_min'];
    $maxB     = (float) $row['budget_max'];
    $avatar   = $row['avatar_id'] ?: 'bee-1';
    $cleanBio = html_entity_decode((string) ($row['bio'] ?? ''), ENT_QUOTES, 'UTF-8');

    $item = [
        'id'                 => (int) $row['profile_id'],
        'userId'             => $uid,
        'username'           => $row['username'],
        'displayName'        => $dispName !== '' ? $dispName : $row['username'],
        'role'               => $role,
        'sex'                => $row['sex'],
        'isVerified'         => ((int) $row['is_id_verified'] === 1),
        'avatarId'           => $avatar,
        'avatarKey'          => $avatar,
        'rentMin'            => $minB,
        'rentMax'            => $maxB,
        'budgetMin'          => $minB,
        'budgetMax'          => $maxB,
        'preferredSex'       => $row['preferred_sex'] ?: 'Any',
        'bio'                => $cleanBio,
        'isPublic'           => $isPublic,
        'isActive'           => $isPublic,
        'sharerListingId'    => $row['sharer_listing_id'] ? (int) $row['sharer_listing_id'] : null,
        'sharerListingTitle' => $row['sharer_listing_title'] ?? null,
    ];

    if ($uid === $userId) {
        $myProfile = [
            'avatarId'     => $avatar,
            'avatarKey'    => $avatar,
            'rentMin'      => $minB,
            'rentMax'      => $maxB,
            'budgetMin'    => $minB,
            'budgetMax'    => $maxB,
            'preferredSex' => $item['preferredSex'],
            'bio'          => $cleanBio,
            'isPublic'     => $isPublic,
            'isActive'     => $isPublic,
        ];
    } elseif ($isPublic) {
        $beesties[] = $item;
    }
}
$stmt->close();

jsonSuccess([
    'beesties'  => $beesties,
    'myProfile' => $myProfile,
]);