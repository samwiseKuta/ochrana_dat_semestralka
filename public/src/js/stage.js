document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("stagesContainer");
    const quickNav = document.getElementById("stageQuickNav");
    if (!container) return;

    const stageMeta = {
        "v01": {
            icon: "fa-fire",
            desc: "Monumentální venkovní hlavní scéna s obří LED stěnou, pyrotechnikou a nejsilnějším zvukovým aparátem festivalu.",
            sound: "180 kW",
            environment: "OPEN-AIR"
        },
        "v02": {
            icon: "fa-volume-high",
            desc: "Krytý industriální hangár s temnou světelnou show, hutnými basy a nekompromisní klubovou atmosférou.",
            sound: "110 kW",
            environment: "KRYTÁ HALA"
        },
        "v03": {
            icon: "fa-guitar",
            desc: "Scéna zasvěcená moderní alternativě, post-hardcoru a nejvýraznějším objevům nové rockové generace.",
            sound: "80 kW",
            environment: "OPEN-AIR"
        },
        "v04": {
            icon: "fa-bolt",
            desc: "Syrový punk a underground bez bariér. Bezprostřední kontakt s kapelou a divoký moshpit od prvního tónu.",
            sound: "60 kW",
            environment: "CLUB STAGE"
        }
    };

    try {
        const xmlDoc = await fetchFestivalXml();
        renderStages(xmlDoc, container, quickNav, stageMeta);
    } catch (error) {
        console.error("Problém s načtením scén:", error);
        container.innerHTML = "<p class='loading-msg'>Nepodařilo se načíst data scén z XML.</p>";
    }
});

function renderStages(xmlDoc, container, quickNav, stageMeta) {
    const venues = Array.from(xmlDoc.querySelectorAll("venue"));
    const rawEvents = Array.from(xmlDoc.querySelectorAll("event"));
    const performers = Array.from(xmlDoc.querySelectorAll("performer"));

    const allEvents = rawEvents.map(ev => {
        const id = ev.getAttribute("id");
        const venueRef = ev.getAttribute("venueRef");
        const perfRef = ev.getAttribute("performerRef");
        const perfNode = performers.find(p => p.getAttribute("id") === perfRef);
        const bandName = perfNode?.querySelector("name")?.textContent || ev.querySelector("title")?.textContent || "Vystoupení";
        const time = ev.querySelector("time")?.textContent || "";
        const date = ev.querySelector("date")?.textContent || "";
        const duration = Number(ev.querySelector("duration")?.textContent) || 60;
        const rawImg = perfNode?.querySelector("image")?.textContent?.trim() || "";

        return {
            id,
            venueRef,
            bandName,
            time,
            date,
            range: buildTimeRange(time, duration),
            imagePath: resolveBandImagePath(rawImg, perfRef)
        };
    });

    container.innerHTML = "";
    if (quickNav) quickNav.innerHTML = "";

    const stageRenderers = [];

    function activateStage(venueId) {
        if (quickNav) {
            quickNav.querySelectorAll(".quick-stage-btn").forEach(btn => {
                btn.classList.toggle("active", btn.getAttribute("data-stage-id") === venueId);
            });
        }
        container.querySelectorAll(".stage-card").forEach(card => {
            card.classList.toggle("active", card.id === `stage-${venueId}`);
        });
    }

    venues.forEach((venue, index) => {
        const venueId = venue.getAttribute("id");
        const name = venue.querySelector("name")?.textContent || "Stage";
        const type = venue.querySelector("type")?.textContent || "Scéna";
        const capacity = Number(venue.querySelector("capacity")?.textContent || 0);
        const numberFormatted = String(index + 1).padStart(2, "0");

        const meta = stageMeta[venueId] || {
            icon: "fa-music",
            desc: "Špičkový zvuk, světla a nezapomenutelná festivalová atmosféra.",
            sound: "100 kW",
            environment: type.toUpperCase()
        };

        if (quickNav) {
            const quickBtn = document.createElement("button");
            quickBtn.type = "button";
            quickBtn.className = `quick-stage-btn ${index === 0 ? "active" : ""}`;
            quickBtn.setAttribute("data-stage-id", venueId);
            quickBtn.innerHTML = `
                <span class="quick-stage-num">${numberFormatted}</span>
                <span class="quick-stage-name">${name}</span>
            `;
            quickBtn.addEventListener("click", () => activateStage(venueId));
            quickNav.appendChild(quickBtn);
        }

        const stageEvents = allEvents
            .filter(ev => ev.venueRef === venueId)
            .sort((a, b) => a.time.localeCompare(b.time));

        const stageCard = document.createElement("article");
        stageCard.className = `stage-card ${index === 0 ? "active" : ""}`;
        stageCard.id = `stage-${venueId}`;

        stageCard.innerHTML = `
            <div>
                <div class="stage-card-header">
                    <span class="stage-badge-tag">${numberFormatted} · ${type.toUpperCase()}</span>
                    <i class="fa-solid ${meta.icon} stage-icon"></i>
                </div>
                
                <h2 class="stage-title">${name.toUpperCase()}</h2>
                <p class="stage-desc">${meta.desc}</p>

                <div class="stage-specs-grid">
                    <div class="stage-spec-item">
                        <span class="spec-label">KAPACITA</span>
                        <span class="spec-value"><span>${capacity.toLocaleString('cs-CZ')}</span></span>
                    </div>
                    <div class="stage-spec-item">
                        <span class="spec-label">ZVUK</span>
                        <span class="spec-value">${meta.sound}</span>
                    </div>
                    <div class="stage-spec-item">
                        <span class="spec-label">TYP</span>
                        <span class="spec-value">${meta.environment}</span>
                    </div>
                </div>
            </div>
            
            <div class="stage-schedule">
                <div class="stage-schedule-top">
                    <h3>LINE-UP SCÉNY</h3>
                    <div class="stage-day-tabs" role="tablist">
                        <button type="button" class="stage-day-tab active" data-day="2027-06-12">PÁ</button>
                        <button type="button" class="stage-day-tab" data-day="2027-06-13">SO</button>
                        <button type="button" class="stage-day-tab" data-day="2027-06-14">NE</button>
                    </div>
                </div>
                <div class="stage-events-list"></div>
            </div>

            <div class="stage-action">
                <a href="program.html?stage=${venueId}" class="view-program-btn">
                    CELÝ PROGRAM SCÉNY →
                </a>
            </div>
        `;

        container.appendChild(stageCard);

        const listEl = stageCard.querySelector(".stage-events-list");
        const tabs = stageCard.querySelectorAll(".stage-day-tab");
        let activeDay = "2027-06-12";

        function renderCurrentDay() {
            const isLoggedIn = Boolean(getCurrentUser());
            const savedEvents = isLoggedIn ? getSavedEvents() : [];
            const filtered = stageEvents.filter(ev => ev.date === activeDay);

            if (filtered.length === 0) {
                listEl.innerHTML = "<p class='no-events'>V tento den se na této scéně nehraje.</p>";
                return;
            }

            listEl.innerHTML = filtered.map(ev => {
                const isSaved = savedEvents.includes(ev.id);
                const collidingEv = isSaved ? findSavedCollision(ev, allEvents, savedEvents) : null;
                const hasCollision = Boolean(collidingEv);

                const btnClasses = ["stage-save-btn"];
                if (isSaved) btnClasses.push("saved");
                if (hasCollision) btnClasses.push("collision");

                const collisionTagHtml = hasCollision
                    ? `<span class="stage-collision-tag"><i class="fa-solid fa-triangle-exclamation"></i> Kolize: ${collidingEv.bandName}</span>`
                    : "";

                const saveBtnHtml = isLoggedIn
                    ? `
                        <button type="button" class="${btnClasses.join(" ")}" data-id="${ev.id}" aria-label="Přidat do harmonogramu">
                            ${isSaved ? "✓" : "+"}
                        </button>
                      `
                    : "";

                return `
                    <div class="stage-event-item ${hasCollision ? "has-collision" : ""}">
                        <div class="stage-event-left">
                            <div class="stage-event-media">
                                <img src="${ev.imagePath}" alt="${ev.bandName}" class="stage-event-img"
                                     onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                <span class="stage-event-badge" style="display: none;">${ev.bandName.charAt(0).toUpperCase()}</span>
                            </div>
                            <div class="event-time-info">
                                <span class="event-time">${ev.time}</span>
                                <span class="event-title">${ev.bandName}</span>
                                ${collisionTagHtml}
                            </div>
                        </div>
                        ${saveBtnHtml}
                    </div>
                `;
            }).join("");

            listEl.querySelectorAll(".stage-save-btn").forEach(btn => {
                btn.addEventListener("click", function () {
                    if (!getCurrentUser()) {
                        alert("Pro uložení koncertu se musíš přihlásit!");
                        return;
                    }

                    toggleEvent(this.getAttribute("data-id"));
                    stageRenderers.forEach(fn => fn());
                });
            });
        }

        stageRenderers.push(renderCurrentDay);

        tabs.forEach(tab => {
            tab.addEventListener("click", function () {
                tabs.forEach(t => t.classList.remove("active"));
                this.classList.add("active");
                activeDay = this.getAttribute("data-day");
                renderCurrentDay();
            });
        });

        renderCurrentDay();
    });
}