// admin-dashboard.js

/* ============================================================
   ADMIN LOGIN GATE
   ============================================================ */
function showAdminLoginGate() {
  document.getElementById("adminLoginGate").classList.remove("hidden");
  document.getElementById("adminDashboardArea").classList.add("hidden");
}

function showAdminDashboard() {
  document.getElementById("adminLoginGate").classList.add("hidden");
  document.getElementById("adminDashboardArea").classList.remove("hidden");
  initAdminDashboard();
}

async function handleAdminLogin(e) {
  e.preventDefault();
  const btn = document.getElementById("adminLoginBtn");
  const payload = {
    email: document.getElementById("adminEmail").value.trim(),
    password: document.getElementById("adminPassword").value,
  };

  btn.disabled = true;
  btn.textContent = "Logging in...";

  try {
    const data = await apiRequest("/auth/admin/login", { method: "POST", body: payload, auth: false });
    saveAuth(data.token, data.user);
    showToast("Welcome back, Admin!", "success");
    // Refresh the navbar auth links now that we're logged in
    initNavbar("admin-dashboard");
    showAdminDashboard();
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    btn.disabled = false;
    btn.textContent = "Log In";
  }
}

/* ============================================================
   TABS
   ============================================================ */
function initAdminTabs() {
  const tabs = document.querySelectorAll(".admin-tab-btn");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        t.classList.remove("border-blue-700", "text-blue-700");
        t.classList.add("border-transparent", "text-slate-500");
      });
      tab.classList.add("border-blue-700", "text-blue-700");
      tab.classList.remove("border-transparent", "text-slate-500");

      document.querySelectorAll(".admin-tab-panel").forEach((panel) => panel.classList.add("hidden"));
      document.getElementById(`admin-tab-${tab.dataset.tab}`).classList.remove("hidden");

      const loaders = {
        users: loadUsers,
        vendors: loadVendors,
        products: loadAdminProducts,
        orders: loadAdminOrders,
        categories: loadCategories,
      };
      if (loaders[tab.dataset.tab]) loaders[tab.dataset.tab]();
    });
  });
}

/* ============================================================
   STATS + RECENT ORDERS (Overview)
   ============================================================ */
async function loadAdminStats() {
  const grid = document.getElementById("adminStatsGrid");
  const recentContainer = document.getElementById("recentOrdersContainer");

  try {
    const { stats, recentOrders } = await apiRequest("/admin/dashboard");

    grid.innerHTML = `
      <div class="card p-5"><p class="text-slate-500 text-sm">Customers</p><p class="text-2xl font-bold text-slate-900 mt-1">${stats.totalCustomers}</p></div>
      <div class="card p-5"><p class="text-slate-500 text-sm">Vendors</p><p class="text-2xl font-bold text-slate-900 mt-1">${stats.totalVendors}</p></div>
      <div class="card p-5"><p class="text-slate-500 text-sm">Products</p><p class="text-2xl font-bold text-slate-900 mt-1">${stats.totalProducts}</p></div>
      <div class="card p-5"><p class="text-slate-500 text-sm">Total Revenue</p><p class="text-2xl font-bold text-blue-700 mt-1">${formatCurrency(stats.totalRevenue)}</p></div>
      <div class="card p-5"><p class="text-slate-500 text-sm">Total Orders</p><p class="text-2xl font-bold text-slate-900 mt-1">${stats.totalOrders}</p></div>
      <div class="card p-5"><p class="text-slate-500 text-sm">Pending Orders</p><p class="text-2xl font-bold text-amber-600 mt-1">${stats.pendingOrders}</p></div>
      <div class="card p-5"><p class="text-slate-500 text-sm">Active Vendors</p><p class="text-2xl font-bold text-slate-900 mt-1">${stats.activeVendors}</p></div>
      <div class="card p-5"><p class="text-slate-500 text-sm">Blocked Accounts</p><p class="text-2xl font-bold ${stats.blockedUsers > 0 ? "text-red-600" : "text-slate-900"} mt-1">${stats.blockedUsers}</p></div>
    `;

    if (recentOrders.length === 0) {
      recentContainer.innerHTML = `<p class="text-center text-slate-500 py-10">No orders yet.</p>`;
    } else {
      recentContainer.innerHTML = `
        <table class="w-full text-sm">
          <thead class="bg-slate-50 text-left text-slate-500">
            <tr><th class="p-4">Order ID</th><th class="p-4">Customer</th><th class="p-4">Date</th><th class="p-4">Total</th><th class="p-4">Status</th></tr>
          </thead>
          <tbody>
            ${recentOrders
              .map(
                (o) => `
              <tr class="border-t border-slate-100">
                <td class="p-4 font-mono text-xs">${o._id.slice(-8).toUpperCase()}</td>
                <td class="p-4">${escapeHtml(o.customer?.name || "N/A")}</td>
                <td class="p-4">${formatDate(o.createdAt)}</td>
                <td class="p-4 font-semibold">${formatCurrency(o.totalAmount)}</td>
                <td class="p-4"><span class="${statusBadgeClass(o.status)}">${o.status}</span></td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      `;
    }
  } catch (error) {
    grid.innerHTML = `<p class="col-span-full text-red-600">${escapeHtml(error.message)}</p>`;
  }
}

/* ============================================================
   MANAGE USERS (Customers)
   ============================================================ */
async function loadUsers() {
  const tbody = document.getElementById("usersTableBody");
  const search = document.getElementById("userSearchInput").value.trim();

  try {
    const { users } = await apiRequest(`/admin/users${search ? `?search=${encodeURIComponent(search)}` : ""}`);

    if (users.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-slate-500">No customers found.</td></tr>`;
      return;
    }

    tbody.innerHTML = users
      .map(
        (u) => `
        <tr class="border-t border-slate-100" data-user-id="${u._id}">
          <td class="p-4 font-medium text-slate-800">${escapeHtml(u.name)}</td>
          <td class="p-4 text-slate-600">${escapeHtml(u.email)}</td>
          <td class="p-4 text-slate-600">${escapeHtml(u.phone || "-")}</td>
          <td class="p-4"><span class="${u.isActive ? "badge-green" : "badge-red"}">${u.isActive ? "Active" : "Blocked"}</span></td>
          <td class="p-4 text-slate-500">${formatDate(u.createdAt)}</td>
          <td class="p-4 text-right space-x-2 whitespace-nowrap">
            <button class="toggle-user-btn btn-secondary !py-1 !px-3 text-xs">${u.isActive ? "Block" : "Unblock"}</button>
            <button class="delete-user-btn btn-danger !py-1 !px-3 text-xs">Delete</button>
          </td>
        </tr>`
      )
      .join("");

    tbody.querySelectorAll("tr[data-user-id]").forEach((row) => {
      const id = row.dataset.userId;
      row.querySelector(".toggle-user-btn").addEventListener("click", async () => {
        try {
          await apiRequest(`/admin/users/${id}/status`, { method: "PATCH" });
          showToast("Customer status updated", "success");
          loadUsers();
          loadAdminStats();
        } catch (error) {
          showToast(error.message, "error");
        }
      });
      row.querySelector(".delete-user-btn").addEventListener("click", async () => {
        if (!confirm("Delete this customer account? This cannot be undone.")) return;
        try {
          await apiRequest(`/admin/users/${id}`, { method: "DELETE" });
          showToast("Customer deleted", "success");
          loadUsers();
          loadAdminStats();
        } catch (error) {
          showToast(error.message, "error");
        }
      });
    });
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-red-600">${escapeHtml(error.message)}</td></tr>`;
  }
}

/* ============================================================
   MANAGE VENDORS
   ============================================================ */
async function loadVendors() {
  const tbody = document.getElementById("vendorsTableBody");
  const search = document.getElementById("vendorSearchInput").value.trim();

  try {
    const { vendors } = await apiRequest(`/admin/vendors${search ? `?search=${encodeURIComponent(search)}` : ""}`);

    if (vendors.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-slate-500">No vendors found.</td></tr>`;
      return;
    }

    tbody.innerHTML = vendors
      .map(
        (v) => `
        <tr class="border-t border-slate-100" data-vendor-id="${v._id}">
          <td class="p-4 font-medium text-slate-800">${escapeHtml(v.shopName || "-")}</td>
          <td class="p-4 text-slate-600">${escapeHtml(v.name)}</td>
          <td class="p-4 text-slate-600">${escapeHtml(v.email)}</td>
          <td class="p-4 text-slate-600">${v.productCount}</td>
          <td class="p-4"><span class="${v.isActive ? "badge-green" : "badge-red"}">${v.isActive ? "Active" : "Blocked"}</span></td>
          <td class="p-4 text-right space-x-2 whitespace-nowrap">
            <button class="toggle-vendor-btn btn-secondary !py-1 !px-3 text-xs">${v.isActive ? "Block" : "Unblock"}</button>
            <button class="delete-vendor-btn btn-danger !py-1 !px-3 text-xs">Delete</button>
          </td>
        </tr>`
      )
      .join("");

    tbody.querySelectorAll("tr[data-vendor-id]").forEach((row) => {
      const id = row.dataset.vendorId;
      row.querySelector(".toggle-vendor-btn").addEventListener("click", async () => {
        try {
          await apiRequest(`/admin/vendors/${id}/status`, { method: "PATCH" });
          showToast("Vendor status updated", "success");
          loadVendors();
          loadAdminStats();
        } catch (error) {
          showToast(error.message, "error");
        }
      });
      row.querySelector(".delete-vendor-btn").addEventListener("click", async () => {
        if (!confirm("Delete this vendor and all of their products? This cannot be undone.")) return;
        try {
          await apiRequest(`/admin/vendors/${id}`, { method: "DELETE" });
          showToast("Vendor deleted", "success");
          loadVendors();
          loadAdminStats();
        } catch (error) {
          showToast(error.message, "error");
        }
      });
    });
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-red-600">${escapeHtml(error.message)}</td></tr>`;
  }
}

/* ============================================================
   MANAGE PRODUCTS (platform-wide)
   ============================================================ */
async function loadAdminProducts() {
  const tbody = document.getElementById("adminProductsTableBody");
  const search = document.getElementById("productSearchInput").value.trim();

  try {
    const { products } = await apiRequest(`/admin/products${search ? `?search=${encodeURIComponent(search)}` : ""}`);

    if (products.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="p-8 text-center text-slate-500">No products found.</td></tr>`;
      return;
    }

    tbody.innerHTML = products
      .map(
        (p) => `
        <tr class="border-t border-slate-100" data-product-id="${p._id}">
          <td class="p-4 font-medium text-slate-800">${escapeHtml(p.name)}</td>
          <td class="p-4 text-slate-600">${escapeHtml(p.vendor?.shopName || p.vendor?.name || "-")}</td>
          <td class="p-4 text-slate-600">${escapeHtml(p.category?.name || "-")}</td>
          <td class="p-4 text-slate-600">${formatCurrency(p.price)}</td>
          <td class="p-4 text-slate-600">${p.stock}</td>
          <td class="p-4"><span class="${p.isActive ? "badge-green" : "badge-slate"}">${p.isActive ? "Active" : "Hidden"}</span></td>
          <td class="p-4 text-right space-x-2 whitespace-nowrap">
            <button class="toggle-product-btn btn-secondary !py-1 !px-3 text-xs">${p.isActive ? "Hide" : "Unhide"}</button>
            <button class="delete-product-btn btn-danger !py-1 !px-3 text-xs">Delete</button>
          </td>
        </tr>`
      )
      .join("");

    tbody.querySelectorAll("tr[data-product-id]").forEach((row) => {
      const id = row.dataset.productId;
      row.querySelector(".toggle-product-btn").addEventListener("click", async () => {
        try {
          await apiRequest(`/admin/products/${id}/status`, { method: "PATCH" });
          showToast("Product status updated", "success");
          loadAdminProducts();
          loadAdminStats();
        } catch (error) {
          showToast(error.message, "error");
        }
      });
      row.querySelector(".delete-product-btn").addEventListener("click", async () => {
        if (!confirm("Delete this product? This cannot be undone.")) return;
        try {
          await apiRequest(`/admin/products/${id}`, { method: "DELETE" });
          showToast("Product deleted", "success");
          loadAdminProducts();
          loadAdminStats();
        } catch (error) {
          showToast(error.message, "error");
        }
      });
    });
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="7" class="p-8 text-center text-red-600">${escapeHtml(error.message)}</td></tr>`;
  }
}

/* ============================================================
   MANAGE ORDERS (platform-wide, read-only list)
   ============================================================ */
async function loadAdminOrders() {
  const tbody = document.getElementById("adminOrdersTableBody");
  const status = document.getElementById("orderStatusFilter").value;

  try {
    const { orders } = await apiRequest(`/admin/orders${status ? `?status=${encodeURIComponent(status)}` : ""}`);

    if (orders.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-slate-500">No orders found.</td></tr>`;
      return;
    }

    tbody.innerHTML = orders
      .map(
        (o) => `
        <tr class="border-t border-slate-100">
          <td class="p-4 font-mono text-xs">${o._id.slice(-8).toUpperCase()}</td>
          <td class="p-4">${escapeHtml(o.customer?.name || "N/A")}</td>
          <td class="p-4">${formatDate(o.createdAt)}</td>
          <td class="p-4 font-semibold">${formatCurrency(o.totalAmount)}</td>
          <td class="p-4"><span class="${statusBadgeClass(o.status)}">${o.status}</span></td>
        </tr>`
      )
      .join("");
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center text-red-600">${escapeHtml(error.message)}</td></tr>`;
  }
}

/* ============================================================
   MANAGE CATEGORIES
   ============================================================ */
async function loadCategories() {
  const tbody = document.getElementById("categoriesTableBody");
  try {
    const { categories } = await apiRequest("/categories", { auth: false });

    if (categories.length === 0) {
      tbody.innerHTML = `<tr><td colspan="3" class="p-8 text-center text-slate-500">No categories yet. Add one above.</td></tr>`;
      return;
    }

    tbody.innerHTML = categories
      .map(
        (c) => `
        <tr class="border-t border-slate-100" data-category-id="${c._id}">
          <td class="p-4 font-medium text-slate-800">${escapeHtml(c.name)}</td>
          <td class="p-4 text-slate-600">${escapeHtml(c.description || "-")}</td>
          <td class="p-4 text-right">
            <button class="delete-category-btn btn-danger !py-1 !px-3 text-xs">Delete</button>
          </td>
        </tr>`
      )
      .join("");

    tbody.querySelectorAll(".delete-category-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const row = btn.closest("tr");
        const id = row.dataset.categoryId;
        if (!confirm("Delete this category?")) return;
        try {
          await apiRequest(`/admin/categories/${id}`, { method: "DELETE" });
          showToast("Category deleted", "success");
          loadCategories();
        } catch (error) {
          showToast(error.message, "error");
        }
      });
    });
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="3" class="p-8 text-center text-red-600">${escapeHtml(error.message)}</td></tr>`;
  }
}

async function handleAddCategory(e) {
  e.preventDefault();
  const input = document.getElementById("newCategoryName");
  const name = input.value.trim();
  if (!name) return;

  try {
    await apiRequest("/admin/categories", { method: "POST", body: { name } });
    showToast("Category added", "success");
    input.value = "";
    loadCategories();
  } catch (error) {
    showToast(error.message, "error");
  }
}

/* ============================================================
   INIT
   ============================================================ */
let adminDashboardInitialized = false;

function initAdminDashboard() {
  if (adminDashboardInitialized) {
    loadAdminStats();
    return;
  }
  adminDashboardInitialized = true;

  initAdminTabs();
  loadAdminStats();

  let userSearchTimeout;
  document.getElementById("userSearchInput").addEventListener("input", () => {
    clearTimeout(userSearchTimeout);
    userSearchTimeout = setTimeout(loadUsers, 400);
  });

  let vendorSearchTimeout;
  document.getElementById("vendorSearchInput").addEventListener("input", () => {
    clearTimeout(vendorSearchTimeout);
    vendorSearchTimeout = setTimeout(loadVendors, 400);
  });

  let productSearchTimeout;
  document.getElementById("productSearchInput").addEventListener("input", () => {
    clearTimeout(productSearchTimeout);
    productSearchTimeout = setTimeout(loadAdminProducts, 400);
  });

  document.getElementById("orderStatusFilter").addEventListener("change", loadAdminOrders);
  document.getElementById("addCategoryForm").addEventListener("submit", handleAddCategory);
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("adminLoginForm").addEventListener("submit", handleAdminLogin);

  if (isLoggedIn() && getRole() === "admin") {
    showAdminDashboard();
  } else {
    showAdminLoginGate();
  }
});
