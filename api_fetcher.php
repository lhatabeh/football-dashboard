<?php
require_once __DIR__ . '/config.php';

function fetchAPI(string $endpoint, array $params = [], int $cacheMins = 5): ?array {
    $url = API_BASE . $endpoint;
    if (!empty($params)) {
        $url .= '?' . http_build_query($params);
    }

    $cacheKey = md5($url);


    try {
        $pdo  = getDB();
        $stmt = $pdo->prepare("SELECT response FROM api_cache WHERE cache_key = ? AND expires_at > NOW()");
        $stmt->execute([$cacheKey]);
        $cached = $stmt->fetchColumn();
        if ($cached) {
            return json_decode($cached, true);
        }
    } catch (PDOException $e) {

    }


    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER     => ['X-Auth-Token: ' . API_KEY],
        CURLOPT_TIMEOUT        => 10,
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode !== 200 || !$response) {
        return null;
    }

    $data = json_decode($response, true);


    try {
        $pdo  = getDB();
        $stmt = $pdo->prepare("
            INSERT INTO api_cache (cache_key, response, expires_at)
            VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))
            ON DUPLICATE KEY UPDATE response = VALUES(response), expires_at = VALUES(expires_at)
        ");
        $stmt->execute([$cacheKey, $response, $cacheMins]);
    } catch (PDOException $e) {

    }

    return $data;
}
