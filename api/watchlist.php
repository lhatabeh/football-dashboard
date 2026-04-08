<?php
/**
 * api/watchlist.php
 * CRUD endpoints for the user's match watchlist.
 *
 * GET    /api/watchlist.php           → list all saved matches
 * POST   /api/watchlist.php           → add a match   (JSON body)
 * DELETE /api/watchlist.php?id={id}   → remove a match
 */
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/../config.php';

$method = $_SERVER['REQUEST_METHOD'];


if ($method === 'GET') {
    $stmt = getDB()->query("SELECT * FROM watchlist ORDER BY match_date ASC");
    echo json_encode(['watchlist' => $stmt->fetchAll()]);
    exit;
}


if ($method === 'POST') {
    $body = json_decode(file_get_contents('php://input'), true);

    $required = ['match_id', 'home_team', 'away_team', 'match_date'];
    foreach ($required as $field) {
        if (empty($body[$field])) {
            http_response_code(400);
            echo json_encode(['error' => "Missing required field: $field"]);
            exit;
        }
    }

    try {
        $stmt = getDB()->prepare("
            INSERT INTO watchlist (match_id, home_team, away_team, match_date, home_crest, away_crest)
            VALUES (:match_id, :home_team, :away_team, :match_date, :home_crest, :away_crest)
        ");
        $stmt->execute([
            'match_id'   => (int) $body['match_id'],
            'home_team'  => $body['home_team'],
            'away_team'  => $body['away_team'],
            'match_date' => date('Y-m-d H:i:s', strtotime($body['match_date'])),
            'home_crest' => $body['home_crest'] ?? '',
            'away_crest' => $body['away_crest'] ?? '',
        ]);
        echo json_encode(['success' => true, 'id' => getDB()->lastInsertId()]);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') {
            http_response_code(409);
            echo json_encode(['error' => 'Match already in watchlist']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Database error']);
        }
    }
    exit;
}


if ($method === 'DELETE') {
    $matchId = (int) ($_GET['id'] ?? 0);
    if (!$matchId) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing match id']);
        exit;
    }

    $stmt = getDB()->prepare("DELETE FROM watchlist WHERE match_id = ?");
    $stmt->execute([$matchId]);

    if ($stmt->rowCount() === 0) {
        http_response_code(404);
        echo json_encode(['error' => 'Match not found in watchlist']);
        exit;
    }

    echo json_encode(['success' => true]);
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
