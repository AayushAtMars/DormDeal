/**
 * browse.js — Handles searching, filtering, sorting, and displaying listings.
 */

const listingsGrid = document.getElementById("listingsGrid");
const loader = document.getElementById("loader");
const emptyState = document.getElementById("emptyState");
const resultsCount = document.getElementById("resultsCount");
const searchInput = document.getElementById("searchInput");

// Navbar dynamic links
document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.getElementById("nav-links");
  if (isLoggedIn()) {
    navLinks.innerHTML = `
      <a href="dashboard.html">Dashboard</a>
      <a href="post-item.html" class="btn btn-primary btn-sm">Post Item</a>
      <button class="btn btn-outline btn-sm" onclick="logout()">Logout</button>
    `;
  } else {
    navLinks.innerHTML = `
      <a href="login.html" class="btn btn-outline btn-sm">Log In</a>
      <a href="register.html" class="btn btn-primary btn-sm">Sign Up</a>
    `;
  }

  // Check URL params for initial search
  const urlParams = new URLSearchParams(window.location.search);
  const initialQuery = urlParams.get("search");
  if (initialQuery) {
    searchInput.value = initialQuery;
  }

  fetchListings();
});

// ── 1. Fetch Listings ──
async function fetchListings() {
  loader.style.display = "flex";
  listingsGrid.innerHTML = "";
  emptyState.classList.add("d-none");
  resultsCount.textContent = "Loading...";

  // Build query string
  const queryParams = new URLParamsBuilder();
  
  // Search text
  if (searchInput.value.trim()) {
    queryParams.add("search", searchInput.value.trim());
  }

  // Category
  const catChecked = document.querySelector('input[name="category"]:checked');
  if (catChecked && catChecked.value) {
    queryParams.add("category", catChecked.value);
  }

  // Price
  const minPrice = document.getElementById("minPrice").value;
  if (minPrice) queryParams.add("minPrice", minPrice);
  
  const maxPrice = document.getElementById("maxPrice").value;
  if (maxPrice) queryParams.add("maxPrice", maxPrice);

  // Sort
  const sort = document.getElementById("sortOrder").value;
  if (sort) queryParams.add("sort", sort);

  try {
    const data = await api.get(`/api/listings${queryParams.toString()}`);
    renderListings(data.listings);
  } catch (err) {
    console.error("Failed to load listings", err);
    resultsCount.textContent = "Error loading listings";
  } finally {
    loader.style.display = "none";
  }
}

// ── 2. Render Cards ──
function renderListings(listings) {
  listingsGrid.innerHTML = "";
  resultsCount.textContent = `Showing ${listings.length} result${listings.length !== 1 ? 's' : ''}`;

  if (listings.length === 0) {
    emptyState.classList.remove("d-none");
    return;
  }

  listings.forEach(listing => {
    // Only available and approved items normally show up on browse, 
    // but our backend handles the filtering (or should).
    // Let's ensure frontend doesn't show sold if they leak through by some chance:
    if (listing.status !== "available" || listing.isApproved === false) return;

    const defaultImg = "https://via.placeholder.com/400x300?text=No+Image";
    const imgUrl = (listing.images && listing.images.length > 0) ? listing.images[0] : defaultImg;
    
    // Calculate time ago
    const timeAgo = formatTimeAgo(new Date(listing.createdAt));

    const card = document.createElement("a");
    card.href = `listing-detail.html?id=${listing._id}`;
    card.className = "listing-card";
    
    card.innerHTML = `
      <img src="${imgUrl}" alt="${listing.title}" class="listing-card__img" loading="lazy">
      <div class="listing-card__body">
        <div class="listing-card__price">₹${listing.price}</div>
        <h3 class="listing-card__title">${listing.title}</h3>
        <span class="mini-badge" style="align-self: flex-start; margin-bottom: 0.5rem;">${listing.category}</span>
        <div class="listing-card__meta">
          <span>📍 ${listing.hostelName}</span>
          <span>⏱️ ${timeAgo}</span>
        </div>
      </div>
    `;
    listingsGrid.appendChild(card);
  });
}

// ── 3. Filters & Events ──
document.getElementById("searchBtn").addEventListener("click", fetchListings);
document.getElementById("searchInput").addEventListener("keypress", (e) => {
  if (e.key === "Enter") fetchListings();
});

document.getElementById("applyFiltersBtn").addEventListener("click", fetchListings);

document.getElementById("resetFiltersBtn").addEventListener("click", () => {
  searchInput.value = "";
  document.querySelector('input[name="category"][value=""]').checked = true;
  document.getElementById("minPrice").value = "";
  document.getElementById("maxPrice").value = "";
  document.getElementById("sortOrder").value = "-createdAt";
  fetchListings();
});


// ── Utility ──
class URLParamsBuilder {
  constructor() { this.params = new URLSearchParams(); }
  add(key, value) { this.params.append(key, value); return this; }
  toString() { 
    const str = this.params.toString();
    return str ? `?${str}` : "";
  }
}

function formatTimeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + "y ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + "m ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + "d ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + "h ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + "min ago";
  return "just now";
}
