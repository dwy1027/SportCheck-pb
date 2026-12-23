<?php
require_once __DIR__ . '/BaseApiTestHelper.php';

class LoginTest extends BaseApiTestHelper
{
    public function testLoginReturnsBadRequestWhenFieldsMissing()
    {
        $payload = [
            'email' => 'test@example.com'
            // falta password
        ];

        $response = $this->makePostRequest('login.php', $payload);

        $this->assertEquals(400, $response['http_code']);
        $this->assertArrayHasKey('message', $response['json']);
        $this->assertEquals('Correo y contraseña requeridos.', $response['json']['message']);
    }

    public function testLoginReturnsUnauthorizedWithInvalidCredentials()
    {
        $payload = [
            'email' => 'missing.user@example.com',
            'password' => 'invalid-password'
        ];

        $response = $this->makePostRequest('login.php', $payload);

        $this->assertEquals(401, $response['http_code']);
        $this->assertArrayHasKey('message', $response['json']);
        $this->assertEquals('Correo electrónico o contraseña incorrectos.', $response['json']['message']);
    }

    public function testLoginValidUserReturnsTokenAndUserData()
    {
        $email = 'test_login_' . time() . '@example.com';
        $password = 'TestPassword123!';

        $registerResponse = $this->makePostRequest('register.php', [
            'name' => 'Test Login User',
            'email' => $email,
            'password' => $password,
            'roles' => ['player']
        ]);

        $this->assertEquals(201, $registerResponse['http_code'], 'Fallo al registrar el usuario de prueba antes de login.');

        $loginResponse = $this->makePostRequest('login.php', [
            'email' => $email,
            'password' => $password
        ]);

        $this->assertEquals(200, $loginResponse['http_code']);
        $this->assertArrayHasKey('success', $loginResponse['json']);
        $this->assertTrue($loginResponse['json']['success']);
        $this->assertArrayHasKey('token', $loginResponse['json']);
        $this->assertNotEmpty($loginResponse['json']['token']);
        $this->assertArrayHasKey('user', $loginResponse['json']);
        $this->assertEquals($email, $loginResponse['json']['user']['email']);
        $this->assertContains('player', $loginResponse['json']['user']['roles']);
    }
}
