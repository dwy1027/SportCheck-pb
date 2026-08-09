<?php

require_once __DIR__ . '/HttpMethodsApiTestHelper.php';

class GetPlayerTrainingsTest extends HttpMethodsApiTestHelper
{
    public function testGetMissingUserId()
    {
        $response = $this->makeGetRequest('get_player_trainings.php', []);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('message', $response);
    }

    public function testGetTrainingsWithNonExistingUser()
    {
        $response = $this->makeGetRequest('get_player_trainings.php', [
            'user_id' => 99999999
        ]);

        $this->assertTrue($response['success']);
        $this->assertArrayHasKey('data', $response);
    }

    public function testDeleteMissingData()
    {
        $response = $this->makeDeleteRequest('get_player_trainings.php', []);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('message', $response);
    }

    public function testPutMissingData()
    {
        $response = $this->makePutRequest('get_player_trainings.php', []);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('message', $response);
    }

    public function testPutInvalidRpe()
    {
        $response = $this->makePutRequest('get_player_trainings.php', [
            'session_id' => 99999999,
            'user_id' => 99999999,
            'rpe' => 11
        ]);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('message', $response);
    }
}
?>
