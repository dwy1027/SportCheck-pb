<?php
// ============================================================
// api_team_players.php — Jugadors d'un equip
// GET    ?team_id=X               → Llista jugadors amb estat i IGR
// POST   body { team_id, coach_id, email } → Afegeix jugador per email
// DELETE ?team_id=X&player_id=Y   → Treu un jugador de l'equip
// ============================================================

require_once '../config/database.php';
require_once 'helpers/calculate_helper.php';
require_once 'helpers/auth.php';

header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

function respond(int $code, array $body): void
{
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

$auth = require_auth($pdo);

// Mapeja injury_risk (text) → color del semàfor IGR
function riskToIgr($risk): string
{
    if (is_numeric($risk)) {
        $val = (float)$risk;
        if ($val <= 0.5) return 'green';
        if ($val <= 0.75) return 'yellow';
        return 'red';
    }

    $r = strtolower(trim((string)$risk));
    if (str_contains($r, 'high') || str_contains($r, 'critical')) {
        return 'red';
    }
    if (str_contains($r, 'medium') || str_contains($r, 'moderate')) {
        return 'yellow';
    }
    return 'green';
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    // ── GET: jugadors de l'equip ──────────────────────────────
    case 'GET':
        $team_id = intval($_GET['team_id'] ?? 0);

        if ($team_id === 0) {
            respond(400, ['success' => false, 'message' => 'Falta team_id']);
        }
        require_coach_owns_team($pdo, $auth, $team_id);

        try {
            // Recalcular ACWR/IGR de todos los jugadores del equipo
            $stmtPlayers = $pdo->prepare("SELECT user_id FROM teammembership WHERE team_id = :team_id");
            $stmtPlayers->execute([':team_id' => $team_id]);
            $playerIds = $stmtPlayers->fetchAll(PDO::FETCH_COLUMN);

            foreach ($playerIds as $uid) {
                calculate_and_save_acwr_igr((int)$uid, $pdo);
            }

            $stmt = $pdo->prepare("
                SELECT
                    u.user_id                                    AS id,
                    u.name,
                    u.email,
                    u.profile_image,
                    COALESCE(ps.status,       'fit')            AS status,
                    COALESCE(ps.injury_risk,  'Low')            AS injury_risk,
                    COALESCE(ps.acwr,         0)                AS acwr,
                    DATEDIFF(NOW(), tm.joined_at)               AS days_in_team,
                    tm.joined_at,
                    -- Wellness entries registrades (per decidir si tenim >= 28 dies de dades)
                    (SELECT COUNT(*) FROM `wellness` w
                     WHERE w.user_id = u.user_id)               AS wellness_count
                FROM `teammembership` tm
                JOIN `user` u        ON u.user_id  = tm.user_id
                LEFT JOIN `playerstatus` ps ON ps.user_id = u.user_id
                WHERE tm.team_id = :team_id
                ORDER BY u.name ASC
            ");
            $stmt->execute([':team_id' => $team_id]);
            $players = $stmt->fetchAll();

            // Afegim el color IGR calculat
            foreach ($players as &$p) {
                $hasData = (int) $p['wellness_count'] >= 28;
                $p['has_igr_data'] = $hasData;
                $p['igr'] = $hasData ? riskToIgr($p['injury_risk']) : null;
                $p['days_in_team'] = (int) $p['days_in_team'];
                $p['wellness_count'] = (int) $p['wellness_count'];
            }
            unset($p);

            respond(200, ['success' => true, 'data' => $players]);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD']);
        }
        break;

    // ── POST: afegir jugador per email ────────────────────────
    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);

        $team_id  = intval($data['team_id'] ?? 0);
        $coach_id = require_coach_id($auth, intval($data['coach_id'] ?? 0));
        $email    = strtolower(trim($data['email'] ?? ''));

        if ($team_id === 0 || empty($email)) {
            respond(400, ['success' => false, 'message' => 'Faltan team_id o email']);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            respond(400, ['success' => false, 'message' => 'El correo no es válido']);
        }

        try {
            // 1. Verificar que aquest equip pertany a aquest entrenador
            $stmtTeam = $pdo->prepare("
                SELECT team_id, name
                FROM `team`
                WHERE team_id = :team_id AND coach_id = :coach_id
                LIMIT 1
            ");
            $stmtTeam->execute([
                ':team_id'  => $team_id,
                ':coach_id' => $coach_id
            ]);
            $team = $stmtTeam->fetch();

            if (!$team) {
                respond(403, ['success' => false, 'message' => 'No tienes permisos para modificar este equipo']);
            }

            // 2. Buscar usuari per email
            $stmtUser = $pdo->prepare("
                SELECT user_id, name, email, profile_image
                FROM `user`
                WHERE LOWER(email) = :email
                LIMIT 1
            ");
            $stmtUser->execute([':email' => $email]);
            $player = $stmtUser->fetch();

            if (!$player) {
                respond(404, ['success' => false, 'message' => 'No existe ningún usuario con este correo']);
            }

            $player_id = intval($player['user_id']);

            // 3. Evitar que el coach s'afegeixi a si mateix
            if ($player_id === $coach_id) {
                respond(400, ['success' => false, 'message' => 'No puedes añadirte a ti mismo como jugador']);
            }

            // 4. Comprovar que l'usuari té rol player
            $stmtRole = $pdo->prepare("
                SELECT 1
                FROM `user_role` ur
                JOIN `role` r ON r.id_role = ur.role_id
                WHERE ur.user_id = :user_id AND r.name = 'player'
                LIMIT 1
            ");
            $stmtRole->execute([':user_id' => $player_id]);

            if (!$stmtRole->fetchColumn()) {
                respond(400, ['success' => false, 'message' => 'Este usuario no tiene rol de jugador']);
            }

            // 5. Comprovar si ja està dins l'equip
            $stmtExists = $pdo->prepare("
                SELECT 1
                FROM `teammembership`
                WHERE user_id = :user_id AND team_id = :team_id
                LIMIT 1
            ");
            $stmtExists->execute([
                ':user_id' => $player_id,
                ':team_id' => $team_id
            ]);

            if ($stmtExists->fetchColumn()) {
                respond(409, ['success' => false, 'message' => 'Este jugador ya forma parte del equipo']);
            }

            // 6. Afegir jugador a l'equip
            $stmtInsert = $pdo->prepare("
                INSERT INTO `teammembership` (user_id, team_id)
                VALUES (:user_id, :team_id)
            ");
            $stmtInsert->execute([
                ':user_id' => $player_id,
                ':team_id' => $team_id
            ]);

            respond(201, [
                'success' => true,
                'message' => 'Jugador añadido correctamente',
                'data' => [
                    'id' => $player_id,
                    'name' => $player['name'],
                    'email' => $player['email'],
                    'profile_image' => $player['profile_image']
                ]
            ]);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD']);
        }
        break;

    // ── DELETE: treure jugador de l'equip ─────────────────────
    case 'DELETE':
        $team_id = intval($_GET['team_id'] ?? 0);
        $player_id = intval($_GET['player_id'] ?? 0);

        if ($team_id === 0 || $player_id === 0) {
            respond(400, ['success' => false, 'message' => 'Faltan team_id y player_id']);
        }
        require_coach_owns_team($pdo, $auth, $team_id);

        try {
            $stmt = $pdo->prepare("
                DELETE FROM `teammembership`
                WHERE team_id = :team_id AND user_id = :player_id
            ");
            $stmt->execute([
                ':team_id' => $team_id,
                ':player_id' => $player_id
            ]);

            if ($stmt->rowCount() === 0) {
                respond(404, ['success' => false, 'message' => 'Jugador no encontrado en este equipo']);
            }

            respond(200, ['success' => true, 'message' => 'Jugador eliminado del equipo']);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD']);
        }
        break;

    default:
        respond(405, ['success' => false, 'message' => 'Método no permitido']);
}
?>