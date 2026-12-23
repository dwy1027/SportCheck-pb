<?php
require_once '../config/database.php';
require_once 'helpers/auth.php';

header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_auth($pdo);

// Leer JSON desde React (IMPORTANTE)
$raw_data = file_get_contents("php://input");
$data = json_decode($raw_data, true);

// Validación básica
if (!isset($data['zones']) || !is_array($data['zones']) || count($data['zones']) === 0) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Zones inválidas o vacías"
    ]);
    exit;
}

$zones = $data['zones'];

try {

    // Crear placeholders dinámicos (?, ?, ?)
    $placeholders = implode(',', array_fill(0, count($zones), '?'));

    $sql = "
        SELECT recommendation_id, body_zone_id, description, repetitions, advice, video_url
        FROM recommendation
        WHERE body_zone_id IN ($placeholders)
    ";

    $stmt = $pdo->prepare($sql);

    // Ejecutar con array directamente (PDO lo soporta)
    $stmt->execute($zones);

    $result = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "success" => true,
        "data" => $result
    ]);

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Error del servidor",
        "error" => "Error del servidor"
    ]);
}