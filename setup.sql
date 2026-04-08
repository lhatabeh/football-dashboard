

CREATE DATABASE IF NOT EXISTS football_dashboard
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE football_dashboard;


CREATE TABLE IF NOT EXISTS watchlist (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    match_id     INT          NOT NULL UNIQUE,
    home_team    VARCHAR(100) NOT NULL,
    away_team    VARCHAR(100) NOT NULL,
    match_date   DATETIME     NOT NULL,
    competition  VARCHAR(100) NOT NULL DEFAULT 'Premier League',
    home_crest   VARCHAR(255),
    away_crest   VARCHAR(255),
    added_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS api_cache (
    cache_key    VARCHAR(255) PRIMARY KEY,
    response     LONGTEXT     NOT NULL,
    expires_at   DATETIME     NOT NULL,
    created_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);
