<?php
require_once "../config/database.php";
require_once "helpers/auth.php";

header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$auth = require_auth($pdo);
$user_id = require_self_id($auth, (int)($_GET['user_id'] ?? 0));

$date = date('Y-m-d');

try {
    $stmt = $pdo->prepare("
        SELECT sleep_quality, fatigue, muscle_soreness, mood
        FROM wellness
        WHERE user_id = ? AND date = ?
        LIMIT 1
    ");
    $stmt->execute([$user_id, $date]);
    $result = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($result) {
        echo json_encode([
            "success" => true,
            "data" => $result
        ]);
    }
    else {
        echo json_encode([
            "success" => false
        ]);
    }

}
catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Error del servidor"]);
}