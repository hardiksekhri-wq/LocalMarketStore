// product-details.js

const categoryIcons = {
  Vegetables: "🥕",
  Fruits: "🍎",
  Bakery: "🍞",
  Dairy: "🥛",
  Handicrafts: "🧺",
};

function getProductId() {
  return new URLSearchParams(window.location.search).get("id");
}

function relatedCardHtml(product) {
  return `
    <a href="/pages/product-details.html?id=${product._id}" class="card overflow-hidden hover:shadow-md transition-shadow group">
      <div class="img-placeholder h-28 text-3xl">${categoryIcons[product.category?.name] || "🛒"}</div>
      <div class="p-3">
        <h3 class="font-semibold text-slate-800 text-sm line-clamp-1 group-hover:text-blue-700">${escapeHtml(product.name)}</h3>
        <p class="text-blue-700 font-bold text-sm mt-1">${formatCurrency(product.price)}</p>
      </div>
    </a>
  `;
}

async function addToCart(productId, quantity) {
  if (!isLoggedIn()) {
    showToast("Please log in as a customer to add items to your cart", "error");
    setTimeout(() => (window.location.href = "/pages/login-customer.html"), 900);
    return;
  }
  if (getRole() !== "customer") {
    showToast("Only customer accounts can shop and add items to a cart", "error");
    return;
  }

  try {
    await apiRequest("/cart", { method: "POST", body: { productId, quantity } });
    showToast("Added to cart!", "success");
    updateCartBadge();
  } catch (error) {
    showToast(error.message, "error");
  }
}

async function loadRelated(categoryId, excludeId) {
  const grid = document.getElementById("relatedGrid");
  try {
    const data = await apiRequest(`/products?category=${categoryId}&limit=4`, { auth: false });
    const related = data.products.filter((p) => p._id !== excludeId).slice(0, 4);
    grid.innerHTML = related.length
      ? related.map(relatedCardHtml).join("")
      : `<p class="text-slate-500 col-span-full">No related products found.</p>`;
  } catch (error) {
    grid.innerHTML = "";
  }
}

async function loadProductDetails() {
  const container = document.getElementById("productDetailContainer");
  const id = getProductId();

  if (!id) {
    container.innerHTML = `<p class="text-center text-red-600 py-16">No product specified.</p>`;
    return;
  }

  try {
    const { product } = await apiRequest(`/products/${id}`, { auth: false });
    const vendorName = product.vendor?.shopName || product.vendor?.name || "Local Vendor";
    const outOfStock = product.stock <= 0;

    container.innerHTML = `
      <div class="grid md:grid-cols-2 gap-10">
        <div class="img-placeholder rounded-xl h-80 md:h-96 text-7xl">${categoryIcons[product.category?.name] || "🛒"}</div>
        <div>
          <span class="badge-blue">${escapeHtml(product.category?.name || "Uncategorized")}</span>
          <h1 class="text-3xl font-bold text-slate-900 mt-3">${escapeHtml(product.name)}</h1>
          <p class="text-slate-500 mt-1">Sold by <span class="font-medium text-slate-700">${escapeHtml(vendorName)}</span></p>

          <p class="text-3xl font-bold text-blue-700 mt-5">${formatCurrency(product.price)}</p>

          <p class="text-slate-600 leading-relaxed mt-4">${escapeHtml(product.description)}</p>

          <p class="mt-4 text-sm ${outOfStock ? "text-red-600" : "text-green-600"} font-medium">
            ${outOfStock ? "Out of Stock" : `In Stock (${product.stock} available)`}
          </p>

          <div class="flex items-center gap-3 mt-6">
            <label for="qtyInput" class="label-field mb-0">Qty</label>
            <input type="number" id="qtyInput" value="1" min="1" max="${product.stock}" class="input-field w-24" ${outOfStock ? "disabled" : ""} />
          </div>

          <button id="addToCartBtn" class="btn-primary mt-6 text-base" ${outOfStock ? "disabled" : ""}>
            ${outOfStock ? "Unavailable" : "Add to Cart"}
          </button>
        </div>
      </div>
    `;

    document.getElementById("addToCartBtn")?.addEventListener("click", () => {
      const qty = Math.max(1, Number(document.getElementById("qtyInput").value) || 1);
      addToCart(product._id, qty);
    });

    if (product.category?._id) {
      loadRelated(product.category._id, product._id);
    }
  } catch (error) {
    container.innerHTML = `<p class="text-center text-red-600 py-16">${escapeHtml(error.message)}</p>`;
  }
}

document.addEventListener("DOMContentLoaded", loadProductDetails);
