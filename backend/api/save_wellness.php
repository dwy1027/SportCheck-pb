<?php
require_once "../config/database.php";
require_once "helpers/alerts_helper.php";
require_once "helpers/auth.php";

header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$auth = require_auth($pdo);

// Leemos datos JSON enviados
$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(["error" => "Datos no recibidos"]);
    exit;
}

if (!isset($pdo)) {
    http_response_code(500);
    echo json_encode(["error" => "Error de conexión a la base de datos"]);
    exit;
}

// Verificamos datos recibidos
if (isset($data['sleepQuality']) && isset($data['fatigueLevel']) && isset($data['musclePain']) && isset($data['mood'])) {
    
    $player_id = require_self_id($auth, (int)($data['playerId'] ?? 0));
    $date = date('Y-m-d');
    $sleep_quality = (int)$data['sleepQuality'];
    $fatigue = (int)$data['fatigueLevel'];
    $muscle_soreness = (int)$data['musclePain'];
    $mood = (int)$data['mood'];

    try {
        // Usar prepared statements con PDO
        $stmt = $pdo->prepare("INSERT INTO wellness (user_id, date, sleep_quality, fatigue, muscle_soreness, mood) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$player_id, $date, $sleep_quality, $fatigue, $muscle_soreness, $mood]);
        
        // Trigger alerts check
        check_wellness_alerts($player_id, $pdo);
        
        echo json_encode(["success" => true, "message" => "Registro guardado correctamente"]);
    } catch (\PDOException $e) {
        http_response_code(500);
        // Enviamos el error real en formato JSON en vez de romper la respuesta
        echo json_encode(["success" => false, "error" => "Error en la base de datos"]);
    }
} else {
    http_response_code(400);
    echo json_encode(["error" => "Datos incompletos"]);
}
?>
