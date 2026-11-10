document.addEventListener("DOMContentLoaded", async () => {
    const bandList = document.getElementById("bandList");
    const searchInput = document.getElementById("searchInput");
    
    const modal = document.getElementById("bandModal");
    const closeModalBtn = document.getElementById("closeModalBtn");
    const modalBandName = document.getElementById("modalBandName");
    const modalGenreStage = document.getElementById("modalGenreStage");
    const modalTime = document.getElementById("modalTime");
    const modalDate = document.getElementById("modalDate");
    const modalSaveBtn = document.getElementById("modalSaveBtn");

    if (!bandList) return;

    let performersData = [];
    let currentEventId = null; 

    try {
        const response = await fetch("../data/data.xml"); 
        if (!response.ok) throw new Error("Chyba načítání XML");
        
        const xmlText = await response.text();
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, "application/xml");

        performersData = prepareLineupData(xmlDoc);
        renderBandList(performersData);
        setupSearch();

    } catch (error) {
        console.error("Problém s načtením dat účinkujících:", error);
        bandList.innerHTML = "<p>Data se nepodařilo načíst.</p>";
    }


    function prepareLineupData(xmlDoc) {
        const performers = xmlDoc.querySelectorAll("performer");
        const events = xmlDoc.querySelectorAll("event");
        const venues = xmlDoc.querySelectorAll("venue");
        let data = [];

        performers.forEach(perf => {
            const perfId = perf.getAttribute("id");
            const perfName = perf.querySelector("name").textContent;
            const genre = perf.querySelector("genre").textContent;
            
            let perfEvent = Array.from(events).find(ev => ev.getAttribute("performerRef") === perfId);
            let eventData = null;

            if (perfEvent) {
                const venueRef = perfEvent.getAttribute("venueRef");
                const venueNode = Array.from(venues).find(v => v.getAttribute("id") === venueRef);
                const venueName = venueNode ? venueNode.querySelector("name").textContent : "Neznámá stage";
                
                const rawDate = perfEvent.querySelector("date").textContent;
                let niceDate = rawDate;
                if (rawDate === "2027-06-12") niceDate = "Pátek 12. června";
                if (rawDate === "2027-06-13") niceDate = "Sobota 13. června";
                if (rawDate === "2027-06-14") niceDate = "Neděle 14. června";

                eventData = {
                    eventId: perfEvent.getAttribute("id"),
                    time: perfEvent.querySelector("time").textContent,
                    date: niceDate,
                    venueName: venueName
                };
            }

            data.push({
                id: perfId,
                name: perfName,
                genre: genre,
                event: eventData
            });
        });

        return data.sort((a, b) => a.name.localeCompare(b.name));
    }

    function renderBandList(data) {
        bandList.innerHTML = "";

        if (data.length === 0) {
            bandList.innerHTML = "<li><p>Žádná kapela nenalezena.</p></li>";
            return;
        }

        data.forEach(band => {
            const li = document.createElement("li");
            li.className = "band-item";
            
            const firstLetter = band.name.charAt(0).toUpperCase();

            li.innerHTML = `
                <div class="band-letter">${firstLetter}</div>
                <div class="band-info">
                    <h2>${band.name.toUpperCase()}</h2>
                    <span class="band-genre">${band.genre}</span>
                </div>
                <div class="band-arrow">&rarr;</div>
            `;

            li.addEventListener("click", () => openModal(band));
            bandList.appendChild(li);
        });
    }

    function setupSearch() {
        searchInput.addEventListener("input", (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const filtered = performersData.filter(band => 
                band.name.toLowerCase().includes(searchTerm)
            );
            renderBandList(filtered);
        });
    }


    function openModal(band) {
        modalBandName.textContent = band.name.toUpperCase();
        
        if (band.event) {
            modalGenreStage.textContent = `${band.genre} · ${band.event.venueName}`;
            modalTime.textContent = band.event.time;
            modalDate.textContent = band.event.date;
            currentEventId = band.event.eventId;
            updateModalSaveButtonState();
            modalSaveBtn.style.display = "block"; 
        } else {
            modalGenreStage.textContent = `${band.genre} · (Termín zatím neurčen)`;
            modalTime.textContent = "--:--";
            modalDate.textContent = "Brzy oznámíme";
            currentEventId = null;
            modalSaveBtn.style.display = "none"; 
        }

        modal.style.display = "flex"; 
    }

    closeModalBtn.addEventListener("click", () => {
        modal.style.display = "none";
    });

    window.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.style.display = "none";
        }
    });

    modalSaveBtn.addEventListener("click", () => {
        if (!currentEventId) return;

        const user = getCurrentUser();
        if (!user) {
            alert("Pro uložení koncertu se musíš přihlásit!");
            return;
        }

        toggleEvent(currentEventId);
        updateModalSaveButtonState();
    });

    function updateModalSaveButtonState() {
        if (!currentEventId) return;
        
        let savedEvents = [];
        if (typeof getSavedEvents === "function") {
            savedEvents = getSavedEvents(); 
        }

        if (savedEvents.includes(currentEventId)) {
            modalSaveBtn.textContent = "Odebrat z harmonogramu";
            modalSaveBtn.classList.add("saved");
        } else {
            modalSaveBtn.textContent = "Přidat do harmonogramu";
            modalSaveBtn.classList.remove("saved");
        }
    }
});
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

