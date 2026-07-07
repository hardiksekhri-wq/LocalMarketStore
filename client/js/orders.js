// orders.js - powers the customer Order History page

function orderCardHtml(order) {
  return `
    <div class="card p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <p class="text-sm text-slate-400">Order #${order._id.slice(-8).toUpperCase()}</p>
        <p class="font-semibold text-slate-800 mt-1">${formatDate(order.createdAt)} &middot; ${order.items.length} item(s)</p>
        <p class="text-blue-700 font-bold mt-1">${formatCurrency(order.totalAmount)}</p>
      </div>
      <div class="flex items-center gap-3">
        <span class="${statusBadgeClass(order.status)}">${order.status}</span>
        <button data-order-id="${order._id}" class="view-order-btn btn-secondary text-sm">View Details</button>
      </div>
    </div>
  `;
}

function orderModalContentHtml(order) {
  const itemsHtml = order.items
    .map(
      (item) => `
      <div class="flex justify-between text-sm py-2 border-b border-slate-100 last:border-0">
        <div>
          <p class="font-medium text-slate-700">${escapeHtml(item.name)}</p>
          <p class="text-slate-400">Qty: ${item.quantity} &times; ${formatCurrency(item.price)}</p>
        </div>
        <p class="font-semibold text-slate-800">${formatCurrency(item.price * item.quantity)}</p>
      </div>`
    )
    .join("");

  return `
    <h2 class="text-xl font-bold text-slate-900 mb-1">Order #${order._id.slice(-8).toUpperCase()}</h2>
    <p class="text-slate-500 text-sm mb-4">Placed on ${formatDate(order.createdAt)}</p>
    <span class="${statusBadgeClass(order.status)} mb-4 inline-block">${order.status}</span>

    <div class="mb-4">
      <h3 class="font-semibold text-slate-700 mb-2 text-sm">Items</h3>
      ${itemsHtml}
    </div>

    <div class="flex justify-between font-bold text-slate-900 border-t border-slate-100 pt-3 mb-4">
      <span>Total</span><span>${formatCurrency(order.totalAmount)}</span>
    </div>

    <h3 class="font-semibold text-slate-700 mb-1 text-sm">Shipping Address</h3>
    <p class="text-slate-600 text-sm">${escapeHtml(order.shippingAddress)}</p>
  `;
}

async function viewOrder(orderId) {
  const modal = document.getElementById("orderModal");
  const content = document.getElementById("orderModalContent");
  content.innerHTML = `<div class="flex justify-center py-10"><div class="spinner"></div></div>`;
  modal.classList.remove("hidden");

  try {
    const { order } = await apiRequest(`/orders/${orderId}`);
    content.innerHTML = orderModalContentHtml(order);
  } catch (error) {
    content.innerHTML = `<p class="text-red-600">${escapeHtml(error.message)}</p>`;
  }
}

async function loadOrders() {
  const container = document.getElementById("ordersContainer");
  try {
    const { orders } = await apiRequest("/orders/my-orders");

    if (orders.length === 0) {
      container.innerHTML = `
        <div class="text-center py-16">
          <p class="text-5xl mb-4">📦</p>
          <p class="text-slate-600 mb-6">You haven't placed any orders yet.</p>
          <a href="/pages/products.html" class="btn-primary">Start Shopping</a>
        </div>
      `;
      return;
    }

    container.innerHTML = orders.map(orderCardHtml).join("");

    container.querySelectorAll(".view-order-btn").forEach((btn) => {
      btn.addEventListener("click", () => viewOrder(btn.dataset.orderId));
    });
  } catch (error) {
    container.innerHTML = `<p class="text-center text-red-600 py-16">${escapeHtml(error.message)}</p>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (!requireAuth(["customer"])) return;
  loadOrders();

  document.getElementById("closeModalBtn").addEventListener("click", () => {
    document.getElementById("orderModal").classList.add("hidden");
  });
  document.getElementById("orderModal").addEventListener("click", (e) => {
    if (e.target.id === "orderModal") document.getElementById("orderModal").classList.add("hidden");
  });
});
