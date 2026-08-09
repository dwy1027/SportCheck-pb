<?php
require_once __DIR__ . '/BaseApiTestHelper.php';

class SavePainReportTest extends BaseApiTestHelper
{
    public function testSavePainReportReturnsBadRequestWhenUserIdMissing()
    {
        $payload = [
            'bodyZoneId' => 1
        ];

        $response = $this->makePostRequest('save_pain_report.php', $payload);

        $this->assertEquals(400, $response['http_code']);
        $this->assertArrayHasKey('success', $response['json']);
        $this->assertFalse($response['json']['success']);
        $this->assertArrayHasKey('error', $response['json']);
        $this->assertEquals('Falta el ID del jugador (userId)', $response['json']['error']);
    }

    public function testSavePainReportReturnsBadRequestWhenBodyZoneIdMissing()
    {
        $payload = [
            'userId' => 1
        ];

        $response = $this->makePostRequest('save_pain_report.php', $payload);

        $this->assertEquals(400, $response['http_code']);
        $this->assertArrayHasKey('success', $response['json']);
        $this->assertFalse($response['json']['success']);
        $this->assertArrayHasKey('error', $response['json']);
        $this->assertEquals('Falta el ID de la zona muscular (bodyZoneId)', $response['json']['error']);
    }

    public function testSavePainReportValidDataReturnsSuccess()
    {
        $email = 'test_pain_report_' . time() . '@example.com';
        $password = 'TestPassword123!';

        $registerResponse = $this->makePostRequest('register.php', [
            'name' => 'Test Pain Report User',
            'email' => $email,
            'password' => $password,
            'roles' => ['player']
        ]);

        $this->assertEquals(201, $registerResponse['http_code'], 'Fallo al registrar el usuario de prueba.');
        $this->assertArrayHasKey('user_id', $registerResponse['json']);

        $userId = (int)$registerResponse['json']['user_id'];

        $payload = [
            'userId' => $userId,
            'bodyZoneId' => 1
        ];

        $response = $this->makePostRequest('save_pain_report.php', $payload);

        $this->assertEquals(200, $response['http_code']);
        $this->assertArrayHasKey('success', $response['json']);
        $this->assertTrue($response['json']['success']);
        $this->assertEquals('Reporte de dolor guardado correctamente', $response['json']['message']);
        $this->assertArrayHasKey('data', $response['json']);
        $this->assertEquals($userId, (int)$response['json']['data']['user_id']);
        $this->assertEquals(1, (int)$response['json']['data']['body_zone_id']);
        $this->assertArrayHasKey('pain_level', $response['json']['data']);
    }
}