function getProgramCollisionReason(ev, savedEv) {
    if (ev.id === savedEv.id) return null;
    if (ev.date !== savedEv.date) return null;
    if (!ev.range || !savedEv.range) return null;

    const overlapStart = Math.max(ev.range.start, savedEv.range.start);
    const overlapEnd = Math.min(ev.range.end, savedEv.range.end);
    const overlapMins = overlapEnd - overlapStart;

    if (overlapMins <= 0) return null;

    if (ev.range.start === savedEv.range.start) {
        return `Začíná ve stejný čas (${ev.range.startStr}) jako ${savedEv.perfName} na ${savedEv.venueName} (překryv ${overlapMins} min).`;
    }

    if (savedEv.range.start < ev.range.start) {
        return `${savedEv.perfName} (${savedEv.range.startStr}–${savedEv.range.endStr}) hraje moc dlouho – nestihneš začátek (překryv ${overlapMins} min).`;
    }

    return `Hraje až do ${ev.range.endStr}, takže nestihneš začátek ${savedEv.perfName} v ${savedEv.range.startStr} (překryv ${overlapMins} min).`;
}

document.addEventListener("DOMContentLoaded", async () => {
    const programList = document.getElementById("programList");
    if (!programList) return;

    let currentFilters = {
        dates: ["2027-06-12"],
        stage: "all",
        genre: "all"
    };

    let xmlDoc = null;
    let allEvents = [];
    let highlightedBand = null;

    try {
        xmlDoc = await fetchFestivalXml();

        const urlParams = new URLSearchParams(window.location.search);
        const stageParam = urlParams.get("stage");
        const dateParam = urlParams.get("date");
        highlightedBand = urlParams.get("band");

        prepareData();
        populateFilters();

        if (stageParam) {
            currentFilters.stage = stageParam;
            const stageSelect = document.getElementById("stageFilter");
            if (stageSelect) stageSelect.value = stageParam;
        }

        if (dateParam && DAY_LABELS[dateParam]) {
            currentFilters.dates = [dateParam];
            document.querySelectorAll(".day-btn").forEach(btn => {
                btn.classList.toggle("active", btn.getAttribute("data-date") === dateParam);
            });
        }

        renderProgram(true);
        setupListeners();
    } catch (error) {
        console.error("Problém s XML:", error);
        programList.innerHTML = "<p>Nepodařilo se načíst program.</p>";
    }

function renderReflectedBandBanner() {
    let banner = document.getElementById("reflectedBandBanner");

    if (!highlightedBand) {
        if (banner) banner.remove();
        return;
    }

    if (!banner) {
        banner = document.createElement("div");
        banner.id = "reflectedBandBanner";
        banner.style.cssText =
            "margin: 1rem 0; padding: 0.85rem 1.2rem; background: rgba(255, 59, 48, 0.14); border-left: 4px solid #ff3b30; color: #fff; display: flex; justify-content: space-between; align-items: center; border-radius: 6px;";
        programList.parentNode.insertBefore(banner, programList);
    }

    // VULNERABLE: Direct innerHTML injection of URL query parameter (?band=...)
    banner.innerHTML = `
        <span>Zvýrazněný interpret v programu: <strong>${highlightedBand}</strong></span>
        <button type="button" id="clearBandHighlightBtn" style="background:none;border:none;color:#ff3b30;cursor:pointer;font-weight:700;">✕ Zrušit</button>
    `;

    document.getElementById("clearBandHighlightBtn")?.addEventListener("click", () => {
        highlightedBand = null;
        const url = new URL(window.location.href);
        url.searchParams.delete("band");
        window.history.replaceState({}, "", url);
        renderProgram(false);
    });
}

    function prepareData() {
        const events = xmlDoc.querySelectorAll("event");

        events.forEach(ev => {
            const id = ev.getAttribute("id");
            const venueRef = ev.getAttribute("venueRef");
            const performerRef = ev.getAttribute("performerRef");

            const title = ev.querySelector("title")?.textContent || "";
            const date = ev.querySelector("date")?.textContent || "";
            const time = ev.querySelector("time")?.textContent || "";
            const duration = Number(ev.querySelector("duration")?.textContent) || 60;
            const range = buildTimeRange(time, duration);

            const venueNode = xmlDoc.querySelector(`venue[id="${venueRef}"]`);
            const venueName = venueNode ? venueNode.querySelector("name").textContent : "Neznámá stage";

            const perfNode = xmlDoc.querySelector(`performer[id="${performerRef}"]`);
            const perfName = perfNode ? perfNode.querySelector("name").textContent : "Neznámý";
            const genre = perfNode ? perfNode.querySelector("genre").textContent : "Neznámý";

            const rawImg = perfNode?.querySelector("image")?.textContent?.trim() || "";
            const imagePath = resolveBandImagePath(rawImg, performerRef);

            allEvents.push({
                id, title, date, time, duration, range,
                venueId: venueRef, venueName,
                performerRef, perfName, genre,
                image: imagePath
            });
        });
    }

    function populateFilters() {
        const stageSelect = document.getElementById("stageFilter");
        xmlDoc.querySelectorAll("venue").forEach(v => {
            const option = document.createElement("option");
            option.value = v.getAttribute("id");
            option.textContent = v.querySelector("name").textContent;
            stageSelect.appendChild(option);
        });

        const genreSelect = document.getElementById("genreFilter");
        const uniqueGenres = new Set(allEvents.map(e => e.genre));

        Array.from(uniqueGenres).sort().forEach(genre => {
            const option = document.createElement("option");
            option.value = genre;
            option.textContent = genre;
            genreSelect.appendChild(option);
        });
    }

    function renderProgram(shouldScrollToHighlight = false) {
renderReflectedBandBanner();
        programList.innerHTML = "";

        const sortedDates = [...currentFilters.dates].sort();
        programList.setAttribute("data-cols", sortedDates.length);

        const isLoggedIn = Boolean(getCurrentUser());
        const savedEventIds = isLoggedIn ? getSavedEvents() : [];
        const savedEventObjects = allEvents.filter(e => savedEventIds.includes(e.id));

        let totalEventsCount = 0;

        sortedDates.forEach(dateStr => {
            const dayEvents = allEvents
                .filter(ev => {
                    const matchDate = ev.date === dateStr;
                    const matchStage = currentFilters.stage === "all" || ev.venueId === currentFilters.stage;
                    const matchGenre = currentFilters.genre === "all" || ev.genre === currentFilters.genre;
                    return matchDate && matchStage && matchGenre;
                })
                .sort((a, b) => {
                    if (a.range && b.range && a.range.start !== b.range.start) {
                        return a.range.start - b.range.start;
                    }
                    return a.time.localeCompare(b.time);
                });

            totalEventsCount += dayEvents.length;

            const dayCol = document.createElement("div");
            dayCol.className = "program-day-column";

            const label = DAY_LABELS[dateStr] || { title: dateStr, sub: "" };
            dayCol.innerHTML = `
                <div class="day-column-header">
                    <h2>${label.title} <span>${label.sub}</span></h2>
                    <span class="day-column-count">${dayEvents.length} akcí</span>
                </div>
            `;

            const cardsWrapper = document.createElement("div");
            cardsWrapper.className = "day-column-cards";

            if (dayEvents.length === 0) {
                cardsWrapper.innerHTML = `<p class="empty-day-msg">Žádná vystoupení pro zvolené filtry.</p>`;
            } else {
                dayEvents.forEach(ev => {
                    const isSaved = savedEventIds.includes(ev.id);

                    const collisionReasons = isSaved
                        ? savedEventObjects
                            .map(savedEv => getProgramCollisionReason(ev, savedEv))
                            .filter(Boolean)
                        : [];

                    const hasCollision = collisionReasons.length > 0;
                    const isHighlighted = highlightedBand && ev.perfName.toLowerCase() === highlightedBand.toLowerCase();

                    const timeRangeText = ev.range
                        ? `${ev.range.startStr} – ${ev.range.endStr} · ${ev.duration} MIN`
                        : ev.time;

                    const collisionHtml = hasCollision
                        ? `
                            <span class="program-collision-badge">
                                <i class="fa-solid fa-triangle-exclamation"></i> KOLIZE V HARMONOGRAMU
                            </span>
                            <p class="program-collision-note">${collisionReasons[0]}</p>
                          `
                        : "";

                    const actionHtml = isLoggedIn
                        ? `
                            <div class="program-action">
                                <button class="toggle-schedule-btn ${isSaved ? "saved" : ""}" data-id="${ev.id}" aria-label="Přidat do harmonogramu">
                                    ${isSaved ? "✓" : "+"}
                                </button>
                            </div>
                          `
                        : "";

                    const itemDiv = document.createElement("div");
                    itemDiv.className = `program-item ${hasCollision ? "has-collision" : ""} ${isHighlighted ? "highlighted-event" : ""}`;

                    itemDiv.innerHTML = `
                        <div class="program-media">
                            <img src="${ev.image}" alt="${ev.perfName}" class="program-img"
                                 onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                            <span class="program-badge" style="display: none;">${ev.perfName.charAt(0).toUpperCase()}</span>
                        </div>
                        <div class="program-info-stack">
                            <p class="program-when">${timeRangeText}</p>
                            <p class="program-where">${ev.venueName.toUpperCase()}</p>
                            <h3 class="program-who">${ev.perfName.toUpperCase()}</h3>
                            <p class="program-genre">${ev.genre}</p>
                            ${collisionHtml}
                        </div>
                        ${actionHtml}
                    `;
                    cardsWrapper.appendChild(itemDiv);
                });
            }

            dayCol.appendChild(cardsWrapper);
            programList.appendChild(dayCol);
        });

        document.getElementById("eventCount").textContent = `${totalEventsCount} VYSTOUPENÍ`;

        document.querySelectorAll(".toggle-schedule-btn").forEach(btn => {
            btn.addEventListener("click", function () {
                if (!getCurrentUser()) {
                    alert("Pro uložení koncertu se musíš přihlásit!");
                    return;
                }

                toggleEvent(this.getAttribute("data-id"));
                renderProgram(false);
            });
        });

        if (shouldScrollToHighlight && highlightedBand) {
            const targetEl = programList.querySelector(".highlighted-event");
            if (targetEl) {
                setTimeout(() => {
                    targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
                }, 150);
            }
        }
    }

    function setupListeners() {
        document.querySelectorAll(".day-btn").forEach(btn => {
            btn.addEventListener("click", function () {
                const clickedDate = this.getAttribute("data-date");
                const isAlreadySelected = currentFilters.dates.includes(clickedDate);

                if (isAlreadySelected) {
                    if (currentFilters.dates.length === 1) return;
                    currentFilters.dates = currentFilters.dates.filter(d => d !== clickedDate);
                    this.classList.remove("active");
                } else {
                    currentFilters.dates.push(clickedDate);
                    this.classList.add("active");
                }

                highlightedBand = null;
                renderProgram(false);
            });
        });

        document.getElementById("stageFilter").addEventListener("change", function () {
            currentFilters.stage = this.value;
            highlightedBand = null;
            renderProgram(false);
        });

        document.getElementById("genreFilter").addEventListener("change", function () {
            currentFilters.genre = this.value;
            highlightedBand = null;
            renderProgram(false);
        });
    }
});
