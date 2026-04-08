const Watchlist = {
    KEY: 'pl_watchlist_ids',

    getIds() {
        try {
            return JSON.parse(localStorage.getItem(this.KEY) || '[]');
        } catch {
            return [];
        }
    },

    has(id) {
        return this.getIds().includes(Number(id));
    },

    add(match) {
        const ids = this.getIds();
        if (!ids.includes(Number(match.id))) {
            ids.push(Number(match.id));
            localStorage.setItem(this.KEY, JSON.stringify(ids));
        }

        fetch('/Football_Project_PHP/api/watchlist.php', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                match_id: match.id,
                home_team: match.homeTeam.name,
                away_team: match.awayTeam.name,
                match_date: match.date,
                home_crest: match.homeTeam.crest,
                away_crest: match.awayTeam.crest,
            })
        }).catch(() => {
        });
        this.updateBadge();
    },

    remove(matchId) {
        const ids = this.getIds().filter(i => i !== Number(matchId));
        localStorage.setItem(this.KEY, JSON.stringify(ids));
        fetch(`/Football_Project_PHP/api/watchlist.php?id=${matchId}`, {method: 'DELETE'}).catch(() => {
        });
        this.updateBadge();
    },

    toggle(match, btn) {
        if (this.has(match.id)) {
            this.remove(match.id);
            btn.classList.remove('watching');
            btn.title = 'Add to watchlist';
        } else {
            this.add(match);
            btn.classList.add('watching');
            btn.title = 'Remove from watchlist';
        }
    },

    updateBadge() {
        const badge = document.getElementById('watchlist-count');
        if (!badge) return;
        const count = this.getIds().length;
        badge.textContent = count;
        badge.classList.toggle('visible', count > 0);
    }
};

function formatDate(utcStr) {
    const d = new Date(utcStr);
    return d.toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'short'});
}

function formatTime(utcStr) {
    const d = new Date(utcStr);
    return d.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'});
}

function formatDateTime(utcStr) {
    const d = new Date(utcStr);
    const date = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    return `${date} · ${time}`;
}

function crestImg(url, name, cls = 'team-crest') {
    if (url) return `<img src="${url}" alt="${name}" class="${cls}" onerror="this.replaceWith(makePlaceholder())">`;
    return `<div class="team-crest-placeholder">⚽</div>`;
}

function makePlaceholder() {
    const d = document.createElement('div');
    d.className = 'team-crest-placeholder';
    d.textContent = '⚽';
    return d;
}


async function initResultsPage() {
    const container = document.getElementById('matches-container');
    const tabs = document.querySelectorAll('.filter-tab');
    if (!container) return;

    let allMatches = [];
    let currentFilter = 'ALL';

    async function loadMatches() {
        container.innerHTML = `<div class="loading"><div class="spinner"></div> Loading matches…</div>`;
        try {
            const res = await fetch('/Football_Project_PHP/matches.php');
            const data = await res.json();
            if (data.error) throw new Error(data.error);
            allMatches = data.matches;
            renderMatches();
        } catch (e) {
            container.innerHTML = `<div class="error-msg">⚠ ${e.message || 'Failed to load matches'}</div>`;
        }
    }

    function renderMatches() {
        let filtered = currentFilter === 'ALL'
            ? allMatches
            : currentFilter === 'UPCOMING' ? allMatches.filter(m => m.status === 'SCHEDULED' ||
                    m.status === 'TIMED')
                : allMatches.filter(m => m.status === currentFilter);

        if (currentFilter === 'UPCOMING') {
            filtered = [...filtered].sort((a, b) => new Date(a.date) - new Date(b.date));
        } else {
            filtered = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));
        }
        if (!filtered.length) {
            container.innerHTML = `<div class="loading">No matches found.</div>`;
            return;
        }

        container.innerHTML = filtered.map((m, i) => buildMatchCard(m, i)).join('');
        // Attach watchlist button events
        container.querySelectorAll('.btn-watch').forEach(btn => {
            btn.addEventListener('click', () => {
                const match = allMatches.find(m => m.id == btn.dataset.matchId);
                if (match) Watchlist.toggle(match, btn);
            });
        });
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.dataset.filter;
            renderMatches();
        });
    });

    await loadMatches();
}

function buildMatchCard(m, index) {
    const isFinished = m.status === 'FINISHED';
    const isScheduled = m.status === 'SCHEDULED' || m.status === 'TIMED';
    const watching = Watchlist.has(m.id);

    let winnerClass = '';
    if (isFinished && m.winner === 'HOME_TEAM') winnerClass = 'winner-home';
    else if (isFinished && m.winner === 'AWAY_TEAM') winnerClass = 'winner-away';
    else if (isFinished && m.winner === 'DRAW') winnerClass = 'draw';

    const dateStr = formatDateTime(m.date);

    const scoreDisplay = isFinished
        ? `<div class="score">${m.score.home} – ${m.score.away}</div>
       <div class="score-status">FT</div>
       <div class="score-datetime muted">${dateStr}</div>`
        : `<div class="score-datetime upcoming">${dateStr}</div>
       <div class="score">vs</div>`;

    return `
    <div class="match-card ${winnerClass}" style="animation-delay:${index * 0.04}s">
        <div class="team">
            ${crestImg(m.homeTeam.crest, m.homeTeam.name)}
            <div class="team-name">
                ${m.homeTeam.short}
                <small>${m.homeTeam.name}</small>
            </div>
        </div>
        <div class="score-block">${scoreDisplay}</div>
        <div class="team away">
            ${crestImg(m.awayTeam.crest, m.awayTeam.name)}
            <div class="team-name">
                ${m.awayTeam.short}
                <small>${m.awayTeam.name}</small>
            </div>
        </div>
        <div class="match-actions">
            <button class="btn-watch ${watching ? 'watching' : ''}"
                    data-match-id="${m.id}"
                    title="${watching ? 'Remove from watchlist' : 'Add to watchlist'}">
                ${watching ? '★' : '☆'}
            </button>
        </div>
    </div>`;
}

async function initStandingsPage() {
    const container = document.getElementById('standings-container');
    if (!container) return;

    container.innerHTML = `<div class="loading"><div class="spinner"></div> Loading standings…</div>`;

    try {
        const res = await fetch('/Football_Project_PHP/api/standings.php');
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        container.innerHTML = buildStandingsTable(data.standings);
    } catch (e) {
        container.innerHTML = `<div class="error-msg">⚠ ${e.message || 'Failed to load standings'}</div>`;
    }
}

function zoneClass(pos) {
    if (pos <= 4) return 'zone-cl';
    if (pos === 5) return 'zone-el';
    if (pos === 6) return 'zone-ecl';
    if (pos >= 18) return 'zone-rel';
    return '';
}

function buildFormDots(form) {
    if (!form) return '—';
    return form.split(',').slice(-5).map(r =>
        `<div class="form-dot ${r.trim()}" title="${r.trim()}"></div>`
    ).join('');
}

function buildStandingsTable(rows) {
    const bodyRows = rows.map((r, i) => `
        <tr class="${zoneClass(r.position)}" style="animation-delay:${i * 0.03}s">
            <td>${r.position}</td>
            <td>
                <div class="team-cell">
                    ${r.team.crest ? `<img src="${r.team.crest}" alt="${r.team.name}" class="crest-sm">` : ''}
                    <span>${r.team.short}</span>
                    <span>${r.team.short}</span>
                </div>
            </td>
            <td>${r.played}</td>
            <td class="hide-mobile">${r.won}</td>
            <td class="hide-mobile">${r.draw}</td>
            <td class="hide-mobile">${r.lost}</td>
            <td class="hide-mobile">${r.goalsFor}:${r.goalsAgainst}</td>
            <td class="hide-mobile">${r.goalDiff > 0 ? '+' : ''}${r.goalDiff}</td>
            <td class="pts-cell">${r.points}</td>
            <td class="hide-mobile"><div class="form-dots">${buildFormDots(r.form)}</div></td>
        </tr>`
    ).join('');

    return `
    <table class="standings-table">
        <thead>
            <tr>
                <th>#</th>
                <th style="text-align:left">Team</th>
                <th>MP</th>
                <th class="hide-mobile">W</th>
                <th class="hide-mobile">D</th>
                <th class="hide-mobile">L</th>
                <th class="hide-mobile">Goals</th>
                <th class="hide-mobile">GD</th>
                <th>Pts</th>
                <th class="hide-mobile">Form</th>
            </tr>
        </thead>
        <tbody>${bodyRows}</tbody>
    </table>`;
}

async function initWatchlistPage() {
    const container = document.getElementById('watchlist-container');
    if (!container) return;

    container.innerHTML = `<div class="loading"><div class="spinner"></div> Loading watchlist…</div>`;

    try {
        const res = await fetch('/Football_Project_PHP/api/watchlist.php');
        const data = await res.json();
        const list = data.watchlist || [];

        if (!list.length) {
            container.innerHTML = `
                <div class="watchlist-empty">
                    <div class="empty-icon">☆</div>
                    <h2>No matches saved yet</h2>
                    <p>Go to <a href="/index.php">Results</a> and star matches to add them here.</p>
                </div>`;
            return;
        }

        container.innerHTML = `<div class="matches-grid">${list.map((m, i) => buildWatchlistCard(m, i)).join('')}</div>`;

        container.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.matchId;
                const row = btn.closest('.match-card');
                row.style.opacity = '0.4';
                await fetch(`/Football_Project_PHP/api/watchlist.php?id=${id}`, {method: 'DELETE'});
                Watchlist.remove(id);
                row.remove();
                if (!container.querySelector('.match-card')) initWatchlistPage();
            });
        });
    } catch (e) {
        container.innerHTML = `<div class="error-msg">⚠ Failed to load watchlist</div>`;
    }
}

function buildWatchlistCard(m, index) {
    const d = new Date(m.match_date);
    const isPast = d < new Date();
    return `
    <div class="match-card" style="animation-delay:${index * 0.05}s">
        <div class="team">
            ${m.home_crest ? `<img src="${m.home_crest}" class="team-crest" alt="">` : '<div class="team-crest-placeholder">⚽</div>'}
            <div class="team-name">${m.home_team}</div>
        </div>
        <div class="score-block">
            <div class="score-date">${formatDate(m.match_date)}</div>
            <div class="score">${isPast ? 'FT' : 'vs'}</div>
            <div class="score-status">${formatTime(m.match_date)}</div>
        </div>
        <div class="team away">
            ${m.away_crest ? `<img src="${m.away_crest}" class="team-crest" alt="">` : '<div class="team-crest-placeholder">⚽</div>'}
            <div class="team-name">${m.away_team}</div>
        </div>
        <div class="match-actions">
            <button class="btn-remove btn-watch watching" data-match-id="${m.match_id}" title="Remove">✕</button>
        </div>
    </div>`;
}

document.addEventListener('DOMContentLoaded', () => {
    Watchlist.updateBadge();
    initResultsPage();
    initStandingsPage();
    initWatchlistPage();
});
