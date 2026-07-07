// home.js - powers the Home Page (index.html)

const categoryIcons = {
  Vegetables: "🥕",
  Fruits: "🍎",
  Bakery: "🍞",
  Dairy: "🥛",
  Handicrafts: "🧺",
};

function productCardHtml(product) {
  const vendorName = product.vendor?.shopName || product.vendor?.name || "Local Vendor";
  return `
    <a href="/pages/product-details.html?id=${product._id}" class="card overflow-hidden hover:shadow-md transition-shadow group">
      <div class="img-placeholder h-32 md:h-40 text-4xl">${categoryIcons[product.category?.name] || "🛒"}</div>
      <div class="p-3">
        <p class="text-xs text-slate-400 mb-1">${escapeHtml(vendorName)}</p>
        <h3 class="font-semibold text-slate-800 text-sm md:text-base line-clamp-1 group-hover:text-blue-700">${escapeHtml(product.name)}</h3>
        <p class="text-blue-700 font-bold mt-1">${formatCurrency(product.price)}</p>
      </div>
    </a>
  `;
}

async function loadCategories() {
  const grid = document.getElementById("categoryGrid");
  try {
    const { categories } = await apiRequest("/categories", { auth: false });
    if (categories.length === 0) {
      grid.innerHTML = `<p class="text-slate-500 col-span-full">Categories will appear here soon.</p>`;
      return;
    }
    grid.innerHTML = categories
      .slice(0, 5)
      .map(
        (cat) => `
        <a href="/pages/products.html?category=${cat._id}" class="card p-5 text-center hover:shadow-md transition-shadow">
          <div class="text-3xl mb-2">${categoryIcons[cat.name] || "🛍️"}</div>
          <p class="font-medium text-slate-700 text-sm">${escapeHtml(cat.name)}</p>
        </a>`
      )
      .join("");
  } catch (error) {
    grid.innerHTML = `<p class="text-red-600 col-span-full">Could not load categories: ${escapeHtml(error.message)}</p>`;
  }
}

async function loadFeaturedProducts() {
  const grid = document.getElementById("productGrid");
  try {
    const { products } = await apiRequest("/products?limit=8", { auth: false });
    if (products.length === 0) {
      grid.innerHTML = `<p class="text-slate-500 col-span-full">No products available yet. Check back soon!</p>`;
      return;
    }
    grid.innerHTML = products.map(productCardHtml).join("");
  } catch (error) {
    grid.innerHTML = `<p class="text-red-600 col-span-full">Could not load products: ${escapeHtml(error.message)}</p>`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadCategories();
  loadFeaturedProducts();
});
