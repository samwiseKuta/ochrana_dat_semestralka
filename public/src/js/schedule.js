if (window.location.pathname.includes("schedule.html") && !getCurrentUser()) {
    window.location.href = "login.html";
}

function getCollisionDetail(evA, evB) {
    if (evA.date.trim().toLowerCase() !== evB.date.trim().toLowerCase()) {
        return null;
    }

    const rA = evA.range;
    const rB = evB.range;

    if (!rA || !rB) {
        if (evA.time.trim() === evB.time.trim()) {
            return {
                overlapMins: 0,
                reasonForA: `Začínají ve stejný čas (${evA.time}) jako ${evB.title} (${evB.venueName}).`,
                reasonForB: `Začínají ve stejný čas (${evB.time}) jako ${evA.title} (${evA.venueName}).`,
                bannerText: `<strong>${evA.title}</strong> a <strong>${evB.title}</strong> začínají oba v ${evA.time} (${evA.date}).`
            };
        }
        return null;
    }

    const overlapStart = Math.max(rA.start, rB.start);
    const overlapEnd = Math.min(rA.end, rB.end);
    const overlapMins = overlapEnd - overlapStart;

    if (overlapMins <= 0) return null;

    const [first, second] = rA.start <= rB.start ? [evA, evB] : [evB, evA];
    const sameStart = first.range.start === second.range.start;

    let reasonForFirst;
    let reasonForSecond;
    let bannerText;

    if (sameStart) {
        reasonForFirst = `Začíná ve stejný čas (${first.range.startStr}) jako ${second.title} na ${second.venueName} (překryv ${overlapMins} min).`;
        reasonForSecond = `Začíná ve stejný čas (${second.range.startStr}) jako ${first.title} na ${first.venueName} (překryv ${overlapMins} min).`;
        bannerText = `<strong>${first.title}</strong> a <strong>${second.title}</strong> začínají oba v ${first.range.startStr} (${first.date}, překryv ${overlapMins} min).`;
    } else {
        reasonForFirst = `Hraje až do ${first.range.endStr}, takže nestihneš začátek ${second.title} v ${second.range.startStr} na ${second.venueName} (překryv ${overlapMins} min).`;
        reasonForSecond = `Začíná už v ${second.range.startStr}, zatímco ${first.title} na ${first.venueName} končí až v ${first.range.endStr} (nestihneš prvních ${overlapMins} min).`;
        bannerText = `<strong>${first.title}</strong> (${first.range.startStr}–${first.range.endStr}) končí pozdě – nestihneš začátek <strong>${second.title}</strong> od ${second.range.startStr} (překryv ${overlapMins} min, ${first.date}).`;
    }

    return {
        overlapMins,
        reasonForA: first === evA ? reasonForFirst : reasonForSecond,
        reasonForB: first === evB ? reasonForFirst : reasonForSecond,
        bannerText
    };
}

document.addEventListener("DOMContentLoaded", async () => {
    const scheduleList = document.getElementById("scheduleList");
    const countMessage = document.getElementById("scheduleCount");
    const userEyebrow = document.getElementById("scheduleUserEyebrow");
    const collisionStatPill = document.getElementById("collisionStatPill");
    const collisionCountText = document.getElementById("collisionCountText");
    const collisionBanner = document.getElementById("collisionBanner");
    const collisionBannerText = document.getElementById("collisionBannerText");
    const dayFilterBar = document.getElementById("dayFilterBar");

    if (!scheduleList || !countMessage) return;

    const user = getCurrentUser();
    if (!user) return;

    if (userEyebrow) {
        userEyebrow.innerHTML = `TVŮJ ROCKSTORM · ${user.username}`;
    }

    const savedEventIds = await syncSavedEventsFromServer();

    function renderEmptyState() {
        countMessage.textContent = "0 uložených vystoupení";
        collisionStatPill?.classList.add("hidden");
        collisionBanner?.classList.add("hidden");
        dayFilterBar?.classList.add("hidden");

        scheduleList.innerHTML = `
            <li class="empty-schedule-card">
                <i class="fa-regular fa-calendar-xmark"></i>
                <h2>Zatím tu nemáš žádné koncerty</h2>
                <p>Projdi si festivalový program a kliknutím na tlačítko u kapely si ji přidej do svého osobního harmonogramu.</p>
                <a href="program.html" class="empty-cta-btn">Otevřít program festivalu</a>
            </li>
        `;
    }

    if (savedEventIds.length === 0) {
        renderEmptyState();
        return;
    }

    try {
        const xmlDoc = await fetchFestivalXml();
        let eventsData = [];

        savedEventIds.forEach((eventId) => {
            const eventNode = xmlDoc.querySelector(`event[id="${eventId}"]`);
            if (eventNode) {
                const title = eventNode.querySelector("title")?.textContent || "Neznámý interpret";
                const date = eventNode.querySelector("date")?.textContent || "";
                const time = eventNode.querySelector("time")?.textContent || "";
                const duration = Number(eventNode.querySelector("duration")?.textContent) || 60;

                const performerRef = eventNode.getAttribute("performerRef");
                const performerNode = performerRef
                    ? xmlDoc.querySelector(`performer[id="${performerRef}"]`)
                    : null;
                const genre =
                    eventNode.querySelector("genre")?.textContent ||
                    performerNode?.querySelector("genre")?.textContent ||
                    "Rock / Metal";

                const venueRef = eventNode.getAttribute("venueRef");
                const venueNode = xmlDoc.querySelector(`venue[id="${venueRef}"]`);
                const venueName = venueNode
                    ? venueNode.querySelector("name").textContent
                    : "Neznámá stage";

                eventsData.push({
                    eventId,
                    title,
                    date,
                    time,
                    duration,
                    range: buildTimeRange(time, duration),
                    genre,
                    venueName,
                    collisionReasons: []
                });
            }
        });

        if (eventsData.length === 0) {
            renderEmptyState();
            return;
        }

        eventsData.sort((a, b) => {
            if (a.date !== b.date) return a.date.localeCompare(b.date, "cs");
            if (a.range && b.range && a.range.start !== b.range.start) return a.range.start - b.range.start;
            return a.time.localeCompare(b.time, "cs");
        });

        let activeDayFilter = "ALL";

        function recalculateCollisions() {
            eventsData.forEach((ev) => (ev.collisionReasons = []));
            const conflictSummaries = [];

            for (let i = 0; i < eventsData.length; i++) {
                for (let j = i + 1; j < eventsData.length; j++) {
                    const collision = getCollisionDetail(eventsData[i], eventsData[j]);
                    if (collision) {
                        eventsData[i].collisionReasons.push(collision.reasonForA);
                        eventsData[j].collisionReasons.push(collision.reasonForB);
                        conflictSummaries.push(collision.bannerText);
                    }
                }
            }

            const count = eventsData.length;
            const word = count === 1 ? "uložené vystoupení" : count < 5 ? "uložená vystoupení" : "uložených vystoupení";
            countMessage.textContent = `${count} ${word}`;

            if (conflictSummaries.length > 0) {
                const pairWord = conflictSummaries.length === 1
                    ? "1 časová kolize"
                    : conflictSummaries.length < 5
                        ? `${conflictSummaries.length} časové kolize`
                        : `${conflictSummaries.length} časových kolizí`;

                if (collisionStatPill && collisionCountText) {
                    collisionCountText.textContent = pairWord;
                    collisionStatPill.classList.remove("hidden");
                }

                if (collisionBanner && collisionBannerText) {
                    collisionBannerText.innerHTML = conflictSummaries.join("<br>");
                    collisionBanner.classList.remove("hidden");
                }
            } else {
                collisionStatPill?.classList.add("hidden");
                collisionBanner?.classList.add("hidden");
            }
        }

        function renderDayFilters() {
            if (!dayFilterBar) return;

            const uniqueDays = [...new Set(eventsData.map((ev) => ev.date).filter(Boolean))];
            if (uniqueDays.length <= 1) {
                dayFilterBar.classList.add("hidden");
                return;
            }

            dayFilterBar.classList.remove("hidden");
            dayFilterBar.innerHTML = `
                <button type="button" class="day-filter-btn ${activeDayFilter === "ALL" ? "active" : ""}" data-day="ALL">
                    VŠECHNY DNY (${eventsData.length})
                </button>
                ${uniqueDays.map((day) => {
                    const dayCount = eventsData.filter((e) => e.date === day).length;
                    return `
                        <button type="button" class="day-filter-btn ${activeDayFilter === day ? "active" : ""}" data-day="${day}">
                            ${day} (${dayCount})
                        </button>
                    `;
                }).join("")}
            `;

            dayFilterBar.querySelectorAll(".day-filter-btn").forEach((btn) => {
                btn.addEventListener("click", () => {
                    activeDayFilter = btn.dataset.day;
                    renderSchedule();
                });
            });
        }

        function renderSchedule() {
            if (eventsData.length === 0) {
                renderEmptyState();
                return;
            }

            recalculateCollisions();
            renderDayFilters();

            const visibleEvents = activeDayFilter === "ALL"
                ? eventsData
                : eventsData.filter((ev) => ev.date === activeDayFilter);

            scheduleList.innerHTML = "";
            let lastRenderedDate = null;

            visibleEvents.forEach((ev) => {
                if (activeDayFilter === "ALL" && ev.date && ev.date !== lastRenderedDate) {
                    lastRenderedDate = ev.date;
                    const dividerLi = document.createElement("li");
                    dividerLi.className = "day-divider";
                    dividerLi.innerHTML = `
                        <span class="day-divider-badge">${ev.date}</span>
                        <span class="day-divider-line"></span>
                    `;
                    scheduleList.appendChild(dividerLi);
                }

                const hasCollision = ev.collisionReasons.length > 0;
                const timeDisplay = ev.range ? `${ev.range.startStr} – ${ev.range.endStr}` : ev.time;

                const reasonsHtml = ev.collisionReasons
                    .map((reason) => `<p class="collision-detail-note"><i class="fa-solid fa-clock"></i> ${reason}</p>`)
                    .join("");

                const li = document.createElement("li");
                li.innerHTML = `
                    <div class="schedule-item ${hasCollision ? "has-collision" : ""}">
                        <div class="schedule-time-col">
                            <span class="time">${timeDisplay}</span>
                            <span class="schedule-day-small">${ev.duration} min · ${ev.date}</span>
                        </div>
                        <div class="timeline"></div>
                        <div class="event-info">
                            <div class="event-top-badges">
                                <span class="event-venue-badge">${ev.venueName}</span>
                                ${hasCollision ? `<span class="collision-badge"><i class="fa-solid fa-triangle-exclamation"></i> KOLIZE ČASU</span>` : ""}
                            </div>
                            <h3>${ev.title}</h3>
                            <p class="genre">${ev.genre}</p>
                            ${reasonsHtml}
                        </div>
                        <button type="button" class="remove-btn" data-id="${ev.eventId}" title="Odebrat z harmonogramu" aria-label="Odebrat ${ev.title} z harmonogramu">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                `;

                scheduleList.appendChild(li);
            });

            scheduleList.querySelectorAll(".remove-btn").forEach((button) => {
                button.addEventListener("click", function () {
                    const idToRemove = this.getAttribute("data-id");
                    toggleEvent(idToRemove);
                    eventsData = eventsData.filter((ev) => ev.eventId !== idToRemove);

                    if (activeDayFilter !== "ALL" && !eventsData.some((ev) => ev.date === activeDayFilter)) {
                        activeDayFilter = "ALL";
                    }

                    renderSchedule();
                });
            });
        }

        renderSchedule();
    } catch (error) {
        console.error("Chyba při načítání harmonogramu:", error);
        scheduleList.innerHTML = `
            <li class="empty-schedule-card">
                <i class="fa-solid fa-circle-exclamation"></i>
                <h2>Nepodařilo se načíst program</h2>
                <p>Zkontroluj prosím připojení nebo zkus stránku načíst znovu.</p>
            </li>
        `;
    }
});
