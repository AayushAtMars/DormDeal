/**
 * api.js — Centralized fetch wrapper for DormDeal API calls.
 * Automatically attaches the JWT Authorization header when a token exists.
 *
 * Usage:
 *   const data = await api.get("/api/auth/me");
 *   const data = await api.post("/api/auth/login", { email, password });
 *   const data = await api.postForm("/api/listings", formData); // multipart
 */

// Automatically use the deployed backend in production, localhost in development
const BASE_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:5000"
  : "https://dormdeal-backend.onrender.com";

/**
 * Core fetch wrapper — adds auth header automatically.
 * @param {string} endpoint   - API path, e.g. "/api/auth/me"
 * @param {object} options    - fetch options (method, headers, body…)
 * @returns {Promise<object>} - Parsed JSON response
 */
async function apiFetch(endpoint, options = {}) {
  const token = getToken(); // from auth.js

  const defaultHeaders = {
    "Content-Type": "application/json",
  };

  if (token) {
    defaultHeaders["Authorization"] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers, // allow overrides
    },
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    // Throw an error with the server message so callers can catch it
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

/**
 * Namespace for clean call syntax: api.get(), api.post() etc.
 */
const api = {
  /**
   * GET request
   */
  get(endpoint) {
    return apiFetch(endpoint, { method: "GET" });
  },

  /**
   * POST request with JSON body
   */
  post(endpoint, body) {
    return apiFetch(endpoint, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  /**
   * PUT request with JSON body
   */
  put(endpoint, body) {
    return apiFetch(endpoint, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },

  /**
   * PATCH request with JSON body
   */
  patch(endpoint, body) {
    return apiFetch(endpoint, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    });
  },

  /**
   * DELETE request
   */
  delete(endpoint) {
    return apiFetch(endpoint, { method: "DELETE" });
  },

  /**
   * POST multipart/form-data (for image uploads with Multer).
   * Do NOT set Content-Type — the browser sets it with the boundary.
   */
  postForm(endpoint, formData) {
    const token = getToken();
    const headers = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;

    return fetch(`${BASE_URL}${endpoint}`, {
      method: "POST",
      headers,
      body: formData,
    }).then(async (res) => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Upload failed.");
      return data;
    });
  },

  /**
   * PUT multipart/form-data (for editing listings with new images)
   */
  putForm(endpoint, formData) {
    const token = getToken();
    const headers = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;

    return fetch(`${BASE_URL}${endpoint}`, {
      method: "PUT",
      headers,
      body: formData,
    }).then(async (res) => {
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Update failed.");
      return data;
    });
  },
};
