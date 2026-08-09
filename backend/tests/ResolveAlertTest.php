<?php

require_once __DIR__ . '/BaseApiTestHelper.php';

class ResolveAlertTest extends BaseApiTestHelper
{
    public function testMissingAlertId()
    {
        $response = $this->makePostRequest('resolve_alert.php', []);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('message', $response);
    }

    public function testResolveAlertAsPlayerWithNonExistingAlert()
    {
        $response = $this->makePostRequest('resolve_alert.php', [
            'alert_id' => 99999999,
            'role' => 'player'
        ]);

        $this->assertTrue($response['success']);
        $this->assertArrayHasKey('message', $response);
    }

    public function testResolveAlertAsCoachWithNonExistingAlert()
    {
        $response = $this->makePostRequest('resolve_alert.php', [
            'alert_id' => 99999999,
            'role' => 'coach'
        ]);

        $this->assertTrue($response['success']);
        $this->assertArrayHasKey('message', $response);
    }
}
?>
