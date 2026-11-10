
document.addEventListener("DOMContentLoaded", function () {

    const minusButton = document.getElementById("minus");
    const plusButton = document.getElementById("plus");
    const ticketCount = document.getElementById("ticketCount");
    const ticketForm = document.getElementById("ticketForm");
    const totalPrice = document.getElementById("totalPrice");


    if (!minusButton || !plusButton || !ticketCount || !ticketForm) {
        console.error("Některý HTML element nebyl nalezen!");
        return;
    }


    function updatePrice() {

        const selectedTicket = document.querySelector(
            'input[name="ticketType"]:checked'
        );

        if (!selectedTicket) return;

        const price = Number(selectedTicket.dataset.price);
        const count = Number(ticketCount.value);

        totalPrice.textContent =
            (price * count).toLocaleString("cs-CZ") + " Kč";
    }


    plusButton.addEventListener("click", function () {

        let count = Number(ticketCount.value);

        if (count < 8) {
            ticketCount.value = count + 1;
        }

        updatePrice();
    });


    minusButton.addEventListener("click", function () {

        let count = Number(ticketCount.value);

        if (count > 1) {
            ticketCount.value = count - 1;
        }

        updatePrice();
    });


    const ticketTypes = document.querySelectorAll(
        'input[name="ticketType"]'
    );

    ticketTypes.forEach(function (ticket) {
        ticket.addEventListener("change", updatePrice);
    });


ticketForm.addEventListener("submit", function (event) {

    event.preventDefault();


    if (!ticketForm.checkValidity()) {
        ticketForm.reportValidity();
        return;
    }

    const selectedTicket = document.querySelector(
        'input[name="ticketType"]:checked'
    );

    if (!selectedTicket) {
        alert("Vyber typ vstupenky!");
        return;
    }

    const order = {
        ticketType: selectedTicket.value,
        ticketCount: Number(ticketCount.value),
        name: document.getElementById("name").value.trim(),
        surname: document.getElementById("surname").value.trim(),
        email: document.getElementById("email").value.trim(),
        totalPrice: Number(ticketCount.value) *
                    Number(selectedTicket.dataset.price)
    };


    if (!order.name || !order.surname || !order.email) {
        alert("Vyplň všechny kontaktní údaje!");
        return;
    }

    localStorage.setItem("ticketOrder", JSON.stringify(order));

    window.location.href = "portal.html";

    });


    updatePrice();

});
document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('nav');

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => {
            nav.classList.toggle('active');
            const isExpanded = nav.classList.contains('active');
            menuToggle.setAttribute('aria-expanded', isExpanded);
        });
    }
});
