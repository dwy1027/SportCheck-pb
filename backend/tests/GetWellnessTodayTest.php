<?php

require_once __DIR__ . '/HttpMethodsApiTestHelper.php';

class GetWellnessTodayTest extends HttpMethodsApiTestHelper
{
    public function testMissingUserId()
    {
        $response = $this->makeGetRequest('get_wellness_today.php', []);

        $this->assertArrayHasKey('error', $response);
    }

    public function testGetWellnessTodayWithNonExistingUser()
    {
        $response = $this->makeGetRequest('get_wellness_today.php', [
            'user_id' => 99999999
        ]);

        $this->assertFalse($response['success']);
    }
}
?>
