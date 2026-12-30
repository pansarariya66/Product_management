// State Variables
const limit = 12;
let currentPage = 1;
let selectedCategory = "all";
let searchQuery = "";
let sortBy = "";
let order = "";

// DOM Elements
const productGrid = document.getElementById("productGrid");
const categorySelect = document.getElementById("categorySelect") 
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const loader = document.getElementById("loader");
const statusAlert = document.getElementById("statusAlert");
const totalCountBadge = document.getElementById("totalCountBadge");
const pageInfoText = document.getElementById("pageInfoText");
const activePageBadge = document.getElementById("activePageBadge");
const prevPageItem = document.getElementById("prevPageItem");
const nextPageItem = document.getElementById("nextPageItem");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

// 1. Fetch All Categories on page load
async function loadCategories() {
    try {
        const res = await fetch("https://dummyjson.com/products/categories")

        if (!res.ok) throw new Error('Failed to load categories');

        const categories = await res.json();

        categories.forEach((cat) => {
            const option = document.createElement("option");
            option.value = cat.slug;
            option.innerText = cat.name;
            categorySelect.appendChild(option);
        });
    } catch (err) {
        console.log("Category Load Error:", err.message);
    }
}

// 2. Fetch Products with filter, search, sort & pagination
async function getProducts() {
    loader.style.display = "block";
    statusAlert.style.display = "none";
    productGrid.innerHTML = "";

    const skip = (currentPage - 1) * limit;

    try {
        let url = "";

        if (searchQuery) {
            url = `https://dummyjson.com/products/search?q=${encodeURIComponent(searchQuery)}&limit=${limit}&skip=${skip}`;
        } else if (selectedCategory !== "all") {
            url = `https://dummyjson.com/products/category/${selectedCategory}?limit=${limit}&skip=${skip}`;
        } else {
            url = `https://dummyjson.com/products?limit=${limit}&skip=${skip}`;
        }
        if (sortBy) {
            url += `&sortBy=${sortBy}&order=${order}`;
        }

        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);

        const data = await res.json();
        renderProductCards(data);
        updatePagination(data.total);
    } catch (err) {
        statusAlert.innerText = `Error fetching products: ${err.message}`;
        statusAlert.style.display = "block";
    } finally {
        loader.style.display = "none";
    }
}

// 3. Render Bootstarp 5 Product Cards
function renderProductCards(data) {
    totalCountBadge.innerText = `Showing ${data.products.length} of ${data.total} Products`;

    if (!data.products || data.products.length === 0) {
        statusAlert.innerText = "No Products matched you search or filter criteria.";
        statusAlert.style.display = "block";
        return;
    }

    let html = "";
    data.products.forEach((p) => {
        const stockBadgeClass = p.availabilityStatus === "In Stock" ? "bg-success-subtle text-success" : "bg-warning-subtle text-warning";

        html += `
            <div class="col-12 col-sm-6 col-md-4 col-lg-3">
                <div class="card product-card h-100 shadow-sm">
                    <img src="${p.thumbnail}" class="card-img-top" alt="${p.title}">
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <span class="badge bg-primary-subtle text-primary text-capitalize">${p.category}</span>
                            <span class="badge ${stockBadgeClass}">${p.availabilityStatus}</span>
                        </div>
                        <h6 class="card-title fw-bold mb-1">
                            <a href="productDetails.html?id=${p.id}" class="product-title-link">${p.title}</a>
                        </h6>
                        ${p.brand ? `<small class="text-muted mb-2">Brand: ${p.brand}</small>` : ""}
                        <p class="card-text text-muted desc-truncate mb-3">${p.description}</p>
                        <div class="mt-auto">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <span class="fs-5 fw-bold text-dark">$${p.price}</span>
                                <span class="badge bg-danger-subtle text-danger">-${Math.round(p.discountPercentage)}%</span>
                            </div>
                            <div class="d-flex justify-content-between align-items-center small text-muted mb-3">
                                <span>⭐ ${p.rating} / 5</span>
                                <span>Stock: ${p.stock}</span>
                            </div>
                            <a href="productDetails.html?id=${p.id}" class="btn btn-primary w-100 btn-sm fw-semibold">
                                View Details
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    productGrid.innerHTML = html;
}

// 4. Update Pagination Controls
function updatePagination(totalItems) {
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    pageInfoText.innerText = `Page ${currentPage} of ${totalPages} (Total: ${totalItems} products)`;
    activePageBadge.innerText = currentPage;

    prevPageItem.classList.toggle("disabled", currentPage === 1);
    nextPageItem.classList.toggle("disabled", currentPage >= totalPages);
}

// 5. Event Listerners Category, Search, Sort, Pagination
categorySelect.addEventListener("change", () => {
    selectedCategory = categorySelect.value;
    searchQuery = "";
    searchInput.value = "";
    currentPage = 1;
    getProducts();
});

searchForm.addEventListener("submit", (e) => {
    e.preventDefault();

    searchQuery = searchInput.value.trim();
    selectedCategory = "all";
    categorySelect.value = "all";
    currentPage = 1;
    getProducts();
});

searchInput.addEventListener("change", () => {
    if (searchInput.value.trim() === "" && searchQuery !== "") {
        searchQuery = "";
        currentPage = 1;
        getProducts();
    }
});

sortSelect.addEventListener("change", () => {
    const val = sortSelect.value;

    if (val) {
        const [field, dir] = val.split("-");
        sortBy = field;
        order = dir;
    } else {
        sortBy = "";
        order = "";
    }
    currentPage = 1;
    getProducts();
});

prevBtn.addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        getProducts();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
});

nextBtn.addEventListener("click", () => {
    currentPage++;
    getProducts();
    window.scrollTo({ top: 0, behavior: "smooth"});
})

loadCategories();
getProducts();