<?php
require_once __DIR__ . '/BaseApiTestHelper.php';

class ApiJoinTeamTest extends BaseApiTestHelper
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

    public function testGetTeamsReturnsBadRequestWhenUserIdMissing()
    {
        $url = $this->baseUrl . 'api_join_team.php';
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(400, $http_code);
        $this->assertFalse($json['success']);
        $this->assertEquals("Falta user_id", $json['message']);
    }

    public function testGetTeamsReturnsSuccessForValidPlayer()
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
        $pdo->prepare("INSERT INTO teammembership (user_id, team_id) VALUES (?, ?)")
            ->execute([$playerId, $teamId]);

        // Hacer la consulta GET
        $url = $this->baseUrl . "api_join_team.php?user_id=$playerId";
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(200, $http_code);
        $this->assertTrue($json['success']);
        $this->assertCount(1, $json['data']);
        $this->assertEquals("Team $unique", $json['data'][0]['name']);
        $this->assertEquals("Coach $unique", $json['data'][0]['coach_name']);
    }

    // ── POST Tests ────────────────────────────────────────────

    public function testJoinReturnsBadRequestWhenParamsMissing()
    {
        $response = $this->makePostRequest('api_join_team.php', []);
        $this->assertEquals(400, $response['http_code']);
        $this->assertFalse($response['json']['success']);
        $this->assertEquals("Faltan user_id o access_code", $response['json']['message']);
    }

    public function testJoinReturnsBadRequestWhenCodeMalformed()
    {
        $response = $this->makePostRequest('api_join_team.php', ['user_id' => 1, 'access_code' => 'SHORT']);
        $this->assertEquals(400, $response['http_code']);
        $this->assertFalse($response['json']['success']);
        $this->assertEquals("El código debe tener exactamente 6 caracteres alfanuméricos", $response['json']['message']);
    }

    public function testJoinReturnsNotFoundForInvalidCode()
    {
        $response = $this->makePostRequest('api_join_team.php', ['user_id' => 1, 'access_code' => 'XXXXXX']);
        $this->assertEquals(404, $response['http_code']);
        $this->assertFalse($response['json']['success']);
        $this->assertStringContainsString("Código de acceso incorrecto", $response['json']['message']);
    }

    public function testJoinReturnsBadRequestWhenCoachTriesToJoinOwnTeam()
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

        // Coach intenta unirse a su equipo
        $response = $this->makePostRequest('api_join_team.php', ['user_id' => $coachId, 'access_code' => $accessCode]);
        $this->assertEquals(400, $response['http_code']);
        $this->assertFalse($response['json']['success']);
        $this->assertEquals("El entrenador no puede unirse a su propio equipo como jugador.", $response['json']['message']);
    }

    public function testJoinReturnsConflictWhenAlreadyMember()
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

        // Ya es miembro
        $pdo->prepare("INSERT INTO teammembership (user_id, team_id) VALUES (?, ?)")
            ->execute([$playerId, $teamId]);

        $response = $this->makePostRequest('api_join_team.php', ['user_id' => $playerId, 'access_code' => $accessCode]);
        $this->assertEquals(409, $response['http_code']);
        $this->assertFalse($response['json']['success']);
        $this->assertEquals("Ya eres miembro de este equipo.", $response['json']['message']);
    }

    public function testJoinReturnsCreatedOnSuccess()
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

        $stmt->execute(["Player $unique", "player_$unique@example.com", "hash"]);
        $playerId = $pdo->lastInsertId();

        // Unirse exitosamente
        $response = $this->makePostRequest('api_join_team.php', ['user_id' => $playerId, 'access_code' => $accessCode]);
        $this->assertEquals(201, $response['http_code']);
        $this->assertTrue($response['json']['success']);
        $this->assertStringContainsString("Te has unido", $response['json']['message']);
    }

    // ── DELETE Tests ──────────────────────────────────────────

    public function testLeaveReturnsBadRequestWhenParamsMissing()
    {
        $url = $this->baseUrl . 'api_join_team.php';
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'DELETE');
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(400, $http_code);
        $this->assertFalse($json['success']);
        $this->assertEquals("Faltan user_id y team_id", $json['message']);
    }

    public function testLeaveReturnsNotFoundWhenNotMember()
    {
        $url = $this->baseUrl . 'api_join_team.php?user_id=1&team_id=9999';
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'DELETE');
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(404, $http_code);
        $this->assertFalse($json['success']);
        $this->assertEquals("No eres miembro de este equipo.", $json['message']);
    }

    public function testLeaveReturnsSuccessOnLeaving()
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

        $pdo->prepare("INSERT INTO teammembership (user_id, team_id) VALUES (?, ?)")
            ->execute([$playerId, $teamId]);

        // Abandonar el equipo
        $url = $this->baseUrl . "api_join_team.php?user_id=$playerId&team_id=$teamId";
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'DELETE');
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(200, $http_code);
        $this->assertTrue($json['success']);
        $this->assertEquals("Has abandonado el equipo.", $json['message']);
    }
}
?>
