/**
 * admin.js — Handles Admin Dashboard logic (requires admin scope)
 */

requireAuth();

const loader = document.getElementById("loader");

// Verify admin role first
document.addEventListener("DOMContentLoaded", async () => {
  if (!isAdmin()) {
    showToast("Access Denied. You are not an admin.", "error");
    setTimeout(() => { window.location.href = "index.html"; }, 1500);
    return;
  }
  
  // Default to listings
  fetchListings();
});

// ── Tabs ──
function switchTab(tab) {
  // Update Buttons
  document.getElementById("tab-listings").classList.remove("active");
  document.getElementById("tab-users").classList.remove("active");
  document.getElementById(`tab-${tab}`).classList.add("active");

  // Update Panels
  document.getElementById("panel-listings").classList.remove("active");
  document.getElementById("panel-users").classList.remove("active");
  document.getElementById(`panel-${tab}`).classList.add("active");

  // Fetch data
  if (tab === "listings") fetchListings();
  if (tab === "users") fetchUsers();
}

// ── 1. Listings Management ──

async function fetchListings() {
  loader.style.display = "flex";
  try {
    const data = await api.get("/api/admin/listings");
    renderListings(data.listings);
  } catch (err) {
    showToast("Error loading listings", "error");
  } finally {
    loader.style.display = "none";
  }
}

function renderListings(listings) {
  const tbody = document.getElementById("listingsTbody");
  tbody.innerHTML = "";

  listings.forEach(listing => {
    let statusPill = "";
    if (!listing.isApproved) {
      statusPill = `<span class="badge badge-pending">Pending</span>`;
    } else if (listing.status === "sold") {
      statusPill = `<span class="badge badge-sold">Sold</span>`;
    } else {
      statusPill = `<span class="badge badge-available">Approved</span>`;
    }

    const sellerInfo = listing.userId 
      ? `<div>${listing.userId.name}</div><div style="font-size:0.8em;color:grey;">${listing.userId.email}</div>`
      : "Unknown User";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <strong>${listing.title}</strong><br>
        <a href="listing-detail.html?id=${listing._id}" target="_blank" style="font-size:0.8em;">View Post ↗</a>
      </td>
      <td>${sellerInfo}</td>
      <td>₹${listing.price}</td>
      <td>${statusPill}</td>
      <td class="action-btns">
        ${!listing.isApproved ? `<button class="btn btn-outline btn-sm" onclick="approveListing('${listing._id}')">✅ Approve</button>` : ''}
        <button class="btn btn-danger btn-sm" onclick="deleteListing('${listing._id}')">🗑️ Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function approveListing(id) {
  try {
    await api.patch(`/api/admin/listings/${id}/approve`);
    showToast("Listing approved!", "success");
    fetchListings(); // refresh
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function deleteListing(id) {
  if (!confirm("Are you sure you want to permanently delete this listing?")) return;
  try {
    await api.delete(`/api/admin/listings/${id}`);
    showToast("Listing deleted.", "success");
    fetchListings(); // refresh
  } catch (err) {
    showToast(err.message, "error");
  }
}


// ── 2. Users Management ──

async function fetchUsers() {
  loader.style.display = "flex";
  try {
    const data = await api.get("/api/admin/users");
    renderUsers(data.users);
  } catch (err) {
    showToast("Error loading users", "error");
  } finally {
    loader.style.display = "none";
  }
}

function renderUsers(users) {
  const tbody = document.getElementById("usersTbody");
  tbody.innerHTML = "";

  users.forEach(user => {
    const isActive = user.isActive;
    const statusPill = isActive 
      ? `<span class="badge badge-available">Active</span>` 
      : `<span class="badge badge-danger">Frozen</span>`;

    const toggleText = isActive ? "❄️ Freeze" : "🔥 Unfreeze";
    const btnClass = isActive ? "btn-outline" : "btn-primary";
    
    // Prevent freezing oneself
    const currentUser = getUser();
    const isSelf = currentUser && currentUser.id === user._id;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${user.name}</strong></td>
      <td>${user.email}</td>
      <td><span style="text-transform:uppercase;font-size:0.8em;color:grey">${user.role}</span></td>
      <td>${statusPill}</td>
      <td>
        ${!isSelf ? `<button class="btn ${btnClass} btn-sm" onclick="toggleUserStatus('${user._id}')">${toggleText}</button>` : '<span style="font-size:0.8em;color:grey">You</span>'}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function toggleUserStatus(id) {
  if (!confirm("Are you sure you want to change this user's active status?")) return;
  try {
    await api.patch(`/api/admin/users/${id}/toggle-status`);
    showToast("User status updated.", "success");
    fetchUsers(); // refresh
  } catch (err) {
    showToast(err.message, "error");
  }
}

// ── Toast ──
function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}
