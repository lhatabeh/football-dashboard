<?php

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/api_fetcher.php';

$status = $_GET['status'] ?? null;

$params = ['limit' => 20];

if ($status) {
    $params['status'] = strtoupper($status);
}

$data = fetchAPI('/competitions/' . PL_CODE . '/matches', $params, cacheMins: 5);

if (!$data) {
    http_response_code(502);
    echo json_encode(['error' => 'Failed to fetch matches from API']);
    exit;
}

// ── Normalize matches ────────────────────────────────────────────────────────
$matches = array_map(function ($m) {
    return [
        'id'        => $m['id'],
        'date'      => $m['utcDate'],
        'status'    => $m['status'],
        'matchday'  => $m['matchday'],
        'homeTeam'  => [
            'name'   => $m['homeTeam']['name'],
            'short'  => $m['homeTeam']['shortName'] ?? $m['homeTeam']['name'],
            'crest'  => $m['homeTeam']['crest'] ?? '',
        ],
        'awayTeam'  => [
            'name'   => $m['awayTeam']['name'],
            'short'  => $m['awayTeam']['shortName'] ?? $m['awayTeam']['name'],
            'crest'  => $m['awayTeam']['crest'] ?? '',
        ],
        'score'     => [
            'home' => $m['score']['fullTime']['home'],
            'away' => $m['score']['fullTime']['away'],
        ],
        'winner'    => $m['score']['winner'],
    ];
}, $data['matches'] ?? []);


$status = $_GET['status'] ?? null;
if ($status === 'SCHEDULED' || $status === 'TIMED') {
    usort($matches, fn($a, $b) => strcmp($a['date'], $b['date']));
} else {
    usort($matches, fn($a, $b) => strcmp($b['date'], $a['date']));
}

echo json_encode(['matches' => $matches, 'count' => count($matches)]);
