document.addEventListener("DOMContentLoaded", async () => {
    const bandList = document.getElementById("bandList");
    const searchInput = document.getElementById("searchInput");

    const modal = document.getElementById("bandModal");
    const closeModalBtn = document.getElementById("closeModalBtn");
    const modalBandImg = document.getElementById("modalBandImg");
    const modalBandBadge = document.getElementById("modalBandBadge");
    const modalBandName = document.getElementById("modalBandName");
    const modalGenreStage = document.getElementById("modalGenreStage");
    const modalTime = document.getElementById("modalTime");
    const modalDate = document.getElementById("modalDate");
    const modalProgramLink = document.getElementById("modalProgramLink");
    const modalSaveBtn = document.getElementById("modalSaveBtn");

    if (!bandList) return;

    let performersData = [];
    let allEventsMap = [];
    let currentEventId = null;

    try {
        const xmlDoc = await fetchFestivalXml();
        performersData = prepareLineupData(xmlDoc);
        renderBandList(performersData);
        setupSearch();
    } catch (error) {
        console.error("Problém s načtením dat účinkujících:", error);
        bandList.innerHTML = "<li class='band-empty'>Data se nepodařilo načíst.</li>";
    }

    function prepareLineupData(xmlDoc) {
        const performers = Array.from(xmlDoc.querySelectorAll("performer"));
        const events = Array.from(xmlDoc.querySelectorAll("event"));
        const venues = Array.from(xmlDoc.querySelectorAll("venue"));

        allEventsMap = events.map(ev => {
            const perfRef = ev.getAttribute("performerRef");
            const perfNode = performers.find(p => p.getAttribute("id") === perfRef);
            const time = ev.querySelector("time")?.textContent || "";
            const duration = Number(ev.querySelector("duration")?.textContent) || 60;

            return {
                id: ev.getAttribute("id"),
                perfName: perfNode?.querySelector("name")?.textContent || "Vystoupení",
                date: ev.querySelector("date")?.textContent || "",
                time,
                range: buildTimeRange(time, duration)
            };
        });

        return performers
            .map(perf => {
                const perfId = perf.getAttribute("id");
                const perfName = perf.querySelector("name")?.textContent || "Neznámá kapela";
                const genre = perf.querySelector("genre")?.textContent || "Rock / Metal";
                const rawImg = perf.querySelector("image")?.textContent?.trim() || "";
                const imagePath = resolveBandImagePath(rawImg, perfId);

                const perfEvent = events.find(ev => ev.getAttribute("performerRef") === perfId);
                let eventData = null;

                if (perfEvent) {
                    const venueRef = perfEvent.getAttribute("venueRef");
                    const venueNode = venues.find(v => v.getAttribute("id") === venueRef);
                    const venueName = venueNode ? venueNode.querySelector("name").textContent : "Neznámá stage";
                    const rawDate = perfEvent.querySelector("date")?.textContent || "";
                    const time = perfEvent.querySelector("time")?.textContent || "";
                    const dayInfo = DAY_LABELS[rawDate];

                    eventData = {
                        eventId: perfEvent.getAttribute("id"),
                        venueId: venueRef,
                        rawDate,
                        time,
                        date: dayInfo ? dayInfo.nice : rawDate,
                        shortBadge: dayInfo ? `${dayInfo.short} · ${time}` : time,
                        venueName
                    };
                }

                return { id: perfId, name: perfName, genre, image: imagePath, event: eventData };
            })
            .sort((a, b) => a.name.localeCompare(b.name));
    }

    function renderBandList(data) {
        bandList.innerHTML = "";

        if (data.length === 0) {
            bandList.innerHTML = "<li class='band-empty'>Žádná kapela nenalezena.</li>";
            return;
        }

        data.forEach(band => {
            const li = document.createElement("li");
            li.className = "band-card";
            li.setAttribute("tabindex", "0");

            const firstLetter = band.name.charAt(0).toUpperCase();

            li.innerHTML = `
                <img src="${band.image}" alt="${band.name}" class="band-card-img"
                     onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                <div class="band-card-badge" style="display: none;">${firstLetter}</div>
                <div class="band-card-overlay">
                    <h2 class="band-card-name">${band.name.toUpperCase()}</h2>
                </div>
            `;

            li.addEventListener("click", () => openModal(band));
            li.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openModal(band);
                }
            });
            bandList.appendChild(li);
        });
    }

    function setupSearch() {
searchInput.addEventListener("input", async (e) => {
const searchTerm = e.target.value.trim();
if (!searchTerm) {
renderBandList(performersData);
return;
}

try {
const res = await fetch(`/api/performers?search=${encodeURIComponent(searchTerm)}`);
const rows = await res.json();
const mapped = rows.map((row) => {
const existing = performersData.find((p) => p.id === String(row.id));
return (
existing || {
id: String(row.id),
name: row.name,
genre: row.genre,
image: resolveBandImagePath(row.image, row.id),
event: null
}
);
});
renderBandList(mapped);
} catch (err) {
console.error("Chyba vyhledávání:", err);
}
});    }

    function openModal(band) {
        modalBandName.textContent = band.name.toUpperCase();

        modalBandImg.style.display = "block";
        modalBandBadge.style.display = "none";
        modalBandBadge.textContent = band.name.charAt(0).toUpperCase();
        modalBandImg.src = band.image;
        modalBandImg.alt = band.name;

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
                modalProgramLink.href = `program.html?${params.toString()}`;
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
                modalProgramLink.href = "program.html";
            }
        }

        modal.style.display = "flex";
    }

    setupModalCloseHandlers(modal, closeModalBtn);

    modalSaveBtn.addEventListener("click", () => {
        if (!currentEventId) return;

        if (!getCurrentUser()) {
            alert("Pro uložení koncertu se musíš přihlásit!");
            return;
        }

        toggleEvent(currentEventId);
        updateModalSaveButtonState();
    });

    function updateModalSaveButtonState() {
        if (!currentEventId) return;

        const savedEvents = getSavedEvents();
        modalSaveBtn.classList.remove("saved", "collision");

        if (savedEvents.includes(currentEventId)) {
            const currentEv = allEventsMap.find(e => e.id === currentEventId);
            const collidingEvent = findSavedCollision(currentEv, allEventsMap, savedEvents);

            if (collidingEvent) {
                modalSaveBtn.textContent = `⚠ Kolize s ${collidingEvent.perfName} (Odebrat)`;
                modalSaveBtn.classList.add("collision");
            } else {
                modalSaveBtn.textContent = "✓ Uloženo v harmonogramu (Odebrat)";
                modalSaveBtn.classList.add("saved");
            }
        } else {
            modalSaveBtn.textContent = "+ Přidat do harmonogramu";
        }
    }
});
