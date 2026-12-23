<?php
require_once '../config/database.php';
require_once 'helpers/auth.php';
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$auth = require_auth($pdo);
$user_id = require_self_id($auth, intval($_GET['user_id'] ?? 0));
$role = $_GET['role'] ?? 'player'; // 'player' or 'coach'
if ($role === 'coach') {
    require_role($auth, 'coach');
}

try {
    if ($role === 'coach') {
        // Obtener alertas de todos los jugadores en los equipos donde este usuario es entrenador
        $stmt = $pdo->prepare("
            SELECT a.*, u.name as player_name 
            FROM alert a
            JOIN user u ON a.user_id = u.user_id
            JOIN teammembership tm ON u.user_id = tm.user_id
            JOIN team t ON tm.team_id = t.team_id
            WHERE t.coach_id = ? AND a.resolved_coach = 0
            GROUP BY a.alert_id
            ORDER BY a.created_at DESC
        ");
        $stmt->execute([$user_id]);
    } else {
        // Jugador: Obtener sus propias alertas
        $stmt = $pdo->prepare("
            SELECT a.*, u.name as player_name 
            FROM alert a
            JOIN user u ON a.user_id = u.user_id
            WHERE a.user_id = ? AND a.resolved = 0
            ORDER BY a.created_at DESC
        ");
        $stmt->execute([$user_id]);
    }
    
    $alerts = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['success' => true, 'data' => $alerts]);

} catch (\PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Error BD']);
}
?>
