<?php
require_once "../config/database.php";
require_once "helpers/auth.php";

header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$auth = require_auth($pdo);
$user_id = require_self_id($auth, isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0);
$date = isset($_GET['date']) ? trim($_GET['date']) : '';

if (!$user_id || !$date) {
    echo json_encode(["success" => false, "error" => "Faltan datos obligatorios"]);
    exit;
}

try {
    // Check if wellness has rest_day
    $stmtWellness = $pdo->prepare("SELECT rest_day FROM wellness WHERE user_id = ? AND date = ?");
    $stmtWellness->execute([$user_id, $date]);
    $wellness = $stmtWellness->fetch();
    
    $isRestDay = $wellness && $wellness['rest_day'] == 1;

    $stmt = $pdo->prepare("
        SELECT ts.session_type 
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

    echo json_encode([
        "success" => true,
        "isRestDay" => $isRestDay,
        "hasTraining" => $hasTraining
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "error" => "Error al comprobar el estado del día"]);
}
?>
