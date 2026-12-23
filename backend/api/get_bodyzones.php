<?php
require_once '../config/database.php';
require_once 'helpers/auth.php';

header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_auth($pdo);

try {
    $stmt = $pdo->prepare("SELECT body_zone_id, name FROM bodyzone");
    $stmt->execute();

    $data = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "data" => $data
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Error del servidor",
        "error" => "Error del servidor"
    ]);
}