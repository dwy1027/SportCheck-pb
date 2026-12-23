<?php

function sportcheck_json_error(int $code, string $message): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => false, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

function sportcheck_read_token(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? '';

    if ($header === '' && function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        foreach ($headers as $name => $value) {
            if (strcasecmp($name, 'Authorization') === 0) {
                $header = $value;
                break;
            }
        }
    }

    if (preg_match('/Bearer\s+(\S+)/i', $header, $matches)) {
        return $matches[1];
    }

    $fallback = $_SERVER['HTTP_X_API_TOKEN'] ?? '';
    if (is_string($fallback) && $fallback !== '') {
        return $fallback;
    }

    return null;
}

function require_auth(PDO $pdo): array
{
    $token = sportcheck_read_token();
    if ($token === null || $token === '') {
        sportcheck_json_error(401, 'No autorizado. Falta el token de autenticación.');
    }

    $stmt = $pdo->prepare('SELECT user_id, name, email, profile_image FROM user WHERE api_token = ? LIMIT 1');
    $stmt->execute([$token]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        sportcheck_json_error(401, 'No autorizado. Token inválido.');
    }

    $rolesStmt = $pdo->prepare(
        'SELECT r.name
         FROM role r
         JOIN user_role ur ON r.id_role = ur.role_id
         WHERE ur.user_id = ?'
    );
    $rolesStmt->execute([(int) $user['user_id']]);

    return [
        'user_id' => (int) $user['user_id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'profile_image' => $user['profile_image'],
        'roles' => $rolesStmt->fetchAll(PDO::FETCH_COLUMN),
    ];
}

function require_role(array $auth, string $role): void
{
    if (!in_array($role, $auth['roles'], true)) {
        sportcheck_json_error(403, 'No tienes permiso para esta operación.');
    }
}

function coach_can_access_player(PDO $pdo, int $coachId, int $playerId): bool
{
    $stmt = $pdo->prepare(
        'SELECT 1
         FROM teammembership tm
         JOIN team t ON t.team_id = tm.team_id
         WHERE tm.user_id = ? AND t.coach_id = ?
         LIMIT 1'
    );
    $stmt->execute([$playerId, $coachId]);
    return (bool) $stmt->fetchColumn();
}

function coach_owns_team(PDO $pdo, int $coachId, int $teamId): bool
{
    $stmt = $pdo->prepare('SELECT 1 FROM team WHERE team_id = ? AND coach_id = ? LIMIT 1');
    $stmt->execute([$teamId, $coachId]);
    return (bool) $stmt->fetchColumn();
}

function require_self_id(array $auth, int $requestedId): int
{
    if ($requestedId <= 0) {
        return (int) $auth['user_id'];
    }
    if ($requestedId !== (int) $auth['user_id']) {
        sportcheck_json_error(403, 'No puedes acceder a los datos de otro usuario.');
    }
    return $requestedId;
}

function require_self_or_coach_of_player(PDO $pdo, array $auth, int $playerId): int
{
    if ($playerId <= 0) {
        return (int) $auth['user_id'];
    }
    if ($playerId === (int) $auth['user_id']) {
        return $playerId;
    }
    if (in_array('coach', $auth['roles'], true) && coach_can_access_player($pdo, (int) $auth['user_id'], $playerId)) {
        return $playerId;
    }
    sportcheck_json_error(403, 'No tienes permiso para consultar este jugador.');
}

function require_coach_id(array $auth, int $requestedCoachId): int
{
    require_role($auth, 'coach');
    if ($requestedCoachId > 0 && $requestedCoachId !== (int) $auth['user_id']) {
        sportcheck_json_error(403, 'No puedes actuar en nombre de otro entrenador.');
    }
    return (int) $auth['user_id'];
}

function require_coach_owns_team(PDO $pdo, array $auth, int $teamId): void
{
    require_role($auth, 'coach');
    if ($teamId <= 0 || !coach_owns_team($pdo, (int) $auth['user_id'], $teamId)) {
        sportcheck_json_error(403, 'No tienes permiso para este equipo.');
    }
}
