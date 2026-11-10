
document.addEventListener("DOMContentLoaded", function () {

    const savedOrder = localStorage.getItem("ticketOrder");

    const orderDetails = document.getElementById("orderDetails");

    if (!savedOrder) {
        orderDetails.textContent = "Nebyla nalezena žádná objednávka.";
        return;
    }

    const order = JSON.parse(savedOrder);

    orderDetails.innerHTML = `
        <p><strong>Typ vstupenky:</strong> ${order.ticketType}</p>

        <p><strong>Počet vstupenek:</strong> ${order.ticketCount}</p>

        <p><strong>Jméno:</strong> ${order.name}</p>

        <p><strong>Příjmení:</strong> ${order.surname}</p>

        <p><strong>E-mail:</strong> ${order.email}</p>

        <p><strong>Celková cena:</strong>
        ${order.totalPrice.toLocaleString("cs-CZ")} Kč</p>
    `;

});
