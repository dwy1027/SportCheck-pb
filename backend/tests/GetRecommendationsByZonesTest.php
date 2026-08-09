<?php

require_once __DIR__ . '/BaseApiTestHelper.php';

class GetRecommendationsByZonesTest extends BaseApiTestHelper
{
    public function testMissingZones()
    {
        $response = $this->makePostRequest('get_recommendations_by_zones.php', []);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('message', $response);
    }

    public function testEmptyZones()
    {
        $response = $this->makePostRequest('get_recommendations_by_zones.php', [
            'zones' => []
        ]);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('message', $response);
    }

    public function testValidZones()
    {
        $response = $this->makePostRequest('get_recommendations_by_zones.php', [
            'zones' => [1]
        ]);

        $this->assertTrue($response['success']);
        $this->assertArrayHasKey('data', $response);
    }
}
?>
