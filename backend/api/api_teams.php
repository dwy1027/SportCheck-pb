<?php
// ============================================================
// api_teams.php — API REST para Gestión de Equipos
// Tablas reales de sportcheck_db: `team` y `teammembership`
// ============================================================
require_once '../config/database.php';

// Permitir DELETE además de los métodos ya declarados en database.php
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");

// Interceptar preflight CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

header('Content-Type: application/json; charset=utf-8');

// ── Helper: respuesta rápida ─────────────────────────────────
function respond(int $code, array $body): void {
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

// ── Helper: generar código de acceso único (6 chars) ─────────
function generateAccessCode(PDO $pdo): string {
    do {
        // 6 caracteres alfanuméricos en mayúsculas (ej: A3K9FX)
        $code = strtoupper(substr(bin2hex(random_bytes(4)), 0, 6));
        $stmt = $pdo->prepare("SELECT 1 FROM `team` WHERE access_code = ? LIMIT 1");
        $stmt->execute([$code]);
    } while ($stmt->fetchColumn()); // Repetir si hay colisión (probabilidad ~0)

    return $code;
}

// ── Router principal ─────────────────────────────────────────
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {

    // ──────────────────────────────────────────────────────────
    // GET /api/api_teams.php?coach_id=X
    // Devuelve los equipos del entrenador con el nº de jugadores
    // ──────────────────────────────────────────────────────────
    case 'GET':
        if (empty($_GET['coach_id'])) {
            respond(400, ['success' => false, 'message' => 'Falta el parámetro: coach_id']);
        }

        $coach_id = intval($_GET['coach_id']);

        try {
            $stmt = $pdo->prepare("
                SELECT
                    t.team_id   AS id,
                    t.name,
                    t.access_code,
                    t.coach_id,
                    COUNT(tm.membership_id) AS player_count
                FROM `team` t
                LEFT JOIN `teammembership` tm ON tm.team_id = t.team_id
                WHERE t.coach_id = :coach_id
                GROUP BY t.team_id
                ORDER BY t.team_id DESC
            ");
            $stmt->execute([':coach_id' => $coach_id]);
            $teams = $stmt->fetchAll();

            respond(200, ['success' => true, 'data' => $teams]);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()]);
        }
        break;

    // ──────────────────────────────────────────────────────────
    // POST /api/api_teams.php
    // Body JSON: { "name": "Juvenil A", "coach_id": 1 }
    // Crea un equipo nuevo con código de acceso aleatorio
    // ──────────────────────────────────────────────────────────
    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);

        $name     = trim($data['name']      ?? '');
        $coach_id = intval($data['coach_id'] ?? 0);

        if (empty($name) || $coach_id === 0) {
            respond(400, ['success' => false, 'message' => 'Faltan campos obligatorios: name, coach_id']);
        }

        if (mb_strlen($name) > 100) {
            respond(400, ['success' => false, 'message' => 'El nombre no puede superar los 100 caracteres']);
        }

        try {
            $access_code = generateAccessCode($pdo);

            $stmt = $pdo->prepare("
                INSERT INTO `team` (name, access_code, coach_id)
                VALUES (:name, :access_code, :coach_id)
            ");
            $stmt->execute([
                ':name'        => $name,
                ':access_code' => $access_code,
                ':coach_id'    => $coach_id,
            ]);

            $new_id = $pdo->lastInsertId();

            respond(201, [
                'success' => true,
                'message' => 'Equipo creado correctamente.',
                'data'    => [
                    'id'           => (int) $new_id,
                    'name'         => $name,
                    'access_code'  => $access_code,
                    'coach_id'     => $coach_id,
                    'player_count' => 0,
                ],
            ]);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()]);
        }
        break;

    // ──────────────────────────────────────────────────────────
    // DELETE /api/api_teams.php?id=X&coach_id=Y
    // Elimina el equipo solo si pertenece al entrenador
    // ──────────────────────────────────────────────────────────
    case 'DELETE':
        $id       = intval($_GET['id']       ?? 0);
        $coach_id = intval($_GET['coach_id'] ?? 0);

        if ($id === 0 || $coach_id === 0) {
            respond(400, ['success' => false, 'message' => 'Faltan parámetros: id, coach_id']);
        }

        try {
            // Verificar que el equipo pertenece al entrenador antes de borrar
            $check = $pdo->prepare("
                SELECT 1 FROM `team`
                WHERE team_id = :id AND coach_id = :coach_id
                LIMIT 1
            ");
            $check->execute([':id' => $id, ':coach_id' => $coach_id]);

            if (!$check->fetchColumn()) {
                respond(403, ['success' => false, 'message' => 'Equipo no encontrado o sin permiso.']);
            }

            $stmt = $pdo->prepare("DELETE FROM `team` WHERE team_id = :id");
            $stmt->execute([':id' => $id]);

            respond(200, ['success' => true, 'message' => 'Equipo eliminado correctamente.']);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()]);
        }
        break;

    // ──────────────────────────────────────────────────────────
    // PUT /api/api_teams.php
    // Body JSON: { "id": X, "name": "Nou nom", "coach_id": Y }
    // Edita el nom d'un equip (verificant que pertany al coach)
    // ──────────────────────────────────────────────────────────
    case 'PUT':
        $data     = json_decode(file_get_contents('php://input'), true);
        $id       = intval($data['id']       ?? 0);
        $coach_id = intval($data['coach_id'] ?? 0);
        $name     = trim($data['name']       ?? '');

        if ($id === 0 || $coach_id === 0 || empty($name))
            respond(400, ['success' => false, 'message' => 'Faltan campos: id, coach_id, name']);

        if (mb_strlen($name) > 100)
            respond(400, ['success' => false, 'message' => 'El nombre no puede superar los 100 caracteres']);

        try {
            // Verificar que pertany al coach
            $check = $pdo->prepare("SELECT 1 FROM `team` WHERE team_id = :id AND coach_id = :coach_id LIMIT 1");
            $check->execute([':id' => $id, ':coach_id' => $coach_id]);
            if (!$check->fetchColumn())
                respond(403, ['success' => false, 'message' => 'Equipo no encontrado o sin permiso.']);

            $stmt = $pdo->prepare("UPDATE `team` SET name = :name WHERE team_id = :id");
            $stmt->execute([':name' => $name, ':id' => $id]);

            respond(200, ['success' => true, 'message' => 'Nombre actualizado correctamente.', 'name' => $name]);

        } catch (\PDOException $e) {
            respond(500, ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()]);
        }
        break;

    // ──────────────────────────────────────────────────────────
    // Método no soportado
    // ──────────────────────────────────────────────────────────
    default:
        respond(405, ['success' => false, 'message' => 'Método HTTP no permitido.']);
        break;
}
?>
