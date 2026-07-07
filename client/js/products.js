// products.js - powers the Product Listing page

const categoryIcons = {
  Vegetables: "🥕",
  Fruits: "🍎",
  Bakery: "🍞",
  Dairy: "🥛",
  Handicrafts: "🧺",
};

let currentPage = 1;
const PAGE_LIMIT = 9;

function getQueryParams() {
  return new URLSearchParams(window.location.search);
}

function productCardHtml(product) {
  const vendorName = product.vendor?.shopName || product.vendor?.name || "Local Vendor";
  const outOfStock = product.stock <= 0;
  return `
    <a href="/pages/product-details.html?id=${product._id}" class="card overflow-hidden hover:shadow-md transition-shadow group relative">
      ${outOfStock ? '<span class="badge-red absolute top-2 right-2 z-10">Out of Stock</span>' : ""}
      <div class="img-placeholder h-36 text-4xl">${categoryIcons[product.category?.name] || "🛒"}</div>
      <div class="p-3">
        <p class="text-xs text-slate-400 mb-1">${escapeHtml(vendorName)}</p>
        <h3 class="font-semibold text-slate-800 line-clamp-1 group-hover:text-blue-700">${escapeHtml(product.name)}</h3>
        <p class="text-slate-500 text-xs mt-1 line-clamp-2">${escapeHtml(product.description)}</p>
        <p class="text-blue-700 font-bold mt-2">${formatCurrency(product.price)}</p>
      </div>
    </a>
  `;
}

async function loadCategoryOptions(selectedCategory) {
  const select = document.getElementById("categorySelect");
  try {
    const { categories } = await apiRequest("/categories", { auth: false });
    categories.forEach((cat) => {
      const option = document.createElement("option");
      option.value = cat._id;
      option.textContent = cat.name;
      if (cat._id === selectedCategory) option.selected = true;
      select.appendChild(option);
    });
  } catch (error) {
    // Non-fatal - filters just won't include categories
    console.error("Failed to load categories", error);
  }
}

async function loadProducts(page = 1) {
  currentPage = page;
  const grid = document.getElementById("productGrid");
  const resultsInfo = document.getElementById("resultsInfo");
  const pagination = document.getElementById("pagination");

  const search = document.getElementById("searchInput").value.trim();
  const category = document.getElementById("categorySelect").value;

  grid.innerHTML = `<div class="col-span-full flex justify-center py-16"><div class="spinner"></div></div>`;
  pagination.innerHTML = "";

  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category) params.set("category", category);
  params.set("page", page);
  params.set("limit", PAGE_LIMIT);

  try {
    const data = await apiRequest(`/products?${params.toString()}`, { auth: false });

    if (data.products.length === 0) {
      grid.innerHTML = `<p class="col-span-full text-center text-slate-500 py-12">No products matched your search. Try a different filter.</p>`;
      resultsInfo.textContent = "";
      return;
    }

    grid.innerHTML = data.products.map(productCardHtml).join("");
    resultsInfo.textContent = `Showing ${data.products.length} of ${data.totalProducts} product(s)`;

    renderPagination(data.totalPages, data.currentPage);
  } catch (error) {
    grid.innerHTML = `<p class="col-span-full text-center text-red-600 py-12">${escapeHtml(error.message)}</p>`;
  }
}

function renderPagination(totalPages, current) {
  const pagination = document.getElementById("pagination");
  if (totalPages <= 1) return;

  let html = "";
  for (let i = 1; i <= totalPages; i++) {
    html += `<button data-page="${i}" class="page-btn w-9 h-9 rounded-lg text-sm font-medium ${
      i === current ? "bg-blue-700 text-white" : "bg-white border border-slate-200 text-slate-600 hover:bg-blue-50"
    }">${i}</button>`;
  }
  pagination.innerHTML = html;

  pagination.querySelectorAll(".page-btn").forEach((btn) => {
    btn.addEventListener("click", () => loadProducts(Number(btn.dataset.page)));
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  const params = getQueryParams();
  const initialCategory = params.get("category") || "";
  const initialSearch = params.get("search") || "";

  document.getElementById("searchInput").value = initialSearch;
  await loadCategoryOptions(initialCategory);

  loadProducts(1);

  let searchTimeout;
  document.getElementById("searchInput").addEventListener("input", () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => loadProducts(1), 400);
  });

  document.getElementById("categorySelect").addEventListener("change", () => loadProducts(1));

  document.getElementById("clearFiltersBtn").addEventListener("click", () => {
    document.getElementById("searchInput").value = "";
    document.getElementById("categorySelect").value = "";
    loadProducts(1);
  });
});
