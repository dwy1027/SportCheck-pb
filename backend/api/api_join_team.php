<?php
// ============================================================
// api_join_team.php — Unirse a un equipo por código de acceso
// POST body JSON: { user_id, access_code }
// GET  ?user_id=X             → Equipos a los que pertenece el jugador
// DELETE ?user_id=X&team_id=Y → Abandonar un equipo
// ============================================================
require_once '../config/database.php';
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
header('Content-Type: application/json; charset=utf-8');

function respond(int $code, array $body): void {
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    // ── GET: equipos a los que pertenece el jugador ───────────
    case 'GET':
        $user_id = intval($_GET['user_id'] ?? 0);
        if ($user_id === 0) respond(400, ['success' => false, 'message' => 'Falta user_id']);

        try {
            $stmt = $pdo->prepare("
                SELECT
                    t.team_id       AS id,
                    t.name,
                    t.access_code,
                    u.name          AS coach_name,
                    tm.joined_at
                FROM `teammembership` tm
                JOIN `team` t  ON t.team_id  = tm.team_id
                JOIN `user` u  ON u.user_id  = t.coach_id
                WHERE tm.user_id = :user_id
                ORDER BY tm.joined_at DESC
            ");
            $stmt->execute([':user_id' => $user_id]);
            respond(200, ['success' => true, 'data' => $stmt->fetchAll()]);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()]);
        }
        break;

    // ── POST: unirse a un equipo por código de acceso ─────────
    // Body: { user_id, access_code }
    case 'POST':
        $data        = json_decode(file_get_contents('php://input'), true);
        $user_id     = intval(trim($data['user_id']     ?? 0));
        $access_code = strtoupper(trim($data['access_code'] ?? ''));

        if ($user_id === 0 || empty($access_code))
            respond(400, ['success' => false, 'message' => 'Faltan user_id o access_code']);

        if (!preg_match('/^[A-Z0-9]{6}$/', $access_code))
            respond(400, ['success' => false, 'message' => 'El código debe tener exactamente 6 caracteres alfanuméricos']);

        try {
            // 1. Buscar el equipo por código de acceso
            $team = $pdo->prepare("SELECT team_id, name, coach_id FROM `team` WHERE access_code = :code LIMIT 1");
            $team->execute([':code' => $access_code]);
            $teamData = $team->fetch();

            if (!$teamData)
                respond(404, ['success' => false, 'message' => 'Código de acceso incorrecto. Verifica el código con tu entrenador.']);

            // 2. Verificar que el jugador no sea el propio entrenador
            if ($teamData['coach_id'] === $user_id)
                respond(400, ['success' => false, 'message' => 'El entrenador no puede unirse a su propio equipo como jugador.']);

            // 3. Verificar que no esté ya en el equipo
            $exists = $pdo->prepare("SELECT 1 FROM `teammembership` WHERE user_id = :uid AND team_id = :tid LIMIT 1");
            $exists->execute([':uid' => $user_id, ':tid' => $teamData['team_id']]);
            if ($exists->fetchColumn())
                respond(409, ['success' => false, 'message' => 'Ya eres miembro de este equipo.']);

            // 4. Insertar en teammembership
            $pdo->prepare("INSERT INTO `teammembership` (user_id, team_id) VALUES (:uid, :tid)")
                ->execute([':uid' => $user_id, ':tid' => $teamData['team_id']]);

            // 5. Obtener nombre del entrenador para la respuesta
            $coach = $pdo->prepare("SELECT name FROM `user` WHERE user_id = :id LIMIT 1");
            $coach->execute([':id' => $teamData['coach_id']]);
            $coachName = $coach->fetchColumn() ?: 'Entrenador';

            respond(201, [
                'success' => true,
                'message' => "Te has unido a {$teamData['name']} correctamente.",
                'team'    => [
                    'id'         => (int) $teamData['team_id'],
                    'name'       => $teamData['name'],
                    'coach_name' => $coachName,
                    'joined_at'  => date('Y-m-d H:i:s'),
                ],
            ]);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()]);
        }
        break;

    // ── DELETE: abandonar un equipo ───────────────────────────
    case 'DELETE':
        $user_id = intval($_GET['user_id'] ?? 0);
        $team_id = intval($_GET['team_id'] ?? 0);

        if ($user_id === 0 || $team_id === 0)
            respond(400, ['success' => false, 'message' => 'Faltan user_id y team_id']);

        try {
            $stmt = $pdo->prepare("DELETE FROM `teammembership` WHERE user_id = :uid AND team_id = :tid");
            $stmt->execute([':uid' => $user_id, ':tid' => $team_id]);

            if ($stmt->rowCount() === 0)
                respond(404, ['success' => false, 'message' => 'No eres miembro de este equipo.']);

            respond(200, ['success' => true, 'message' => 'Has abandonado el equipo.']);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()]);
        }
        break;

    default:
        respond(405, ['success' => false, 'message' => 'Método no permitido']);
}
?>
