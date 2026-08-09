<?php

require_once __DIR__ . '/BaseApiTestHelper.php';

class ToggleRestDayTest extends BaseApiTestHelper
{
    public function testMissingData()
    {
        $response = $this->makePostRequest('toggle_rest_day.php', []);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('error', $response);
    }

    public function testInvalidAction()
    {
        $response = $this->makePostRequest('toggle_rest_day.php', [
            'userId' => 1,
            'date' => date('Y-m-d'),
            'action' => 'invalid'
        ]);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('error', $response);
    }

    public function testMarkRestDayWithoutWellness()
    {
        $response = $this->makePostRequest('toggle_rest_day.php', [
            'userId' => 99999999,
            'date' => date('Y-m-d'),
            'action' => 'mark'
        ]);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('error', $response);
    }

    public function testUnmarkRestDayWithoutWellness()
    {
        $response = $this->makePostRequest('toggle_rest_day.php', [
            'userId' => 99999999,
            'date' => date('Y-m-d'),
            'action' => 'unmark'
        ]);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('error', $response);
    }
}
?>
