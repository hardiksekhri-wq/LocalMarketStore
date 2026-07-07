// utils.js
// Shared helper functions used across every page of the Local Market Online Store.
// Load this file AFTER config.js and BEFORE any page-specific script.

const TOKEN_KEY = "lms_token";
const USER_KEY = "lms_user";

/* ============================================================
   AUTH STORAGE HELPERS
   ============================================================ */

function saveAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function getUser() {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

function isLoggedIn() {
  return !!getToken() && !!getUser();
}

function getRole() {
  const user = getUser();
  return user ? user.role : null;
}

function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function logout() {
  clearAuth();
  showToast("You have been logged out", "info");
  setTimeout(() => (window.location.href = "/index.html"), 600);
}

/* ============================================================
   API REQUEST WRAPPER
   Every call resolves to the parsed JSON body.
   Throws an Error with a readable message on failure so callers
   can simply use try/catch.
   ============================================================ */

async function apiRequest(endpoint, { method = "GET", body = null, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (auth && getToken()) {
    headers["Authorization"] = `Bearer ${getToken()}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (networkError) {
    throw new Error("Unable to reach the server. Please check your connection and try again.");
  }

  let data;
  try {
    data = await response.json();
  } catch (parseError) {
    throw new Error("Unexpected server response. Please try again.");
  }

  if (!response.ok || data.success === false) {
    // Session expired or invalid token - send the user back to login
    if (response.status === 401) {
      clearAuth();
    }
    throw new Error(data.message || "Something went wrong. Please try again.");
  }

  return data;
}

/* ============================================================
   TOAST NOTIFICATIONS
   ============================================================ */

function ensureToastContainer() {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    document.body.appendChild(container);
  }
  return container;
}

function showToast(message, type = "info", duration = 3200) {
  const container = ensureToastContainer();
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.3s ease-out";
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/* ============================================================
   FORMATTING HELPERS
   ============================================================ */

function formatCurrency(amount) {
  const value = Number(amount) || 0;
  return `₹${value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function statusBadgeClass(status) {
  switch (status) {
    case "Delivered": return "badge-green";
    case "Shipped": return "badge-blue";
    case "Processing": return "badge-yellow";
    case "Cancelled": return "badge-red";
    default: return "badge-slate"; // Pending
  }
}

/* ============================================================
   ROUTE GUARDS
   Call at the top of a protected page's script.
   Redirects (with a toast) if the user is not logged in / wrong role.
   ============================================================ */

function requireAuth(allowedRoles = []) {
  if (!isLoggedIn()) {
    showToast("Please log in to continue", "error");
    setTimeout(() => (window.location.href = "/pages/login-customer.html"), 800);
    return false;
  }
  if (allowedRoles.length > 0 && !allowedRoles.includes(getRole())) {
    showToast("You are not authorized to view this page", "error");
    setTimeout(() => (window.location.href = "/index.html"), 800);
    return false;
  }
  return true;
}

/* ============================================================
   SHARED NAVBAR / FOOTER BEHAVIOUR
   Every page includes the same static header markup with:
     - a <div id="navAuthLinks"> for desktop auth-aware links
     - a <div id="mobileAuthLinks"> for the mobile menu
     - a hamburger button with id="navToggle" and panel id="mobileMenu"
     - a cart badge span with id="cartBadge" (customers only)
   This function fills those in based on login state / role, and wires
   up the mobile menu toggle + logout buttons.
   ============================================================ */

function navLinksHtml(context) {
  // context: "desktop" | "mobile" - only affects spacing/classes, logic is identical
  const user = getUser();

  if (!user) {
    return `
      <a href="/pages/login-customer.html" class="nav-link">Login</a>
      <a href="/pages/register-customer.html" class="btn-primary !py-2 !px-4 text-sm">Sign Up</a>
    `;
  }

  let dashboardLink = "";
  if (user.role === "vendor") {
    dashboardLink = `<a href="/pages/vendor-dashboard.html" class="nav-link">Vendor Dashboard</a>`;
  } else if (user.role === "admin") {
    dashboardLink = `<a href="/pages/admin-dashboard.html" class="nav-link">Admin Dashboard</a>`;
  } else {
    dashboardLink = `<a href="/pages/orders.html" class="nav-link">My Orders</a>`;
  }

  return `
    ${dashboardLink}
    <span class="text-slate-400 hidden lg:inline">|</span>
    <span class="text-slate-600 text-sm">Hi, ${escapeHtml(user.name.split(" ")[0])}</span>
    <button type="button" data-action="logout" class="btn-secondary !py-2 !px-4 text-sm">Logout</button>
  `;
}

async function updateCartBadge() {
  const badge = document.getElementById("cartBadge");
  if (!badge) return;

  if (!isLoggedIn() || getRole() !== "customer") {
    badge.classList.add("hidden");
    return;
  }

  try {
    const { cart } = await apiRequest("/cart");
    const count = (cart.items || []).reduce((sum, item) => sum + item.quantity, 0);
    if (count > 0) {
      badge.textContent = count;
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }
  } catch (error) {
    badge.classList.add("hidden");
  }
}

function initNavbar(activePage = "") {
  const desktopContainer = document.getElementById("navAuthLinks");
  const mobileContainer = document.getElementById("mobileAuthLinks");

  if (desktopContainer) desktopContainer.innerHTML = navLinksHtml("desktop");
  if (mobileContainer) mobileContainer.innerHTML = navLinksHtml("mobile");

  // Highlight the active nav link
  document.querySelectorAll(`[data-nav="${activePage}"]`).forEach((el) => el.classList.add("active"));

  // Wire up any logout buttons (desktop + mobile)
  document.querySelectorAll('[data-action="logout"]').forEach((btn) => {
    btn.addEventListener("click", logout);
  });

  // Mobile hamburger toggle
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden");
    });
  }

  updateCartBadge();
}

document.addEventListener("DOMContentLoaded", () => {
  const currentPage = document.body.getAttribute("data-page") || "";
  initNavbar(currentPage);
});
