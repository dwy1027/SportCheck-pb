<?php

require_once __DIR__ . '/HttpMethodsApiTestHelper.php';

class CheckWellnessTodayTest extends HttpMethodsApiTestHelper
{
    public function testMissingUserId()
    {
        $response = $this->makeGetRequest('check_wellness_today.php', []);

        $this->assertArrayHasKey('error', $response);
    }

    public function testCheckWellnessTodayWithNonExistingUser()
    {
        $response = $this->makeGetRequest('check_wellness_today.php', [
            'user_id' => 99999999
        ]);

        $this->assertTrue($response['success']);
        $this->assertArrayHasKey('exists', $response);
    }
}
?>
