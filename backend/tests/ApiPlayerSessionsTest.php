<?php
require_once __DIR__ . '/BaseApiTestHelper.php';

class ApiPlayerSessionsTest extends BaseApiTestHelper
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

    public function testGetSessionsReturnsBadRequestWhenParamsMissing()
    {
        $url = $this->baseUrl . 'api_player_sessions.php';
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(400, $http_code);
        $this->assertFalse($json['success']);
        $this->assertEquals("Faltan user_id y team_id", $json['message']);
    }

    public function testGetSessionsReturnsNotFoundWhenNotMember()
    {
        $url = $this->baseUrl . 'api_player_sessions.php?user_id=1&team_id=9999';
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(404, $http_code);
        $this->assertFalse($json['success']);
        $this->assertEquals("Equipo no encontrado o no perteneces a él", $json['message']);
    }

    public function testGetSessionsReturnsListSuccessfully()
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

        // Crear una sesión colectiva
        $date = date('Y-m-d');
        $pdo->prepare("INSERT INTO trainingsession (team_id, created_by, date, duration_minutes, session_type) VALUES (?, ?, ?, ?, 'collective')")
            ->execute([$teamId, $coachId, $date, 90]);
        $sessionId = $pdo->lastInsertId();

        // Registrar la participación del jugador
        $pdo->prepare("INSERT INTO playersession (session_id, user_id, perceived_rpe, workload) VALUES (?, ?, ?, ?)")
            ->execute([$sessionId, $playerId, 6, 540]);

        // Hacer la consulta GET
        $url = $this->baseUrl . "api_player_sessions.php?user_id=$playerId&team_id=$teamId";
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);

        $this->assertEquals(200, $http_code);
        $this->assertTrue($json['success']);
        $this->assertEquals("Team $unique", $json['team']['name']);
        $this->assertCount(1, $json['sessions']);
        $this->assertEquals($sessionId, $json['sessions'][0]['id']);
        $this->assertEquals(6, $json['sessions'][0]['my_rpe']);
        $this->assertEquals(540, $json['sessions'][0]['my_workload']);
        $this->assertEquals(6, $json['sessions'][0]['team_avg_rpe']);
    }
}
?>
