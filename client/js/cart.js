// cart.js - powers the Shopping Cart page

function cartItemRowHtml(item) {
  const product = item.product;
  if (!product) return "";
  const lineTotal = product.price * item.quantity;

  return `
    <div class="card p-4 flex items-center gap-4" data-product-id="${product._id}">
      <div class="img-placeholder w-20 h-20 rounded-lg text-2xl flex-shrink-0">🛒</div>
      <div class="flex-1 min-w-0">
        <a href="/pages/product-details.html?id=${product._id}" class="font-semibold text-slate-800 hover:text-blue-700 line-clamp-1">${escapeHtml(product.name)}</a>
        <p class="text-slate-500 text-sm">${formatCurrency(product.price)} each</p>
        ${!product.isActive ? '<p class="text-red-600 text-xs mt-1">This product is no longer available</p>' : ""}
      </div>
      <div class="flex items-center gap-2">
        <button class="qty-decrease btn-icon" aria-label="Decrease quantity">-</button>
        <input type="number" class="qty-input input-field w-16 text-center" value="${item.quantity}" min="1" max="${product.stock}" />
        <button class="qty-increase btn-icon" aria-label="Increase quantity">+</button>
      </div>
      <p class="w-24 text-right font-semibold text-slate-800">${formatCurrency(lineTotal)}</p>
      <button class="remove-item-btn btn-icon text-red-600" aria-label="Remove item">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 6l1 14a2 2 0 002 2h6a2 2 0 002-2l1-14M4 6h16M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      </button>
    </div>
  `;
}

function renderCart(cart) {
  const container = document.getElementById("cartContainer");
  const items = (cart.items || []).filter((i) => i.product);

  if (items.length === 0) {
    container.innerHTML = `
      <div class="md:col-span-3 text-center py-16">
        <p class="text-5xl mb-4">🛒</p>
        <p class="text-slate-600 mb-6">Your cart is empty.</p>
        <a href="/pages/products.html" class="btn-primary">Browse Products</a>
      </div>
    `;
    return;
  }

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  container.innerHTML = `
    <div class="md:col-span-2 space-y-4">
      ${items.map(cartItemRowHtml).join("")}
    </div>
    <div class="md:col-span-1">
      <div class="card p-6 sticky top-24">
        <h2 class="font-semibold text-lg text-slate-800 mb-4">Order Summary</h2>
        <div class="flex justify-between text-slate-600 mb-2">
          <span>Subtotal</span><span>${formatCurrency(subtotal)}</span>
        </div>
        <div class="flex justify-between text-slate-600 mb-4">
          <span>Delivery</span><span class="text-green-600 font-medium">Free</span>
        </div>
        <div class="border-t border-slate-100 pt-4 flex justify-between font-bold text-slate-900 text-lg mb-6">
          <span>Total</span><span>${formatCurrency(subtotal)}</span>
        </div>
        <a href="/pages/checkout.html" class="btn-primary w-full">Proceed to Checkout</a>
        <button id="clearCartBtn" type="button" class="btn-secondary w-full mt-3 text-sm">Clear Cart</button>
      </div>
    </div>
  `;

  wireUpCartActions();
}

async function refreshCart() {
  try {
    const { cart } = await apiRequest("/cart");
    renderCart(cart);
  } catch (error) {
    document.getElementById("cartContainer").innerHTML = `<p class="md:col-span-3 text-center text-red-600 py-16">${escapeHtml(error.message)}</p>`;
  }
}

function wireUpCartActions() {
  document.querySelectorAll("[data-product-id]").forEach((row) => {
    const productId = row.dataset.productId;
    const qtyInput = row.querySelector(".qty-input");

    row.querySelector(".qty-increase").addEventListener("click", async () => {
      const newQty = Number(qtyInput.value) + 1;
      await updateQuantity(productId, newQty);
    });

    row.querySelector(".qty-decrease").addEventListener("click", async () => {
      const newQty = Number(qtyInput.value) - 1;
      if (newQty < 1) return;
      await updateQuantity(productId, newQty);
    });

    qtyInput.addEventListener("change", async () => {
      const newQty = Math.max(1, Number(qtyInput.value) || 1);
      await updateQuantity(productId, newQty);
    });

    row.querySelector(".remove-item-btn").addEventListener("click", async () => {
      try {
        await apiRequest(`/cart/${productId}`, { method: "DELETE" });
        showToast("Item removed from cart", "info");
        refreshCart();
        updateCartBadge();
      } catch (error) {
        showToast(error.message, "error");
      }
    });
  });

  document.getElementById("clearCartBtn")?.addEventListener("click", async () => {
    try {
      await apiRequest("/cart", { method: "DELETE" });
      showToast("Cart cleared", "info");
      refreshCart();
      updateCartBadge();
    } catch (error) {
      showToast(error.message, "error");
    }
  });
}

async function updateQuantity(productId, quantity) {
  try {
    await apiRequest(`/cart/${productId}`, { method: "PUT", body: { quantity } });
    refreshCart();
    updateCartBadge();
  } catch (error) {
    showToast(error.message, "error");
    refreshCart();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (!requireAuth(["customer"])) return;
  refreshCart();
});
