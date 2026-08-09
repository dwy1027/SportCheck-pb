<?php
require_once __DIR__ . '/BaseApiTestHelper.php';

class UpdatePlayerStatusTest extends BaseApiTestHelper
{
    public function testUpdatePlayerStatusReturnsBadRequestWhenFieldsMissing()
    {
        $payload = [
            'user_id' => 1
            // falta status
        ];

        $response = $this->makePostRequest('update_player_status.php', $payload);

        $this->assertEquals(400, $response['http_code']);
        $this->assertArrayHasKey('success', $response['json']);
        $this->assertFalse($response['json']['success']);
        $this->assertArrayHasKey('message', $response['json']);
        $this->assertEquals('Faltan datos: user_id o status', $response['json']['message']);
    }

    public function testUpdatePlayerStatusReturnsBadRequestForInvalidUserId()
    {
        $payload = [
            'user_id' => 0,
            'status' => 'fit'
        ];

        $response = $this->makePostRequest('update_player_status.php', $payload);

        $this->assertEquals(400, $response['http_code']);
        $this->assertArrayHasKey('success', $response['json']);
        $this->assertFalse($response['json']['success']);
        $this->assertArrayHasKey('message', $response['json']);
        $this->assertEquals('user_id no válido: 0', $response['json']['message']);
    }

    public function testUpdatePlayerStatusReturnsBadRequestForInvalidStatus()
    {
        $payload = [
            'user_id' => 1,
            'status' => 'tired'
        ];

        $response = $this->makePostRequest('update_player_status.php', $payload);

        $this->assertEquals(400, $response['http_code']);
        $this->assertArrayHasKey('success', $response['json']);
        $this->assertFalse($response['json']['success']);
        $this->assertArrayHasKey('message', $response['json']);
        $this->assertEquals('Estado no válido: tired', $response['json']['message']);
    }

    public function testUpdatePlayerStatusReturnsNotFoundForNonExistingUser()
    {
        $payload = [
            'user_id' => 99999999,
            'status' => 'fit'
        ];

        $response = $this->makePostRequest('update_player_status.php', $payload);

        $this->assertEquals(404, $response['http_code']);
        $this->assertArrayHasKey('success', $response['json']);
        $this->assertFalse($response['json']['success']);
        $this->assertArrayHasKey('message', $response['json']);
        $this->assertEquals('Usuario no encontrado con id: 99999999', $response['json']['message']);
    }

    public function testUpdatePlayerStatusValidDataReturnsSuccess()
    {
        $email = 'test_player_status_' . time() . '@example.com';
        $password = 'TestPassword123!';

        $registerResponse = $this->makePostRequest('register.php', [
            'name' => 'Test Player Status User',
            'email' => $email,
            'password' => $password,
            'roles' => ['player']
        ]);

        $this->assertEquals(201, $registerResponse['http_code'], 'Fallo al registrar el usuario de prueba.');
        $this->assertArrayHasKey('user_id', $registerResponse['json']);

        $userId = (int)$registerResponse['json']['user_id'];

        $payload = [
            'user_id' => $userId,
            'status' => 'fit'
        ];

        $response = $this->makePostRequest('update_player_status.php', $payload);

        $this->assertEquals(200, $response['http_code']);
        $this->assertArrayHasKey('success', $response['json']);
        $this->assertTrue($response['json']['success']);
        $this->assertEquals('Estado actualizado correctamente', $response['json']['message']);
        $this->assertEquals('fit', $response['json']['status']);
    }
}