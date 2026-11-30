<?php
function canAccessBeestie(mysqli $conn, int $user_id, int $user_code): bool {
    if ($user_code === 1) {
        return true; // All Seekers have access
    }
    if ($user_code === 2) {
        // Keepers with at least one active 'Sharer' listing have access
        $stmt = $conn->prepare("
            SELECT 1 FROM listing
            WHERE keeper_id = ?
              AND purpose = 'Sharer'
              AND status = 'Available'
            LIMIT 1
        ");
        $stmt->bind_param("i", $user_id);
        $stmt->execute();
        $has_sharer = (bool) $stmt->get_result()->fetch_row();
        $stmt->close();
        return $has_sharer;
    }
    return false;
}