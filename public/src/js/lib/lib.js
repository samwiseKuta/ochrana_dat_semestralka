/* ==========================================================================
   1. SPRÁVA UŽIVATELE A ULOŽENÉHO HARMONOGRAMU (LOCALSTORAGE)
   ========================================================================== */
function getCurrentUser() {
    return JSON.parse(localStorage.getItem("currentUser"));
}

function logout() {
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
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGlobalHeader);
} else {
    initGlobalHeader();
}

/* ==========================================================================
   3. SDÍLENÉ POMOCNÉ FUNKCE PRO XML, DATA, OBRÁZKY A ČASOVÉ KOLIZE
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

async function fetchFestivalXml(xmlPath = "../data/data.xml") {
    const parser = new DOMParser();

    try {
        const response = await fetch(xmlPath);
        if (!response.ok) throw new Error(`HTTP chyba (${response.status})`);
        const xmlText = await response.text();
        return parser.parseFromString(xmlText, "application/xml");
    } catch (fetchErr) {
        console.warn("fetch() pro XML selhal (pravděpodobně file:///), načítám záložní data z data.js.", fetchErr);

        if (typeof FALLBACK_FESTIVAL_XML !== "undefined" && FALLBACK_FESTIVAL_XML.trim()) {
            return parser.parseFromString(FALLBACK_FESTIVAL_XML, "application/xml");
        }

        throw new Error("Nepodařilo se načíst XML ani záložní data z data.js.");
    }
}
async function fetchFestivalUsers(jsonPath = "../data/users.json") {
    try {
        const response = await fetch(jsonPath);
        if (!response.ok) throw new Error(`HTTP chyba (${response.status})`);
        const data = await response.json();
        return data.users || [];
    } catch (fetchErr) {
        console.warn("fetch() pro users.json selhal (pravděpodobně file:///), načítám záložní uživatele z data.js.", fetchErr);

        if (typeof FALLBACK_USERS_JSON !== "undefined" && Array.isArray(FALLBACK_USERS_JSON.users)) {
            return FALLBACK_USERS_JSON.users;
        }

        return [];
    }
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

    return allEvents.find((other) => {
        if (other.id === targetEvent.id) return false;
        if (!savedIds.includes(other.id)) return false;
        if (other.date !== targetEvent.date || !other.range) return false;
        return rangesOverlap(targetEvent.range, other.range);
    }) || null;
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