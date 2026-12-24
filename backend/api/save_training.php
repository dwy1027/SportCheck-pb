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

if (!isset($pdo)) {
    http_response_code(500);
    echo json_encode(["success" => false, "error" => "Error de conexión a la base de datos"]);
    exit;
}

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(["success" => false, "error" => "Datos no recibidos"]);
    exit;
}

if (!isset($data['date']) || !isset($data['durationMinutes']) || !isset($data['rpe'])) {
    http_response_code(400);
    echo json_encode(["success" => false, "error" => "Datos incompletos"]);
    exit;
}

$player_id = require_self_id($auth, (int)($data['playerId'] ?? 0));
$date = $data['date'];
$duration_minutes = (int)$data['durationMinutes'];
$rpe = (int)$data['rpe'];

if ($duration_minutes <= 0) {
    http_response_code(400);
    echo json_encode(["success" => false, "error" => "La duración debe ser mayor que 0"]);
    exit;
}

if ($rpe < 1 || $rpe > 10) {
    http_response_code(400);
    echo json_encode(["success" => false, "error" => "El RPE debe estar entre 1 y 10"]);
    exit;
}

$workload = $duration_minutes * $rpe;

try {
    $pdo->beginTransaction();

    // Comprobar si el día está marcado como descanso en la tabla wellness
    $stmtCheckRest = $pdo->prepare("SELECT rest_day FROM wellness WHERE user_id = ? AND date = ?");
    $stmtCheckRest->execute([$player_id, $date]);
    $wellness = $stmtCheckRest->fetch();
    if ($wellness && $wellness['rest_day'] == 1) {
        $pdo->rollBack();
        http_response_code(400);
        
        $today_str = date('Y-m-d');
        if ($date === $today_str) {
            $error_msg = "Debes desmarcar el día de descanso para poder registrar un entrenamiento hoy.";
        } else {
            $error_msg = "Ese día se marcó como día de descanso, por lo que no puedes registrar un entrenamiento.";
        }
        
        echo json_encode(["success" => false, "error" => $error_msg]);
        exit;
    }

    $stmtSession = $pdo->prepare("
        INSERT INTO trainingsession (team_id, created_by, date, duration_minutes, session_type)
        VALUES (NULL, ?, ?, ?, 'individual')
    ");
    $stmtSession->execute([$player_id, $date, $duration_minutes]);

    $session_id = $pdo->lastInsertId();

    $stmtPlayerSession = $pdo->prepare("
        INSERT INTO playersession (session_id, user_id, perceived_rpe, workload)
        VALUES (?, ?, ?, ?)
    ");
    $stmtPlayerSession->execute([$session_id, $player_id, $rpe, $workload]);

    $pdo->commit();

    echo json_encode([
        "success" => true,
        "message" => "Entrenamiento guardado correctamente",
        "training" => [
            "session_id" => $session_id,
            "date" => $date,
            "duration_minutes" => $duration_minutes,
            "rpe" => $rpe,
            "workload" => $workload
        ]
    ]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(500);
    echo json_encode([
        "success" => false,
        "error" => "Error en la base de datos"
    ]);
}
?>