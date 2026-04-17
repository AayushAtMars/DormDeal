/**
 * listing-detail.js — Fetches and displays a specific listing by ID.
 * Implements an auth-gate on seller contact details.
 */

// UI Elements
const loader = document.getElementById("loader");
const mainContent = document.getElementById("mainContent");
const errorState = document.getElementById("errorState");
const errorMsg = document.getElementById("errorMsg");
const navLinks = document.getElementById("nav-links");

document.addEventListener("DOMContentLoaded", async () => {
  // Populate Navbar based on auth state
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

  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get("id");

  if (!id) {
    showError("No listing ID provided in URL.");
    return;
  }

  try {
    const data = await api.get(`/api/listings/${id}`); // This is a public route
    renderListing(data.listing);
  } catch (err) {
    showError(err.message || "Failed to load listing.");
  } finally {
    loader.style.display = "none";
  }
});

function showError(msg) {
  errorMsg.textContent = msg;
  errorState.classList.remove("d-none");
  loader.style.display = "none";
}

function renderListing(listing) {
  // Show active layout
  mainContent.classList.remove("d-none");

  // Basic Details
  document.title = `${listing.title} — DormDeal`;
  document.getElementById("titleText").textContent = listing.title;
  document.getElementById("priceText").textContent = `₹${listing.price}`;
  document.getElementById("descText").textContent = listing.description;
  document.getElementById("categoryText").textContent = listing.category;
  document.getElementById("catPill").textContent = listing.category;
  document.getElementById("hostelText").textContent = listing.hostelName;
  document.getElementById("dateText").textContent = new Date(listing.createdAt).toLocaleDateString();

  // Status Badge
  const badgeContainer = document.getElementById("badgeContainer");
  if (listing.status === "sold") {
    badgeContainer.innerHTML = `<span class="badge badge-sold">SOLD OUT</span>`;
  } else if (!listing.isApproved) {
    badgeContainer.innerHTML = `<span class="badge badge-pending">PENDING APPROVAL</span>`;
  }

  // Image Gallery Setup
  const mainImg = document.getElementById("mainImg");
  const galleryThumbs = document.getElementById("galleryThumbs");
  
  const images = (listing.images && listing.images.length > 0) 
    ? listing.images 
    : ["https://via.placeholder.com/800x600?text=No+Image"];

  mainImg.src = images[0];

  if (images.length > 1) {
    images.forEach((imgUrl, idx) => {
      const thumb = document.createElement("div");
      thumb.className = `thumb ${idx === 0 ? 'active' : ''}`;
      thumb.innerHTML = `<img src="${imgUrl}" alt="Thumbnail">`;
      
      thumb.addEventListener("click", () => {
        mainImg.src = imgUrl;
        document.querySelectorAll(".thumb").forEach(t => t.classList.remove("active"));
        thumb.classList.add("active");
      });
      
      galleryThumbs.appendChild(thumb);
    });
  } else {
    galleryThumbs.style.display = "none";
  }

  // Contact Info Auth Gate
  const contactInfo = document.getElementById("contactInfo");
  const authGate = document.getElementById("authGate");

  if (isLoggedIn()) {
    // Show contact details
    contactInfo.classList.remove("d-none");
    document.getElementById("sellerName").textContent = listing.contactName;
    document.getElementById("sellerInitial").textContent = listing.contactName.charAt(0).toUpperCase();
    
    document.getElementById("sellerPhone").textContent = listing.contactPhone;
    document.getElementById("sellerPhone").href = `tel:${listing.contactPhone}`;
    
    document.getElementById("sellerEmail").textContent = listing.contactEmail;
    document.getElementById("sellerEmail").href = `mailto:${listing.contactEmail}`;
    
    document.getElementById("sellerHostel").textContent = listing.hostelName;
  } else {
    // Hide contact details, show login prompt
    authGate.classList.remove("d-none");
  }
}
