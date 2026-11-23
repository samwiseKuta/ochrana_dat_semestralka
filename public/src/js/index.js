document.addEventListener('DOMContentLoaded', async () => {
    const programSection = document.getElementById('homeProgramSection');
    const expandProgramBtn = document.getElementById('expandProgramBtn');

    if (programSection && expandProgramBtn) {
        programSection.addEventListener('click', (e) => {
            if (e.target.closest('#expandProgramBtn')) {
                const isExpanded = programSection.classList.toggle('expanded');
                expandProgramBtn.setAttribute('aria-expanded', isExpanded);
                expandProgramBtn.querySelector('span').textContent = isExpanded
                    ? 'SBALIT PROGRAM'
                    : 'ZOBRAZIT CELÝ PROGRAM';
            }
        });
    }

    setupModalListeners();
    if (typeof setupInfoModalListeners === 'function') {
        setupInfoModalListeners();
    }
    await loadFestivalData();
});

let allPerformers = [];
let allEvents = [];
let currentEventId = null;

async function loadFestivalData() {
    try {
        const xmlDoc = await fetchFestivalXml('src/data/data.xml');

        const rawEvents = Array.from(xmlDoc.querySelectorAll('event'));
        const rawVenues = Array.from(xmlDoc.querySelectorAll('venue'));
        const rawPerformers = Array.from(xmlDoc.querySelectorAll('performer'));

        allPerformers = rawPerformers.map(perf => {
            const perfId = perf.getAttribute('id');
            const perfName = perf.querySelector('name')?.textContent || 'Neznámá kapela';
            const genre = perf.querySelector('genre')?.textContent || 'Rock';
            const rawImg = perf.querySelector('image')?.textContent?.trim() || '';
            const image = resolveBandImagePath(rawImg, perfId, true);

            const perfEvent = rawEvents.find(ev => ev.getAttribute('performerRef') === perfId);
            let eventData = null;

            if (perfEvent) {
                const venueRef = perfEvent.getAttribute('venueRef');
                const venueNode = rawVenues.find(v => v.getAttribute('id') === venueRef);
                const venueName = venueNode?.querySelector('name')?.textContent || 'Neznámá stage';
                const rawDate = perfEvent.querySelector('date')?.textContent || '';

                eventData = {
                    eventId: perfEvent.getAttribute('id'),
                    venueId: venueRef,
                    time: perfEvent.querySelector('time')?.textContent || '',
                    date: formatNiceDate(rawDate),
                    rawDate: rawDate,
                    venueName: venueName
                };
            }

            return { id: perfId, name: perfName, genre, image, event: eventData };
        });

        allEvents = rawEvents.map(ev => {
            const venueRef = ev.getAttribute('venueRef');
            const perfRef = ev.getAttribute('performerRef');
            const venueNode = rawVenues.find(v => v.getAttribute('id') === venueRef);
            const perfNode = rawPerformers.find(p => p.getAttribute('id') === perfRef);
            const rawDate = ev.querySelector('date')?.textContent || '';
            const time = ev.querySelector('time')?.textContent || '';
            const duration = Number(ev.querySelector('duration')?.textContent) || 60;
            const rawImg = perfNode?.querySelector('image')?.textContent?.trim() || '';

        return {
            id: ev.getAttribute('id'),
            venueId: venueRef,
            date: rawDate,
            niceDate: formatNiceDate(rawDate),
            time,
            range: buildTimeRange(time, duration),
            venueName: venueNode?.querySelector('name')?.textContent || 'Stage',
            perfName: perfNode?.querySelector('name')?.textContent || 'Vystoupení',
            genre: perfNode?.querySelector('genre')?.textContent || 'Rock',
            image: resolveBandImagePath(rawImg, perfRef, true)
        };
    });

    } catch (err) {
        console.warn('XML nebylo načteno, používám záložní data.', err);
        allPerformers = [
            { id: '1', name: 'SIMPLE PLAN', genre: 'POP PUNK', image: '', event: null },
            { id: '2', name: 'BEARTOOTH', genre: 'METALCORE', image: '', event: null },
            { id: '3', name: 'DAUGHTRY', genre: 'ALT ROCK', image: '', event: null },
            { id: '4', name: 'KILLSWITCH ENGAGE', genre: 'METALCORE', image: '', event: null },
            { id: '5', name: 'NAPALM DEATH', genre: 'GRINDCORE', image: '', event: null },
            { id: '6', name: 'JOOST', genre: 'ELECTRO PUNK', image: '', event: null }
        ];
    }

    renderMarquee(allPerformers);
    renderHomeProgram(allEvents);
}

function renderMarquee(performers) {
    if (!performers.length) return;

    const rows = [
        document.getElementById('marqueeRow1'),
        document.getElementById('marqueeRow2'),
        document.getElementById('marqueeRow3')
    ];

    rows.forEach((rowEl, rowIndex) => {
        if (!rowEl) return;

        const shifted = [
            ...performers.slice(rowIndex * 3),
            ...performers.slice(0, rowIndex * 3)
        ];

        const loopItems = [...shifted, ...shifted, ...shifted];

        rowEl.innerHTML = loopItems.map(band => `
            <button type="button" class="band-pill" data-band-name="${band.name}">
                <div class="band-pill-media">
                    <img src="${band.image}" alt="${band.name}" class="band-pill-img" 
                         onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <span class="band-pill-badge" style="display: none;">${band.name.charAt(0)}</span>
                </div>
                <span class="band-pill-name">${band.name}</span>
                <span class="band-pill-genre">${band.genre}</span>
            </button>
        `).join('');

        rowEl.addEventListener('click', (e) => {
            const pill = e.target.closest('.band-pill');
            if (!pill) return;

            const bandName = pill.getAttribute('data-band-name');
            const bandObj = allPerformers.find(b => b.name === bandName);
            if (bandObj) openModal(bandObj);
        });
    });
}

function renderHomeProgram(events) {
    const days = ['2027-06-12', '2027-06-13', '2027-06-14'];
    const LIMIT = 6;
    let hasMoreEvents = false;

    days.forEach(dateStr => {
        const container = document.getElementById(`events-${dateStr}`);
        if (!container) return;

        const dayEvents = events
            .filter(ev => ev.date === dateStr)
            .sort((a, b) => a.time.localeCompare(b.time));

        if (dayEvents.length === 0) {
            container.innerHTML = '<p class="mini-event-stage">Program brzy doplníme.</p>';
            return;
        }

        if (dayEvents.length > LIMIT) hasMoreEvents = true;

        container.innerHTML = dayEvents.map((ev, index) => {
            const extraClass = index >= LIMIT ? 'extra-event' : '';
            return `
                <div class="mini-event-row ${extraClass}" data-event-id="${ev.id}">
                    <p class="mini-event-band">${ev.perfName}</p>
                    <div class="mini-event-meta">
                        <span class="mini-event-stage">${ev.venueName}</span>
                        <span class="mini-event-time">${ev.time}</span>
                    </div>
                </div>
            `;
        }).join('');

        container.addEventListener('click', (e) => {
            const row = e.target.closest('.mini-event-row');
            if (!row) return;

            const evId = row.getAttribute('data-event-id');
            const evObj = allEvents.find(item => item.id === evId);
            if (evObj) {
            openModal({
                name: evObj.perfName,
                genre: evObj.genre,
                image: evObj.image,
                event: {
                    eventId: evObj.id,
                    venueId: evObj.venueId,
                    rawDate: evObj.date,
                    time: evObj.time,
                    date: evObj.niceDate,
                    venueName: evObj.venueName
                }
            });
        }
        });
    });

    const expandWrapper = document.querySelector('.program-expand-wrapper');
    if (expandWrapper && !hasMoreEvents) {
        expandWrapper.style.display = 'none';
    }
}

function openModal(band) {
    const modal = document.getElementById('bandModal');
const modalBandImg = document.getElementById('modalBandImg');
const modalBandBadge = document.getElementById('modalBandBadge');
const modalBandName = document.getElementById('modalBandName');
const modalGenreStage = document.getElementById('modalGenreStage');
const modalTime = document.getElementById('modalTime');
const modalDate = document.getElementById('modalDate');
const modalSaveBtn = document.getElementById('modalSaveBtn');
const modalProgramLink = document.getElementById('modalProgramLink') || modal?.querySelector('.modal-link-btn');

    if (!modal) return;

modalBandName.textContent = band.name.toUpperCase();

if (modalBandImg && modalBandBadge) {
    modalBandImg.style.display = 'block';
    modalBandBadge.style.display = 'none';
    modalBandBadge.textContent = band.name.charAt(0).toUpperCase();
    modalBandImg.src = band.image || '';
    modalBandImg.alt = band.name;
}

const isLoggedIn = Boolean(getCurrentUser());

if (band.event) {
    modalGenreStage.textContent = `${band.genre} · ${band.event.venueName}`;
    modalTime.textContent = band.event.time;
    modalDate.textContent = band.event.date;
    currentEventId = band.event.eventId;

    if (modalProgramLink) {
        const params = new URLSearchParams({
            stage: band.event.venueId,
            date: band.event.rawDate,
            band: band.name
        });
        modalProgramLink.href = `src/pages/program.html?${params.toString()}`;
    }

    if (isLoggedIn) {
        updateModalSaveButtonState();
        modalSaveBtn.style.display = "block";
    } else {
        modalSaveBtn.style.display = "none";
    }
} else {
    modalGenreStage.textContent = `${band.genre} · (Termín zatím neurčen)`;
    modalTime.textContent = "--:--";
    modalDate.textContent = "Brzy oznámíme";
    currentEventId = null;
    modalSaveBtn.style.display = "none";

    if (modalProgramLink) {
        modalProgramLink.href = 'src/pages/program.html';
    }
}

modal.style.display = 'flex';
}

function setupModalListeners() {
    const modal = document.getElementById('bandModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modalSaveBtn = document.getElementById('modalSaveBtn');

    if (!modal) return;

    setupModalCloseHandlers(modal, closeModalBtn);

    if (modalSaveBtn) {
        modalSaveBtn.addEventListener('click', () => {
            if (!currentEventId) return;

            if (!getCurrentUser()) {
                alert('Pro uložení koncertu se musíš přihlásit!');
                return;
            }

            toggleEvent(currentEventId);
            updateModalSaveButtonState();
        });
    }
}

function updateModalSaveButtonState() {
    const modalSaveBtn = document.getElementById('modalSaveBtn');
    if (!currentEventId || !modalSaveBtn) return;

    const savedEvents = getSavedEvents();
    modalSaveBtn.classList.remove('saved', 'collision');

    if (savedEvents.includes(currentEventId)) {
        const currentEv = allEvents.find(e => e.id === currentEventId);
        const collidingEvent = findSavedCollision(currentEv, allEvents, savedEvents);

        if (collidingEvent) {
            modalSaveBtn.textContent = `⚠ Kolize s ${collidingEvent.perfName} (Odebrat)`;
            modalSaveBtn.classList.add('collision');
        } else {
            modalSaveBtn.textContent = 'Odebrat z harmonogramu';
            modalSaveBtn.classList.add('saved');
        }
    } else {
        modalSaveBtn.textContent = 'Přidat do harmonogramu';
    }
}