<?php
require_once __DIR__ . '/BaseApiTestHelper.php';

class ApiSessionsTest extends BaseApiTestHelper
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

    public function testGetReturnsBadRequestWhenParamsMissing()
    {
        $url = $this->baseUrl . 'api_sessions.php';
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(400, $http_code);
        $this->assertFalse($json['success']);
        $this->assertEquals("Falta team_id o session_id", $json['message']);
    }

    public function testGetReturnsNotFoundForInvalidSessionId()
    {
        $url = $this->baseUrl . 'api_sessions.php?session_id=99999';
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(404, $http_code);
        $this->assertFalse($json['success']);
        $this->assertEquals("Sesión no encontrada", $json['message']);
    }

    public function testGetReturnsSessionsListSuccessfully()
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

        // Crear sesión
        $date = date('Y-m-d');
        $pdo->prepare("INSERT INTO trainingsession (team_id, created_by, date, duration_minutes, session_type) VALUES (?, ?, ?, ?, 'collective')")
            ->execute([$teamId, $coachId, $date, 60]);
        $sessionId = $pdo->lastInsertId();

        // GET por team_id
        $url = $this->baseUrl . "api_sessions.php?team_id=$teamId";
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(200, $http_code);
        $this->assertTrue($json['success']);
        $this->assertCount(1, $json['data']);
        $this->assertEquals($sessionId, $json['data'][0]['id']);

        // GET por session_id
        $url = $this->baseUrl . "api_sessions.php?session_id=$sessionId";
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $jsonDetails = json_decode($body, true);
        $this->assertEquals(200, $http_code);
        $this->assertTrue($jsonDetails['success']);
        $this->assertEquals($sessionId, $jsonDetails['session']['id']);
    }

    // ── POST Tests ────────────────────────────────────────────

    public function testCreateReturnsBadRequestWhenValidationFails()
    {
        // Falta team_id/coach_id
        $response = $this->makePostRequest('api_sessions.php', []);
        $this->assertEquals(400, $response['http_code']);
        $this->assertEquals("Faltan team_id o coach_id", $response['json']['message']);

        // Fecha inválida
        $response = $this->makePostRequest('api_sessions.php', [
            'team_id' => 1, 'coach_id' => 1, 'date' => 'invalid-date'
        ]);
        $this->assertEquals(400, $response['http_code']);
        $this->assertEquals("Fecha inválida (formato YYYY-MM-DD)", $response['json']['message']);

        // Duración inválida
        $response = $this->makePostRequest('api_sessions.php', [
            'team_id' => 1, 'coach_id' => 1, 'date' => '2026-05-26', 'duration_minutes' => 0
        ]);
        $this->assertEquals(400, $response['http_code']);
        $this->assertEquals("Duración debe ser entre 1 y 300 minutos", $response['json']['message']);

        // RPE inválido
        $response = $this->makePostRequest('api_sessions.php', [
            'team_id' => 1, 'coach_id' => 1, 'date' => '2026-05-26', 'duration_minutes' => 60, 'estimated_rpe' => 15
        ]);
        $this->assertEquals(400, $response['http_code']);
        $this->assertEquals("El RPE debe ser entre 1 y 10", $response['json']['message']);
    }

    public function testCreateSavesCollectiveSessionSuccessfully()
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

        // Crear 2 jugadores y unirlos
        $stmt->execute(["Player 1 $unique", "p1_$unique@example.com", "hash"]);
        $p1Id = $pdo->lastInsertId();
        $stmt->execute(["Player 2 $unique", "p2_$unique@example.com", "hash"]);
        $p2Id = $pdo->lastInsertId();

        $pdo->prepare("INSERT INTO teammembership (user_id, team_id) VALUES (?, ?)")->execute([$p1Id, $teamId]);
        $pdo->prepare("INSERT INTO teammembership (user_id, team_id) VALUES (?, ?)")->execute([$p2Id, $teamId]);

        // Crear sesión colectiva para esos 2 jugadores
        $payload = [
            'team_id' => $teamId,
            'coach_id' => $coachId,
            'date' => '2026-05-26',
            'duration_minutes' => 60,
            'estimated_rpe' => 5,
            'player_ids' => [$p1Id, $p2Id]
        ];

        $response = $this->makePostRequest('api_sessions.php', $payload);
        $this->assertEquals(201, $response['http_code']);
        $this->assertTrue($response['json']['success']);
        $this->assertEquals(2, $response['json']['players_updated']);
    }

    // ── PUT Tests ─────────────────────────────────────────────

    public function testUpdateEditsSessionSuccessfully()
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

        // Crear jugador
        $stmt->execute(["Player $unique", "p_$unique@example.com", "hash"]);
        $playerId = $pdo->lastInsertId();
        $pdo->prepare("INSERT INTO teammembership (user_id, team_id) VALUES (?, ?)")->execute([$playerId, $teamId]);

        // Crear sesión original
        $pdo->prepare("INSERT INTO trainingsession (team_id, created_by, date, duration_minutes, session_type) VALUES (?, ?, '2026-05-25', 50, 'collective')")
            ->execute([$teamId, $coachId]);
        $sessionId = $pdo->lastInsertId();

        $pdo->prepare("INSERT INTO playersession (session_id, user_id, perceived_rpe, workload) VALUES (?, ?, 5, 250)")
            ->execute([$sessionId, $playerId]);

        // Petición PUT para editarla
        $payload = [
            'session_id' => $sessionId,
            'coach_id' => $coachId,
            'date' => '2026-05-26',
            'duration_minutes' => 90,
            'estimated_rpe' => 6,
            'player_ids' => [$playerId]
        ];

        // Hacer PUT usando cURL
        $url = $this->baseUrl . 'api_sessions.php';
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'PUT');
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(200, $http_code);
        $this->assertTrue($json['success']);

        // Verificar cambios en base de datos
        $sessionDb = $pdo->query("SELECT date, duration_minutes FROM trainingsession WHERE session_id = $sessionId")->fetch();
        $this->assertEquals('2026-05-26', $sessionDb['date']);
        $this->assertEquals(90, $sessionDb['duration_minutes']);

        $playerSessionDb = $pdo->query("SELECT perceived_rpe, workload FROM playersession WHERE session_id = $sessionId AND user_id = $playerId")->fetch();
        $this->assertEquals(6, $playerSessionDb['perceived_rpe']);
        $this->assertEquals(540, $playerSessionDb['workload']); // 90 * 6 = 540
    }

    // ── DELETE Tests ──────────────────────────────────────────

    public function testDeleteRemovesSessionSuccessfully()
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

        // Crear sesión
        $pdo->prepare("INSERT INTO trainingsession (team_id, created_by, date, duration_minutes, session_type) VALUES (?, ?, '2026-05-26', 60, 'collective')")
            ->execute([$teamId, $coachId]);
        $sessionId = $pdo->lastInsertId();

        // Petición DELETE
        $url = $this->baseUrl . "api_sessions.php?session_id=$sessionId&coach_id=$coachId";
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'DELETE');
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(200, $http_code);
        $this->assertTrue($json['success']);

        // Verificar que ya no existe
        $count = $pdo->query("SELECT COUNT(*) FROM trainingsession WHERE session_id = $sessionId")->fetchColumn();
        $this->assertEquals(0, $count);
    }
}
?>
