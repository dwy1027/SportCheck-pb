<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../config/database.php";
require_once "helpers/calculate_helper.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data["user_id"])) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "Falta el user_id"
    ]);
    exit;
}

$user_id = intval($data["user_id"]);

if ($user_id <= 0) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "message" => "user_id no válido"
    ]);
    exit;
}

$result = calculate_and_save_acwr_igr($user_id, $pdo);

if (!$result["success"]) {
    http_response_code(500);
}
echo json_encode($result);
?>
