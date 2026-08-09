<?php

require_once __DIR__ . '/BaseApiTestHelper.php';

class SaveTrainingTest extends BaseApiTestHelper
{
    public function testMissingPlayerId()
    {
        $response = $this->makePostRequest('save_training.php', [
            'date' => date('Y-m-d'),
            'durationMinutes' => 45,
            'rpe' => 5
        ]);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('error', $response);
    }

    public function testMissingTrainingData()
    {
        $response = $this->makePostRequest('save_training.php', [
            'playerId' => 1
        ]);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('error', $response);
    }

    public function testInvalidDuration()
    {
        $response = $this->makePostRequest('save_training.php', [
            'playerId' => 1,
            'date' => date('Y-m-d'),
            'durationMinutes' => 0,
            'rpe' => 5
        ]);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('error', $response);
    }

    public function testInvalidRpe()
    {
        $response = $this->makePostRequest('save_training.php', [
            'playerId' => 1,
            'date' => date('Y-m-d'),
            'durationMinutes' => 45,
            'rpe' => 11
        ]);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('error', $response);
    }
}
?>
