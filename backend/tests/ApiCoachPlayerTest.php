<?php
require_once __DIR__ . '/BaseApiTestHelper.php';

class ApiCoachPlayerTest extends BaseApiTestHelper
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

    public function testGetReturnsBadRequestWhenPlayerIdMissing()
    {
        // Hacer GET sin parámetros
        $url = $this->baseUrl . 'api_coach_player.php';
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(400, $http_code);
        $this->assertFalse($json['success']);
        $this->assertEquals("Falta player_id", $json['message']);
    }

    public function testGetReturnsNotFoundWhenPlayerDoesNotExist()
    {
        // Hacer GET con player_id inexistente
        $url = $this->baseUrl . 'api_coach_player.php?player_id=999999';
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(404, $http_code);
        $this->assertFalse($json['success']);
        $this->assertEquals("Jugador no encontrado", $json['message']);
    }

    public function testGetReturnsPlayerDetailsSuccessfully()
    {
        $pdo = $this->getPdo();
        $unique = time() . '_' . rand(1000, 9999);

        // 1. Crear un coach
        $stmt = $pdo->prepare("INSERT INTO user (name, email, password_hash) VALUES (?, ?, ?)");
        $stmt->execute(["Coach $unique", "coach_$unique@example.com", "hash"]);
        $coachId = $pdo->lastInsertId();
        $pdo->prepare("INSERT INTO user_role (user_id, role_id) VALUES (?, 2)")->execute([$coachId]);

        // 2. Crear un equipo
        $accessCode = strtoupper(substr(md5($unique), 0, 6));
        $pdo->prepare("INSERT INTO team (name, access_code, coach_id) VALUES (?, ?, ?)")
            ->execute(["Team $unique", $accessCode, $coachId]);
        $teamId = $pdo->lastInsertId();

        // 3. Crear un jugador
        $stmt->execute(["Player $unique", "player_$unique@example.com", "hash"]);
        $playerId = $pdo->lastInsertId();
        $pdo->prepare("INSERT INTO user_role (user_id, role_id) VALUES (?, 1)")->execute([$playerId]);

        // 4. Unir jugador al equipo
        $pdo->prepare("INSERT INTO teammembership (user_id, team_id) VALUES (?, ?)")
            ->execute([$playerId, $teamId]);

        // 5. Insertar datos de wellness
        $date = date('Y-m-d');
        $pdo->prepare("INSERT INTO wellness (user_id, date, sleep_quality, fatigue, muscle_soreness, mood, rest_day) VALUES (?, ?, 8, 3, 2, 9, 0)")
            ->execute([$playerId, $date]);

        // 6. Hacer la petición GET
        $url = $this->baseUrl . "api_coach_player.php?player_id=$playerId&team_id=$teamId";
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);

        $this->assertEquals(200, $http_code);
        $this->assertTrue($json['success']);
        $this->assertArrayHasKey('player', $json);
        $this->assertArrayHasKey('wellness', $json);
        $this->assertArrayHasKey('sessions', $json);
        $this->assertArrayHasKey('pain_reports', $json);

        $this->assertEquals("Player $unique", $json['player']['name']);
        $this->assertEquals("fit", $json['player']['status']);
        $this->assertCount(1, $json['wellness']);
        $this->assertEquals($date, $json['wellness'][0]['date']);
    }
}
?>
