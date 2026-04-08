<?php
$pageTitle = 'Results';
require_once __DIR__ . '/header.php';
?>

<div class="page-header">
    <h1>Match Results</h1>
    <p>Premier League · Current Season</p>
</div>

<div class="filter-tabs">
    <button class="filter-tab active" data-filter="ALL">All</button>
    <button class="filter-tab" data-filter="FINISHED">Finished</button>
    <button class="filter-tab" data-filter="UPCOMING">Upcoming</button>
    <button class="filter-tab" data-filter="IN_PLAY">Live</button>
</div>

<div class="matches-grid" id="matches-container">

</div>

<?php require_once __DIR__ . '/footer.php'; ?>
