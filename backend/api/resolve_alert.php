<?php
require_once '../config/database.php';
header('Content-Type: application/json; charset=utf-8');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);
$alert_id = intval($data['alert_id'] ?? 0);
$role = $data['role'] ?? 'player';

if ($alert_id === 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Falta alert_id']);
    exit;
}

try {
    if ($role === 'coach') {
        $stmt = $pdo->prepare("UPDATE alert SET resolved_coach = 1 WHERE alert_id = ?");
    } else {
        $stmt = $pdo->prepare("UPDATE alert SET resolved = 1 WHERE alert_id = ?");
    }
    $stmt->execute([$alert_id]);
    
    echo json_encode(['success' => true, 'message' => 'Alerta resuelta']);
} catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Error BD: ' . $e->getMessage()]);
}
?>
