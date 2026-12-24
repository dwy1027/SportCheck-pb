<?php
// ============================================================
// api_player_sessions.php — Sesiones de un jugador en un equipo
// GET ?user_id=X&team_id=Y
// Devuelve las sesiones colectivas del equipo con el RPE propio
// del jugador y la media del equipo para comparar
// ============================================================
require_once '../config/database.php';
require_once 'helpers/auth.php';
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
header('Content-Type: application/json; charset=utf-8');

$auth = require_auth($pdo);

function respond(int $code, array $body): void {
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET')
    respond(405, ['success' => false, 'message' => 'Método no permitido']);

$user_id = require_self_id($auth, intval($_GET['user_id'] ?? 0));
$team_id = intval($_GET['team_id'] ?? 0);

if ($team_id === 0)
    respond(400, ['success' => false, 'message' => 'Falta team_id']);

try {
    // ── Sesiones donde participó el jugador en este equipo ────
    $stmt = $pdo->prepare("
        SELECT
            ts.session_id                                       AS id,
            ts.date,
            ts.duration_minutes,
            ps.perceived_rpe                                    AS my_rpe,
            ps.workload                                         AS my_workload,
            COALESCE(
                (SELECT ROUND(AVG(ps2.perceived_rpe))
                 FROM `playersession` ps2
                 WHERE ps2.session_id = ts.session_id),
                ps.perceived_rpe
            )                                                   AS team_avg_rpe
        FROM `playersession` ps
        JOIN `trainingsession` ts ON ts.session_id = ps.session_id
        WHERE ps.user_id  = :user_id
          AND ts.team_id  = :team_id
          AND ts.session_type = 'collective'
        ORDER BY ts.date DESC
        LIMIT 25
    ");
    $stmt->execute([':user_id' => $user_id, ':team_id' => $team_id]);
    $sessions = $stmt->fetchAll();

    // ── Info básica del equipo para la cabecera ────────────────
    $teamStmt = $pdo->prepare("
        SELECT
            t.team_id   AS id,
            t.name,
            u.name      AS coach_name,
            tm.joined_at,
            DATEDIFF(NOW(), tm.joined_at) AS days_in_team
        FROM `team` t
        JOIN `user` u ON u.user_id = t.coach_id
        JOIN `teammembership` tm ON tm.team_id = t.team_id AND tm.user_id = :user_id
        WHERE t.team_id = :team_id
        LIMIT 1
    ");
    $teamStmt->execute([':user_id' => $user_id, ':team_id' => $team_id]);
    $team = $teamStmt->fetch();

    if (!$team)
        respond(404, ['success' => false, 'message' => 'Equipo no encontrado o no perteneces a él']);

    $team['days_in_team'] = (int)$team['days_in_team'];

    respond(200, [
        'success'  => true,
        'team'     => $team,
        'sessions' => $sessions,
    ]);

} catch (\PDOException $e) {
    respond(500, ['success' => false, 'message' => 'Error BD']);
}
?>
