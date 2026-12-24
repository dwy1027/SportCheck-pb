<?php
// ============================================================
// get_player_trainings.php — Entrenamientos individuales de un jugador
// GET ?user_id=X[&limit=N]
// Devuelve todos los entrenamientos individuales registrados por el jugador
// ============================================================
require_once '../config/database.php';
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
header('Content-Type: application/json; charset=utf-8');

function respond(int $code, array $body): void {
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $user_id = intval($_GET['user_id'] ?? 0);
        $limit   = min(intval($_GET['limit'] ?? 50), 100);

        if ($user_id === 0)
            respond(400, ['success' => false, 'message' => 'Falta user_id']);

        try {
            $stmt = $pdo->prepare("
                SELECT
                    ts.session_id       AS id,
                    ts.date,
                    ts.duration_minutes,
                    ps.perceived_rpe    AS rpe,
                    ps.workload
                FROM `trainingsession` ts
                JOIN `playersession` ps ON ps.session_id = ts.session_id
                WHERE ps.user_id       = :user_id
                  AND ts.session_type  = 'individual'
                ORDER BY ts.date DESC
                LIMIT :lim
            ");
            $stmt->bindValue(':user_id', $user_id, PDO::PARAM_INT);
            $stmt->bindValue(':lim',     $limit,   PDO::PARAM_INT);
            $stmt->execute();
            $rows = $stmt->fetchAll();

            respond(200, ['success' => true, 'data' => $rows]);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()]);
        }
        break;

    case 'DELETE':
        $session_id = intval($_GET['session_id'] ?? 0);
        $user_id    = intval($_GET['user_id']    ?? 0);

        if ($session_id === 0 || $user_id === 0)
            respond(400, ['success' => false, 'message' => 'Faltan session_id o user_id']);

        try {
            $stmtType = $pdo->prepare("SELECT session_type FROM trainingsession WHERE session_id = :sid");
            $stmtType->execute([':sid' => $session_id]);
            $type = $stmtType->fetchColumn();

            if (!$type) respond(404, ['success' => false, 'message' => 'Sesión no encontrada']);

            $pdo->beginTransaction();

            $stmtDel = $pdo->prepare("DELETE FROM playersession WHERE session_id = :sid AND user_id = :uid");
            $stmtDel->execute([':sid' => $session_id, ':uid' => $user_id]);

            if ($type === 'individual') {
                $stmtDelTs = $pdo->prepare("DELETE FROM trainingsession WHERE session_id = :sid");
                $stmtDelTs->execute([':sid' => $session_id]);
            }

            $pdo->commit();
            respond(200, ['success' => true, 'message' => 'Entrenamiento eliminado']);

        } catch (\PDOException $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            respond(500, ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()]);
        }
        break;

    case 'PUT':
        $data = json_decode(file_get_contents('php://input'), true);
        $session_id = intval($data['session_id'] ?? 0);
        $user_id    = intval($data['user_id'] ?? 0);
        $rpe        = intval($data['rpe'] ?? 0);
        
        $date       = trim($data['date'] ?? '');
        $duration   = intval($data['duration_minutes'] ?? 0);

        if ($session_id === 0 || $user_id === 0)
            respond(400, ['success' => false, 'message' => 'Faltan session_id o user_id']);
        if ($rpe < 1 || $rpe > 10)
            respond(400, ['success' => false, 'message' => 'RPE debe ser entre 1 y 10']);

        try {
            $stmtType = $pdo->prepare("SELECT session_type, duration_minutes FROM trainingsession WHERE session_id = :sid");
            $stmtType->execute([':sid' => $session_id]);
            $sessionInfo = $stmtType->fetch();

            if (!$sessionInfo) respond(404, ['success' => false, 'message' => 'Sesión no encontrada']);

            $type = $sessionInfo['session_type'];

            $pdo->beginTransaction();

            if ($type === 'individual') {
                if (empty($date) || $duration < 1) {
                    $pdo->rollBack();
                    respond(400, ['success' => false, 'message' => 'Faltan datos de fecha/duración para sesión individual']);
                }
                $stmtUpdTs = $pdo->prepare("UPDATE trainingsession SET date = :date, duration_minutes = :dur WHERE session_id = :sid");
                $stmtUpdTs->execute([':date' => $date, ':dur' => $duration, ':sid' => $session_id]);
                $final_duration = $duration;
            } else {
                $final_duration = (int)$sessionInfo['duration_minutes'];
            }

            $workload = $final_duration * $rpe;
            $stmtUpdPs = $pdo->prepare("UPDATE playersession SET perceived_rpe = :rpe, workload = :wl WHERE session_id = :sid AND user_id = :uid");
            $stmtUpdPs->execute([':rpe' => $rpe, ':wl' => $workload, ':sid' => $session_id, ':uid' => $user_id]);

            $pdo->commit();
            respond(200, ['success' => true, 'message' => 'Entrenamiento actualizado']);

        } catch (\PDOException $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            respond(500, ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()]);
        }
        break;

    default:
        respond(405, ['success' => false, 'message' => 'Método no permitido']);
}
?>
