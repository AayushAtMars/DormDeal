/**
 * post-item.js — Handles the New Listing form submission and image preview logic
 */

requireAuth(); // Must be logged in

const form = document.getElementById("postItemForm");
const submitBtn = document.getElementById("submitBtn");
const formError = document.getElementById("formError");
const imageError = document.getElementById("imageError");

// Image elements
const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("images");
const previewGrid = document.getElementById("previewGrid");

// State to keep track of selected files (since FileList is immutable)
let selectedFiles = [];
const MAX_FILES = 3;

// ── 1. Pre-fill contact info on load ──
document.addEventListener("DOMContentLoaded", async () => {
  try {
    const data = await api.get("/api/auth/me");
    const user = data.user;
    
    document.getElementById("navbar-username").textContent = "Hi, " + user.name.split(" ")[0];

    document.getElementById("contactName").value = user.name;
    document.getElementById("contactPhone").value = user.phone;
    document.getElementById("contactEmail").value = user.email;
    document.getElementById("hostelName").value = user.hostelName;
  } catch (err) {
    console.error("Failed to load user info:", err);
  }
});

// ── 2. Image Selection & Preview Logic ──

// Trigger file select on dropzone click
dropZone.addEventListener("click", () => fileInput.click());

// Drag and drop events
dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  handleFiles(e.dataTransfer.files);
});

// Normal file input change
fileInput.addEventListener("change", (e) => {
  handleFiles(e.target.files);
});

function handleFiles(files) {
  imageError.textContent = "";
  
  const newFiles = Array.from(files);
  
  // Enforce max 3 files total
  if (selectedFiles.length + newFiles.length > MAX_FILES) {
    imageError.textContent = `You can only upload a maximum of ${MAX_FILES} images.`;
    return;
  }

  // Validate file types and sizes
  for (let file of newFiles) {
    if (!file.type.match('image/(jpeg|jpg|png|webp)')) {
      imageError.textContent = "Only JPEG, PNG, and WebP formats are allowed.";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      imageError.textContent = `File ${file.name} is larger than 5MB.`;
      return;
    }
  }

  selectedFiles = [...selectedFiles, ...newFiles];
  renderPreviews();
}

function renderPreviews() {
  previewGrid.innerHTML = "";
  selectedFiles.forEach((file, index) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const div = document.createElement("div");
      div.className = "img-preview-item";
      div.innerHTML = `
        <img src="${e.target.result}" alt="Preview">
        <button type="button" class="img-preview-remove" onclick="removeImage(${index})">✕</button>
      `;
      previewGrid.appendChild(div);
    };
    reader.readAsDataURL(file);
  });
}

// Attach to window so onclick inline handler works
window.removeImage = function(index) {
  selectedFiles.splice(index, 1);
  renderPreviews();
};

function showError(msg) {
  formError.textContent = msg;
  formError.classList.add("visible");
}

// ── 3. Form Submit Logic ──
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  formError.classList.remove("visible");
  imageError.textContent = "";

  // Client validation (HTML5 required attributes handle basic empty checks)
  const price = document.getElementById("price").value;
  if (price < 0) {
    showError("Price cannot be negative.");
    return;
  }

  // Build FormData for multipart request
  const formData = new FormData();
  
  // Append text fields
  formData.append("title", document.getElementById("title").value);
  formData.append("price", document.getElementById("price").value);
  formData.append("category", document.getElementById("category").value);
  formData.append("description", document.getElementById("description").value);
  formData.append("contactName", document.getElementById("contactName").value);
  formData.append("contactPhone", document.getElementById("contactPhone").value);
  formData.append("contactEmail", document.getElementById("contactEmail").value);
  formData.append("hostelName", document.getElementById("hostelName").value);

  // Append images
  selectedFiles.forEach((file) => {
    formData.append("images", file); // Must match 'images' in multer config
  });

  // UI Loading state
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="spinner spinner-dark"></span> Uploading & Posting...';

  try {
    const res = await api.postForm("/api/listings", formData);
    
    // Success — redirect to my listings
    window.location.href = "my-listings.html?success=true";

  } catch (err) {
    showError(err.message || "Failed to post listing. Please try again.");
    submitBtn.disabled = false;
    submitBtn.innerHTML = "Post Listing Now";
  }
});
