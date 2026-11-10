
document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('button.navMenu');

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            nav.classList.toggle('active');
            const isExpanded = nav.classList.contains('active');
            menuToggle.setAttribute('aria-expanded', isExpanded);
        });
    }
});

document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("stagesContainer");
    if (!container) return;


    const stageDescriptions = {
        "v01": "Největší produkce, headlineři a monumentální LED stěna.",
        "v02": "Industriální prostor s intenzivním klubovým zvukem.",
        "v03": "Alternativa, post-hardcore a objevy nové generace.",
        "v04": "Punk, underground a bezprostřední kontakt s kapelou."
    };

    try {

        const response = await fetch("../data/data.xml");
        if (!response.ok) throw new Error("Chyba při načítání XML");
        
        const xmlText = await response.text();
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, "application/xml");

        renderStages(xmlDoc, container, stageDescriptions);

    } catch (error) {
        console.error("Problém s načtením scén:", error);
        container.innerHTML = "<p style='color: white;'>Nepodařilo se načíst data scén z XML.</p>";
    }
});

function renderStages(xmlDoc, container, descriptions) {
    const venues = xmlDoc.querySelectorAll("venue");
    const events = Array.from(xmlDoc.querySelectorAll("event"));
    const performers = Array.from(xmlDoc.querySelectorAll("performer"));
    

    let savedEvents = [];
    if (typeof getSavedEvents === "function") {
        savedEvents = getSavedEvents();
    }

    container.innerHTML = "";

    venues.forEach((venue, index) => {
        const venueId = venue.getAttribute("id");
        const name = venue.querySelector("name").textContent;
        const type = venue.querySelector("type").textContent;
        const capacity = venue.querySelector("capacity").textContent;
        const desc = descriptions[venueId] || "Špičková světla a zvuk.";


        const stageEvents = events.filter(ev => ev.getAttribute("venueRef") === venueId);


        const stageCard = document.createElement("article");
        stageCard.className = "stage-card";


        const numberFormatted = String(index + 1).padStart(2, "0");


        let eventsHtml = "";
        if (stageEvents.length > 0) {
            eventsHtml = stageEvents.map(ev => {
                const evId = ev.getAttribute("id");
                const title = ev.querySelector("title").textContent;
                const time = ev.querySelector("time").textContent;
                const rawDate = ev.querySelector("date").textContent;
                

                let dayName = "Pátek";
                if (rawDate === "2027-06-13") dayName = "Sobota";
                if (rawDate === "2027-06-14") dayName = "Neděle";

                const isSaved = savedEvents.includes(evId);

                return `
                    <div class="stage-event-item">
                        <div class="event-time-info">
                            <span class="event-time">${time} (${dayName})</span>
                            <span class="event-title">${title}</span>
                        </div>
                        <button class="stage-save-btn ${isSaved ? 'saved' : ''}" data-id="${evId}">
                            ${isSaved ? '✓' : '☆'}
                        </button>
                    </div>
                `;
            }).join("");
        } else {
            eventsHtml = "<p class='no-events'>Pro tuto stage zatím nejsou vypsána vystoupení.</p>";
        }

        stageCard.innerHTML = `
            <div class="stage-card-header">
                <span class="stage-number">${numberFormatted}</span>
                <i class="fa-solid fa-music fa-2xl" style="color: #ff004f;"></i>

            </div>
            
            <p class="stage-type">${type.toUpperCase()}</p>
            <h2 class="stage-title">${name.toUpperCase()}</h2>
            <p class="stage-desc">${desc}</p>
            <p class="stage-capacity">KAPACITA ${Number(capacity).toLocaleString('cs-CZ')}</p>
            
            <!-- Slíbený program dané scény -->
            <div class="stage-schedule">
                <h3>PROGRAM SCÉNY</h3>
                <div class="stage-events-list">
                    ${eventsHtml}
                </div>
            </div>

            <!-- Slíbený odkaz do celkového programu s filtrace -->
            <div class="stage-action">
                <a href="program.html?stage=${venueId}" class="view-program-btn">
                    ZOBRAZIT V PROGRAMU &rarr;
                </a>
            </div>
        `;

        container.appendChild(stageCard);
    });


    document.querySelectorAll(".stage-save-btn").forEach(btn => {
        btn.addEventListener("click", function() {
            if (typeof getCurrentUser !== "function" || !getCurrentUser()) {
                alert("Pro uložení koncertu se musíš přihlásit!");
                return;
            }

            const evId = this.getAttribute("data-id");
            if (typeof toggleEvent === "function") {
                const isSavedNow = toggleEvent(evId);
                if (isSavedNow) {
                    this.innerHTML = "✓";
                    this.classList.add("saved");
                } else {
                    this.innerHTML = "☆";
                    this.classList.remove("saved");
                }
            }
        });
    });
}