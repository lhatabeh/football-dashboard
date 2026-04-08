# ⚽ Premier League Dashboard

A full-stack PHP web application for tracking Premier League matches, standings, and saving matches to a personal watchlist.

Built with **PHP**, **MySQL**, and **Vanilla JS** — no frameworks, clean architecture.

---

## Features

- **Match Results** — Browse recent results and upcoming fixtures with score display and winner highlighting
- **Live Standings** — Full league table with European/relegation zone indicators and form guide
- **Watchlist** — Star any match to save it; persisted in MySQL and synced across sessions
- **API Caching** — DB-backed response cache to stay within football-data.org's free tier (10 req/min)
- **REST API Layer** — Clean PHP JSON endpoints consumed by vanilla JS frontend

---

## Project Structure

```
football_Project_PHP/
    api/
│   ├── matches.php        # GET /api/matches.php
│   ├── standings.php      # GET /api/standings.php
│   └── watchlist.php      # GET / POST / DELETE /api/watchlist.php
├── index.php          # Match results page
├── standings.php      # League standings page
├── watchlist.php      # Saved matches page
├── setup.sql          # Database initialization 
├── config.php         # API key, DB config, PDO connection
├── api_fetcher.php    # Cached HTTP client for football-data.org
├── header.php         # Shared HTML header + nav
├── footer.php         # Shared HTML footer
├── style.css          # Dark stadium-themed stylesheet
└── app.js             # Vanilla JS: fetch, render, watchlist state
```

---

## Setup

### 1. Prerequisites
- PHP 8.0
- MySQL 5.7
- XAMPP / WAMP / native LAMP stack
- A free API key from [football-data.org](https://www.football-data.org)

### 2. Database
```bash
mysql -u root -p < setup.sql
```

### 3. Configuration
Copy the example config and fill in your values:
```bash
cp /config.example.php /config.php
```
Then edit `/config.php` with your API key and DB credentials:
```php
define('API_KEY', 'your_api_key_here_from_football-data.org');
define('DB_HOST', 'localhost');
define('DB_NAME', 'football_dashboard');
define('DB_USER', 'root');
define('DB_PASS', '');
```

### 4. Run
Place the project in your XAMPP `htdocs` folder and visit:
```
http://localhost/football_Project_PHP/
```

---

## API Endpoints

| Method | Endpoint                           | Description |
|--------|------------------------------------|-------------|
| `GET` | `/api/matches.php`                 | All recent matches |
| `GET` | `/api/matches.php?status=FINISHED` | Only results |
| `GET` | `/api/matches.php?status=UPCOMING` | Upcoming fixtures |
| `GET` | `/api/matches.php?status=IN_PLAY` | Live matches (requires paid API plan) |
| `GET` | `/api/standings.php`               | Full league table |
| `GET` | `/api/watchlist.php`               | List saved matches |
| `POST` | `/api/watchlist.php`               | Add match to watchlist |
| `DELETE` | `/api/watchlist.php?id={match_id}` | Remove from watchlist |

---

## Tech Decisions

- **No framework** — Pure PHP keeps the codebase immediately readable; no boilerplate to wade through
- **PDO with prepared statements** — Protection against SQL injection, clean parameterized queries
- **DB caching layer** — Avoids hitting the API rate limit on every page load; standings cached 30 min, matches 5 min
- **Vanilla JS** — No build step, no dependencies; fetch + DOM manipulation is sufficient for this scale
- **localStorage + server sync** — Watchlist state is immediately reflected in the UI (localStorage) while also persisted server-side (MySQL)

---

## Data Source

[football-data.org](https://www.football-data.org) — Free tier supports Premier League data including matches, standings, and team info.

---


## Author

Proudly made by **Laith Hatabeh Karajah**
