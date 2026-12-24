<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Preflight CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../config/database.php";
// database.php crea $pdo (PDO), NO $conn (MySQLi)

// ── Leer body JSON ──────────────────────────────────────────────────────────
$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data["user_id"]) || !isset($data["status"])) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Faltan datos: user_id o status"
    ]);
    exit;
}

$user_id = intval($data["user_id"]);
$status  = trim($data["status"]);

// ── Validar user_id ─────────────────────────────────────────────────────────
if ($user_id <= 0) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "user_id no válido: " . $data["user_id"]
    ]);
    exit;
}

// ── Validar status ──────────────────────────────────────────────────────────
$valid_statuses = ["fit", "injured", "inactive"];
if (!in_array($status, $valid_statuses)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Estado no válido: " . $status
    ]);
    exit;
}

try {
    // ── Verificar que el usuario existe ────────────────────────────────────
    $check = $pdo->prepare("SELECT user_id FROM user WHERE user_id = :user_id");
    $check->execute([":user_id" => $user_id]);

    if ($check->rowCount() === 0) {
        http_response_code(404);
        echo json_encode([
            "success" => false,
            "message" => "Usuario no encontrado con id: " . $user_id
        ]);
        exit;
    }

    // ── INSERT … ON DUPLICATE KEY UPDATE ───────────────────────────────────
    $sql = "INSERT INTO playerstatus (user_id, status)
            VALUES (:user_id, :status)
            ON DUPLICATE KEY UPDATE
                status     = VALUES(status),
                updated_at = CURRENT_TIMESTAMP";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ":user_id" => $user_id,
        ":status"  => $status
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Estado actualizado correctamente",
        "status"  => $status
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Error de base de datos: " . $e->getMessage()
    ]);
}
?>