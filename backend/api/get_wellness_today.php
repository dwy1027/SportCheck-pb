<?php
require_once "../config/database.php";

header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$user_id = $_GET['user_id'] ?? null;

if (!$user_id) {
    http_response_code(400);
    echo json_encode(["error" => "Falta user_id"]);
    exit;
}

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
    echo json_encode(["error" => $e->getMessage()]);
}