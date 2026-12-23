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

if (!isset($data['bodyZoneId'])) {
    http_response_code(400);
    echo json_encode(["success" => false, "error" => "Falta el ID de la zona muscular (bodyZoneId)"]);
    exit;
}

$user_id = require_self_id($auth, (int)($data['userId'] ?? 0));
$body_zone_id = (int)$data['bodyZoneId'];

try {
    //Obtener la molestia/dolor muscular del registro de wellness más reciente del jugador
    $stmtWellness = $pdo->prepare("
        SELECT muscle_soreness 
        FROM wellness 
        WHERE user_id = ? 
        ORDER BY date DESC 
        LIMIT 1
    ");
    $stmtWellness->execute([$user_id]);
    $wellness = $stmtWellness->fetch(PDO::FETCH_ASSOC);

    if ($wellness) {
        $pain_level = (int)$wellness['muscle_soreness'];
        // Ajustar al rango 1-10 para la tabla painreport
        if ($pain_level < 1) {
            $pain_level = 1;
        } elseif ($pain_level > 10) {
            $pain_level = 10;
        }
    } else {
        // Si no hay wellness previo, ajustar a 5
        $pain_level = 5;
    }

    // Insertar en la tabla painreport
    $stmtInsert = $pdo->prepare("
        INSERT INTO painreport (user_id, body_zone_id, pain_level, created_at) 
        VALUES (?, ?, ?, NOW())
    ");
    $stmtInsert->execute([$user_id, $body_zone_id, $pain_level]);

    echo json_encode([
        "success" => true,
        "message" => "Reporte de dolor guardado correctamente",
        "data" => [
            "user_id" => $user_id,
            "body_zone_id" => $body_zone_id,
            "pain_level" => $pain_level
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "error" => "Error en la base de datos"
    ]);
}
?>
