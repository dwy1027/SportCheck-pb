<?php

require_once __DIR__ . '/HttpMethodsApiTestHelper.php';

class GetPlayerStatusTest extends HttpMethodsApiTestHelper
{
    public function testMissingUserId()
    {
        $response = $this->makeGetRequest('get_player_status.php', []);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('message', $response);
    }

    public function testGetPlayerStatusWithNonExistingUser()
    {
        $response = $this->makeGetRequest('get_player_status.php', [
            'user_id' => 99999999
        ]);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('days_elapsed', $response);
        $this->assertArrayHasKey('message', $response);
    }
}
?>
