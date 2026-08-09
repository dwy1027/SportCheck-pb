<?php

require_once __DIR__ . '/HttpMethodsApiTestHelper.php';

class GetPlayerHistoryTest extends HttpMethodsApiTestHelper
{
    public function testMissingUserId()
    {
        $response = $this->makeGetRequest('get_player_history.php', []);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('message', $response);
    }

    public function testGetPlayerHistoryWithNonExistingUser()
    {
        $response = $this->makeGetRequest('get_player_history.php', [
            'user_id' => 99999999
        ]);

        $this->assertTrue($response['success']);
        $this->assertArrayHasKey('wellness', $response);
        $this->assertArrayHasKey('sessions', $response);
        $this->assertArrayHasKey('acwr', $response);
        $this->assertArrayHasKey('pain_reports', $response);
    }
}
?>
