<?php
require_once __DIR__ . '/BaseApiTestHelper.php';

class ApiTeamsTest extends BaseApiTestHelper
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

    public function testGetTeamsReturnsBadRequestWhenCoachIdMissing()
    {
        $url = $this->baseUrl . 'api_teams.php';
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(400, $http_code);
        $this->assertFalse($json['success']);
        $this->assertEquals("Falta el parámetro: coach_id", $json['message']);
    }

    public function testGetTeamsReturnsListSuccessfully()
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

        // GET equipos
        $url = $this->baseUrl . "api_teams.php?coach_id=$coachId";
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
    }

    // ── POST Tests ────────────────────────────────────────────

    public function testCreateTeamReturnsBadRequestWhenFieldsMissing()
    {
        $response = $this->makePostRequest('api_teams.php', []);
        $this->assertEquals(400, $response['http_code']);
        $this->assertEquals("Faltan campos obligatorios: name, coach_id", $response['json']['message']);
    }

    public function testCreateTeamReturnsBadRequestWhenNameTooLong()
    {
        $longName = str_repeat('A', 101);
        $response = $this->makePostRequest('api_teams.php', ['name' => $longName, 'coach_id' => 1]);
        $this->assertEquals(400, $response['http_code']);
        $this->assertEquals("El nombre no puede superar los 100 caracteres", $response['json']['message']);
    }

    public function testCreateTeamSavesSuccessfully()
    {
        $pdo = $this->getPdo();
        $unique = time() . '_' . rand(1000, 9999);

        // Crear coach
        $stmt = $pdo->prepare("INSERT INTO user (name, email, password_hash) VALUES (?, ?, ?)");
        $stmt->execute(["Coach $unique", "coach_$unique@example.com", "hash"]);
        $coachId = $pdo->lastInsertId();

        // Crear equipo
        $response = $this->makePostRequest('api_teams.php', [
            'name' => "Team $unique",
            'coach_id' => $coachId
        ]);
        $this->assertEquals(201, $response['http_code']);
        $this->assertTrue($response['json']['success']);
        $this->assertEquals("Equipo creado correctamente.", $response['json']['message']);
        $this->assertEquals("Team $unique", $response['json']['data']['name']);
        $this->assertEquals(6, strlen($response['json']['data']['access_code']));
    }

    // ── PUT Tests ─────────────────────────────────────────────

    public function testUpdateTeamReturnsForbiddenWhenNotOwner()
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

        // Fake Coach intenta renombrar
        $payload = [
            'id' => $teamId,
            'coach_id' => $fakeCoachId,
            'name' => 'New Name'
        ];

        // Hacer PUT usando cURL
        $url = $this->baseUrl . 'api_teams.php';
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'PUT');
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(403, $http_code);
        $this->assertEquals("Equipo no encontrado o sin permiso.", $json['message']);
    }

    public function testUpdateTeamRenamesSuccessfully()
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

        // Renombrar team
        $payload = [
            'id' => $teamId,
            'coach_id' => $coachId,
            'name' => "Renamed Team $unique"
        ];

        // Hacer PUT usando cURL
        $url = $this->baseUrl . 'api_teams.php';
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
        $this->assertEquals("Nombre actualizado correctamente.", $json['message']);
        $this->assertEquals("Renamed Team $unique", $json['name']);
    }

    // ── DELETE Tests ──────────────────────────────────────────

    public function testDeleteTeamReturnsForbiddenWhenNotOwner()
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

        // Fake Coach intenta borrar
        $url = $this->baseUrl . "api_teams.php?id=$teamId&coach_id=$fakeCoachId";
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'DELETE');
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(403, $http_code);
        $this->assertEquals("Equipo no encontrado o sin permiso.", $json['message']);
    }

    public function testDeleteTeamRemovesSuccessfully()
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

        // Borrar team
        $url = $this->baseUrl . "api_teams.php?id=$teamId&coach_id=$coachId";
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'DELETE');
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $json = json_decode($body, true);
        $this->assertEquals(200, $http_code);
        $this->assertTrue($json['success']);
        $this->assertEquals("Equipo eliminado correctamente.", $json['message']);

        // Verificar que ya no existe en la base de datos
        $count = $pdo->query("SELECT COUNT(*) FROM team WHERE team_id = $teamId")->fetchColumn();
        $this->assertEquals(0, $count);
    }
}
?>
