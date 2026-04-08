<?php

$pageTitle = $pageTitle ?? 'Football Dashboard';
?>
<!DOCTYPE html>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= htmlspecialchars($pageTitle) ?> · PL Dashboard</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap"
          rel="stylesheet">
    <link rel="stylesheet" href="/Football_Project_PHP/style.css">
</head>
<body>

<nav class="navbar">
    <a href="/index.php" class="nav-brand">
        <span class="brand-icon">⚽</span>
        <span class="brand-text">PL<em>Dashboard</em></span>
    </a>
    <ul class="nav-links">
        <li><a href="/index.php"
               class="<?= basename($_SERVER['PHP_SELF']) === 'index.php' ? 'active' : '' ?>">Results</a></li>
        <li><a href="/Football_Project_PHP/standings.php"
               class="<?= basename($_SERVER['PHP_SELF']) === 'standings.php' ? 'active' : '' ?>">Standings</a></li>
        <li><a href="/Football_Project_PHP/watchlist.php"
               class="<?= basename($_SERVER['PHP_SELF']) === 'watchlist.php' ? 'active' : '' ?>">
                Watchlist <span id="watchlist-count" class="badge"></span>
            </a></li>
    </ul>
</nav>

<main class="container">
