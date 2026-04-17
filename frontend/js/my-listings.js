/**
 * my-listings.js — Fetches and manages the logged-in user's own listings.
 */

// Must be logged in
requireAuth();

const loader = document.getElementById("loader");
const emptyState = document.getElementById("emptyState");
const listingsGrid = document.getElementById("listingsGrid");
let currentListings = [];

// Modal state
const deleteModal = document.getElementById("deleteModal");
let listingToDelete = null;

// ── 1. Fetch data on load ──
document.addEventListener("DOMContentLoaded", async () => {
  // Check for success param from post-item.js
  const params = new URLSearchParams(window.location.search);
  if (params.get("success") === "true") {
    showToast("Listing posted successfully!", "success");
    // Clean up URL without reload
    window.history.replaceState({}, document.title, "my-listings.html");
  }

  // Set navbar name
  const user = getUser();
  if (user) {
    document.getElementById("navbar-username").textContent = "Hi, " + user.name.split(" ")[0];
  }

  await fetchMyListings();
});

async function fetchMyListings() {
  try {
    const data = await api.get("/api/listings/my");
    currentListings = data.listings;
    renderListings();
  } catch (err) {
    showToast("Failed to load listings.", "error");
    console.error(err);
  } finally {
    loader.style.display = "none";
  }
}

// ── 2. Render Cards ──
function renderListings() {
  listingsGrid.innerHTML = "";
  
  if (currentListings.length === 0) {
    emptyState.classList.remove("d-none");
    return;
  }
  
  emptyState.classList.add("d-none");

  currentListings.forEach(listing => {
    const card = document.createElement("div");
    card.className = "card listing-card";
    
    // Status Badge Logic
    let badgeClass = "badge-available";
    let statusText = "Available";
    
    if (!listing.isApproved) {
      badgeClass = "badge-pending";
      statusText = "Pending Approval";
    } else if (listing.status === "sold") {
      badgeClass = "badge-sold";
      statusText = "Sold";
    }

    // Default image if none exist
    const defaultImg = "https://via.placeholder.com/400x300?text=No+Image";
    const imgUrl = (listing.images && listing.images.length > 0) ? listing.images[0] : defaultImg;

    // Toggle button text based on status
    const toggleSoldText = listing.status === "sold" ? "Mark Available" : "Mark as Sold";
    const disabledEditAttr = listing.status === "sold" ? "disabled title='Cannot edit sold items'" : "";

    card.innerHTML = `
      <div class="listing-card__img-wrapper">
        <div class="listing-card__badge-top badge ${badgeClass}">${statusText}</div>
        <img src="${imgUrl}" alt="${listing.title}" loading="lazy" onerror="this.src='${defaultImg}'">
      </div>
      <div class="listing-card__body">
        <h3 class="listing-card__title" title="${listing.title}">${listing.title}</h3>
        <div class="listing-card__price">₹${listing.price}</div>
        <div class="listing-card__category">${listing.category}</div>
      </div>
      <div class="listing-card__actions">
        <!-- Edit is blocked if sold -->
        <button class="btn btn-outline btn-sm btn-full" onclick="editListing('${listing._id}')" ${disabledEditAttr}>✏️ Edit</button>
        <button class="btn btn-outline btn-sm btn-full" onclick="toggleSold('${listing._id}')" style="color:var(--color-text); border-color:var(--color-border);">${toggleSoldText}</button>
      </div>
      <div style="padding: 0 1.25rem 1rem;">
         <button class="btn btn-danger btn-sm btn-full" onclick="openDeleteModal('${listing._id}')">🗑️ Delete</button>
      </div>
    `;
    
    listingsGrid.appendChild(card);
  });
}

// ── 3. Actions ──

async function toggleSold(id) {
  try {
    const res = await api.patch(`/api/listings/${id}/sold`);
    // Find the item and update state
    const item = currentListings.find(l => l._id === id);
    if (item) {
      item.status = item.status === "sold" ? "available" : "sold";
    }
    renderListings(); // simple re-render
    showToast(`Listing marked as ${item.status}.`, "success");
  } catch (err) {
    showToast(err.message, "error");
  }
}

function openDeleteModal(id) {
  listingToDelete = id;
  deleteModal.classList.add("active");
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove("active");
  if (modalId === "deleteModal") listingToDelete = null;
}

document.getElementById("confirmDeleteBtn").addEventListener("click", async () => {
  if (!listingToDelete) return;
  const id = listingToDelete;
  closeModal("deleteModal");
  
  try {
    await api.delete(`/api/listings/${id}`);
    
    // Remove from array and DOM
    currentListings = currentListings.filter(l => l._id !== id);
    renderListings();
    
    showToast("Listing deleted successfully.", "success");
  } catch (err) {
    showToast(err.message, "error");
  }
});

// Edit function stub (will redirect to an edit page in real app)
function editListing(id) {
  showToast("Edit feature coming in Phase 3!", "info");
  // You would typically: window.location.href = `edit-item.html?id=${id}`;
}

// ── 4. Toast helper ──
function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  
  container.appendChild(toast);
  
  // Clean up
  setTimeout(() => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, 3000);
}
