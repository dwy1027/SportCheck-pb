<?php

require_once __DIR__ . '/BaseApiTestHelper.php';

class UpdateProfileTest extends BaseApiTestHelper
{
    public function testMissingUserId()
    {
        $response = $this->makePostRequest('update_profile.php', [
            'nombre' => 'Test User',
            'email' => 'testprofile@example.com',
            'roles' => '["player"]'
        ]);

        $this->assertFalse($response['success']);
        $this->assertArrayHasKey('message', $response);
    }
}
?>
