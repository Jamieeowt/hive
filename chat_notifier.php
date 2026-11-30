<?php
// Reusable Discord-style Unread Messages Badge + Audio Notifier
if (!isset($_SESSION['user_id'])) {
    return;
}

$notif_uid = (int) $_SESSION['user_id'];
$init_unread = 0;
$init_latest_id = 0;

if (isset($conn) && $conn instanceof mysqli) {
    $n_stmt = $conn->prepare("
        SELECT
            COUNT(cm.message_id) AS unread_total,
            COALESCE(MAX(cm.message_id), 0) AS latest_msg_id
        FROM chat_message cm
        JOIN chat_thread ct ON cm.thread_id = ct.thread_id
        WHERE (ct.seeker_id = ? OR ct.keeper_id = ?)
          AND cm.sender_id != ?
          AND cm.is_read = 0
    ");
    $n_stmt->bind_param("iii", $notif_uid, $notif_uid, $notif_uid);
    $n_stmt->execute();
    $n_row = $n_stmt->get_result()->fetch_assoc();
    $n_stmt->close();

    $init_unread    = (int) ($n_row['unread_total'] ?? 0);
    $init_latest_id = (int) ($n_row['latest_msg_id'] ?? 0);
}

$badge_text = $init_unread > 9 ? '9+' : (string) $init_unread;
$is_chat_page = (basename($_SERVER['PHP_SELF']) === 'chat.php');
?>
<style>
    .nav-msg-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
    }
    .nav-unread-badge {
        position: absolute;
        top: -8px;
        right: -14px;
        min-width: 18px;
        height: 18px;
        padding: 0 1px;
        border-radius: 999px;
        background: #ef4444;
        color: #ffffff;
        font-size: 11px;
        font-weight: bold;
        line-height: 18px;
        text-align: center;
        box-shadow: 0 0 0 2px #ffffff;
        pointer-events: none;
        transition: transform 0.15s ease;
    }
    .nav-unread-badge.hidden {
        display: none;
    }
    /* .nav-unread-badge.pop {
        transform: scale(1.2);
    } */
</style>

<a href="chat.php" class="nav-msg-wrap <?= $is_chat_page ? 'active' : '' ?>" style="<?= $is_chat_page ? 'color:#d97706; font-weight:bold;' : '' ?>">
    Messages
    <span id="hiveNavUnreadBadge" class="nav-unread-badge <?= $init_unread === 0 ? 'hidden' : '' ?>">
        <?= htmlspecialchars($badge_text) ?>
    </span>
</a>

<!-- Replace src with your exact notification audio file path -->
<audio id="hiveNotifAudio" preload="auto">
    <source src="assets/sounds/notification.mp3" type="audio/mpeg">
</audio>

<script>
(function() {
    'use strict';

    var badge      = document.getElementById('hiveNavUnreadBadge');
    var audioEl    = document.getElementById('hiveNotifAudio');
    var baseTitle  = document.title.replace(/^\(\d+\+?\)\s*/, '');
    var storageKey = 'hive_last_alerted_msg_<?= $notif_uid ?>';

    // Track the highest message_id already seen/alerted across tabs
    var lastAlertedId = Math.max(
        <?= $init_latest_id ?>,
        parseInt(localStorage.getItem(storageKey) || '0', 10)
    );
    localStorage.setItem(storageKey, String(lastAlertedId));

    // Unlock browser audio autoplay policy on first user click/keypress
    var audioUnlocked = false;
    function unlockAudio() {
        if (audioUnlocked || !audioEl) return;
        audioEl.play().then(function() {
            audioEl.pause();
            audioEl.currentTime = 0;
            audioUnlocked = true;
        }).catch(function() {});
    }
    document.addEventListener('click', unlockAudio, { once: true });
    document.addEventListener('keydown', unlockAudio, { once: true });

    window.playHiveChatSound = function() {
        if (!audioEl) return;
        audioEl.currentTime = 0;
        audioEl.play().catch(function() {
            // Browser blocked autoplay before user interaction
        });
    };

    function renderBadge(count) {
        if (!badge) return;
        if (count <= 0) {
            badge.classList.add('hidden');
            badge.textContent = '0';
            document.title = baseTitle;
        } else {
            var label = count > 9 ? '9+' : String(count);
            badge.textContent = label;
            badge.classList.remove('hidden');
            badge.classList.add('pop');
            setTimeout(function() { badge.classList.remove('pop'); }, 180);
            document.title = '(' + label + ') ' + baseTitle;
        }
    }

    // Set initial title count on load
    renderBadge(<?= $init_unread ?>);

    // Poll every 4 seconds for new unread messages across all pages
    setInterval(async function() {
        try {
            var res = await fetch('chat.php?ajax=unread_summary', { cache: 'no-store' });
            if (!res.ok) return;
            var data = await res.json();

            var count    = parseInt(data.unread_total || 0, 10);
            var latestId = parseInt(data.latest_msg_id || 0, 10);

            renderBadge(count);

            // Play sound once if a brand-new unread message arrived
            var storedLatest = parseInt(localStorage.getItem(storageKey) || '0', 10);
            if (latestId > Math.max(lastAlertedId, storedLatest)) {
                lastAlertedId = latestId;
                localStorage.setItem(storageKey, String(latestId));
                window.playHiveChatSound();
            }
        } catch (e) {}
    }, 4000);
})();
</script>