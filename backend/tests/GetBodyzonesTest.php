<?php

require_once __DIR__ . '/HttpMethodsApiTestHelper.php';

class GetBodyzonesTest extends HttpMethodsApiTestHelper
{
    public function testGetBodyzones()
    {
        $response = $this->makeGetRequest('get_bodyzones.php', []);

        $this->assertTrue($response['success']);
        $this->assertArrayHasKey('data', $response);
        $this->assertIsArray($response['data']);
    }
}
?>
