<?php
require_once __DIR__ . '/BaseApiTestHelper.php';

class ApiTeamPlayersTest extends BaseApiTestHelper
{
    private function getPdo()
    {
        $host = "localhost";
        $db_name = "sportcheck_db";
        $username = "root";
        $password = "";
        $charset = "utf8mb4";
        $dsn = "mysql:host=$host;dbname=$db_name;charset=$charset";
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];
        return new PDO($dsn, $username, $password, $options);
    }

    // ── GET Tests ─────────────────────────────────────────────

    public function testGetPlayersReturnsBadRequestWhenTeamIdMissing()
    {
        $url = $this->baseUrl . 'api_team_players.php';
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(400, $http_code);
        $this->assertFalse($json['success']);
        $this->assertEquals("Falta team_id", $json['message']);
    }

    public function testGetPlayersReturnsListSuccessfully()
    {
        $pdo = $this->getPdo();
        $unique = time() . '_' . rand(1000, 9999);

        // Crear coach y team
        $stmt = $pdo->prepare("INSERT INTO user (name, email, password_hash) VALUES (?, ?, ?)");
        $stmt->execute(["Coach $unique", "coach_$unique@example.com", "hash"]);
        $coachId = $pdo->lastInsertId();

        $accessCode = strtoupper(substr(md5($unique), 0, 6));
        $pdo->prepare("INSERT INTO team (name, access_code, coach_id) VALUES (?, ?, ?)")
            ->execute(["Team $unique", $accessCode, $coachId]);
        $teamId = $pdo->lastInsertId();

        // Crear jugador y unirlo
        $stmt->execute(["Player $unique", "player_$unique@example.com", "hash"]);
        $playerId = $pdo->lastInsertId();
        $pdo->prepare("INSERT INTO user_role (user_id, role_id) VALUES (?, 1)")->execute([$playerId]);
        $pdo->prepare("INSERT INTO teammembership (user_id, team_id) VALUES (?, ?)")->execute([$playerId, $teamId]);

        // GET jugadores
        $url = $this->baseUrl . "api_team_players.php?team_id=$teamId";
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(200, $http_code);
        $this->assertTrue($json['success']);
        $this->assertCount(1, $json['data']);
        $this->assertEquals("Player $unique", $json['data'][0]['name']);
    }

    // ── POST Tests ────────────────────────────────────────────

    public function testAddPlayerReturnsBadRequestWhenParamsInvalid()
    {
        // Campos vacíos
        $response = $this->makePostRequest('api_team_players.php', []);
        $this->assertEquals(400, $response['http_code']);
        $this->assertEquals("Faltan team_id, coach_id o email", $response['json']['message']);

        // Email inválido
        $response = $this->makePostRequest('api_team_players.php', [
            'team_id' => 1, 'coach_id' => 1, 'email' => 'not-an-email'
        ]);
        $this->assertEquals(400, $response['http_code']);
        $this->assertEquals("El correo no es válido", $response['json']['message']);
    }

    public function testAddPlayerReturnsForbiddenWhenNotCoachOfTeam()
    {
        $pdo = $this->getPdo();
        $unique = time() . '_' . rand(1000, 9999);

        // Crear coach real y coach atacante
        $stmt = $pdo->prepare("INSERT INTO user (name, email, password_hash) VALUES (?, ?, ?)");
        $stmt->execute(["Real Coach $unique", "real_$unique@example.com", "hash"]);
        $realCoachId = $pdo->lastInsertId();

        $stmt->execute(["Fake Coach $unique", "fake_$unique@example.com", "hash"]);
        $fakeCoachId = $pdo->lastInsertId();

        // Crear team con Real Coach
        $accessCode = strtoupper(substr(md5($unique), 0, 6));
        $pdo->prepare("INSERT INTO team (name, access_code, coach_id) VALUES (?, ?, ?)")
            ->execute(["Team $unique", $accessCode, $realCoachId]);
        $teamId = $pdo->lastInsertId();

        // Fake Coach intenta añadir un jugador a ese equipo
        $response = $this->makePostRequest('api_team_players.php', [
            'team_id' => $teamId,
            'coach_id' => $fakeCoachId,
            'email' => 'anybody@example.com'
        ]);
        $this->assertEquals(403, $response['http_code']);
        $this->assertEquals("No tienes permisos para modificar este equipo", $response['json']['message']);
    }

    public function testAddPlayerReturnsNotFoundWhenEmailDoesNotExist()
    {
        $pdo = $this->getPdo();
        $unique = time() . '_' . rand(1000, 9999);

        // Crear coach y team
        $stmt = $pdo->prepare("INSERT INTO user (name, email, password_hash) VALUES (?, ?, ?)");
        $stmt->execute(["Coach $unique", "coach_$unique@example.com", "hash"]);
        $coachId = $pdo->lastInsertId();

        $accessCode = strtoupper(substr(md5($unique), 0, 6));
        $pdo->prepare("INSERT INTO team (name, access_code, coach_id) VALUES (?, ?, ?)")
            ->execute(["Team $unique", $accessCode, $coachId]);
        $teamId = $pdo->lastInsertId();

        // Intentar añadir email inexistente
        $response = $this->makePostRequest('api_team_players.php', [
            'team_id' => $teamId,
            'coach_id' => $coachId,
            'email' => "notfound_$unique@example.com"
        ]);
        $this->assertEquals(404, $response['http_code']);
        $this->assertEquals("No existe ningún usuario con este correo", $response['json']['message']);
    }

    public function testAddPlayerReturnsBadRequestWhenAddingSelf()
    {
        $pdo = $this->getPdo();
        $unique = time() . '_' . rand(1000, 9999);

        // Crear coach y team
        $stmt = $pdo->prepare("INSERT INTO user (name, email, password_hash) VALUES (?, ?, ?)");
        $stmt->execute(["Coach $unique", "coach_$unique@example.com", "hash"]);
        $coachId = $pdo->lastInsertId();

        $accessCode = strtoupper(substr(md5($unique), 0, 6));
        $pdo->prepare("INSERT INTO team (name, access_code, coach_id) VALUES (?, ?, ?)")
            ->execute(["Team $unique", $accessCode, $coachId]);
        $teamId = $pdo->lastInsertId();

        // Añadir a sí mismo
        $response = $this->makePostRequest('api_team_players.php', [
            'team_id' => $teamId,
            'coach_id' => $coachId,
            'email' => "coach_$unique@example.com"
        ]);
        $this->assertEquals(400, $response['http_code']);
        $this->assertEquals("No puedes añadirte a ti mismo como jugador", $response['json']['message']);
    }

    public function testAddPlayerReturnsBadRequestWhenUserIsNotPlayer()
    {
        $pdo = $this->getPdo();
        $unique = time() . '_' . rand(1000, 9999);

        // Crear coach, team y otro usuario con rol coach (sin rol player)
        $stmt = $pdo->prepare("INSERT INTO user (name, email, password_hash) VALUES (?, ?, ?)");
        $stmt->execute(["Coach $unique", "coach_$unique@example.com", "hash"]);
        $coachId = $pdo->lastInsertId();

        $accessCode = strtoupper(substr(md5($unique), 0, 6));
        $pdo->prepare("INSERT INTO team (name, access_code, coach_id) VALUES (?, ?, ?)")
            ->execute(["Team $unique", $accessCode, $coachId]);
        $teamId = $pdo->lastInsertId();

        // Otro coach
        $stmt->execute(["Other Coach $unique", "other_$unique@example.com", "hash"]);
        $otherCoachId = $pdo->lastInsertId();
        $pdo->prepare("INSERT INTO user_role (user_id, role_id) VALUES (?, 2)")->execute([$otherCoachId]); // Rol coach

        // Añadir usuario que no es player
        $response = $this->makePostRequest('api_team_players.php', [
            'team_id' => $teamId,
            'coach_id' => $coachId,
            'email' => "other_$unique@example.com"
        ]);
        $this->assertEquals(400, $response['http_code']);
        $this->assertEquals("Este usuario no tiene rol de jugador", $response['json']['message']);
    }

    public function testAddPlayerReturnsConflictWhenAlreadyInTeam()
    {
        $pdo = $this->getPdo();
        $unique = time() . '_' . rand(1000, 9999);

        // Crear coach, team y jugador
        $stmt = $pdo->prepare("INSERT INTO user (name, email, password_hash) VALUES (?, ?, ?)");
        $stmt->execute(["Coach $unique", "coach_$unique@example.com", "hash"]);
        $coachId = $pdo->lastInsertId();

        $accessCode = strtoupper(substr(md5($unique), 0, 6));
        $pdo->prepare("INSERT INTO team (name, access_code, coach_id) VALUES (?, ?, ?)")
            ->execute(["Team $unique", $accessCode, $coachId]);
        $teamId = $pdo->lastInsertId();

        $stmt->execute(["Player $unique", "player_$unique@example.com", "hash"]);
        $playerId = $pdo->lastInsertId();
        $pdo->prepare("INSERT INTO user_role (user_id, role_id) VALUES (?, 1)")->execute([$playerId]);
        $pdo->prepare("INSERT INTO teammembership (user_id, team_id) VALUES (?, ?)")->execute([$playerId, $teamId]);

        // Intentar añadir de nuevo
        $response = $this->makePostRequest('api_team_players.php', [
            'team_id' => $teamId,
            'coach_id' => $coachId,
            'email' => "player_$unique@example.com"
        ]);
        $this->assertEquals(409, $response['http_code']);
        $this->assertEquals("Este jugador ya forma parte del equipo", $response['json']['message']);
    }

    public function testAddPlayerReturnsCreatedOnSuccess()
    {
        $pdo = $this->getPdo();
        $unique = time() . '_' . rand(1000, 9999);

        // Crear coach, team y jugador (sin unir al equipo)
        $stmt = $pdo->prepare("INSERT INTO user (name, email, password_hash) VALUES (?, ?, ?)");
        $stmt->execute(["Coach $unique", "coach_$unique@example.com", "hash"]);
        $coachId = $pdo->lastInsertId();

        $accessCode = strtoupper(substr(md5($unique), 0, 6));
        $pdo->prepare("INSERT INTO team (name, access_code, coach_id) VALUES (?, ?, ?)")
            ->execute(["Team $unique", $accessCode, $coachId]);
        $teamId = $pdo->lastInsertId();

        $stmt->execute(["Player $unique", "player_$unique@example.com", "hash"]);
        $playerId = $pdo->lastInsertId();
        $pdo->prepare("INSERT INTO user_role (user_id, role_id) VALUES (?, 1)")->execute([$playerId]);

        // Añadir jugador
        $response = $this->makePostRequest('api_team_players.php', [
            'team_id' => $teamId,
            'coach_id' => $coachId,
            'email' => "player_$unique@example.com"
        ]);
        $this->assertEquals(201, $response['http_code']);
        $this->assertTrue($response['json']['success']);
        $this->assertEquals("Jugador añadido correctamente", $response['json']['message']);
    }

    // ── DELETE Tests ──────────────────────────────────────────

    public function testRemovePlayerReturnsSuccessOnRemoval()
    {
        $pdo = $this->getPdo();
        $unique = time() . '_' . rand(1000, 9999);

        // Crear coach, team y jugador
        $stmt = $pdo->prepare("INSERT INTO user (name, email, password_hash) VALUES (?, ?, ?)");
        $stmt->execute(["Coach $unique", "coach_$unique@example.com", "hash"]);
        $coachId = $pdo->lastInsertId();

        $accessCode = strtoupper(substr(md5($unique), 0, 6));
        $pdo->prepare("INSERT INTO team (name, access_code, coach_id) VALUES (?, ?, ?)")
            ->execute(["Team $unique", $accessCode, $coachId]);
        $teamId = $pdo->lastInsertId();

        $stmt->execute(["Player $unique", "player_$unique@example.com", "hash"]);
        $playerId = $pdo->lastInsertId();
        $pdo->prepare("INSERT INTO teammembership (user_id, team_id) VALUES (?, ?)")->execute([$playerId, $teamId]);

        // DELETE jugador
        $url = $this->baseUrl . "api_team_players.php?team_id=$teamId&player_id=$playerId";
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'DELETE');
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(200, $http_code);
        $this->assertTrue($json['success']);
        $this->assertEquals("Jugador eliminado del equipo", $json['message']);
    }
}
?>
