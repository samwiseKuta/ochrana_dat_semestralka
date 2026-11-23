document.addEventListener("DOMContentLoaded", function () {
    const ticketForm = document.getElementById("ticketForm");
    const totalPriceEl = document.getElementById("totalPrice");
    const orderSummaryEl = document.getElementById("orderSummary");
    const ticketCards = document.querySelectorAll(".ticket-card");

    if (!ticketForm || !totalPriceEl || !ticketCards.length) return;

    const MAX_TOTAL_TICKETS = 8;

    function getTotalCount() {
        let sum = 0;
        ticketCards.forEach((card) => {
            sum += Number(card.querySelector(".qty-input").value);
        });
        return sum;
    }

    function updateSummary() {
        let totalAmount = 0;
        const summaryParts = [];
        const totalCount = getTotalCount();
        const remaining = Math.max(0, MAX_TOTAL_TICKETS - totalCount);

        ticketCards.forEach((card) => {
            const type = card.dataset.type;
            const price = Number(card.dataset.price);
            const input = card.querySelector(".qty-input");
            const minusBtn = card.querySelector(".qty-minus");
            const plusBtn = card.querySelector(".qty-plus");
            const count = Number(input.value);

            input.max = count + remaining;
            if (minusBtn) minusBtn.disabled = count <= 0;
            if (plusBtn) plusBtn.disabled = totalCount >= MAX_TOTAL_TICKETS;

            if (count > 0) {
                card.classList.add("selected");
                totalAmount += price * count;
                summaryParts.push(`${count}× ${type}`);
            } else {
                card.classList.remove("selected");
            }
        });

        totalPriceEl.textContent = totalAmount.toLocaleString("cs-CZ") + " Kč";

        if (orderSummaryEl) {
            orderSummaryEl.textContent = summaryParts.length > 0
                ? `${summaryParts.join("  ·  ")}  (${totalCount}/${MAX_TOTAL_TICKETS} ks)`
                : `Zatím nemáš vybranou žádnou vstupenku (max. ${MAX_TOTAL_TICKETS} ks celkem)`;
        }
    }

    ticketCards.forEach((card) => {
        const minusBtn = card.querySelector(".qty-minus");
        const plusBtn = card.querySelector(".qty-plus");
        const input = card.querySelector(".qty-input");

        plusBtn.addEventListener("click", function () {
            const current = Number(input.value);
            if (getTotalCount() < MAX_TOTAL_TICKETS) {
                input.value = current + 1;
                updateSummary();
            }
        });

        minusBtn.addEventListener("click", function () {
            const current = Number(input.value);
            if (current > 0) {
                input.value = current - 1;
                updateSummary();
            }
        });
    });

    ticketForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const items = [];
        let totalCount = 0;
        let totalPrice = 0;

        ticketCards.forEach((card) => {
            const count = Number(card.querySelector(".qty-input").value);
            if (count > 0) {
                const type = card.dataset.type;
                const price = Number(card.dataset.price);
                items.push({
                    type: type,
                    count: count,
                    unitPrice: price,
                    subtotal: count * price
                });
                totalCount += count;
                totalPrice += count * price;
            }
        });

        if (items.length === 0) {
            alert("Vyber prosím alespoň jednu vstupenku!");
            return;
        }

        if (totalCount > MAX_TOTAL_TICKETS) {
            alert(`Na jednu objednávku lze koupit maximálně ${MAX_TOTAL_TICKETS} vstupenek celkem.`);
            return;
        }

        if (!ticketForm.checkValidity()) {
            ticketForm.reportValidity();
            return;
        }

        const name = document.getElementById("name").value.trim();
        const surname = document.getElementById("surname").value.trim();
        const email = document.getElementById("email").value.trim();

        if (!name || !surname || !email) {
            alert("Vyplň všechny kontaktní údaje!");
            return;
        }

        const order = {
            items: items,
            ticketType: items.map((i) => `${i.count}× ${i.type}`).join(", "),
            ticketCount: totalCount,
            name: name,
            surname: surname,
            email: email,
            totalPrice: totalPrice
        };

        localStorage.setItem("ticketOrder", JSON.stringify(order));
        window.location.href = "portal.html";
    });

    updateSummary();
}); 