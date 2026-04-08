<?php
/**
 * api/standings.php
 * Returns current Premier League standings as JSON.
 * GET /api/standings.php
 */
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/../api_fetcher.php';

// Standings change slowly — cache for 30 minutes
$data = fetchAPI('/competitions/' . PL_CODE . '/standings', cacheMins: 30);

if (!$data) {
    http_response_code(502);
    echo json_encode(['error' => 'Failed to fetch standings from API']);
    exit;
}

// Premier League has one "TOTAL" table
$table = [];
foreach ($data['standings'] ?? [] as $standing) {
    if ($standing['type'] === 'TOTAL') {
        $table = array_map(function ($row) {
            return [
                'position'      => $row['position'],
                'team'          => [
                    'name'   => $row['team']['name'],
                    'short'  => $row['team']['shortName'] ?? $row['team']['name'],
                    'crest'  => $row['team']['crest'] ?? '',
                ],
                'played'        => $row['playedGames'],
                'won'           => $row['won'],
                'draw'          => $row['draw'],
                'lost'          => $row['lost'],
                'goalsFor'      => $row['goalsFor'],
                'goalsAgainst'  => $row['goalsAgainst'],
                'goalDiff'      => $row['goalDifference'],
                'points'        => $row['points'],
                'form'          => $row['form'] ?? '',
            ];
        }, $standing['table']);
        break;
    }
}

$season = $data['season'] ?? [];

echo json_encode([
    'standings' => $table,
    'season'    => [
        'start'   => $season['startDate'] ?? '',
        'end'     => $season['endDate'] ?? '',
        'matchday'=> $season['currentMatchday'] ?? '',
    ],
]);
