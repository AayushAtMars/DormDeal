# DormDeal — Product Document

> A secondhand marketplace for hostel students to buy and sell items within their campus community.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [System Architecture](#system-architecture)
4. [Database Schema](#database-schema)
5. [API Endpoints](#api-endpoints)
6. [Phase 1 — Project Setup & Auth](#phase-1--project-setup--auth)
7. [Phase 2 — Listings (Core Feature)](#phase-2--listings-core-feature)
8. [Phase 3 — Browse, Search & Filters](#phase-3--browse-search--filters)
9. [Phase 4 — Admin Dashboard](#phase-4--admin-dashboard)
10. [Phase 5 — Polish, Deploy & Submit](#phase-5--polish-deploy--submit)
11. [Folder Structure](#folder-structure)
12. [Environment Variables](#environment-variables)
13. [Milestones & Timeline](#milestones--timeline)

---

## Project Overview

**DormDeal** is a web platform where hostel students can list items they no longer need — books, electronics, furniture, cycles, appliances — with a price and contact info. Other students can browse, search, and reach out to sellers directly.

### Goals
- Give students a simple platform to sell unused items
- Reduce waste within the hostel community
- Provide an admin to keep the platform clean and safe

### User Roles

| Role | Capabilities |
|------|-------------|
| **Guest** | Browse listings, view item details |
| **User** | Register/login, post listings, edit/delete own listings, mark as sold |
| **Admin** | Manage all users, manage all listings, remove flagged content |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas (cloud) |
| Auth | JWT (JSON Web Tokens) + bcrypt |
| File Upload | Multer + Cloudinary (for item images) |
| Hosting (Frontend) | Vercel or Netlify |
| Hosting (Backend) | Railway or Render |

---

## System Architecture

```
Browser (HTML/CSS/JS)
        │
        │  REST API calls (fetch)
        ▼
Express.js Server (Node.js)
        │
        ├── Auth Middleware (JWT verify)
        ├── Routes (/api/auth, /api/listings, /api/admin)
        │
        ▼
MongoDB Atlas (Cloud DB)
        │
        ├── users collection
        ├── listings collection
        └── reports collection (optional)
```

---

## Database Schema

### `users` Collection

```json
{
  "_id": "ObjectId",
  "name": "string",
  "email": "string (unique)",
  "password": "string (hashed)",
  "hostelName": "string",
  "roomNumber": "string",
  "phone": "string",
  "role": "user | admin",
  "isActive": "boolean",
  "createdAt": "Date"
}
```

### `listings` Collection

```json
{
  "_id": "ObjectId",
  "userId": "ObjectId (ref: users)",
  "title": "string",
  "description": "string",
  "price": "number",
  "category": "books | electronics | furniture | clothing | cycles | other",
  "images": ["string (Cloudinary URL)"],
  "contactName": "string",
  "contactPhone": "string",
  "contactEmail": "string",
  "hostelName": "string",
  "status": "available | sold | removed",
  "isApproved": "boolean",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### `reports` Collection (optional)

```json
{
  "_id": "ObjectId",
  "listingId": "ObjectId (ref: listings)",
  "reportedBy": "ObjectId (ref: users)",
  "reason": "string",
  "createdAt": "Date"
}
```

---

## API Endpoints

### Auth Routes `/api/auth`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new user | No |
| POST | `/login` | Login, returns JWT | No |
| GET | `/me` | Get logged-in user profile | Yes |

### Listings Routes `/api/listings`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get all available listings (with filters) | No |
| GET | `/:id` | Get single listing detail | No |
| POST | `/` | Create a new listing | Yes (User) |
| PUT | `/:id` | Update own listing | Yes (Owner) |
| DELETE | `/:id` | Delete own listing | Yes (Owner) |
| PATCH | `/:id/sold` | Mark listing as sold | Yes (Owner) |

### Admin Routes `/api/admin`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/users` | Get all users | Yes (Admin) |
| PATCH | `/users/:id/toggle` | Activate/deactivate user | Yes (Admin) |
| DELETE | `/users/:id` | Delete user | Yes (Admin) |
| GET | `/listings` | Get all listings | Yes (Admin) |
| PATCH | `/listings/:id/approve` | Approve a listing | Yes (Admin) |
| DELETE | `/listings/:id` | Remove any listing | Yes (Admin) |

---

## Phase 1 — Project Setup & Auth

**Duration:** Week 1  
**Goal:** Working auth system with register/login, JWT, and basic page routing.

### Backend Tasks

- [ ] Initialize Node.js project (`npm init`)
- [ ] Install dependencies: `express`, `mongoose`, `bcryptjs`, `jsonwebtoken`, `dotenv`, `cors`, `multer`
- [ ] Connect to MongoDB Atlas via `mongoose.connect()`
- [ ] Create `User` model with schema above
- [ ] Build `/api/auth/register` — hash password with bcrypt, save user, return JWT
- [ ] Build `/api/auth/login` — verify password, return JWT
- [ ] Build `/api/auth/me` — protected route, return user from token
- [ ] Write `authMiddleware.js` to verify JWT on protected routes
- [ ] Write `adminMiddleware.js` to check `role === "admin"`

### Frontend Tasks

- [ ] Create base HTML structure: `index.html`, `login.html`, `register.html`, `dashboard.html`
- [ ] Create `style.css` with global styles, colors, fonts, and responsive layout
- [ ] Build register form — fields: name, email, password, hostel name, room number, phone
- [ ] Build login form — fields: email, password
- [ ] On successful login, store JWT in `localStorage`
- [ ] Create `auth.js` utility: `getToken()`, `isLoggedIn()`, `logout()`
- [ ] Redirect unauthenticated users away from protected pages
- [ ] Show logged-in user's name in navbar

### Deliverable
Working register → login → dashboard flow with JWT stored and verified.

---

## Phase 2 — Listings (Core Feature)

**Duration:** Week 2  
**Goal:** Users can create, view, edit, delete, and mark their listings as sold.

### Backend Tasks

- [ ] Create `Listing` model with schema above
- [ ] `POST /api/listings` — create listing, attach `userId` from JWT
- [ ] `GET /api/listings` — return all listings with `status: "available"` and `isApproved: true`
- [ ] `GET /api/listings/:id` — return single listing with seller info
- [ ] `PUT /api/listings/:id` — allow only the listing owner to edit
- [ ] `DELETE /api/listings/:id` — allow only the listing owner to delete
- [ ] `PATCH /api/listings/:id/sold` — toggle status to "sold"
- [ ] Set up Multer + Cloudinary for image uploads (max 3 images per listing)

### Frontend Tasks

- [ ] Build `post-item.html` — form with: title, description, price, category dropdown, image upload (up to 3), contact info
- [ ] On form submit, send `multipart/form-data` to POST `/api/listings` with JWT header
- [ ] Build `my-listings.html` — show all listings created by the logged-in user
- [ ] Each card shows: image, title, price, status badge (Available / Sold)
- [ ] Add Edit button → opens pre-filled edit form
- [ ] Add Delete button → confirm dialog → delete
- [ ] Add Mark as Sold button → changes badge

### Deliverable
Full CRUD for listings, image uploads working, user can manage their own listings.

---

## Phase 3 — Browse, Search & Filters

**Duration:** Week 3  
**Goal:** Any visitor can browse all listings and find what they need.

### Backend Tasks

- [ ] Update `GET /api/listings` to support query params:
  - `?category=books`
  - `?search=fan` (search in title and description)
  - `?minPrice=100&maxPrice=500`
  - `?hostel=BlockA`
  - `?sort=newest | price_low | price_high`
- [ ] Add pagination: `?page=1&limit=12`

### Frontend Tasks

- [ ] Build `browse.html` — main public listings page
- [ ] Responsive card grid: image, title, price, category tag, hostel name, "View Details" button
- [ ] Sidebar or top filter bar:
  - Category filter (checkboxes or buttons)
  - Price range inputs
  - Hostel name dropdown
  - Sort by dropdown
- [ ] Search bar — debounced input that filters results live
- [ ] Implement pagination (Previous / Next or numbered)
- [ ] Build `listing-detail.html`:
  - Image gallery (click to zoom)
  - Full title, description, price
  - Seller contact info (phone, email)
  - Hostel + room number
  - "Listed on" date
  - Status badge
- [ ] Show "No results found" state when nothing matches filters

### Deliverable
A polished browseable marketplace with working search, filters, and pagination.

---

## Phase 4 — Admin Dashboard

**Duration:** Week 4  
**Goal:** Admin can manage all users and listings from a dedicated dashboard.

### Backend Tasks

- [ ] `GET /api/admin/users` — all users with their listing count
- [ ] `PATCH /api/admin/users/:id/toggle` — activate or deactivate user account
- [ ] `DELETE /api/admin/users/:id` — permanently delete user and their listings
- [ ] `GET /api/admin/listings` — all listings (including removed and unapproved)
- [ ] `PATCH /api/admin/listings/:id/approve` — approve a listing to show publicly
- [ ] `DELETE /api/admin/listings/:id` — remove any listing
- [ ] Protect all `/api/admin/*` routes with `adminMiddleware`

### Frontend Tasks

- [ ] Build `admin.html` — redirect to login if not admin role
- [ ] Admin sidebar: Dashboard, Users, Listings, Reports (optional)
- [ ] **Overview panel**: total users, total listings, active listings, sold listings — fetched from API
- [ ] **Users table**: name, email, hostel, listings count, status, actions (Deactivate / Delete)
- [ ] **Listings table**: title, seller, category, price, status, date, actions (Approve / Remove)
- [ ] Filter listings by status: All | Pending Approval | Available | Sold | Removed
- [ ] Confirmation modals before destructive actions (delete user, remove listing)
- [ ] Simple toast notifications for success/error actions

### Deliverable
Fully functional admin dashboard for platform moderation.

---

## Phase 5 — Polish, Deploy & Submit

**Duration:** Week 5  
**Goal:** Production-ready, deployed, and documented.

### Polish Tasks

- [ ] Mobile responsive — test on 375px, 768px, 1280px breakpoints
- [ ] Loading spinners on all API calls
- [ ] Empty state illustrations/messages (no listings, no results)
- [ ] 404 page
- [ ] Form validation — client-side (required fields, price must be number, etc.)
- [ ] Image fallback if Cloudinary image fails to load
- [ ] Consistent color scheme and typography across all pages
- [ ] Favicon and page titles set correctly

### Deployment Tasks

- [ ] Set up `.env` with all secrets (never commit to GitHub)
- [ ] Deploy backend to **Railway** or **Render**
- [ ] Deploy frontend to **Vercel** or **Netlify** (or serve static files from Express)
- [ ] Update API base URL in frontend JS to production URL
- [ ] Test all flows on production

### Documentation Tasks

- [ ] Write `README.md` with: project description, features, setup steps, screenshots, live link
- [ ] Add comments to complex JS functions
- [ ] Create a test admin account for evaluators

### Deliverable
Live deployed app + GitHub repo + README + project report.

---

## Folder Structure

```
DormDeal/
│
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Listing.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── listings.js
│   │   └── admin.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── adminMiddleware.js
│   ├── config/
│   │   └── db.js
│   ├── uploads/          (temp, before Cloudinary)
│   ├── .env
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── pages/
    │   ├── index.html
    │   ├── browse.html
    │   ├── listing-detail.html
    │   ├── login.html
    │   ├── register.html
    │   ├── dashboard.html
    │   ├── post-item.html
    │   ├── my-listings.html
    │   └── admin.html
    ├── css/
    │   ├── style.css         (global)
    │   ├── auth.css
    │   ├── browse.css
    │   └── admin.css
    ├── js/
    │   ├── auth.js           (token utils)
    │   ├── api.js            (fetch wrapper)
    │   ├── browse.js
    │   ├── listing-detail.js
    │   ├── post-item.js
    │   ├── my-listings.js
    │   └── admin.js
    └── assets/
        ├── logo.svg
        └── empty-state.svg
```

---

## Environment Variables

Create a `.env` file in `/backend`:

```
PORT=5000
MONGO_URI=mongodb+srv://yoaayush14_db_user:QRyzwLaLsWNlLoOw@dormdeal.yphbdwe.mongodb.net/
JWT_SECRET=your_super_secret_key
CLOUDINARY_CLOUD_NAME=dsrwgzitj
CLOUDINARY_API_KEY=214316287729377
CLOUDINARY_API_SECRET=JSwpQZSOAV0lxwl6L6jZp9OJ2co
```

---

## Milestones & Timeline

| Week | Phase | Key Deliverable |
|------|-------|----------------|
| Week 1 | Setup + Auth | Register/Login working with JWT |
| Week 2 | Listings CRUD | Post, edit, delete, mark sold |
| Week 3 | Browse + Search | Public marketplace with filters |
| Week 4 | Admin Dashboard | Full moderation panel |
| Week 5 | Polish + Deploy | Live app + README + submission |

---

## Nice-to-Have (If Time Permits)

- Email notification when someone views your listing (Nodemailer)
- Listing expiry — auto-mark as sold after 30 days
- Wishlist — save listings you're interested in
- Report listing button for users
- Category-wise stats chart in admin dashboard (Chart.js)

---

*Built with HTML, CSS, JavaScript, Node.js, Express, and MongoDB Atlas.*