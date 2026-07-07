// vendor-dashboard.js

let categoriesCache = [];

/* ============================================================
   TABS
   ============================================================ */
function initTabs() {
  const tabs = document.querySelectorAll(".tab-btn");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.remove("border-blue-700", "text-blue-700");
        t.classList.add("border-transparent", "text-slate-500");
      });
      tab.classList.add("border-blue-700", "text-blue-700");
      tab.classList.remove("border-transparent", "text-slate-500");

      document.querySelectorAll(".tab-panel").forEach((panel) => panel.classList.add("hidden"));
      document.getElementById(`tab-${tab.dataset.tab}`).classList.remove("hidden");

      if (tab.dataset.tab === "orders") loadVendorOrders();
      if (tab.dataset.tab === "sales") loadSalesSummary();
    });
  });
}

/* ============================================================
   STATS
   ============================================================ */
async function loadStats() {
  const grid = document.getElementById("statsGrid");
  try {
    const { stats } = await apiRequest("/vendor/dashboard");
    grid.innerHTML = `
      <div class="card p-5"><p class="text-slate-500 text-sm">Total Products</p><p class="text-2xl font-bold text-slate-900 mt-1">${stats.totalProducts}</p></div>
      <div class="card p-5"><p class="text-slate-500 text-sm">Low Stock Items</p><p class="text-2xl font-bold ${stats.lowStockProducts > 0 ? "text-amber-600" : "text-slate-900"} mt-1">${stats.lowStockProducts}</p></div>
      <div class="card p-5"><p class="text-slate-500 text-sm">Total Orders</p><p class="text-2xl font-bold text-slate-900 mt-1">${stats.totalOrders}</p></div>
      <div class="card p-5"><p class="text-slate-500 text-sm">Total Sales</p><p class="text-2xl font-bold text-blue-700 mt-1">${formatCurrency(stats.totalSales)}</p></div>
    `;
  } catch (error) {
    grid.innerHTML = `<p class="col-span-full text-red-600">${escapeHtml(error.message)}</p>`;
  }
}

/* ============================================================
   MY PRODUCTS
   ============================================================ */
function productRowHtml(product) {
  return `
    <tr class="border-t border-slate-100" data-product-id="${product._id}">
      <td class="p-4 font-medium text-slate-800">${escapeHtml(product.name)}</td>
      <td class="p-4 text-slate-500">${escapeHtml(product.category?.name || "-")}</td>
      <td class="p-4 text-slate-700">${formatCurrency(product.price)}</td>
      <td class="p-4">
        <input type="number" class="stock-input input-field w-20 !py-1" value="${product.stock}" min="0" />
      </td>
      <td class="p-4"><span class="${product.isActive ? "badge-green" : "badge-slate"}">${product.isActive ? "Active" : "Hidden"}</span></td>
      <td class="p-4 text-right space-x-2 whitespace-nowrap">
        <button class="edit-product-btn btn-secondary !py-1 !px-3 text-xs">Edit</button>
        <button class="toggle-product-btn btn-secondary !py-1 !px-3 text-xs">${product.isActive ? "Hide" : "Unhide"}</button>
        <button class="delete-product-btn btn-danger !py-1 !px-3 text-xs">Delete</button>
      </td>
    </tr>
  `;
}

async function loadMyProducts() {
  const tbody = document.getElementById("myProductsTableBody");
  try {
    const { products } = await apiRequest("/products/vendor/my-products");

    if (products.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-slate-500">You haven't added any products yet. Click "+ Add Product" to get started.</td></tr>`;
      return;
    }

    tbody.innerHTML = products.map(productRowHtml).join("");
    wireProductRowActions(products);
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-red-600">${escapeHtml(error.message)}</td></tr>`;
  }
}

function wireProductRowActions(products) {
  document.querySelectorAll("#myProductsTableBody tr[data-product-id]").forEach((row) => {
    const productId = row.dataset.productId;
    const product = products.find((p) => p._id === productId);

    row.querySelector(".edit-product-btn").addEventListener("click", () => openProductModal(product));

    row.querySelector(".toggle-product-btn").addEventListener("click", async () => {
      try {
        await apiRequest(`/products/${productId}`, { method: "PUT", body: { isActive: !product.isActive } });
        showToast(`Product ${product.isActive ? "hidden" : "unhidden"}`, "success");
        loadMyProducts();
        loadStats();
      } catch (error) {
        showToast(error.message, "error");
      }
    });

    row.querySelector(".delete-product-btn").addEventListener("click", async () => {
      if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
      try {
        await apiRequest(`/products/${productId}`, { method: "DELETE" });
        showToast("Product deleted", "success");
        loadMyProducts();
        loadStats();
      } catch (error) {
        showToast(error.message, "error");
      }
    });

    const stockInput = row.querySelector(".stock-input");
    stockInput.addEventListener("change", async () => {
      const stock = Math.max(0, Number(stockInput.value) || 0);
      try {
        await apiRequest(`/products/${productId}/stock`, { method: "PATCH", body: { stock } });
        showToast("Stock updated", "success");
        loadStats();
      } catch (error) {
        showToast(error.message, "error");
        loadMyProducts();
      }
    });
  });
}

async function loadCategoriesIntoSelect() {
  const select = document.getElementById("productCategory");
  if (categoriesCache.length === 0) {
    const { categories } = await apiRequest("/categories", { auth: false });
    categoriesCache = categories;
  }
  select.innerHTML =
    `<option value="">Select a category</option>` +
    categoriesCache.map((c) => `<option value="${c._id}">${escapeHtml(c.name)}</option>`).join("");
}

async function openProductModal(product = null) {
  await loadCategoriesIntoSelect();

  document.getElementById("productModalTitle").textContent = product ? "Edit Product" : "Add Product";
  document.getElementById("productId").value = product?._id || "";
  document.getElementById("productName").value = product?.name || "";
  document.getElementById("productDescription").value = product?.description || "";
  document.getElementById("productPrice").value = product?.price ?? "";
  document.getElementById("productStock").value = product?.stock ?? "";
  document.getElementById("productCategory").value = product?.category?._id || "";
  document.getElementById("productSubmitBtn").textContent = product ? "Save Changes" : "Add Product";

  document.getElementById("productModal").classList.remove("hidden");
}

function closeProductModal() {
  document.getElementById("productModal").classList.add("hidden");
  document.getElementById("productForm").reset();
}

async function handleProductFormSubmit(e) {
  e.preventDefault();
  const submitBtn = document.getElementById("productSubmitBtn");
  const productId = document.getElementById("productId").value;

  const payload = {
    name: document.getElementById("productName").value.trim(),
    description: document.getElementById("productDescription").value.trim(),
    price: Number(document.getElementById("productPrice").value),
    stock: Number(document.getElementById("productStock").value),
    category: document.getElementById("productCategory").value,
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "Saving...";

  try {
    if (productId) {
      await apiRequest(`/products/${productId}`, { method: "PUT", body: payload });
      showToast("Product updated", "success");
    } else {
      await apiRequest("/products", { method: "POST", body: payload });
      showToast("Product added", "success");
    }
    closeProductModal();
    loadMyProducts();
    loadStats();
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Save Product";
  }
}

/* ============================================================
   ORDERS (vendor view)
   ============================================================ */
const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

function vendorOrderCardHtml(order) {
  const itemsHtml = order.items
    .map(
      (item) => `<p class="text-sm text-slate-600">${escapeHtml(item.name)} &times; ${item.quantity} &mdash; ${formatCurrency(item.price * item.quantity)}</p>`
    )
    .join("");

  const optionsHtml = ORDER_STATUSES.map(
    (s) => `<option value="${s}" ${s === order.status ? "selected" : ""}>${s}</option>`
  ).join("");

  return `
    <div class="card p-5" data-order-id="${order._id}">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-3">
        <div>
          <p class="text-sm text-slate-400">Order #${order._id.slice(-8).toUpperCase()} &middot; ${formatDate(order.createdAt)}</p>
          <p class="font-semibold text-slate-800">Customer: ${escapeHtml(order.customer?.name || "N/A")}</p>
        </div>
        <span class="${statusBadgeClass(order.status)}">${order.status}</span>
      </div>
      <div class="mb-3">${itemsHtml}</div>
      <div class="flex items-center gap-2">
        <label class="text-sm text-slate-500">Update status:</label>
        <select class="order-status-select input-field w-40 !py-1.5">${optionsHtml}</select>
        <button class="update-status-btn btn-secondary text-sm !py-1.5">Update</button>
      </div>
    </div>
  `;
}

async function loadVendorOrders() {
  const container = document.getElementById("vendorOrdersContainer");
  container.innerHTML = `<div class="flex justify-center py-10"><div class="spinner"></div></div>`;

  try {
    const { orders } = await apiRequest("/orders/vendor/my-orders");

    if (orders.length === 0) {
      container.innerHTML = `<p class="text-center text-slate-500 py-10">No orders yet. Once customers order your products, they'll show up here.</p>`;
      return;
    }

    container.innerHTML = orders.map(vendorOrderCardHtml).join("");

    container.querySelectorAll("[data-order-id]").forEach((card) => {
      const orderId = card.dataset.orderId;
      card.querySelector(".update-status-btn").addEventListener("click", async () => {
        const status = card.querySelector(".order-status-select").value;
        try {
          await apiRequest(`/orders/${orderId}/status`, { method: "PUT", body: { status } });
          showToast("Order status updated", "success");
          loadVendorOrders();
        } catch (error) {
          showToast(error.message, "error");
        }
      });
    });
  } catch (error) {
    container.innerHTML = `<p class="text-center text-red-600 py-10">${escapeHtml(error.message)}</p>`;
  }
}

/* ============================================================
   SALES SUMMARY
   ============================================================ */
async function loadSalesSummary() {
  const tbody = document.getElementById("salesSummaryTableBody");
  try {
    const { summary } = await apiRequest("/vendor/sales-summary");

    if (summary.length === 0) {
      tbody.innerHTML = `<tr><td colspan="3" class="p-8 text-center text-slate-500">No sales yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = summary
      .map(
        (row) => `
        <tr class="border-t border-slate-100">
          <td class="p-4 font-medium text-slate-800">${escapeHtml(row.productName)}</td>
          <td class="p-4 text-slate-600">${row.unitsSold}</td>
          <td class="p-4 text-blue-700 font-semibold">${formatCurrency(row.revenue)}</td>
        </tr>`
      )
      .join("");
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="3" class="p-8 text-center text-red-600">${escapeHtml(error.message)}</td></tr>`;
  }
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  if (!requireAuth(["vendor"])) return;

  const user = getUser();
  document.getElementById("vendorWelcome").textContent = `Welcome back, ${user.shopName || user.name}!`;

  initTabs();
  loadStats();
  loadMyProducts();

  document.getElementById("addProductBtn").addEventListener("click", () => openProductModal(null));
  document.getElementById("closeProductModalBtn").addEventListener("click", closeProductModal);
  document.getElementById("productModal").addEventListener("click", (e) => {
    if (e.target.id === "productModal") closeProductModal();
  });
  document.getElementById("productForm").addEventListener("submit", handleProductFormSubmit);
});
