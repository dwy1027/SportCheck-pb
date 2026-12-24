<?php
require_once __DIR__ . '/BaseApiTestHelper.php';

class RegisterTest extends BaseApiTestHelper
{
    public function testRegisterReturnsBadRequestWhenFieldsMissing()
    {
        $payload = [
            'name' => 'Nombre de prueba',
            'email' => 'missingfields@example.com'
            // falta password y roles
        ];

        $response = $this->makePostRequest('register.php', $payload);

        $this->assertEquals(400, $response['http_code']);
        $this->assertArrayHasKey('message', $response['json']);
        $this->assertEquals('Todos los campos son obligatorios.', $response['json']['message']);
    }

    public function testRegisterReturnsConflictForExistingEmail()
    {
        $payload = [
            'name' => 'Usuario Existente',
            'email' => 'existing.player@example.com',
            'password' => 'NoImporta123',
            'roles' => ['player']
        ];

        $response = $this->makePostRequest('register.php', $payload);

        $this->assertEquals(409, $response['http_code']);
        $this->assertArrayHasKey('message', $response['json']);
        $this->assertEquals('El correo electrónico ya está registrado.', $response['json']['message']);
    }

    public function testRegisterValidUserReturnsCreated()
    {
        $uniqueEmail = 'test_register_' . time() . '@example.com';
        $payload = [
            'name' => 'Test Register',
            'email' => $uniqueEmail,
            'password' => 'TestPassword123!',
            'roles' => ['player']
        ];

        $response = $this->makePostRequest('register.php', $payload);

        $this->assertEquals(201, $response['http_code']);
        $this->assertArrayHasKey('success', $response['json']);
        $this->assertTrue($response['json']['success']);
        $this->assertEquals('Usuario registrado exitosamente.', $response['json']['message']);
        $this->assertArrayHasKey('user_id', $response['json']);
        $this->assertGreaterThan(0, (int)$response['json']['user_id']);
    }
}
