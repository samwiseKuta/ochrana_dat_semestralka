let currentDay = '2027-06-12';

document.addEventListener('DOMContentLoaded', () => {
    loadVenuesFilter();
    loadGenresFilter();
    loadSchedule();
    loadArtists();
    loadStages();
});

// View switcher
function switchTab(tabId) {
    const views = ['hero', 'schedule', 'artists', 'stages', 'login'];
    views.forEach(view => {
        const el = document.getElementById(`view-${view}`);
        if (el) el.style.display = (view === tabId) ? 'block' : 'none';
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Day Selector
function setDay(day) {
    currentDay = day;
    ['2027-06-12', '2027-06-13', '2027-06-14'].forEach(d => {
        const btn = document.getElementById(`day-${d}`);
        if (btn) btn.classList.toggle('active', d === day);
    });
    loadSchedule();
}

// Load dropdown options
async function loadVenuesFilter() {
    try {
        const res = await fetch('/api/venues');
        const venues = await res.json();
        const select = document.getElementById('filter-venue');
        venues.forEach(v => {
            const opt = document.createElement('option');
            opt.value = v.id;
            opt.textContent = v.name;
            select.appendChild(opt);
        });
    } catch (err) {
        console.error('Error loading venues:', err);
    }
}

async function loadGenresFilter() {
    try {
        const res = await fetch('/api/genres');
        const genres = await res.json();
        const select = document.getElementById('filter-genre');
        genres.forEach(g => {
            const opt = document.createElement('option');
            opt.value = g;
            opt.textContent = g;
            select.appendChild(opt);
        });
    } catch (err) {
        console.error('Error loading genres:', err);
    }
}

// Fetch & render schedule
async function loadSchedule() {
    const venueId = document.getElementById('filter-venue').value;
    const genre = document.getElementById('filter-genre').value;
    const container = document.getElementById('schedule-container');

    container.innerHTML = '<div style="padding:30px; text-align:center; color:#666;">Loading...</div>';

    try {
        const url = `/api/schedule?date=${currentDay}&venueId=${encodeURIComponent(venueId)}&genre=${encodeURIComponent(genre)}`;
        const res = await fetch(url);
        const events = await res.json();

        if (!events.length) {
            container.innerHTML = '<div style="padding:40px; text-align:center; color:#888;">No performances scheduled for selected filters.</div>';
            return;
        }

        container.innerHTML = events.map(ev => `
            <div class="show-row">
                <time>${ev.event_time}</time>
                <div class="timeline-mark"><span></span></div>
                <div class="show-info">
                    <small>${ev.venue_name} • ${ev.duration_minutes} MINS</small>
                    <h3>${ev.performer_name}</h3>
                    <p>${ev.title} (${ev.genre})</p>
                </div>
            </div>
        `).join('');
    } catch (err) {
        container.innerHTML = '<div style="padding:30px; text-align:center; color:#ff264f;">Failed to load schedule.</div>';
    }
}

// Fetch & render performers
async function loadArtists() {
    const search = document.getElementById('artist-search-input').value;
    const container = document.getElementById('artist-grid-container');

    try {
        const res = await fetch(`/api/performers?search=${encodeURIComponent(search)}`);
        const performers = await res.json();

        container.innerHTML = performers.map(p => `
            <div class="artist-card">
                <strong>${p.name}</strong>
                <small>${p.genre}</small>
            </div>
        `).join('');
    } catch (err) {
        container.innerHTML = '<div style="padding:30px; text-align:center; color:#ff264f;">Failed to load lineup.</div>';
    }
}

// Fetch & render stages
async function loadStages() {
    const container = document.getElementById('stage-grid-container');

    try {
        const res = await fetch('/api/venues');
        const venues = await res.json();

        container.innerHTML = venues.map(v => `
            <article class="stage-card">
                <small>${v.type}</small>
                <h2>${v.name}</h2>
                <p>Capacity: ${v.capacity.toLocaleString()} fans</p>
            </article>
        `).join('');
    } catch (err) {
        container.innerHTML = '<div style="padding:30px; text-align:center; color:#ff264f;">Failed to load stages.</div>';
    }
}

// Login handler
async function handleLogin(e) {
    e.preventDefault();
    const msgDiv = document.getElementById('login-message');
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    msgDiv.style.color = '#888';
    msgDiv.textContent = 'Authenticating...';

    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (res.ok) {
            msgDiv.style.color = '#4caf50';
            msgDiv.textContent = `Welcome ${data.user.username} (${data.user.role})`;
        } else {
            msgDiv.style.color = '#ff264f';
            msgDiv.textContent = data.error || 'Login failed';
        }
    } catch (err) {
        msgDiv.style.color = '#ff264f';
        msgDiv.textContent = 'Server connection error';
    }
}
