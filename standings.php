<?php
$pageTitle = 'Standings';
require_once __DIR__ . '/header.php';
?>

<div class="page-header">
    <h1>Standings</h1>
    <p>Premier League · Current Season Table</p>
</div>

<div class="legend">
    <div class="legend-item">
        <div class="legend-dot" style="background:#4da6ff"></div>
        <span>Champions League</span>
    </div>
    <div class="legend-item">
        <div class="legend-dot" style="background:#ff9f43"></div>
        <span>Europa League</span>
    </div>
    <div class="legend-item">
        <div class="legend-dot" style="background:var(--green)"></div>
        <span>Conference League</span>
    </div>
    <div class="legend-item">
        <div class="legend-dot" style="background:var(--red)"></div>
        <span>Relegation</span>
    </div>
</div>

<div id="standings-container">
</div>

<?php require_once __DIR__ . '/footer.php'; ?>
<?php require_once __DIR__ . '/footer.php'; ?>
