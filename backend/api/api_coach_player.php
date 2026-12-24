<?php
// ============================================================
// api_coach_player.php — Detall d'un jugador (visió entrenador)
// GET ?player_id=X&team_id=Y
// Retorna: info bàsica, wellness últims 14 dies, sessions recents
// ============================================================
require_once '../config/database.php';
require_once 'helpers/calculate_helper.php';
require_once 'helpers/auth.php';
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
header('Content-Type: application/json; charset=utf-8');

$auth = require_auth($pdo);
require_role($auth, 'coach');

function respond(int $code, array $body): void {
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function riskToIgr($risk): string {
    if (is_numeric($risk)) {
        $val = (float)$risk;
        if ($val <= 0.5) return 'green';
        if ($val <= 0.75) return 'yellow';
        return 'red';
    }
    
    $r = strtolower(trim((string)$risk));
    if (str_contains($r, 'high') || str_contains($r, 'critical')) return 'red';
    if (str_contains($r, 'medium') || str_contains($r, 'moderate')) return 'yellow';
    return 'green';
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET')
    respond(405, ['success' => false, 'message' => 'Método no permitido']);

$player_id = intval($_GET['player_id'] ?? 0);
$team_id   = intval($_GET['team_id']   ?? 0);
if ($player_id === 0) respond(400, ['success' => false, 'message' => 'Falta player_id']);
if (!coach_can_access_player($pdo, (int)$auth['user_id'], $player_id)) {
    respond(403, ['success' => false, 'message' => 'No tienes permiso para consultar este jugador']);
}
if ($team_id > 0) {
    require_coach_owns_team($pdo, $auth, $team_id);
}

try {
    // Recalcular ACWR e IGR al consultar el detall
    calculate_and_save_acwr_igr($player_id, $pdo);

    // ── 1. Info bàsica + estat ────────────────────────────────
    $stmtUser = $pdo->prepare("
        SELECT
            u.user_id       AS id,
            u.name,
            u.email,
            u.profile_image,
            COALESCE(ps.status,       'fit')  AS status,
            COALESCE(ps.injury_risk,  'Low')  AS injury_risk,
            COALESCE(ps.acwr,         0)      AS acwr,
            COALESCE(ps.wellness,     0)      AS wellness_score,
            ps.updated_at                     AS status_updated_at,
            tm.joined_at,
            DATEDIFF(NOW(), tm.joined_at)     AS days_in_team,
            (SELECT COUNT(*) FROM `wellness` w WHERE w.user_id = u.user_id) AS wellness_count
        FROM `user` u
        LEFT JOIN `playerstatus`   ps ON ps.user_id  = u.user_id
        LEFT JOIN `teammembership` tm ON tm.user_id  = u.user_id
                                     AND ($team_id = 0 OR tm.team_id = :team_id)
        WHERE u.user_id = :player_id
        LIMIT 1
    ");
    $stmtUser->execute([':player_id' => $player_id, ':team_id' => $team_id ?: 0]);
    $player = $stmtUser->fetch();

    if (!$player) respond(404, ['success' => false, 'message' => 'Jugador no encontrado']);

    $hasIgrData = (int)$player['wellness_count'] >= 28;
    $player['has_igr_data']  = $hasIgrData;
    $player['igr']           = $hasIgrData ? riskToIgr($player['injury_risk']) : null;
    $player['days_in_team']  = (int)($player['days_in_team'] ?? 0);
    $player['wellness_count']= (int)$player['wellness_count'];

    // ── 2. Wellness últims 14 dies ────────────────────────────
    $stmtWellness = $pdo->prepare("
        SELECT
            date,
            sleep_quality,
            fatigue,
            muscle_soreness,
            mood,
            rest_day,
            ROUND((sleep_quality + (11 - fatigue) + (11 - muscle_soreness) + mood) / 4, 1) AS score
        FROM `wellness`
        WHERE user_id = :player_id
        ORDER BY date DESC
        LIMIT 14
    ");
    $stmtWellness->execute([':player_id' => $player_id]);
    $wellness = $stmtWellness->fetchAll();

    // ── 3. Sessions recents del jugador ───────────────────────
    $stmtSessions = $pdo->prepare("
        SELECT
            ts.date,
            ts.duration_minutes,
            ts.session_type,
            ps.perceived_rpe,
            ps.workload
        FROM `playersession` ps
        JOIN `trainingsession` ts ON ts.session_id = ps.session_id
        WHERE ps.user_id = :player_id
        ORDER BY ts.date DESC
        LIMIT 10
    ");
    $stmtSessions->execute([':player_id' => $player_id]);
    $sessions = $stmtSessions->fetchAll();

    // ── 4. Pain reports (molestias reportadas) ─────────────────
    $stmtPain = $pdo->prepare("
        SELECT
            pr.pain_report_id,
            pr.body_zone_id,
            bz.name AS body_zone_name,
            pr.pain_level,
            pr.created_at
        FROM `painreport` pr
        JOIN `bodyzone` bz ON bz.body_zone_id = pr.body_zone_id
        WHERE pr.user_id = :player_id
        ORDER BY pr.created_at DESC
    ");
    $stmtPain->execute([':player_id' => $player_id]);
    $pain_reports = $stmtPain->fetchAll();

    respond(200, [
        'success'      => true,
        'player'       => $player,
        'wellness'     => $wellness,
        'sessions'     => $sessions,
        'pain_reports' => $pain_reports,
    ]);

} catch (\PDOException $e) {
    respond(500, ['success' => false, 'message' => 'Error BD']);
}
?>
