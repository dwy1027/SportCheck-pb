<?php
require_once __DIR__ . '/BaseApiTestHelper.php';

class CalculateAcwrTest extends BaseApiTestHelper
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

    private function insertSession($userId, $daysAgo, $duration, $rpe, $workload)
    {
        $pdo = $this->getPdo();
        
        $date = date('Y-m-d', strtotime("-$daysAgo days"));
        
        $stmt = $pdo->prepare("INSERT INTO trainingsession (date, duration_minutes, session_type) VALUES (?, ?, 'individual')");
        $stmt->execute([$date, $duration]);
        $sessionId = $pdo->lastInsertId();
        
        $stmt2 = $pdo->prepare("INSERT INTO playersession (session_id, user_id, perceived_rpe, workload) VALUES (?, ?, ?, ?)");
        $stmt2->execute([$sessionId, $userId, $rpe, $workload]);
        
        return $sessionId;
    }

    public function testCalculateReturnsBadRequestWhenUserIdMissing()
    {
        $response = $this->makePostRequest('calculate_acwr.php', []);

        $this->assertEquals(400, $response['http_code']);
        $this->assertFalse($response['json']['success']);
        $this->assertEquals("Falta el user_id", $response['json']['message']);
    }

    public function testCalculateReturnsBadRequestWhenUserIdInvalid()
    {
        $response = $this->makePostRequest('calculate_acwr.php', ['user_id' => -1]);

        $this->assertEquals(400, $response['http_code']);
        $this->assertFalse($response['json']['success']);
        $this->assertEquals("user_id no válido", $response['json']['message']);
    }

    public function testCalculateReturnsNoSessionsMessageWhenNoSessionsExist()
    {
        // Registrar un nuevo usuario sin sesiones
        $uniqueEmail = 'test_acwr_no_sessions_' . time() . '@example.com';
        $registerResponse = $this->makePostRequest('register.php', [
            'name' => 'ACWR User No Sessions',
            'email' => $uniqueEmail,
            'password' => 'TestPassword123!',
            'roles' => ['player']
        ]);
        $userId = (int)$registerResponse['json']['user_id'];

        $response = $this->makePostRequest('calculate_acwr.php', ['user_id' => $userId]);

        $this->assertEquals(200, $response['http_code']);
        $this->assertTrue($response['json']['success']);
        $this->assertEquals("No hay datos de sesiones para este jugador.", $response['json']['message']);
        $this->assertNull($response['json']['acwr']);
    }

    public function testCalculateReturnsLearningPeriodWhenFirstSessionUnder28DaysAgo()
    {
        // Registrar un nuevo usuario
        $uniqueEmail = 'test_acwr_learning_' . time() . '@example.com';
        $registerResponse = $this->makePostRequest('register.php', [
            'name' => 'ACWR User Learning',
            'email' => $uniqueEmail,
            'password' => 'TestPassword123!',
            'roles' => ['player']
        ]);
        $userId = (int)$registerResponse['json']['user_id'];

        // Insertar una sesión hace 5 días
        $this->insertSession($userId, 5, 60, 5, 300);

        $response = $this->makePostRequest('calculate_acwr.php', ['user_id' => $userId]);

        $this->assertEquals(200, $response['http_code']);
        $this->assertTrue($response['json']['success']);
        $this->assertTrue($response['json']['learning_period']);
        $this->assertNull($response['json']['acwr']);
        $this->assertNotEmpty($response['json']['message']);
    }

    public function testCalculateReturnsAcwrAndIgrWhenEnoughSessionsExist()
    {
        // Registrar un nuevo usuario
        $uniqueEmail = 'test_acwr_enough_' . time() . '@example.com';
        $registerResponse = $this->makePostRequest('register.php', [
            'name' => 'ACWR User Enough',
            'email' => $uniqueEmail,
            'password' => 'TestPassword123!',
            'roles' => ['player']
        ]);
        $userId = (int)$registerResponse['json']['user_id'];

        // Insertar sesiones:
        // 1. Una hace 30 días para pasar el periodo de aprendizaje (days_elapsed >= 28)
        $this->insertSession($userId, 30, 60, 5, 100);
        // 2. Una hace 20 días (crónica pero no aguda)
        $this->insertSession($userId, 20, 60, 5, 100);
        // 3. Una hace 5 días (crónica y aguda)
        $this->insertSession($userId, 5, 60, 5, 200);

        $response = $this->makePostRequest('calculate_acwr.php', ['user_id' => $userId]);

        $this->assertEquals(200, $response['http_code']);
        $this->assertTrue($response['json']['success']);
        $this->assertFalse($response['json']['learning_period']);
        
        // Suma aguda (últimos 7 días): 200. Promedio agudo = 200 / 7 = 28.57
        // Suma crónica (últimos 28 días): 200 (5 días) + 100 (20 días) = 300. Promedio crónico = 300 / 28 = 10.71
        // ACWR = 28.57 / 10.71 = 2.67
        $this->assertEquals(2.67, $response['json']['acwr']);
        $this->assertEquals(1.0, $response['json']['igr']); // ACWR > 1.5 => ACWR_norm = 1. Sin wellness hoy => IGR = 1.
        $this->assertEquals('Red', $response['json']['risk_level']);
    }
}
?>
