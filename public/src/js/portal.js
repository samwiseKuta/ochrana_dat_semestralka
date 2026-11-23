document.addEventListener("DOMContentLoaded", function () {
    const savedOrder = localStorage.getItem("ticketOrder");
    const orderDetails = document.getElementById("orderDetails");
    const gatewayTotalPrice = document.getElementById("gatewayTotalPrice");
    const orderRef = document.getElementById("orderRef");

    if (!orderDetails) return;

    if (!savedOrder) {
        orderDetails.innerHTML = `<p class="empty-order-msg">Nebyla nalezena žádná předaná data objednávky.</p>`;
        return;
    }

    const order = JSON.parse(savedOrder);
    const formattedTotal = `${Number(order.totalPrice || 0).toLocaleString("cs-CZ")} Kč`;

    if (gatewayTotalPrice) {
        gatewayTotalPrice.textContent = formattedTotal;
    }

    if (orderRef) {
        orderRef.textContent = `ID transakce (simulace): #RS2027-${String(order.ticketCount || 1).padStart(2, "0")}${String(order.totalPrice || 0).slice(0, 3)}`;
    }

    // Rozpis jednotlivých typů vstupenek (pokud existuje pole items)
    const itemsHtml = Array.isArray(order.items) && order.items.length > 0
        ? `
            <ul class="items-list">
                ${order.items.map(item => `
                    <li>
                        <span>
                            <strong>${item.count}× ${item.type}</strong>
                            <span class="item-sub">(${item.unitPrice.toLocaleString("cs-CZ")} Kč / ks)</span>
                        </span>
                        <strong>${item.subtotal.toLocaleString("cs-CZ")} Kč</strong>
                    </li>
                `).join("")}
            </ul>
          `
        : "";

    orderDetails.innerHTML = `
        ${itemsHtml}
        <div class="data-table">
            <div class="data-row">
                <span class="data-key">Souhrn vstupenek</span>
                <span class="data-val">${order.ticketType}</span>
            </div>
            <div class="data-row">
                <span class="data-key">Celkový počet kusů</span>
                <span class="data-val">${order.ticketCount} ks</span>
            </div>
            <div class="data-row">
                <span class="data-key">Jméno a příjmení</span>
                <span class="data-val">${order.name} ${order.surname}</span>
            </div>
            <div class="data-row">
                <span class="data-key">E-mail pro doručení</span>
                <span class="data-val">${order.email}</span>
            </div>
            <div class="data-row">
                <span class="data-key">Celková cena k úhradě</span>
                <span class="data-val">${formattedTotal}</span>
            </div>
        </div>
    `;
});