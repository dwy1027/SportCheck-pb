<?php
require_once __DIR__ . '/BaseApiTestHelper.php';

class SaveWellnessTest extends BaseApiTestHelper
{
    public function testOptionsRequestReturns200()
    {
        $ch = curl_init($this->baseUrl . 'save_wellness.php');
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'OPTIONS');
        
        curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        $this->assertEquals(200, $http_code, "Las peticiones OPTIONS (CORS) deben devolver 200 OK");
    }

    public function testMissingPlayerIdReturnsUnauthorized()
    {
        $payload = [
            'sleepQuality' => 5,
            'fatigueLevel' => 5,
            'musclePain' => 5,
            'mood' => 5
        ];

        $response = $this->makePostRequest('save_wellness.php', $payload);

        $this->assertEquals(401, $response['http_code']);
        $this->assertArrayHasKey('error', $response['json']);
        $this->assertEquals("No autorizado. Falta el ID del jugador en la petición.", $response['json']['error']);
    }

    public function testIncompleteDataReturnsBadRequest()
    {
        $payload = [
            'playerId' => 9999,
            'sleepQuality' => 5
            // faltan el resto de datos
        ];

        $response = $this->makePostRequest('save_wellness.php', $payload);

        $this->assertEquals(400, $response['http_code']);
        $this->assertArrayHasKey('error', $response['json']);
        $this->assertEquals("Datos incompletos", $response['json']['error']);
    }

    public function testValidDataReturnsSuccess()
    {
        // Registrar un nuevo usuario de prueba dinámicamente para asegurar que existe
        $uniqueEmail = 'test_wellness_' . time() . '@example.com';
        $registerResponse = $this->makePostRequest('register.php', [
            'name' => 'Test Wellness Player',
            'email' => $uniqueEmail,
            'password' => 'TestPassword123!',
            'roles' => ['player']
        ]);

        $this->assertEquals(201, $registerResponse['http_code'], 'Fallo al registrar usuario de prueba para wellness.');
        $playerId = (int)$registerResponse['json']['user_id'];

        $payload = [
            'playerId' => $playerId,
            'sleepQuality' => 8,
            'fatigueLevel' => 3,
            'musclePain' => 2,
            'mood' => 9
        ];

        $response = $this->makePostRequest('save_wellness.php', $payload);

        $this->assertEquals(200, $response['http_code']);
        $this->assertArrayHasKey('success', $response['json']);
        $this->assertTrue($response['json']['success']);
        $this->assertEquals("Registro guardado correctamente", $response['json']['message']);
    }
}
?>
