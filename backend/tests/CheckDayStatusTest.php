<?php

require_once __DIR__ . '/HttpMethodsApiTestHelper.php';

class CheckDayStatusTest extends HttpMethodsApiTestHelper
{
    public function testMissingRequiredData()
    {
        $response = $this->makeGetRequest('check_day_status.php', []);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('error', $response);
    }

    public function testCheckDayStatusWithNonExistingUser()
    {
        $response = $this->makeGetRequest('check_day_status.php', [
            'user_id' => 99999999,
            'date' => date('Y-m-d')
        ]);

        $this->assertTrue($response['success']);
        $this->assertArrayHasKey('isRestDay', $response);
        $this->assertArrayHasKey('hasTraining', $response);
    }
}
?>
