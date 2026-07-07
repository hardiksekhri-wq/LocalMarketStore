// checkout.js - powers the Checkout page

function orderItemRowHtml(item) {
  const product = item.product;
  return `
    <div class="flex justify-between items-center text-sm py-2 border-b border-slate-100 last:border-0">
      <div>
        <p class="font-medium text-slate-700">${escapeHtml(product.name)}</p>
        <p class="text-slate-400">Qty: ${item.quantity} &times; ${formatCurrency(product.price)}</p>
      </div>
      <p class="font-semibold text-slate-800">${formatCurrency(product.price * item.quantity)}</p>
    </div>
  `;
}

async function loadCheckout() {
  const container = document.getElementById("checkoutContainer");

  try {
    const { cart } = await apiRequest("/cart");
    const items = (cart.items || []).filter((i) => i.product && i.product.isActive);

    if (items.length === 0) {
      container.innerHTML = `
        <div class="md:col-span-3 text-center py-16">
          <p class="text-slate-600 mb-6">Your cart is empty, so there's nothing to check out yet.</p>
          <a href="/pages/products.html" class="btn-primary">Browse Products</a>
        </div>
      `;
      return;
    }

    const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const user = getUser();

    container.innerHTML = `
      <div class="md:col-span-2">
        <div class="card p-6">
          <h2 class="font-semibold text-lg text-slate-800 mb-4">Shipping Address</h2>
          <form id="checkoutForm">
            <label class="label-field" for="shippingAddress">Deliver to</label>
            <textarea id="shippingAddress" class="input-field" rows="3" placeholder="Full address including city and PIN code" required>${escapeHtml(user?.address || "")}</textarea>
            <button type="submit" id="placeOrderBtn" class="btn-primary w-full mt-6 text-base">Place Order</button>
          </form>
        </div>
      </div>
      <div class="md:col-span-1">
        <div class="card p-6 sticky top-24">
          <h2 class="font-semibold text-lg text-slate-800 mb-3">Order Summary</h2>
          <div class="mb-4">${items.map(orderItemRowHtml).join("")}</div>
          <div class="border-t border-slate-100 pt-4 flex justify-between font-bold text-slate-900 text-lg">
            <span>Total</span><span>${formatCurrency(subtotal)}</span>
          </div>
        </div>
      </div>
    `;

    document.getElementById("checkoutForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const placeOrderBtn = document.getElementById("placeOrderBtn");
      const shippingAddress = document.getElementById("shippingAddress").value.trim();

      if (!shippingAddress) {
        showToast("Please enter a shipping address", "error");
        return;
      }

      placeOrderBtn.disabled = true;
      placeOrderBtn.textContent = "Placing order...";

      try {
        await apiRequest("/orders/checkout", { method: "POST", body: { shippingAddress } });
        showToast("Order placed successfully!", "success");
        updateCartBadge();
        setTimeout(() => (window.location.href = "/pages/orders.html"), 800);
      } catch (error) {
        showToast(error.message, "error");
        placeOrderBtn.disabled = false;
        placeOrderBtn.textContent = "Place Order";
      }
    });
  } catch (error) {
    container.innerHTML = `<p class="md:col-span-3 text-center text-red-600 py-16">${escapeHtml(error.message)}</p>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (!requireAuth(["customer"])) return;
  loadCheckout();
});
