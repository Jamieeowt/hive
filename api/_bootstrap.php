<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../db_connect.php';
require_once __DIR__ . '/../r2_storage.php';
require_once __DIR__ . '/../beestie_access.php';

if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

function jsonSuccess(array $data = [], int $status = 200): void {
    http_response_code($status);
    echo json_encode(array_merge(['ok' => true], $data));
    exit();
}

function jsonError(string $message, int $status = 400): void {
    http_response_code($status);
    echo json_encode(['ok' => false, 'error' => $message]);
    exit();
}

function getJsonInput(): array {
    $raw = file_get_contents('php://input');
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function requireAuth(): array {
    if (!isset($_SESSION['user_id'])) {
        jsonError('Authentication required.', 401);
    }
    return [
        'user_id'   => (int) $_SESSION['user_id'],
        'user_code' => (int) ($_SESSION['user_code'] ?? 0),
    ];
}

function formatUserForFrontend(mysqli $conn, array $row): array {
    $userId   = (int) $row['user_id'];
    $userCode = (int) $row['user_code'];
    $role     = ($userCode === 2) ? 'keeper' : (($userCode === 3) ? 'admin' : 'seeker');

    // Check if Keeper has at least one active 'Sharer' listing
    $hasSharerListing = false;
    if ($role === 'keeper') {
        $stmt = $conn->prepare("SELECT 1 FROM listing WHERE keeper_id = ? AND purpose = 'Sharer' AND status = 'Available' LIMIT 1");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $hasSharerListing = (bool) $stmt->get_result()->fetch_row();
        $stmt->close();
    }

    return [
        'id'                  => $userId,
        'username'            => $row['username'],
        'email'               => $row['email'],
        'firstName'           => $row['first_name'],
        'lastName'            => $row['last_name'],
        'contactNo'           => $row['contact_no'],
        'sex'                 => $row['sex'],
        'role'                => $role,
        'isVerified'          => ((int) $row['is_id_verified'] === 1),
        'hasUploadedDocument' => !empty($row['id_document_url']),
        'hasSharerListing'    => $hasSharerListing,
    ];
}