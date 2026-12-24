<?php
require_once "../config/database.php";
require_once "helpers/auth.php";

header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$auth = require_auth($pdo);
$data = json_decode(file_get_contents("php://input"), true);
$user_id = require_self_id($auth, isset($data['userId']) ? (int)$data['userId'] : 0);
$date = isset($data['date']) ? trim($data['date']) : '';
$action = isset($data['action']) ? trim($data['action']) : ''; // 'mark' or 'unmark'

if (!$user_id || !$date || !in_array($action, ['mark', 'unmark'])) {
    http_response_code(400);
    echo json_encode(["success" => false, "error" => "Datos incompletos o acción inválida"]);
    exit;
}

try {
    $pdo->beginTransaction();

    // 1. Check if wellness exists
    $stmtWellness = $pdo->prepare("SELECT wellness_id, rest_day FROM wellness WHERE user_id = ? AND date = ?");
    $stmtWellness->execute([$user_id, $date]);
    $wellness = $stmtWellness->fetch();

    if (!$wellness) {
        $pdo->rollBack();
        http_response_code(400);
        echo json_encode(["success" => false, "error" => "Para marcar el día como descanso, primero debes rellenar tu Wellness de hoy."]);
        exit;
    }

    // 2. Check existing sessions for this date
    $stmt = $pdo->prepare("
        SELECT ts.session_id, ts.session_type 
        FROM trainingsession ts
        JOIN playersession ps ON ts.session_id = ps.session_id
        WHERE ps.user_id = ? AND ts.date = ?
    ");
    $stmt->execute([$user_id, $date]);
    $sessions = $stmt->fetchAll();

    $hasTraining = false;

    foreach ($sessions as $s) {
        if ($s['session_type'] === 'individual' || $s['session_type'] === 'team') {
            $hasTraining = true;
        }
    }

    if ($action === 'mark') {
        if ($hasTraining) {
            $pdo->rollBack();
            http_response_code(400);
            echo json_encode(["success" => false, "error" => "No puedes marcar el día de descanso ya que has realizado un entrenamiento."]);
            exit;
        }
        
        $pdo->prepare("UPDATE wellness SET rest_day = 1 WHERE wellness_id = ?")->execute([$wellness['wellness_id']]);
        
        $pdo->commit();
        echo json_encode(["success" => true, "isRestDay" => true, "message" => "Día de descanso marcado correctamente"]);
        
    } else { // unmark
        $pdo->prepare("UPDATE wellness SET rest_day = 0 WHERE wellness_id = ?")->execute([$wellness['wellness_id']]);
        
        $pdo->commit();
        echo json_encode(["success" => true, "isRestDay" => false, "message" => "Día de descanso desmarcado"]);
    }
} catch (Exception $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(500);
    echo json_encode(["success" => false, "error" => "Error interno"]);
}
?>
