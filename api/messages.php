<?php
require_once __DIR__ . '/_bootstrap.php';
require_once __DIR__ . '/../mailer.php';

/** @var mysqli $conn */

$auth   = requireAuth();
$userId = (int) $auth['user_id'];

function buildThreadPayload(mysqli $conn, int $threadId): ?array {
    $tStmt = $conn->prepare("
        SELECT 
            ct.thread_id, ct.listing_id, ct.seeker_id, ct.keeper_id, ct.created_at,
            l.title AS listing_title, l.monthly_rent, p.name AS property_name,
            (SELECT lp.image_url FROM listing_photo lp WHERE lp.listing_id = l.listing_id ORDER BY lp.is_primary DESC, lp.photo_id ASC LIMIT 1) AS cover_photo,
            u1.user_id AS u1_id, u1.first_name AS u1_first, u1.last_name AS u1_last, u1.username AS u1_user, u1.user_code AS u1_code, u1.is_id_verified AS u1_ver,
            (SELECT rp1.avatar_id FROM roommate_profile rp1 WHERE rp1.user_id = u1.user_id LIMIT 1) AS u1_avatar,
            u2.user_id AS u2_id, u2.first_name AS u2_first, u2.last_name AS u2_last, u2.username AS u2_user, u2.user_code AS u2_code, u2.is_id_verified AS u2_ver,
            (SELECT rp2.avatar_id FROM roommate_profile rp2 WHERE rp2.user_id = u2.user_id LIMIT 1) AS u2_avatar
        FROM chat_thread ct
        LEFT JOIN listing l ON ct.listing_id = l.listing_id
        LEFT JOIN property p ON l.property_id = p.property_id
        JOIN user u1 ON ct.seeker_id = u1.user_id
        JOIN user u2 ON ct.keeper_id = u2.user_id
        WHERE ct.thread_id = ?
        LIMIT 1
    ");
    if (!$tStmt) {
        return null;
    }
    $tStmt->bind_param("i", $threadId);
    $tStmt->execute();
    $row = $tStmt->get_result()->fetch_assoc();
    $tStmt->close();

    if (!$row) {
        return null;
    }

    $mStmt = $conn->prepare("
        SELECT message_id, sender_id, message_text, sent_at, is_read
        FROM chat_message
        WHERE thread_id = ?
        ORDER BY message_id ASC
    ");
    $messages = [];
    if ($mStmt) {
        $mStmt->bind_param("i", $threadId);
        $mStmt->execute();
        $mRes = $mStmt->get_result();

        while ($m = $mRes->fetch_assoc()) {
            $messages[] = [
                'id'       => (int) $m['message_id'],
                'senderId' => (int) $m['sender_id'],
                'text'     => $m['message_text'],
                'sentAt'   => !empty($m['sent_at']) ? date('c', strtotime($m['sent_at'])) : date('c'),
                'isRead'   => ((int) $m['is_read'] === 1),
            ];
        }
        $mStmt->close();
    }

    $p1Name = trim($row['u1_first'] . ' ' . $row['u1_last']) ?: $row['u1_user'];
    $p2Name = trim($row['u2_first'] . ' ' . $row['u2_last']) ?: $row['u2_user'];

    $listingObj = null;
    if (!empty($row['listing_id'])) {
        $coverUrl = !empty($row['cover_photo']) ? getR2SignedUrl($row['cover_photo'], '+60 minutes') : null;
        $listingObj = [
            'id'           => (int) $row['listing_id'],
            'title'        => $row['listing_title'] ?? 'Listing',
            'propertyName' => $row['property_name'] ?? '',
            'monthlyRent'  => (float) ($row['monthly_rent'] ?? 0),
            'coverPhoto'   => $coverUrl,
        ];
    }

    return [
        'id'             => (int) $row['thread_id'],
        'listingId'      => !empty($row['listing_id']) ? (int) $row['listing_id'] : null,
        'listing'        => $listingObj,
        'participantIds' => [(int) $row['u1_id'], (int) $row['u2_id']],
        'participants'   => [
            [
                'id'         => (int) $row['u1_id'],
                'name'       => $p1Name,
                'role'       => ((int) $row['u1_code'] === 2) ? 'keeper' : 'seeker',
                'isVerified' => ((int) $row['u1_ver'] === 1),
                'avatarKey'  => $row['u1_avatar'] ?: null,
            ],
            [
                'id'         => (int) $row['u2_id'],
                'name'       => $p2Name,
                'role'       => ((int) $row['u2_code'] === 2) ? 'keeper' : 'seeker',
                'isVerified' => ((int) $row['u2_ver'] === 1),
                'avatarKey'  => $row['u2_avatar'] ?: null,
            ],
        ],
        'createdAt'      => !empty($row['created_at']) ? date('c', strtotime($row['created_at'])) : date('c'),
        'messages'       => $messages,
    ];
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input  = getJsonInput();
    $action = trim((string) ($input['action'] ?? ''));

    // Ensure sender is verified
    $vStmt = $conn->prepare("SELECT is_id_verified FROM user WHERE user_id = ? LIMIT 1");
    $vStmt->bind_param("i", $userId);
    $vStmt->execute();
    $vRow = $vStmt->get_result()->fetch_assoc();
    $vStmt->close();

    if (!$vRow || (int) $vRow['is_id_verified'] !== 1) {
        jsonError('Your account must be verified to use messaging.', 403);
    }

    if ($action === 'start') {
        $otherUserId = isset($input['otherUserId']) ? (int) $input['otherUserId'] : 0;
        $listingId   = isset($input['listingId']) && $input['listingId'] !== null && $input['listingId'] !== ''
            ? (int) $input['listingId']
            : null;

        if ($otherUserId <= 0 || $otherUserId === $userId) {
            jsonError('Invalid conversation recipient.', 422);
        }

        if ($listingId !== null) {
            $find = $conn->prepare("
                SELECT thread_id FROM chat_thread
                WHERE listing_id = ?
                  AND ((seeker_id = ? AND keeper_id = ?) OR (seeker_id = ? AND keeper_id = ?))
                LIMIT 1
            ");
            $find->bind_param("iiiii", $listingId, $userId, $otherUserId, $otherUserId, $userId);
        } else {
            $find = $conn->prepare("
                SELECT thread_id FROM chat_thread
                WHERE listing_id IS NULL
                  AND ((seeker_id = ? AND keeper_id = ?) OR (seeker_id = ? AND keeper_id = ?))
                LIMIT 1
            ");
            $find->bind_param("iiii", $userId, $otherUserId, $otherUserId, $userId);
        }

        $find->execute();
        $found = $find->get_result()->fetch_assoc();
        $find->close();

        if ($found) {
            $threadId = (int) $found['thread_id'];
        } else {
            if ($listingId !== null) {
                $ins = $conn->prepare("INSERT INTO chat_thread (listing_id, seeker_id, keeper_id) VALUES (?, ?, ?)");
                $ins->bind_param("iii", $listingId, $userId, $otherUserId);
            } else {
                $ins = $conn->prepare("INSERT INTO chat_thread (listing_id, seeker_id, keeper_id) VALUES (NULL, ?, ?)");
                $ins->bind_param("ii", $userId, $otherUserId);
            }

            if (!$ins || !$ins->execute()) {
                $err = $ins ? $ins->error : $conn->error;
                if ($ins) $ins->close();
                jsonError('Failed to start conversation: ' . $err, 500);
            }
            $threadId = (int) $ins->insert_id;
            $ins->close();
        }

        $thread = buildThreadPayload($conn, $threadId);
        jsonSuccess(['thread' => $thread, 'threadId' => $threadId]);
    }

    if ($action === 'send') {
        $threadId = isset($input['threadId']) ? (int) $input['threadId'] : 0;
        $text     = trim((string) ($input['text'] ?? ''));

        if ($threadId <= 0 || $text === '') {
            jsonError('Message cannot be empty.', 422);
        }

        $chk = $conn->prepare("
            SELECT 
                ct.seeker_id, ct.keeper_id, ct.last_notified_at,
                l.title AS listing_title,
                u1.email AS u1_email, u1.first_name AS u1_first, u1.last_name AS u1_last, u1.username AS u1_user,
                u2.email AS u2_email, u2.first_name AS u2_first, u2.last_name AS u2_last, u2.username AS u2_user
            FROM chat_thread ct
            LEFT JOIN listing l ON ct.listing_id = l.listing_id
            JOIN user u1 ON ct.seeker_id = u1.user_id
            JOIN user u2 ON ct.keeper_id = u2.user_id
            WHERE ct.thread_id = ? AND (ct.seeker_id = ? OR ct.keeper_id = ?)
            LIMIT 1
        ");
        $chk->bind_param("iii", $threadId, $userId, $userId);
        $chk->execute();
        $threadInfo = $chk->get_result()->fetch_assoc();
        $chk->close();

        if (!$threadInfo) {
            jsonError('Conversation not found.', 404);
        }

        $ins = $conn->prepare("INSERT INTO chat_message (thread_id, sender_id, message_text, is_read) VALUES (?, ?, ?, 0)");
        $ins->bind_param("iis", $threadId, $userId, $text);
        if (!$ins->execute()) {
            $ins->close();
            jsonError('Failed to send message.', 500);
        }
        $msgId = (int) $ins->insert_id;
        $ins->close();

        // Send Brevo email notification with 15-minute cooldown per thread
        if (function_exists('sendNewMessageNotification')) {
            $isU1Sender     = ((int) $threadInfo['seeker_id'] === $userId);
            $senderName     = $isU1Sender
                ? (trim($threadInfo['u1_first'] . ' ' . $threadInfo['u1_last']) ?: $threadInfo['u1_user'])
                : (trim($threadInfo['u2_first'] . ' ' . $threadInfo['u2_last']) ?: $threadInfo['u2_user']);
            $recipientEmail = $isU1Sender ? $threadInfo['u2_email'] : $threadInfo['u1_email'];
            $recipientName  = $isU1Sender
                ? (trim($threadInfo['u2_first'] . ' ' . $threadInfo['u2_last']) ?: $threadInfo['u2_user'])
                : (trim($threadInfo['u1_first'] . ' ' . $threadInfo['u1_last']) ?: $threadInfo['u1_user']);
            $topicTitle     = !empty($threadInfo['listing_title'])
                ? $threadInfo['listing_title']
                : 'Beestie Roommate Match';

            $lastNotified = !empty($threadInfo['last_notified_at']) ? strtotime($threadInfo['last_notified_at']) : 0;
            if ((time() - $lastNotified) >= 900) {
                $sent = sendNewMessageNotification(
                    $recipientEmail,
                    $recipientName,
                    $senderName,
                    $topicTitle,
                    $text,
                    $threadId
                );
                if ($sent) {
                    $updN = $conn->prepare("UPDATE chat_thread SET last_notified_at = NOW() WHERE thread_id = ?");
                    if ($updN) {
                        $updN->bind_param("i", $threadId);
                        $updN->execute();
                        $updN->close();
                    }
                }
            }
        }

        jsonSuccess([
            'message' => [
                'id'       => $msgId,
                'senderId' => $userId,
                'text'     => $text,
                'sentAt'   => date('c'),
                'isRead'   => true,
            ],
        ]);
    }

    if ($action === 'read') {
        $threadId = isset($input['threadId']) ? (int) $input['threadId'] : 0;
        if ($threadId > 0) {
            $upd = $conn->prepare("UPDATE chat_message SET is_read = 1 WHERE thread_id = ? AND sender_id != ? AND is_read = 0");
            $upd->bind_param("ii", $threadId, $userId);
            $upd->execute();
            $upd->close();
        }
        jsonSuccess();
    }

    jsonError('Invalid action.', 422);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonError('Method not allowed.', 405);
}

$listStmt = $conn->prepare("
    SELECT thread_id
    FROM chat_thread
    WHERE seeker_id = ? OR keeper_id = ?
    ORDER BY thread_id DESC
");
if (!$listStmt) {
    jsonError('Failed to query conversations: ' . $conn->error, 500);
}
$listStmt->bind_param("ii", $userId, $userId);
$listStmt->execute();
$res = $listStmt->get_result();

$threads = [];
while ($r = $res->fetch_assoc()) {
    $payload = buildThreadPayload($conn, (int) $r['thread_id']);
    if ($payload !== null) {
        $threads[] = $payload;
    }
}
$listStmt->close();

jsonSuccess(['threads' => $threads]);