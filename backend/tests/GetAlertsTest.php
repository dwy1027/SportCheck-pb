<?php

require_once __DIR__ . '/HttpMethodsApiTestHelper.php';

class GetAlertsTest extends HttpMethodsApiTestHelper
{
    public function testMissingUserId()
    {
        $response = $this->makeGetRequest('get_alerts.php', []);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('message', $response);
    }

    public function testGetAlertsAsPlayer()
    {
        $response = $this->makeGetRequest('get_alerts.php', [
            'user_id' => 99999999,
            'role' => 'player'
        ]);

        $this->assertTrue($response['success']);
        $this->assertArrayHasKey('data', $response);
    }

    public function testGetAlertsAsCoach()
    {
        $response = $this->makeGetRequest('get_alerts.php', [
            'user_id' => 99999999,
            'role' => 'coach'
        ]);

        $this->assertTrue($response['success']);
        $this->assertArrayHasKey('data', $response);
    }
}
?>
