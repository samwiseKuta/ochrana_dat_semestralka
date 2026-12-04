/* ==========================================================================
   1. SPRÁVA UŽIVATELE A ULOŽENÉHO HARMONOGRAMU (API + LOCALSTORAGE CACHE)
   ========================================================================== */
function getCurrentUser() {
    return JSON.parse(localStorage.getItem("currentUser"));
}

function logout() {
    const user = getCurrentUser();
    if (user) {
        localStorage.removeItem(`schedule_${user.id}`);
    }
    localStorage.removeItem("currentUser");

    if (window.location.pathname.includes("schedule.html")) {
        window.location.href = "login.html";
    } else {
        window.location.reload();
    }
}

function getSavedEvents() {
    const user = getCurrentUser();
    if (!user) return [];

    const saved = localStorage.getItem(`schedule_${user.id}`);
    return saved ? JSON.parse(saved) : [];
}

// Synchronizuje uložené koncerty ze SQLite databáze do lokální cache
async function syncSavedEventsFromServer() {
    const user = getCurrentUser();
    if (!user) return [];

    try {
        const res = await fetch(`/api/schedule/${encodeURIComponent(user.id)}`);
        if (!res.ok) throw new Error("Chyba při načítání harmonogramu ze serveru");
        const eventIds = await res.json();
        localStorage.setItem(`schedule_${user.id}`, JSON.stringify(eventIds));
        return eventIds;
    } catch (err) {
        console.warn("Nepodařilo se synchronizovat harmonogram se serverem:", err);
        return getSavedEvents();
    }
}

function toggleEvent(eventId) {
    const user = getCurrentUser();
    if (!user) {
        alert("Pro uložení koncertu se musíš přihlásit!");
        return false;
    }

    let saved = getSavedEvents();

    if (saved.includes(eventId)) {
        saved = saved.filter((id) => id !== eventId);
    } else {
        saved.push(eventId);
    }

    localStorage.setItem(`schedule_${user.id}`, JSON.stringify(saved));

    // Odeslání změny na backend (IDOR zranitelný endpoint podle user.id)
    fetch(`/api/schedule/${encodeURIComponent(user.id)}/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId })
    }).catch((err) => console.error("Chyba při ukládání koncertu na server:", err));

    return saved.includes(eventId);
}

/* ==========================================================================
   2. GLOBÁLNÍ NAVIGACE, DROPDOWN ÚČTU A STAV PŘIHLÁŠENÍ V HLAVIČCE
   ========================================================================== */
function updateAuthUI() {
    const user = getCurrentUser();

    const scheduleLinks = document.querySelectorAll('header a[href*="schedule.html"]');
    const loginLinks = document.querySelectorAll('header a[href*="login.html"]');

    if (user) {
        scheduleLinks.forEach((link) => {
            link.style.display = "";
        });

        loginLinks.forEach((link) => {
            const icon = link.querySelector("i");
            if (icon) {
                icon.className = "fa-solid fa-right-from-bracket";
                link.innerHTML = "";
                link.appendChild(icon);
                link.append(` Odhlásit se (${user.username})`);
            } else {
                link.textContent = `Odhlásit se (${user.username})`;
            }

            link.href = "#";
            link.addEventListener("click", (e) => {
                e.preventDefault();
                logout();
            });
        });
    } else {
        scheduleLinks.forEach((link) => {
            link.style.display = "none";
        });
    }
}

function setupNavigation() {
    const menuToggle = document.querySelector(".menu-toggle");
    const nav = document.querySelector("header nav");

    if (menuToggle && nav) {
        menuToggle.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();

            const isExpanded = nav.classList.toggle("active");
            menuToggle.classList.toggle("active", isExpanded);
            menuToggle.setAttribute("aria-expanded", isExpanded);
        });

        document.addEventListener("click", (e) => {
            if (nav.classList.contains("active") && !nav.contains(e.target) && !menuToggle.contains(e.target)) {
                nav.classList.remove("active");
                menuToggle.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");
            }
        });
    }

    const accountDropdown = document.querySelector(".account-dropdown");
    const accountBtn = document.getElementById("accountBtn");

    if (accountDropdown && accountBtn) {
        accountBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = accountDropdown.classList.toggle("open");
            accountBtn.setAttribute("aria-expanded", isOpen);
        });

        document.addEventListener("click", (e) => {
            if (!accountDropdown.contains(e.target)) {
                accountDropdown.classList.remove("open");
                accountBtn.setAttribute("aria-expanded", "false");
            }
        });
    }
}

function initGlobalHeader() {
    updateAuthUI();
    setupNavigation();
    if (getCurrentUser()) {
        syncSavedEventsFromServer();
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGlobalHeader);
} else {
    initGlobalHeader();
}

/* ==========================================================================
   3. SDÍLENÉ POMOCNÉ FUNKCE PRO DATA ZE SQLITE API, OBRÁZKY A KOLIZE
   ========================================================================== */
const DAY_LABELS = {
    "2027-06-12": { title: "PÁTEK", sub: "12. 6.", nice: "Pátek 12. června", short: "PÁ" },
    "2027-06-13": { title: "SOBOTA", sub: "13. 6.", nice: "Sobota 13. června", short: "SO" },
    "2027-06-14": { title: "NEDĚLE", sub: "14. 6.", nice: "Neděle 14. června", short: "NE" }
};

function formatNiceDate(rawDate) {
    return DAY_LABELS[rawDate]?.nice || rawDate;
}

function resolveBandImagePath(rawImg, perfId, isRootPage = false) {
    const prefix = isRootPage ? "src/" : "../";
    if (!rawImg) return `${prefix}assets/bands/${perfId}.jpg`;
    if (isRootPage) return rawImg;
    return rawImg.startsWith("src/") ? `../${rawImg.slice(4)}` : rawImg;
}

function escapeXml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

// Načte data z /api/festival (SQLite) a zabalí je do XML struktury, kterou očekávají všechny stránky
async function fetchFestivalXml() {
    const parser = new DOMParser();

    const response = await fetch("/api/festival");
    if (!response.ok) throw new Error(`HTTP chyba (${response.status})`);

    const { venues = [], performers = [], events = [] } = await response.json();

    const venuesXml = venues
        .map(
            (v) => `
            <venue id="${escapeXml(v.id)}">
                <name>${escapeXml(v.name)}</name>
                <type>${escapeXml(v.type)}</type>
                <capacity>${escapeXml(v.capacity)}</capacity>
            </venue>`
        )
        .join("");

    const performersXml = performers
        .map(
            (p) => `
            <performer id="${escapeXml(p.id)}">
                <name>${escapeXml(p.name)}</name>
                <genre>${escapeXml(p.genre)}</genre>
                <image>${escapeXml(p.image || "")}</image>
            </performer>`
        )
        .join("");

    const eventsXml = events
        .map(
            (e) => `
            <event id="${escapeXml(e.id)}" venueRef="${escapeXml(e.venue_id)}" performerRef="${escapeXml(e.performer_id)}">
                <date>${escapeXml(e.event_date)}</date>
                <time>${escapeXml(e.event_time)}</time>
                <duration>${escapeXml(e.duration_minutes)}</duration>
                <title>${escapeXml(e.title)}</title>
            </event>`
        )
        .join("");

    const xmlString = `<?xml version="1.0" encoding="UTF-8"?>
        <festival name="RockStorm" year="2027">
            <venues>${venuesXml}</venues>
            <performers>${performersXml}</performers>
            <program>${eventsXml}</program>
        </festival>`;

    return parser.parseFromString(xmlString, "application/xml");
}

function buildTimeRange(timeStr, durationMinutes = 60) {
    if (!timeStr) return null;

    const match = timeStr.match(/(\d{1,2}):(\d{2})/);
    if (!match) return null;

    const start = Number(match[1]) * 60 + Number(match[2]);
    const end = start + (Number(durationMinutes) || 60);

    const formatHHMM = (totalMins) => {
        const normalized = ((totalMins % (24 * 60)) + (24 * 60)) % (24 * 60);
        const h = String(Math.floor(normalized / 60)).padStart(2, "0");
        const m = String(normalized % 60).padStart(2, "0");
        return `${h}:${m}`;
    };

    return {
        start,
        end,
        startStr: formatHHMM(start),
        endStr: formatHHMM(end)
    };
}

function rangesOverlap(rangeA, rangeB) {
    if (!rangeA || !rangeB) return false;
    return rangeA.start < rangeB.end && rangeB.start < rangeA.end;
}

function findSavedCollision(targetEvent, allEvents, savedIds) {
    if (!targetEvent || !savedIds.includes(targetEvent.id) || !targetEvent.range) return null;

    return (
        allEvents.find((other) => {
            if (other.id === targetEvent.id) return false;
            if (!savedIds.includes(other.id)) return false;
            if (other.date !== targetEvent.date || !other.range) return false;
            return rangesOverlap(targetEvent.range, other.range);
        }) || null
    );
}

function setupModalCloseHandlers(modal, closeBtn) {
    if (!modal) return;

    if (closeBtn) {
        closeBtn.addEventListener("click", () => {
            modal.style.display = "none";
        });
    }

    window.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.style.display = "none";
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.style.display === "flex") {
            modal.style.display = "none";
        }
    });
}
