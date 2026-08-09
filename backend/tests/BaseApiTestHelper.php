<?php
use PHPUnit\Framework\TestCase;

abstract class BaseApiTestHelper extends TestCase
{
    protected $baseUrl = 'http://localhost/sportcheck/backend/api/';

    protected function makePostRequest($endpoint, $payload)
    {
        $url = $this->baseUrl . $endpoint;
        $ch = curl_init($url);
        
        $jsonData = json_encode($payload);
        
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, $jsonData);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Content-Type: application/json',
            'Content-Length: ' . strlen($jsonData)
        ]);
        
        $body = curl_exec($ch);
        $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        
        return [
            'http_code' => $http_code,
            'json' => json_decode($body, true)
        ];
    }
}
?>
