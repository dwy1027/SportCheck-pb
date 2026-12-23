<?php
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once "../config/database.php";
require_once "helpers/calculate_helper.php";
require_once "helpers/auth.php";

$auth = require_auth($pdo);
$data = json_decode(file_get_contents("php://input"), true);
$user_id = require_self_or_coach_of_player($pdo, $auth, intval($data["user_id"] ?? 0));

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
