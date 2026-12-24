<?php
// ============================================================
// api_sessions.php — Sessions col·lectives d'un equip
// GET    ?team_id=X              → Últimes sessions de l'equip
// POST   body JSON               → Crea sessió col·lectiva
// PUT    body JSON               → Edita una sessió
// DELETE ?session_id=X&coach_id=Y → Elimina una sessió
// ============================================================
require_once '../config/database.php';
require_once 'helpers/auth.php';
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
header('Content-Type: application/json; charset=utf-8');

$auth = require_auth($pdo);

function respond(int $code, array $body): void {
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    // ── GET: últimes sessions col·lectives d'un equip o detalls d'una sessió ─────────
    case 'GET':
        $session_id = intval($_GET['session_id'] ?? 0);
        if ($session_id > 0) {
            try {
                $stmt = $pdo->prepare("
                    SELECT
                        ts.session_id   AS id,
                        ts.date,
                        ts.duration_minutes,
                        ts.session_type,
                        u.name          AS created_by_name,
                        COALESCE(
                            (SELECT ROUND(AVG(ps.perceived_rpe))
                             FROM `playersession` ps
                             WHERE ps.session_id = ts.session_id
                             LIMIT 1),
                            5
                        ) AS estimated_rpe
                    FROM `trainingsession` ts
                    LEFT JOIN `user` u ON u.user_id = ts.created_by
                    WHERE ts.session_id = :session_id
                      AND ts.session_type = 'collective'
                    LIMIT 1
                ");
                $stmt->execute([':session_id' => $session_id]);
                $session = $stmt->fetch();
                if (!$session) {
                    respond(404, ['success' => false, 'message' => 'Sesión no encontrada']);
                }

                $ownerStmt = $pdo->prepare("SELECT team_id, created_by FROM trainingsession WHERE session_id = ? LIMIT 1");
                $ownerStmt->execute([$session_id]);
                $owner = $ownerStmt->fetch();
                $teamIdForSession = (int)($owner['team_id'] ?? 0);
                $createdBy = (int)($owner['created_by'] ?? 0);
                $isCoachOwner = in_array('coach', $auth['roles'], true) && $createdBy === (int)$auth['user_id'];
                $isTeamMember = false;
                if ($teamIdForSession > 0) {
                    $memberStmt = $pdo->prepare("SELECT 1 FROM teammembership WHERE team_id = ? AND user_id = ? LIMIT 1");
                    $memberStmt->execute([$teamIdForSession, (int)$auth['user_id']]);
                    $isTeamMember = (bool)$memberStmt->fetchColumn();
                    $isCoachOwner = $isCoachOwner || coach_owns_team($pdo, (int)$auth['user_id'], $teamIdForSession);
                }
                if (!$isCoachOwner && !$isTeamMember) {
                    respond(403, ['success' => false, 'message' => 'No tienes permiso para ver esta sesión']);
                }

                // Obtener IDs de jugadores asignados a esta sesión
                $playersStmt = $pdo->prepare("
                    SELECT user_id
                    FROM `playersession`
                    WHERE session_id = :session_id
                ");
                $playersStmt->execute([':session_id' => $session_id]);
                $player_ids = $playersStmt->fetchAll(\PDO::FETCH_COLUMN);

                respond(200, [
                    'success' => true,
                    'session' => $session,
                    'player_ids' => array_map('intval', $player_ids)
                ]);
            } catch (\PDOException $e) {
                respond(500, ['success' => false, 'message' => 'Error BD']);
            }
        }

        $team_id = intval($_GET['team_id'] ?? 0);
        if ($team_id === 0) respond(400, ['success' => false, 'message' => 'Falta team_id o session_id']);
        require_coach_owns_team($pdo, $auth, $team_id);

        try {
            $stmt = $pdo->prepare("
                SELECT
                    ts.session_id   AS id,
                    ts.date,
                    ts.duration_minutes,
                    ts.session_type,
                    u.name          AS created_by_name,
                    COALESCE(
                        (SELECT ROUND(AVG(ps.perceived_rpe))
                         FROM `playersession` ps
                         WHERE ps.session_id = ts.session_id
                         LIMIT 1),
                        5
                    ) AS estimated_rpe
                FROM `trainingsession` ts
                LEFT JOIN `user` u ON u.user_id = ts.created_by
                WHERE ts.team_id = :team_id
                  AND ts.session_type = 'collective'
                ORDER BY ts.date DESC
                LIMIT 20
            ");
            $stmt->execute([':team_id' => $team_id]);
            respond(200, ['success' => true, 'data' => $stmt->fetchAll()]);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD']);
        }
        break;

    // ── POST: crear sessió col·lectiva ────────────────────────
    // Body: { team_id, coach_id, date, duration_minutes, estimated_rpe, player_ids }
    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);

        $team_id          = intval($data['team_id']          ?? 0);
        $coach_id         = require_coach_id($auth, intval($data['coach_id'] ?? 0));
        $date             = trim($data['date']               ?? '');
        $duration_minutes = intval($data['duration_minutes'] ?? 0);
        $estimated_rpe    = intval($data['estimated_rpe']    ?? 5);
        $player_ids       = isset($data['player_ids']) && is_array($data['player_ids']) ? $data['player_ids'] : null;

        // Validación
        if ($team_id === 0)
            respond(400, ['success' => false, 'message' => 'Falta team_id']);
        require_coach_owns_team($pdo, $auth, $team_id);
        if (empty($date) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date))
            respond(400, ['success' => false, 'message' => 'Fecha inválida (formato YYYY-MM-DD)']);
        if ($duration_minutes < 1 || $duration_minutes > 300)
            respond(400, ['success' => false, 'message' => 'Duración debe ser entre 1 y 300 minutos']);
        if ($estimated_rpe < 1 || $estimated_rpe > 10)
            respond(400, ['success' => false, 'message' => 'El RPE debe ser entre 1 y 10']);
        if ($player_ids !== null && empty($player_ids))
            respond(400, ['success' => false, 'message' => 'Se debe seleccionar al menos un jugador']);

        try {
            // 1. Inserir la sessió
            $stmt = $pdo->prepare("
                INSERT INTO `trainingsession` (team_id, created_by, date, duration_minutes, session_type)
                VALUES (:team_id, :coach_id, :date, :duration_minutes, 'collective')
            ");
            $stmt->execute([
                ':team_id'          => $team_id,
                ':coach_id'         => $coach_id,
                ':date'             => $date,
                ':duration_minutes' => $duration_minutes,
            ]);
            $session_id = (int)$pdo->lastInsertId();

            // 2. Obtenir els jugadors corresponents
            if ($player_ids === null) {
                $members = $pdo->prepare("
                    SELECT tm.user_id
                    FROM `teammembership` tm
                    LEFT JOIN `playerstatus` ps ON ps.user_id = tm.user_id
                    WHERE tm.team_id = :team_id
                      AND (ps.status IS NULL OR ps.status = 'fit')
                ");
                $members->execute([':team_id' => $team_id]);
                $playerIds = $members->fetchAll(\PDO::FETCH_COLUMN);
            } else {
                $playerIds = array_map('intval', $player_ids);
            }

            // 3. Inserir playersession per cada jugador (RPE estimat del entrenador)
            if (!empty($playerIds)) {
                $insert = $pdo->prepare("
                    INSERT INTO `playersession` (session_id, user_id, perceived_rpe, workload)
                    VALUES (:session_id, :user_id, :rpe, :workload)
                ");
                foreach ($playerIds as $uid) {
                    $workload = $duration_minutes * $estimated_rpe;
                    $insert->execute([
                        ':session_id' => $session_id,
                        ':user_id'    => $uid,
                        ':rpe'        => $estimated_rpe,
                        ':workload'   => $workload,
                    ]);
                }
            }

            respond(201, [
                'success'    => true,
                'message'    => 'Sesión colectiva guardada para ' . count($playerIds) . ' jugadores.',
                'session_id' => $session_id,
                'players_updated' => count($playerIds),
            ]);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD']);
        }
        break;

    // ── PUT: editar una sessió ────────────────────────────────
    // Body: { session_id, coach_id, date, duration_minutes, estimated_rpe, player_ids }
    case 'PUT':
        $data             = json_decode(file_get_contents('php://input'), true);
        $session_id       = intval($data['session_id']       ?? 0);
        $coach_id         = require_coach_id($auth, intval($data['coach_id'] ?? 0));
        $date             = trim($data['date']               ?? '');
        $duration_minutes = intval($data['duration_minutes'] ?? 0);
        $estimated_rpe    = intval($data['estimated_rpe']    ?? 5);
        $player_ids       = isset($data['player_ids']) && is_array($data['player_ids']) ? $data['player_ids'] : null;

        if ($session_id === 0)
            respond(400, ['success' => false, 'message' => 'Falta session_id']);
        if (empty($date) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date))
            respond(400, ['success' => false, 'message' => 'Fecha inválida']);
        if ($duration_minutes < 1 || $duration_minutes > 300)
            respond(400, ['success' => false, 'message' => 'Duración entre 1 y 300 minutos']);
        if ($player_ids !== null && empty($player_ids))
            respond(400, ['success' => false, 'message' => 'Se debe seleccionar al menos un jugador']);

        try {
            // Verificar que la sessió pertany al coach i obtenir el team_id
            $check = $pdo->prepare("SELECT team_id FROM `trainingsession` WHERE session_id = :id AND created_by = :coach LIMIT 1");
            $check->execute([':id' => $session_id, ':coach' => $coach_id]);
            $team_id = $check->fetchColumn();
            if (!$team_id)
                respond(403, ['success' => false, 'message' => 'Sesión no encontrada o sin permiso.']);

            // Actualitzar la sessió
            $pdo->prepare("UPDATE `trainingsession` SET date = :date, duration_minutes = :dur WHERE session_id = :id")
                ->execute([':date' => $date, ':dur' => $duration_minutes, ':id' => $session_id]);

            // Determinar els target_player_ids
            if ($player_ids === null) {
                // Tots els jugadors actius de l'equip
                $members = $pdo->prepare("
                    SELECT tm.user_id
                    FROM `teammembership` tm
                    LEFT JOIN `playerstatus` ps ON ps.user_id = tm.user_id
                    WHERE tm.team_id = :team_id
                      AND (ps.status IS NULL OR ps.status = 'fit')
                ");
                $members->execute([':team_id' => $team_id]);
                $target_player_ids = $members->fetchAll(\PDO::FETCH_COLUMN);
            } else {
                $target_player_ids = array_map('intval', $player_ids);
            }

            // Obtenir els actuals assignats
            $currentStmt = $pdo->prepare("SELECT user_id FROM `playersession` WHERE session_id = :id");
            $currentStmt->execute([':id' => $session_id]);
            $current_player_ids = $currentStmt->fetchAll(\PDO::FETCH_COLUMN);

            // Eliminar jugadors desassignats
            $to_delete = array_diff($current_player_ids, $target_player_ids);
            if (!empty($to_delete)) {
                $inClause = implode(',', array_map('intval', $to_delete));
                $pdo->prepare("DELETE FROM `playersession` WHERE session_id = :id AND user_id IN ($inClause)")
                    ->execute([':id' => $session_id]);
            }

            // Afegir jugadors nous
            $to_insert = array_diff($target_player_ids, $current_player_ids);
            if (!empty($to_insert)) {
                $insertStmt = $pdo->prepare("
                    INSERT INTO `playersession` (session_id, user_id, perceived_rpe, workload)
                    VALUES (:session_id, :user_id, :rpe, :workload)
                ");
                foreach ($to_insert as $uid) {
                    $workload = $duration_minutes * $estimated_rpe;
                    $insertStmt->execute([
                        ':session_id' => $session_id,
                        ':user_id'    => $uid,
                        ':rpe'        => $estimated_rpe,
                        ':workload'   => $workload,
                    ]);
                }
            }

            // Actualitzar perceived_rpe i workload pels restants / target
            if (!empty($target_player_ids)) {
                $inClause = implode(',', array_map('intval', $target_player_ids));
                $pdo->prepare("
                    UPDATE `playersession`
                    SET perceived_rpe = :rpe, workload = :wl
                    WHERE session_id = :id AND user_id IN ($inClause)
                ")
                ->execute([
                    ':rpe' => $estimated_rpe,
                    ':wl'  => $duration_minutes * $estimated_rpe,
                    ':id'  => $session_id
                ]);
            }

            respond(200, ['success' => true, 'message' => 'Sesión actualizada correctamente.']);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD']);
        }
        break;

    // ── DELETE: eliminar una sessió ───────────────────────────
    case 'DELETE':
        $session_id = intval($_GET['session_id'] ?? 0);
        $coach_id   = require_coach_id($auth, intval($_GET['coach_id'] ?? 0));

        if ($session_id === 0)
            respond(400, ['success' => false, 'message' => 'Falta session_id']);

        try {
            $check = $pdo->prepare("SELECT 1 FROM `trainingsession` WHERE session_id = :id AND created_by = :coach LIMIT 1");
            $check->execute([':id' => $session_id, ':coach' => $coach_id]);
            if (!$check->fetchColumn())
                respond(403, ['success' => false, 'message' => 'Sesión no encontrada o sin permiso.']);

            // Eliminar registres de playersession primer (FK)
            $pdo->prepare("DELETE FROM `playersession` WHERE session_id = :id")->execute([':id' => $session_id]);
            // Eliminar la sessió
            $pdo->prepare("DELETE FROM `trainingsession` WHERE session_id = :id")->execute([':id' => $session_id]);

            respond(200, ['success' => true, 'message' => 'Sesión personalizada eliminada correctamente.']);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD']);
        }
        break;

    default:
        respond(405, ['success' => false, 'message' => 'Método no permitido']);
}
?>
