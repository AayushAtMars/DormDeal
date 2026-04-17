/**
 * auth.js — Token utility functions for DormDeal frontend
 * Used on every page that needs auth state.
 */

const TOKEN_KEY = "dormdeal_token";
const USER_KEY  = "dormdeal_user";

/**
 * Save JWT and user object to localStorage after login/register.
 * @param {string} token
 * @param {object} user
 */
function saveAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/**
 * Get the stored JWT token.
 * @returns {string|null}
 */
function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * Get the stored user object.
 * @returns {object|null}
 */
function getUser() {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
}

/**
 * Returns true if a token is present (user is considered logged in).
 * @returns {boolean}
 */
function isLoggedIn() {
  return !!getToken();
}

/**
 * Returns true if the logged-in user has the admin role.
 * @returns {boolean}
 */
function isAdmin() {
  const user = getUser();
  return user && user.role === "admin";
}

/**
 * Clear all auth data and redirect to login.
 */
function logout() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.location.href = "login.html";
}

/**
 * Redirect unauthenticated users away from protected pages.
 * Call this at the top of any page that requires login.
 */
function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = "login.html";
  }
}

/**
 * Redirect logged-in users away from auth pages (login/register).
 * Call this on login.html and register.html.
 */
function redirectIfLoggedIn() {
  if (isLoggedIn()) {
    window.location.href = "dashboard.html";
  }
}

/**
 * Redirect non-admin users away from admin pages.
 * Call this at the top of admin.html.
 */
function requireAdmin() {
  if (!isLoggedIn() || !isAdmin()) {
    window.location.href = "login.html";
  }
}
