<?php
session_start();
require_once 'db_connect.php';
require_once 'beestie_access.php';

if (!isset($_SESSION['user_id'])) {
    header("Location: login.php");
    exit();
}

$viewer_id   = (int) $_SESSION['user_id'];
$viewer_code = (int) $_SESSION['user_code'];

// 1. Allow Seekers (1) OR Keepers with an active 'Sharer' listing (2)
if (!canAccessBeestie($conn, $viewer_id, $viewer_code)) {
    header("Location: hives_hub.php?beestie_locked=1");
    exit();
}

$act_stmt = $conn->prepare("UPDATE user SET last_active_at = NOW() WHERE user_id = ?");
$act_stmt->bind_param("i", $viewer_id);
$act_stmt->execute();
$act_stmt->close();

$message = (($_GET['setup'] ?? '') === 'done') ? "Welcome to Beestie Finder! Your public roommate profile is now live." : "";
$error   = "";

// Fetch current user info
$user_stmt = $conn->prepare("SELECT first_name, last_name, username, sex, is_id_verified, account_status FROM user WHERE user_id = ?");
$user_stmt->bind_param("i", $viewer_id);
$user_stmt->execute();
$current_user = $user_stmt->get_result()->fetch_assoc();
$user_stmt->close();

function getBeestieAvatars(): array {
    return [
        'bee_classic' => ['label' => 'Honey Bee',      'bg' => '#FEF3C7', 'accent' => '#D97706', 'emoji' => '🐝'],
        'iskolar'     => ['label' => 'PUP Iskolar',    'bg' => '#FEE2E2', 'accent' => '#991B1B', 'emoji' => '🎓'],
        'night_owl'   => ['label' => 'Night Owl',      'bg' => '#E0E7FF', 'accent' => '#3730A3', 'emoji' => '🦉'],
        'early_bird'  => ['label' => 'Early Bird',     'bg' => '#D1FAE5', 'accent' => '#065F46', 'emoji' => '🐥'],
        'coffee_fuel' => ['label' => 'Coffee Fueled',  'bg' => '#FFEDD5', 'accent' => '#9A3412', 'emoji' => '☕'],
        'bookworm'    => ['label' => 'Study Buddy',    'bg' => '#FCE7F3', 'accent' => '#9D174D', 'emoji' => '📚'],
        'chill_cat'   => ['label' => 'Chill Roomie',   'bg' => '#F3E8FF', 'accent' => '#6B21A8', 'emoji' => '🐱'],
        'sunflower'   => ['label' => 'Good Vibes',     'bg' => '#ECFCCB', 'accent' => '#3F6212', 'emoji' => '🌻'],
    ];
}

$preset_avatars   = getBeestieAvatars();
$allowed_pref_sex = ['Any', 'Male', 'Female', 'Non-binary/Other'];

// 2A. HANDLE PROFILE CREATE / UPDATE
if ($_SERVER["REQUEST_METHOD"] === "POST" && ($_POST['action'] ?? '') === 'save_profile') {
    $avatar_id     = trim($_POST['avatar_id'] ?? 'bee_classic');
    $budget_min    = (float) ($_POST['budget_min'] ?? 0);
    $budget_max    = (float) ($_POST['budget_max'] ?? 0);
    $preferred_sex = trim($_POST['preferred_sex'] ?? 'Any');
    $bio           = trim($_POST['bio'] ?? '');
    $is_active     = isset($_POST['is_active']) ? 1 : 0;

    if (!array_key_exists($avatar_id, $preset_avatars)) {
        $error = "Please select one of the available profile avatars.";
    } elseif ($budget_min < 500 || $budget_max < $budget_min) {
        $error = "Please enter a valid budget range (Max Budget must be greater than or equal to Min Budget, minimum ₱500).";
    } elseif (!in_array($preferred_sex, $allowed_pref_sex, true)) {
        $error = "Invalid preferred roommate sex selected.";
    } elseif (mb_strlen($bio) > 1000) {
        $error = "Bio must be 1,000 characters or fewer.";
    } else {
        $upsert_stmt = $conn->prepare("
            INSERT INTO roommate_profile (user_id, avatar_id, budget_min, budget_max, preferred_sex, bio, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                avatar_id     = VALUES(avatar_id),
                budget_min    = VALUES(budget_min),
                budget_max    = VALUES(budget_max),
                preferred_sex = VALUES(preferred_sex),
                bio           = VALUES(bio),
                is_active     = VALUES(is_active)
        ");
        $upsert_stmt->bind_param("isddssi", $viewer_id, $avatar_id, $budget_min, $budget_max, $preferred_sex, $bio, $is_active);
        if ($upsert_stmt->execute()) {
            $upsert_stmt->close();
            header("Location: beestie.php?setup=done");
            exit();
        } else {
            $error = "Failed to save your roommate profile.";
        }
        $upsert_stmt->close();
    }
}

// 2B. HANDLE "MESSAGE BEESTIE" (CREATE OR REUSE INTERNAL CHAT THREAD)
if ($_SERVER["REQUEST_METHOD"] === "POST" && ($_POST['action'] ?? '') === 'start_beestie_chat') {
    $target_user_id = (int) ($_POST['target_user_id'] ?? 0);

    if ($target_user_id <= 0 || $target_user_id === $viewer_id) {
        $error = "Invalid roommate recipient.";
    } else {
        // Verify target user is an active Seeker OR Sharer Keeper with an active roommate profile
        $t_stmt = $conn->prepare("
            SELECT u.user_id, u.user_code
            FROM user u
            JOIN roommate_profile rp ON u.user_id = rp.user_id
            WHERE u.user_id = ?
              AND u.account_status = 'Active'
              AND rp.is_active = 1
              AND (
                  u.user_code = 1
                  OR (
                      u.user_code = 2
                      AND EXISTS (
                          SELECT 1 FROM listing l
                          WHERE l.keeper_id = u.user_id
                            AND l.purpose = 'Sharer'
                            AND l.status = 'Available'
                      )
                  )
              )
            LIMIT 1
        ");
        $t_stmt->bind_param("i", $target_user_id);
        $t_stmt->execute();
        $valid_target = $t_stmt->get_result()->fetch_assoc();
        $t_stmt->close();

        if (!$valid_target) {
            $error = "This roommate profile is no longer available.";
        } else {
            // Find existing Beestie thread (listing_id IS NULL) in either participant order
            $find_t = $conn->prepare("
                SELECT thread_id FROM chat_thread
                WHERE listing_id IS NULL
                  AND (
                      (seeker_id = ? AND keeper_id = ?)
                      OR (seeker_id = ? AND keeper_id = ?)
                  )
                LIMIT 1
            ");
            $find_t->bind_param("iiii", $viewer_id, $target_user_id, $target_user_id, $viewer_id);
            $find_t->execute();
            $existing_thread = $find_t->get_result()->fetch_assoc();
            $find_t->close();

            if ($existing_thread) {
                $thread_id = (int) $existing_thread['thread_id'];
            } else {
                $ins_t = $conn->prepare("
                    INSERT INTO chat_thread (listing_id, seeker_id, keeper_id)
                    VALUES (NULL, ?, ?)
                ");
                $ins_t->bind_param("ii", $viewer_id, $target_user_id);
                $ins_t->execute();
                $thread_id = (int) $ins_t->insert_id;
                $ins_t->close();
            }

            header("Location: chat.php?thread_id=" . $thread_id);
            exit();
        }
    }
}

// 3. FETCH CURRENT USER'S ROOMMATE PROFILE
$my_prof_stmt = $conn->prepare("SELECT * FROM roommate_profile WHERE user_id = ? LIMIT 1");
$my_prof_stmt->bind_param("i", $viewer_id);
$my_prof_stmt->execute();
$my_profile = $my_prof_stmt->get_result()->fetch_assoc();
$my_prof_stmt->close();

$is_setup_mode = (!$my_profile || isset($_GET['edit_profile']));

// 4. QUERY DIRECTORY IF PROFILE IS SET UP
$matches = [];
$filter_min_budget = isset($_GET['min_budget']) && $_GET['min_budget'] !== '' ? (float) $_GET['min_budget'] : null;
$filter_max_budget = isset($_GET['max_budget']) && $_GET['max_budget'] !== '' ? (float) $_GET['max_budget'] : null;
$filter_sex        = isset($_GET['sex']) && in_array($_GET['sex'], ['Male', 'Female', 'Non-binary/Other'], true) ? $_GET['sex'] : null;
$filter_role       = isset($_GET['role']) && in_array($_GET['role'], ['seeker', 'sharer'], true) ? $_GET['role'] : null;
$only_verified     = isset($_GET['verified_only']) && $_GET['verified_only'] === '1';
$mutual_only       = isset($_GET['mutual_only']) && $_GET['mutual_only'] === '1';
$keyword           = trim($_GET['q'] ?? '');

if (!$is_setup_mode) {
    $sql = "
        SELECT
            rp.profile_id,
            rp.user_id,
            rp.avatar_id,
            rp.budget_min,
            rp.budget_max,
            rp.preferred_sex,
            rp.bio,
            u.user_code,
            u.first_name,
            u.last_name,
            u.username,
            u.sex AS user_sex,
            u.is_id_verified,
            (
                SELECT l.listing_id FROM listing l
                WHERE l.keeper_id = u.user_id
                  AND l.purpose = 'Sharer'
                  AND l.status = 'Available'
                ORDER BY l.listing_id DESC
                LIMIT 1
            ) AS sharer_listing_id
        FROM roommate_profile rp
        JOIN user u ON rp.user_id = u.user_id
        WHERE rp.is_active = 1
          AND u.account_status = 'Active'
          AND rp.user_id != ?
          AND (
              u.user_code = 1
              OR (
                  u.user_code = 2
                  AND EXISTS (
                      SELECT 1 FROM listing l2
                      WHERE l2.keeper_id = u.user_id
                        AND l2.purpose = 'Sharer'
                        AND l2.status = 'Available'
                  )
              )
          )
    ";

    $params = [$viewer_id];
    $types  = "i";

    if ($filter_role === 'seeker') {
        $sql .= " AND u.user_code = 1";
    } elseif ($filter_role === 'sharer') {
        $sql .= " AND u.user_code = 2";
    }
    if ($filter_min_budget !== null) {
        $sql .= " AND rp.budget_max >= ?";
        $params[] = $filter_min_budget;
        $types .= "d";
    }
    if ($filter_max_budget !== null) {
        $sql .= " AND rp.budget_min <= ?";
        $params[] = $filter_max_budget;
        $types .= "d";
    }
    if ($filter_sex !== null) {
        $sql .= " AND u.sex = ?";
        $params[] = $filter_sex;
        $types .= "s";
    }
    if ($only_verified) {
        $sql .= " AND u.is_id_verified = 1";
    }
    if ($mutual_only && $my_profile) {
        if ($my_profile['preferred_sex'] !== 'Any') {
            $sql .= " AND u.sex = ?";
            $params[] = $my_profile['preferred_sex'];
            $types .= "s";
        }
        $my_sex = $current_user['sex'] ?? '';
        if (in_array($my_sex, ['Male', 'Female', 'Non-binary/Other'], true)) {
            $sql .= " AND (rp.preferred_sex = 'Any' OR rp.preferred_sex = ?)";
            $params[] = $my_sex;
            $types .= "s";
        } else {
            $sql .= " AND rp.preferred_sex = 'Any'";
        }
    }
    if ($keyword !== '') {
        $sql .= " AND (rp.bio LIKE ? OR u.first_name LIKE ? OR u.username LIKE ?)";
        $like = '%' . $keyword . '%';
        $params[] = $like;
        $params[] = $like;
        $params[] = $like;
        $types .= "sss";
    }

    $sql .= " ORDER BY u.is_id_verified DESC, rp.profile_id DESC";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $matches = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    $stmt->close();
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Hive - Find a Beestie!</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f9fafb; color: #1f2937; }
        .topbar { display: flex; justify-content: space-between; align-items: center; background: #fff; padding: 14px 20px; border-radius: 8px; border: 1px solid #e5e7eb; margin-bottom: 20px; }
        .container { max-width: 1120px; margin: 0 auto; }
        .setup-container { max-width: 680px; margin: 0 auto; background: #fff; padding: 28px; border-radius: 12px; border: 1px solid #e5e7eb; box-shadow: 0 4px 16px rgba(0,0,0,0.04); }
        .layout { display: grid; grid-template-columns: 300px 1fr; gap: 20px; align-items: start; }
        .card-box { background: #fff; padding: 18px; border-radius: 8px; border: 1px solid #e5e7eb; margin-bottom: 18px; }
        h2, h3 { margin-top: 0; color: #111827; }
        label { display: block; font-size: 13px; font-weight: bold; margin-top: 12px; margin-bottom: 5px; }
        input[type="text"], input[type="number"], select, textarea {
            width: 100%; padding: 9px; border: 1px solid #d1d5db; border-radius: 6px; box-sizing: border-box; font-size: 14px;
        }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .btn { display: inline-block; padding: 10px 16px; background: #d97706; color: #fff; text-decoration: none; border: none; border-radius: 6px; font-weight: bold; font-size: 14px; cursor: pointer; text-align: center; }
        .btn:hover { background: #b45309; }
        .btn-dark { background: #111827; color: #fff; }
        .btn-dark:hover { background: #1f2937; }
        .btn-secondary { background: #6b7280; }
        .btn-outline { background: #fff; color: #1f2937; border: 1px solid #d1d5db; }
        .btn-outline:hover { background: #f3f4f6; }
        .alert-success { background: #d1fae5; color: #065f46; padding: 12px; border-radius: 6px; margin-bottom: 16px; }
        .alert-error { background: #fee2e2; color: #991b1b; padding: 12px; border-radius: 6px; margin-bottom: 16px; }
        .alert-warn { background: #fef3c7; color: #92400e; padding: 12px; border-radius: 6px; margin-bottom: 16px; font-size: 13px; }

        .avatar-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 8px; }
        .avatar-option { cursor: pointer; text-align: center; }
        .avatar-option input[type="radio"] { display: none; }
        .avatar-tile {
            border: 2px solid #e5e7eb; border-radius: 10px; padding: 12px 6px;
            transition: transform 0.12s ease, border-color 0.12s ease, box-shadow 0.12s ease;
            background: #fff;
        }
        .avatar-option:hover .avatar-tile { transform: translateY(-2px); border-color: #fbbf24; }
        .avatar-option input[type="radio"]:checked + .avatar-tile {
            border-color: #d97706; box-shadow: 0 0 0 3px rgba(217, 119, 6, 0.2); background: #fffbeb;
        }
        .avatar-circle {
            width: 56px; height: 56px; border-radius: 50%; margin: 0 auto 6px;
            display: flex; align-items: center; justify-content: center; font-size: 28px;
        }
        .avatar-label { font-size: 12px; font-weight: bold; color: #374151; }

        .match-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
        .match-card { background: #fff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; display: flex; flex-direction: column; justify-content: space-between; }
        .badge { display: inline-block; font-size: 11px; padding: 3px 8px; border-radius: 999px; font-weight: bold; background: #fef3c7; color: #92400e; }
        .badge-verified { background: #d1fae5; color: #065f46; }
        .badge-sex { background: #e0e7ff; color: #3730a3; }
        .badge-sharer { background: #ffedd5; color: #9a3412; }
        .budget-tag { font-size: 16px; font-weight: bold; color: #d97706; margin: 10px 0 4px; }
        .bio-text { font-size: 13px; color: #4b5563; line-height: 1.5; background: #f9fafb; padding: 10px; border-radius: 6px; margin: 8px 0 12px; white-space: pre-line; }
        .card-actions { display: flex; flex-direction: column; gap: 8px; }
    </style>
</head>
<body>

<div class="topbar">
    <nav style="display:flex; align-items:center; gap:16px; font-size:14px;">
        <a href="hives_hub.php" style="text-decoration:none; color:#374151;">Hives Hub</a>
        <a href="beestie.php" style="text-decoration:none; color:#d97706; font-weight:bold;">Find a Beestie!</a>
        <?php if ($viewer_code === 2): ?>
            <a href="post_listing.php" style="text-decoration:none; color:#374151;">+ Post a Room</a>
            <a href="my_listings.php" style="text-decoration:none; color:#374151;">My Listings</a>
        <?php endif; ?>
        <?php include 'chat_notifier.php'; ?>
        <a href="settings.php" style="text-decoration:none; color:#374151; font-weight:bold;">Settings</a>
    </nav>
    <a href="logout.php" style="text-decoration:none; color:#6b7280; font-size:14px;">Log Out</a>
</div>

<?php if ($is_setup_mode): ?>
    <div class="setup-container">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <h2 style="margin:0;">
                <?= $my_profile ? 'Edit Your Public Beestie Profile' : 'Set Up Your Public Beestie Profile' ?>
            </h2>
            <?php if ($my_profile): ?>
                <a href="beestie.php" style="font-size:13px; color:#6b7280; text-decoration:none;">← Back to Active Beesties Hub</a>
            <?php endif; ?>
        </div>

        <p style="font-size:14px; color:#4b5563; margin-top:0; margin-bottom:18px;">
            <?= $viewer_code === 2
                ? 'As a Sharer Keeper, set up your roommate profile so Seekers and fellow roommates can match with you for your shared unit.'
                : 'Choose an avatar and set your budget & roommate preferences so others can match with you.' ?>
        </p>

        <?php if ($error): ?>
            <div class="alert-error"><?= htmlspecialchars($error) ?></div>
        <?php endif; ?>

        <form method="POST" action="beestie.php<?= $my_profile ? '?edit_profile=1' : '' ?>">
            <input type="hidden" name="action" value="save_profile">

            <label>Choose Your Beestie Avatar *</label>
            <?php $selected_avatar = $_POST['avatar_id'] ?? ($my_profile['avatar_id'] ?? 'bee_classic'); ?>
            <div class="avatar-grid">
                <?php foreach ($preset_avatars as $key => $av): ?>
                    <label class="avatar-option" style="margin:0; font-weight:normal;">
                        <input type="radio" name="avatar_id" value="<?= htmlspecialchars($key) ?>" <?= ($selected_avatar === $key) ? 'checked' : '' ?>>
                        <div class="avatar-tile">
                            <div class="avatar-circle" style="background: <?= htmlspecialchars($av['bg']) ?>; border: 2px solid <?= htmlspecialchars($av['accent']) ?>;">
                                <?= $av['emoji'] ?>
                            </div>
                            <div class="avatar-label"><?= htmlspecialchars($av['label']) ?></div>
                        </div>
                    </label>
                <?php endforeach; ?>
            </div>

            <div class="grid-2" style="margin-top:8px;">
                <div>
                    <label>Target Rent Share Min (₱ / mo) *</label>
                    <input type="number" name="budget_min" min="500" step="100" required
                           value="<?= htmlspecialchars($_POST['budget_min'] ?? ($my_profile['budget_min'] ?? '2500')) ?>">
                </div>
                <div>
                    <label>Target Rent Share Max (₱ / mo) *</label>
                    <input type="number" name="budget_max" min="500" step="100" required
                           value="<?= htmlspecialchars($_POST['budget_max'] ?? ($my_profile['budget_max'] ?? '4500')) ?>">
                </div>
            </div>

            <label>Preferred Roommate Sex *</label>
            <?php $cur_pref = $_POST['preferred_sex'] ?? ($my_profile['preferred_sex'] ?? 'Any'); ?>
            <select name="preferred_sex" required>
                <option value="Any" <?= $cur_pref === 'Any' ? 'selected' : '' ?>>Any (Open to All)</option>
                <option value="Female" <?= $cur_pref === 'Female' ? 'selected' : '' ?>>Female Only</option>
                <option value="Male" <?= $cur_pref === 'Male' ? 'selected' : '' ?>>Male Only</option>
                <option value="Non-binary/Other" <?= $cur_pref === 'Non-binary/Other' ? 'selected' : '' ?>>Non-binary/Other Only</option>
            </select>

            <label>About Me (Bio Description)</label>
            <textarea name="bio" rows="4" maxlength="1000" placeholder="Introduce yourself! Mention your college/year, condo or street location, study habits, sleep schedule, and house rules..."><?= htmlspecialchars($_POST['bio'] ?? ($my_profile['bio'] ?? '')) ?></textarea>

            <label style="font-weight:normal; display:flex; align-items:center; gap:8px; margin-top:14px;">
                <input type="checkbox" name="is_active" value="1" <?= ($_SERVER['REQUEST_METHOD'] === 'POST' ? isset($_POST['is_active']) : (!$my_profile || (int)$my_profile['is_active'] === 1)) ? 'checked' : '' ?>>
                List my profile publicly in the Active Beesties Hub
            </label>

            <button type="submit" class="btn" style="width:100%; margin-top:18px; padding:12px;">
                <?= $my_profile ? 'Save Profile & Return to Hub' : 'Complete Setup & Enter Beestie Hub →' ?>
            </button>
        </form>
    </div>

<?php else: ?>
    <div class="container">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:16px;">
            <h2 style="margin:0;">Find a Beestie! — Active Roommate Hub</h2>
            <a href="beestie.php?edit_profile=1" class="btn btn-outline">✎ Edit My Beestie Profile</a>
        </div>

        <?php if ($message): ?>
            <div class="alert-success"><?= htmlspecialchars($message) ?></div>
        <?php endif; ?>
        <?php if ($error): ?>
            <div class="alert-error"><?= htmlspecialchars($error) ?></div>
        <?php endif; ?>

        <?php if ((int)$my_profile['is_active'] !== 1): ?>
            <div class="alert-warn">
                <strong>Your profile is currently hidden:</strong> Other users cannot see your card right now. <a href="beestie.php?edit_profile=1">Edit your profile</a> and check "List my profile publicly" to appear in the directory.
            </div>
        <?php endif; ?>

        <div class="layout">
            <aside>
                <?php $my_av = $preset_avatars[$my_profile['avatar_id']] ?? $preset_avatars['bee_classic']; ?>
                <div class="card-box">
                    <div style="display:flex; align-items:center; gap:12px;">
                        <div class="avatar-circle" style="margin:0; width:50px; height:50px; font-size:24px; background:<?= htmlspecialchars($my_av['bg']) ?>; border:2px solid <?= htmlspecialchars($my_av['accent']) ?>;">
                            <?= $my_av['emoji'] ?>
                        </div>
                        <div>
                            <strong><?= htmlspecialchars($current_user['first_name'] . ' ' . mb_substr($current_user['last_name'], 0, 1) . '.') ?></strong>
                            <?php if ($viewer_code === 2): ?>
                                <div><span class="badge badge-sharer">🏠 Sharer Keeper</span></div>
                            <?php endif; ?>
                            <div style="font-size:12px; color:#6b7280; margin-top:2px;">
                                ₱<?= number_format((float)$my_profile['budget_min'], 0) ?> – ₱<?= number_format((float)$my_profile['budget_max'], 0) ?> / mo
                            </div>
                            <div style="font-size:11px; color:#4b5563;">
                                Prefers: <strong><?= htmlspecialchars($my_profile['preferred_sex']) ?></strong> •
                                <?= (int)$my_profile['is_active'] === 1 ? '<span style="color:#065f46;font-weight:bold;">Public</span>' : '<span style="color:#92400e;font-weight:bold;">Hidden</span>' ?>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card-box">
                    <h3>Filter Beesties</h3>
                    <form method="GET" action="beestie.php">
                        <label>Keyword (Condo, College, Habits)</label>
                        <input type="text" name="q" placeholder="e.g., El Pueblo, night owl, CCIS" value="<?= htmlspecialchars($keyword) ?>">

                        <label>Beestie Status</label>
                        <select name="role">
                            <option value="">All (Seekers &amp; Sharers)</option>
                            <option value="sharer" <?= $filter_role === 'sharer' ? 'selected' : '' ?>>Has Sharer Room Already</option>
                            <option value="seeker" <?= $filter_role === 'seeker' ? 'selected' : '' ?>>Looking for a Room Together</option>
                        </select>

                        <label>Budget Range (₱)</label>
                        <div class="grid-2">
                            <input type="number" name="min_budget" placeholder="Min" value="<?= htmlspecialchars($_GET['min_budget'] ?? '') ?>">
                            <input type="number" name="max_budget" placeholder="Max" value="<?= htmlspecialchars($_GET['max_budget'] ?? '') ?>">
                        </div>

                        <label>Roommate Sex</label>
                        <select name="sex">
                            <option value="">Any</option>
                            <option value="Female" <?= $filter_sex === 'Female' ? 'selected' : '' ?>>Female</option>
                            <option value="Male" <?= $filter_sex === 'Male' ? 'selected' : '' ?>>Male</option>
                            <option value="Non-binary/Other" <?= $filter_sex === 'Non-binary/Other' ? 'selected' : '' ?>>Non-binary/Other</option>
                        </select>

                        <label style="font-weight:normal; display:flex; align-items:center; gap:6px; margin-top:10px;">
                            <input type="checkbox" name="verified_only" value="1" <?= $only_verified ? 'checked' : '' ?>>
                            ID / COR Verified Only
                        </label>

                        <label style="font-weight:normal; display:flex; align-items:center; gap:6px; margin-top:6px;">
                            <input type="checkbox" name="mutual_only" value="1" <?= $mutual_only ? 'checked' : '' ?>>
                            Mutual Sex Preference Match Only
                        </label>

                        <div style="display:flex; gap:8px; margin-top:14px;">
                            <button type="submit" class="btn" style="flex:1;">Filter</button>
                            <a href="beestie.php" class="btn btn-secondary">Reset</a>
                        </div>
                    </form>
                </div>
            </aside>

            <main>
                <p style="margin-top:0;">Showing <strong><?= count($matches) ?></strong> active roommate(s)</p>

                <?php if (empty($matches)): ?>
                    <div class="card-box" style="text-align:center; padding:32px;">
                        <p style="color:#4b5563; margin:0;">No active Beestie profiles matched your filters. Try widening your budget or resetting filters.</p>
                    </div>
                <?php else: ?>
                    <div class="match-grid">
                        <?php foreach ($matches as $m): ?>
                            <?php $av = $preset_avatars[$m['avatar_id']] ?? $preset_avatars['bee_classic']; ?>
                            <div class="match-card">
                                <div>
                                    <div style="display:flex; align-items:center; gap:12px;">
                                        <div class="avatar-circle" style="margin:0; width:48px; height:48px; font-size:24px; flex-shrink:0; background:<?= htmlspecialchars($av['bg']) ?>; border:2px solid <?= htmlspecialchars($av['accent']) ?>;">
                                            <?= $av['emoji'] ?>
                                        </div>
                                        <div style="flex:1; min-width:0;">
                                            <div style="display:flex; justify-content:space-between; align-items:center; gap:4px; flex-wrap:wrap;">
                                                <strong style="font-size:16px;">
                                                    <?= htmlspecialchars($m['first_name'] . ' ' . mb_substr($m['last_name'], 0, 1) . '.') ?>
                                                </strong>
                                                <div>
                                                    <?php if ((int)$m['user_code'] === 2): ?>
                                                        <span class="badge badge-sharer">🏠 Has Sharer Room</span>
                                                    <?php endif; ?>
                                                    <?php if (!empty($m['user_sex'])): ?>
                                                        <span class="badge badge-sex"><?= htmlspecialchars($m['user_sex']) ?></span>
                                                    <?php endif; ?>
                                                    <?php if ((int)$m['is_id_verified'] === 1): ?>
                                                        <span class="badge badge-verified">Verified</span>
                                                    <?php endif; ?>
                                                </div>
                                            </div>
                                            <div style="font-size:12px; color:#6b7280;">@<?= htmlspecialchars($m['username']) ?></div>
                                        </div>
                                    </div>

                                    <div class="budget-tag">
                                        ₱<?= number_format((float)$m['budget_min'], 0) ?> – ₱<?= number_format((float)$m['budget_max'], 0) ?>
                                        <span style="font-size:12px; font-weight:normal; color:#6b7280;">/ mo share</span>
                                    </div>

                                    <div style="font-size:12px; color:#374151;">
                                        Prefers: <strong><?= htmlspecialchars($m['preferred_sex']) ?></strong> roommate
                                    </div>

                                    <div class="bio-text">
                                        <?= $m['bio'] !== '' ? htmlspecialchars($m['bio']) : 'No bio provided yet.' ?>
                                    </div>
                                </div>

                                <div class="card-actions">
                                    <form method="POST" action="beestie.php" style="margin:0;">
                                        <input type="hidden" name="action" value="start_beestie_chat">
                                        <input type="hidden" name="target_user_id" value="<?= (int)$m['user_id'] ?>">
                                        <button type="submit" class="btn btn-dark" style="width:100%;">
                                            Message Beestie
                                        </button>
                                    </form>

                                    <?php if ((int)$m['user_code'] === 2 && !empty($m['sharer_listing_id'])): ?>
                                        <a href="room_details.php?id=<?= (int)$m['sharer_listing_id'] ?>"
                                           class="btn btn-outline" style="width:100%; box-sizing:border-box;">
                                            View Their Sharer Room
                                        </a>
                                    <?php else: ?>
                                        <a href="hives_hub.php?purpose=Sharer&min_price=<?= (int)$m['budget_min'] ?>&max_price=<?= (int)$m['budget_max'] ?>"
                                           class="btn btn-outline" style="width:100%; box-sizing:border-box;">
                                            Browse Sharer Rooms in Budget
                                        </a>
                                    <?php endif; ?>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    </div>
                <?php endif; ?>
            </main>
        </div>
    </div>
<?php endif; ?>

<?php include 'chatbot_widget.php'; ?>
</body>
</html>