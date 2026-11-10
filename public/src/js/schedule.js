
document.addEventListener("DOMContentLoaded", async () => {

    const scheduleList = document.querySelector("main section ul");
    const countMessage = document.querySelector("main section p:last-of-type");
    

    if (!scheduleList || !countMessage) return;

    const user = getCurrentUser();
    
    if (!user) {
        countMessage.textContent = "Nejsi přihlášen.";
        scheduleList.innerHTML = "<li><div><p>Pro zobrazení harmonogramu se prosím přihlas.</p></div></li>";
        return;
    }

    const savedEventIds = getSavedEvents();
    countMessage.textContent = `${savedEventIds.length} uložených vystoupení.`;

    if (savedEventIds.length === 0) {
        scheduleList.innerHTML = "<li><div><p>Zatím tu nemáš žádné koncerty. Přidej si je z Programu!</p></div></li>";
        return;
    }

    try {

        const response = await fetch('../data/data.xml');
        if (!response.ok) throw new Error("Nepodařilo se načíst data.xml");
        
        const xmlText = await response.text();
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, "application/xml");


        scheduleList.innerHTML = "";


        const eventsData = [];

        savedEventIds.forEach(eventId => {
            const eventNode = xmlDoc.querySelector(`event[id="${eventId}"]`);
            
            if (eventNode) {
                const title = eventNode.querySelector("title").textContent;
                const date = eventNode.querySelector("date").textContent; 
                const time = eventNode.querySelector("time").textContent; 
                const genre = eventNode.querySelector("genre")?.textContent || "Neznámý žánr";


                const venueRef = eventNode.getAttribute("venueRef");
                const venueNode = xmlDoc.querySelector(`venue[id="${venueRef}"]`);
                const venueName = venueNode
                    ? venueNode.querySelector("name").textContent
                    : "Neznámá stage";

                eventsData.push({ eventId, title, date, time, genre, venueName });
            }
        });


        eventsData.sort((a, b) => {
            if (a.date !== b.date) {
                return a.date.localeCompare(b.date); 
            }
            return a.time.localeCompare(b.time); 
        });


        eventsData.forEach(ev => {
            const li = document.createElement("li");

            li.innerHTML = `
                <div class="schedule-item">
                    <span class="time">${ev.time}</span>
                    <div class="timeline"></div>
                    <div class="event-info">
                        <p class="event-meta">${ev.date} | ${ev.venueName}</p>
                        <h3>${ev.title}</h3>
                        <p class="genre">${ev.genre}</p>
                    </div>
                    <button class="remove-btn" data-id="${ev.eventId}">×</button>
                </div>
            `;

            scheduleList.appendChild(li);
        });


        document.querySelectorAll(".remove-btn").forEach(button => {
            button.addEventListener("click", function() {
                const idToRemove = this.getAttribute("data-id");
                toggleEvent(idToRemove);
                location.reload();
            });
        });

    } catch (error) {
        console.error("Chyba při načítání harmonogramu:", error);
        scheduleList.innerHTML = "<li><div><p>Nastala chyba při načítání dat z XML.</p></div></li>";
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

