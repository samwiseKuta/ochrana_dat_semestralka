document.addEventListener("DOMContentLoaded", async () => {
    const programList = document.getElementById("programList");
    if (!programList) return;

    let currentFilters = {
        date: "2027-06-12",
        stage: "all",
        genre: "all"
    };

    let xmlDoc = null;
    let allEvents = []; 

    try {
        const response = await fetch("../data/data.xml"); 
        if (!response.ok) throw new Error("Chyba při načítání XML");
        const xmlText = await response.text();
        const parser = new DOMParser();
        xmlDoc = parser.parseFromString(xmlText, "application/xml");
        const urlParams = new URLSearchParams(window.location.search);
        const stageParam = urlParams.get('stage');

        if (stageParam) {
            currentFilters.stage = stageParam;
            
            const stageSelect = document.getElementById("stageFilter");
            if (stageSelect) {
                stageSelect.value = stageParam;
            }
        }
        prepareData();
        populateFilters();

        renderProgram();

        setupListeners();

    } catch (error) {
        console.error("Problém s XML:", error);
        programList.innerHTML = "<p>Nepodařilo se načíst program.</p>";
    }



    function prepareData() {
        const events = xmlDoc.querySelectorAll("event");
        
        events.forEach(ev => {
            const id = ev.getAttribute("id");
            const venueRef = ev.getAttribute("venueRef");
            const performerRef = ev.getAttribute("performerRef");
            
            const title = ev.querySelector("title").textContent;
            const date = ev.querySelector("date").textContent;
            const time = ev.querySelector("time").textContent;
            

            const venueNode = xmlDoc.querySelector(`venue[id="${venueRef}"]`);
            const venueName = venueNode ? venueNode.querySelector("name").textContent : "Neznámá stage";
            

            const perfNode = xmlDoc.querySelector(`performer[id="${performerRef}"]`);
            const perfName = perfNode ? perfNode.querySelector("name").textContent : "Neznámý";
            const genre = perfNode ? perfNode.querySelector("genre").textContent : "Neznámý";

            allEvents.push({ id, title, date, time, venueId: venueRef, venueName, performerRef, perfName, genre });
        });
    }

    function populateFilters() {

        const stageSelect = document.getElementById("stageFilter");
        const venues = xmlDoc.querySelectorAll("venue");
        venues.forEach(v => {
            const option = document.createElement("option");
            option.value = v.getAttribute("id");
            option.textContent = v.querySelector("name").textContent;
            stageSelect.appendChild(option);
        });


        const genreSelect = document.getElementById("genreFilter");
        const uniqueGenres = new Set();
        allEvents.forEach(e => uniqueGenres.add(e.genre));

        Array.from(uniqueGenres).sort().forEach(genre => {
            const option = document.createElement("option");
            option.value = genre;
            option.textContent = genre;
            genreSelect.appendChild(option);
        });
    }

    function renderProgram() {
        programList.innerHTML = ""; 


        const filteredEvents = allEvents.filter(ev => {
            const matchDate = ev.date === currentFilters.date;
            const matchStage = currentFilters.stage === "all" || ev.venueId === currentFilters.stage;
            const matchGenre = currentFilters.genre === "all" || ev.genre === currentFilters.genre;
            return matchDate && matchStage && matchGenre;
        });

        document.getElementById("eventCount").textContent = `${filteredEvents.length} VYSTOUPENÍ`;

        if (filteredEvents.length === 0) {
            programList.innerHTML = "<p>Pro tuto kombinaci filtrů nebyla nalezena žádná vystoupení.</p>";
            return;
        }


        let savedEvents = [];
        if (typeof getSavedEvents === "function") {
            savedEvents = getSavedEvents(); 
        }


        filteredEvents.forEach(ev => {
            const isSaved = savedEvents.includes(ev.id);
            const itemDiv = document.createElement("div");
            itemDiv.className = "program-item"; 
            
            itemDiv.innerHTML = `
                <div class="time-col">
                    <h2>${ev.time}</h2>
                </div>
                <div class="info-col">
                    <p class="stage-name">${ev.venueName.toUpperCase()}</p>
                    <h3>${ev.perfName.toUpperCase()}</h3>
                    <p class="genre">${ev.genre}</p>
                </div>
                <div class="action-col">
                    <button class="toggle-schedule-btn ${isSaved ? 'saved' : ''}" data-id="${ev.id}">
                        ${isSaved ? '✓' : '☆'}
                    </button>
                </div>
            `;
            programList.appendChild(itemDiv);
        });


        document.querySelectorAll(".toggle-schedule-btn").forEach(btn => {
            btn.addEventListener("click", function() {
                const user = getCurrentUser(); 
                if (!user) {
                    alert("Pro uložení koncertu se musíš přihlásit!");
                    return;
                }
                
                const eventId = this.getAttribute("data-id");
                

                const isNowSaved = toggleEvent(eventId); 
                
                if (isNowSaved) {
                    this.innerHTML = "✓";
                    this.classList.add("saved");
                } else {
                    this.innerHTML = "☆";
                    this.classList.remove("saved");
                }
            });
        });
    }

    function setupListeners() {

        document.querySelectorAll(".day-btn").forEach(btn => {
            btn.addEventListener("click", function() {
                console.log("furt to jebu")

                document.querySelectorAll(".day-btn").forEach(b => b.classList.remove("active"));
                this.classList.add("active");
                

                currentFilters.date = this.getAttribute("data-date");
                renderProgram();
            });
        });


        document.getElementById("stageFilter").addEventListener("change", function() {
            currentFilters.stage = this.value;
            renderProgram();
        });


        document.getElementById("genreFilter").addEventListener("change", function() {
            currentFilters.genre = this.value;
            renderProgram();
        });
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
