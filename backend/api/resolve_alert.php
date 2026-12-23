<?php
require_once '../config/database.php';
require_once 'helpers/auth.php';
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$auth = require_auth($pdo);
$data = json_decode(file_get_contents("php://input"), true);
$alert_id = intval($data['alert_id'] ?? 0);
$role = $data['role'] ?? 'player';

if ($alert_id === 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Falta alert_id']);
    exit;
}

try {
    $alertStmt = $pdo->prepare("SELECT user_id FROM alert WHERE alert_id = ? LIMIT 1");
    $alertStmt->execute([$alert_id]);
    $alertUserId = $alertStmt->fetchColumn();
    if (!$alertUserId) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Alerta no encontrada']);
        exit;
    }

    if ($role === 'coach') {
        require_role($auth, 'coach');
        if (!coach_can_access_player($pdo, (int)$auth['user_id'], (int)$alertUserId)) {
            sportcheck_json_error(403, 'No tienes permiso para resolver esta alerta.');
        }
        $stmt = $pdo->prepare("UPDATE alert SET resolved_coach = 1 WHERE alert_id = ?");
    } else {
        if ((int)$alertUserId !== (int)$auth['user_id']) {
            sportcheck_json_error(403, 'No puedes resolver la alerta de otro usuario.');
        }
        $stmt = $pdo->prepare("UPDATE alert SET resolved = 1 WHERE alert_id = ?");
    }
    $stmt->execute([$alert_id]);
    
    echo json_encode(['success' => true, 'message' => 'Alerta resuelta']);
} catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Error BD']);
}
?>
