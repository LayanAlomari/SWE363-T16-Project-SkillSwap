# Skill Swap – Skill-Swap Barter Board

**SWE 363 – Web Engineering · Team 16 · Phase 5 (Back-End)**

Skill Swap is a platform where members trade skills instead of money. A member offers a service (for example, "I'll explain algorithms for one hour") and gets help from another member in return (for example, "UI design review" or "video editing"). Every hour of help earns **Time Credits**, and members spend those credits to request help from others.

This repository contains the full Skill Swap application: a React front end and a Node.js/Express back end connected to MongoDB Atlas.

- **Figma design (view only):** https://www.figma.com/design/PULbcpnYm7mu9WqVJTsveO/SWE363
- **Figma prototype:** https://www.figma.com/proto/PULbcpnYm7mu9WqVJTsveO/SWE363?node-id=7-70&starting-point-node-id=7%3A70

---

## Features

**Visitors**
- Home page, How It Works, browse and search services by category
- Service details page, with a login prompt when a visitor tries to request a service

**Members (users)**
- Sign up (with welcome Time Credits), log in, forgot password and reset password
- Dashboard with available credits, credits on hold, services and sessions
- My Services: add, edit and delete offered services
- Request a service (online or in person, with date and time)
- Requests: accept, reject, cancel, confirm a completed session and rate it
- Wallet with credit balance and credit history
- Profile and edit profile (skills, wants to learn, languages, availability), public member profiles
- Messages and notifications

**Admin**
- Admin dashboard with platform statistics and recent activity
- Manage users (view details, suspend or activate, adjust credit balance)
- Manage requests and categories
- Time Credit settings (welcome credits and credits per hour)
- Admin account, messages and notifications

All pages are responsive and work on desktop and mobile.

---

## Tech Stack and Dependencies

**Front end**

| Tool | Purpose |
|------|---------|
| [React 18](https://react.dev/) | UI library |
| [Vite 6](https://vitejs.dev/) | Development server and build tool |
| [React Router 6](https://reactrouter.com/) | Page routing |
| [Tailwind CSS 4](https://tailwindcss.com/) | Styling |
| [lucide-react](https://lucide.dev/) | Icons |

**Back end**

| Tool | Purpose |
|------|---------|
| [Node.js](https://nodejs.org/) | JavaScript runtime |
| [Express 5](https://expressjs.com/) | Web framework and REST API |
| [MongoDB Atlas](https://www.mongodb.com/atlas) | Cloud database |
| [Mongoose](https://mongoosejs.com/) | MongoDB models and queries |
| [bcryptjs](https://www.npmjs.com/package/bcryptjs) | Password hashing |
| [jsonwebtoken](https://www.npmjs.com/package/jsonwebtoken) | Login tokens (JWT) |
| [express-validator](https://express-validator.github.io/) | Input validation |
| [cors](https://www.npmjs.com/package/cors) | Allows the front end to call the API |
| [dotenv](https://www.npmjs.com/package/dotenv) | Loads environment variables |
| nodemon (dev) | Restarts the server on changes |

The exact versions are listed in `package.json` and `server/package.json`.

---

## Setup and Installation

### Requirements
- [Node.js](https://nodejs.org/) version 18 or newer (the LTS version is recommended)
- npm (installed with Node.js)
- Git
- A MongoDB Atlas connection string (shared privately by the team, never committed)

### 1. Clone the repository

```bash
git clone https://github.com/LayanAlomari/SWE363-T16-Project-SkillSwap.git
cd SWE363-T16-Project-SkillSwap
```

### 2. Set up and run the back end

```bash
cd server
npm install
```

Create `server/.env` based on `server/.env.example`:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret
ADMIN_PASSWORD=your_admin_password
CLIENT_URL=
```

| Variable | Description |
|----------|-------------|
| `PORT` | Port the API runs on (default 5000) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret used to sign login tokens |
| `ADMIN_PASSWORD` | Password for the admin account created by the seed script |
| `CLIENT_URL` | Address of the deployed front end, allowed by CORS (leave empty for local development) |

`.env` is listed in `.gitignore` and must never be pushed.

The front end reads the API address from `VITE_API_URL`. Locally it falls back to `http://localhost:5000/api`. For a deployed build, set `VITE_API_URL` on the hosting platform, or create `.env` in the project root based on `.env.example`:

```env
VITE_API_URL=https://your-backend-url/api
```

Load the starting data once (skill categories and the admin account). It is safe to run again; it skips what already exists:

```bash
npm run seed
```

Start the server:

```bash
npm run dev
```

The terminal should show `Server running on port 5000` and `MongoDB connected`. You can check it at http://localhost:5000/api/health.

### 3. Run the front end

Open a second terminal in the project root:

```bash
npm install
npm run dev
```

Open the app at the address shown in the terminal, usually http://localhost:5173. Keep the back-end server running.

### Other commands

| Command | Folder | What it does |
|---------|--------|--------------|
| `npm run dev` | root | Starts the front end |
| `npm run build` | root | Builds the production front end into `dist` |
| `npm run preview` | root | Serves the production build locally |
| `npm run dev` | `server` | Starts the API with nodemon |
| `npm start` | `server` | Starts the API with node |
| `npm run seed` | `server` | Adds the categories and the admin account |

---

## Usage

### Test accounts

| Email | Password | Notes |
| --- | --- | --- |
| admin@skillswap.com | The `ADMIN_PASSWORD` from `server/.env` | Admin account, created by `npm run seed` |

Create a member account from **Sign Up**: every new member receives the welcome Time Credits set by the admin (2 by default). To try requests, create two accounts: one offers a service and the other requests it.

### Example walkthrough

1. Open the home page and click **Browse** to search the available services.
2. Open a service and click **Request**. As a visitor you will be asked to log in.
3. Log in as a member and request the service, choosing online or in person and a date and time.
4. Log out, log in as the service provider, and accept the request from **Requests**.
5. After the session, the provider marks it as done, then the member who requested it confirms and rates it. The held Time Credits move to the provider and appear in the **Wallet**.
6. Log in as `admin@skillswap.com` to manage users, requests, categories and the Time Credit settings.
7. To test password recovery, open **Forgot Password?** on the login page, enter a registered email, then use the demo reset link to choose a new password.

### About the data

Application data is stored in MongoDB Atlas. The front end calls the Express API through `src/api/client.js`, and only the login token is stored in the browser.

### Testing the API

All endpoints can be tested with the shared Postman collection in `server/postman/SkillSwap.postman_collection.json`. Import it into Postman, run **Login** first, and the token is saved automatically for the protected requests.

---

## API Documentation

**Base URL:** `http://localhost:5000/api`

Every response uses the same format:

```json
{ "success": true, "data": { }, "message": "..." }
```

Protected routes need the login token in the header:

```
Authorization: Bearer <token>
```

**Status codes:** `200` OK, `201` created, `400` bad input, `401` not logged in, `403` not allowed or suspended, `404` not found, `409` duplicate, `500` server error.

### Auth (Razan Almubarak)

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Create an account and receive the welcome credits |
| POST | `/auth/login` | Public | Log in and get a token |
| GET | `/auth/me` | Logged in | Get the current user |
| POST | `/auth/forgot-password` | Public | Request a password reset token |
| POST | `/auth/reset-password` | Public | Set a new password with the reset token |

#### POST `/auth/register`

Request:

```json
{
  "name": "Razan Test",
  "email": "razan.test@email.com",
  "password": "123456",
  "confirmPassword": "123456"
}
```

Response `201`:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "6b12fc9cb5e4a4fad3a33b7c",
      "name": "Razan Test",
      "email": "razan.test@email.com",
      "role": "user",
      "status": "Active",
      "credits": 2
    }
  },
  "message": "Account created successfully! You have received 2 Time Credits."
}
```

The starting credits come from the admin settings (`welcomeCredits`) and are recorded in the Wallet history as "Welcome credits".

Errors: `400` "Passwords do not match." · `400` "Please enter a valid email address." · `409` "This email address is already registered."

#### POST `/auth/login`

Request:

```json
{ "email": "razan.test@email.com", "password": "123456" }
```

Response `200`:

```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": "6b12fc9cb5e4a4fad3a33b7c", "name": "Razan Test", "role": "user", "status": "Active", "credits": 2 }
  },
  "message": "Login successful! Welcome back to Skill Swap."
}
```

The token lasts 7 days. Errors: `401` "Invalid email or password." · `403` "Your account has been suspended."

#### GET `/auth/me`

Header: `Authorization: Bearer <token>`

Response `200`: `{ "success": true, "data": { "user": { ... } }, "message": "" }`

Errors: `401` "Please log in to continue." · `401` "Invalid or expired token."

#### POST `/auth/forgot-password`

Request:

```json
{ "email": "razan.test@email.com" }
```

Response `200`:

```json
{
  "success": true,
  "data": { "resetToken": "f2437152f77495a60068d4e53e38ae51b6dd6541" },
  "message": "If an account exists with this email, password reset instructions have been sent."
}
```

This is a prototype, so no real email is sent: the reset token is returned so the Forgot Password page can open the Reset Password page. The token is valid for 15 minutes. The message is the same whether or not the email exists, for privacy.

#### POST `/auth/reset-password`

Request:

```json
{ "token": "f2437152f77495a60068d4e53e38ae51b6dd6541", "password": "newpass1", "confirmPassword": "newpass1" }
```

Response `200`: `{ "success": true, "data": null, "message": "Your password has been reset successfully." }`

Errors: `400` "This reset link is invalid or has expired." (also when the same token is used twice) · `400` "Passwords do not match."

### Users (Razan Almubarak)

| Method | Route | Access | Description |
|---|---|---|---|
| PUT | `/users/me` | Logged in | Update my profile |
| GET | `/users/:id` | Public | View a member's public profile |

#### PUT `/users/me`

Header: `Authorization: Bearer <token>`

Request (send only the fields you change):

```json
{
  "headline": "Web design student",
  "skills": ["Figma", "React"],
  "wantsToLearn": ["Photography"],
  "availability": { "Mon": ["6:00 PM"] }
}
```

Editable fields: `name`, `headline`, `bio`, `skills`, `wantsToLearn`, `languages`, `availability`.

Response `200`: `{ "success": true, "data": { "user": { ... } }, "message": "Profile updated successfully." }`

Errors: `400` "Skills must be a list." · `400` "Availability must be an object." · `401` "Please log in to continue."

#### GET `/users/:id`

Response `200`:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "6b12fc9cb5e4a4fad3a33b7c",
      "name": "Razan Test",
      "headline": "Web design student",
      "skills": ["Figma", "React"],
      "wantsToLearn": ["Photography"],
      "languages": [],
      "availability": { "Mon": ["6:00 PM"] },
      "joined": "2026-12-04T17:47:08.516Z"
    }
  },
  "message": ""
}
```

The public profile never includes the email, password or credits. Errors: `400` "Invalid user ID." · `404` "User not found."

### Services, Requests, Wallet and Reviews (Layan Alomari)

#### Services

| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/services?search=&category=` | Public | Active services, newest first |
| GET | `/services/mine` | Logged in | My services (not deleted) |
| GET | `/services/:id` | Public | One active service |
| POST | `/services` | Logged in | Add a service |
| PUT | `/services/:id` | Logged in (owner) | Edit my service |
| DELETE | `/services/:id` | Logged in (owner) | Delete my service |

The server sets the price: `credits = durationHours × creditsPerHour` (from the admin settings). Every service in a response includes its average `rating` and `reviewsCount`.

#### GET `/services?search=python&category=Programming`

`search` matches the title, description, category or the provider's name (not case-sensitive). Both query values are optional.

Response `200`:

```json
{
  "success": true,
  "data": [
    {
      "_id": "6b13a1c2b5e4a4fad3a33c01",
      "title": "Python for Beginners",
      "category": "Programming",
      "providerId": { "_id": "6b12fc9cb5e4a4fad3a33b7c", "name": "Razan Test" },
      "durationHours": 2,
      "credits": 2,
      "description": "Learn Python basics: variables, loops and functions.",
      "status": "Active",
      "rating": 4.5,
      "reviewsCount": 2
    }
  ],
  "message": "Services loaded."
}
```

`GET /services/mine` and `GET /services/:id` return services in the same format. Errors for `/:id`: `400` "Invalid service ID." · `404` "Service not found."

#### POST `/services`

Header: `Authorization: Bearer <token>`

Request:

```json
{
  "title": "Python for Beginners",
  "category": "Programming",
  "durationHours": 2,
  "description": "Learn Python basics: variables, loops and functions."
}
```

Rules: `title` 3–60 characters · `category` one of the admin's categories · `durationHours` whole number 1–8 · `description` 20–300 characters.

Response `201`: `{ "success": true, "data": { "_id": "...", "title": "Python for Beginners", "credits": 2, "status": "Active", ... }, "message": "\"Python for Beginners\" was added to your services." }`

Errors: `400` "The description must be 20 to 300 characters." · `400` "Please choose a category from the list." · `401` "Please log in to continue."

#### PUT `/services/:id`

Same request and rules as POST. The price is recalculated; requests that were already sent keep their old price.

Response `200`: the updated service, message "Your changes were saved."

Errors: `403` "You can only edit your own services." · `404` "Service not found."

#### DELETE `/services/:id`

A service with old requests is kept with status `Deleted` (so those requests still show it); a service with no requests is removed.

Response `200`: `{ "success": true, "data": null, "message": "\"Python for Beginners\" was deleted." }`

Errors: `400` "This service has active requests. Complete or reject them before deleting it." · `403` "You can only delete your own services."

#### Requests

| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/requests?view=sent` or `?view=received` | Logged in | Requests I sent (default) or received |
| POST | `/requests` | Logged in | Send a request |
| PATCH | `/requests/:id/accept` | Teacher | Accept: the student's credits are held |
| PATCH | `/requests/:id/reject` | Teacher | Reject: no credits move |
| PATCH | `/requests/:id/cancel` | Student | Cancel: held credits are refunded |
| PATCH | `/requests/:id/done` | Teacher | Mark the session as done |
| PATCH | `/requests/:id/confirm` | Student | Confirm: the teacher receives the credits |
| PATCH | `/requests/:id/not-done` | Student | The session didn't happen yet |

How the status and credits change:

| Step | Status after | Credits |
|---|---|---|
| Send | `Pending` | Nothing moves yet |
| Accept | `Accepted` | Taken from the student's balance and held |
| Reject | `Rejected` | Nothing moves |
| Cancel | `Cancelled` | If it was `Accepted`, the held credits are refunded |
| Mark done | `Awaiting confirmation` | Still held |
| Confirm | `Completed` | Held credits become `spent`; the teacher `earned` them |
| Not done | `Accepted` | Still held |

If the student doesn't reply within 48 hours of "Mark done", the session is confirmed automatically the next time either member loads their requests or wallet. Steps that move credits run in a MongoDB transaction, so the balance, the wallet history and the status are saved together, and a step can't run twice. Each step sends a notification to the other member.

#### GET `/requests?view=received`

Header: `Authorization: Bearer <token>`

Response `200`:

```json
{
  "success": true,
  "data": [
    {
      "_id": "6b13b2d3b5e4a4fad3a33c07",
      "serviceId": { "_id": "6b13a1c2b5e4a4fad3a33c01", "title": "Python for Beginners", "category": "Programming", "durationHours": 2 },
      "seekerId": { "_id": "6b13a0f1b5e4a4fad3a33bb2", "name": "Omar Test" },
      "providerId": { "_id": "6b12fc9cb5e4a4fad3a33b7c", "name": "Razan Test" },
      "credits": 2,
      "status": "Pending",
      "sessionAt": "2027-01-15T14:00:00.000Z",
      "sessionType": "Online",
      "meetingLink": "https://zoom.us/j/123456",
      "location": "",
      "message": "I'm free after 5 PM.",
      "rated": false
    }
  ],
  "message": "Requests loaded."
}
```

Errors: `400` "view must be sent or received."

#### POST `/requests`

Header: `Authorization: Bearer <token>`

Request:

```json
{
  "serviceId": "6b13a1c2b5e4a4fad3a33c01",
  "sessionAt": "2027-01-15T14:00:00.000Z",
  "sessionType": "Online",
  "meetingLink": "https://zoom.us/j/123456",
  "message": "I'm free after 5 PM."
}
```

Rules: `sessionAt` a future ISO date · `sessionType` `Online` (default) or `In-person` · `meetingLink` required for Online, must start with `http://` or `https://` · `location` required for In-person · `message` optional, up to 300 characters.

Response `201`: the new request with status `Pending`, message "Request sent! The provider will be notified."

Errors: `400` "You cannot request your own service." · `400` "Not enough Time Credits." · `400` "Please choose a date and time in the future." · `400` "Please enter where you will meet." · `404` "Service not found."

#### PATCH `/requests/:id/accept` (and the other steps)

Header: `Authorization: Bearer <token>` · no body.

Response `200`:

```json
{
  "success": true,
  "data": { "_id": "6b13b2d3b5e4a4fad3a33c07", "status": "Accepted", "credits": 2, "...": "..." },
  "message": "Request accepted. The credits are now held until the session is done."
}
```

Other messages: reject "Request rejected." · cancel "Request cancelled. 2 credits returned to your balance." · done "Marked as done. Omar Test will be asked to confirm it." · confirm "Thanks for confirming! 2 credits sent to Razan Test." · not-done "Okay, the session is back to Accepted and your credits are still held."

Errors: `403` "Only the teacher of this session can do this." (or "…the student…") · `400` "This request can no longer be accepted." (wrong status, e.g. accepting twice) · `400` "Omar Test no longer has enough credits for this request." · `400` "This session was marked as done. Confirm it, or tell us it didn't happen." (cancel) · `404` "Request not found."

#### Wallet

| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/transactions` | Logged in | My balance, credits on hold and credit history |

#### GET `/transactions`

Header: `Authorization: Bearer <token>`

Response `200`:

```json
{
  "success": true,
  "data": {
    "balance": 0,
    "onHold": 2,
    "transactions": [
      {
        "_id": "6b13c3e4b5e4a4fad3a33c11",
        "type": "held",
        "amount": -2,
        "requestId": { "_id": "6b13b2d3b5e4a4fad3a33c07", "serviceId": { "_id": "6b13a1c2b5e4a4fad3a33c01", "title": "Python for Beginners" } },
        "description": "Held for Python for Beginners with Razan Test",
        "createdAt": "2026-12-05T09:30:00.000Z"
      },
      {
        "_id": "6b13a0f1b5e4a4fad3a33c10",
        "type": "welcome",
        "amount": 2,
        "requestId": null,
        "description": "Welcome credits",
        "createdAt": "2026-12-04T17:50:00.000Z"
      }
    ]
  },
  "message": "Wallet loaded."
}
```

Transaction types: `welcome`, `earned`, `spent`, `held`, `refunded`, `admin`. A negative `amount` means credits left the balance. `onHold` is the total held for my requests that are `Accepted` or `Awaiting confirmation`.

Errors: `401` "Please log in to continue."

#### Reviews

| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/reviews?serviceId=` | Public | A service's reviews, newest first |
| POST | `/reviews` | Student | Rate a completed session (once) |

#### GET `/reviews?serviceId=6b13a1c2b5e4a4fad3a33c01`

Response `200`:

```json
{
  "success": true,
  "data": [
    {
      "_id": "6b13d4f5b5e4a4fad3a33c21",
      "requestId": "6b13b2d3b5e4a4fad3a33c07",
      "serviceId": "6b13a1c2b5e4a4fad3a33c01",
      "reviewerId": { "_id": "6b13a0f1b5e4a4fad3a33bb2", "name": "Omar Test" },
      "providerId": "6b12fc9cb5e4a4fad3a33b7c",
      "stars": 5,
      "comment": "Very clear explanations!",
      "createdAt": "2027-01-15T17:00:00.000Z"
    }
  ],
  "message": "Reviews loaded."
}
```

Errors: `400` "Invalid service ID."

#### POST `/reviews`

Header: `Authorization: Bearer <token>`

Request:

```json
{ "requestId": "6b13b2d3b5e4a4fad3a33c07", "stars": 5, "comment": "Very clear explanations!" }
```

Rules: `stars` whole number 1–5 · `comment` optional, up to 300 characters. Only the student of a `Completed` session can rate it, once. The teacher gets a notification.

Response `201`: the new review, message "Thank you! Your rating has been submitted."

Errors: `400` "Please choose a rating from 1 to 5 stars." · `400` "You can only rate a completed session." · `403` "Only the student of this session can rate it." · `404` "Request not found." · `409` "You already rated this session."

### Categories, Admin, Messages and Notifications (Layan Althagafi)


All responses use the shared format `{ success, data, message }`.
Routes marked **Admin** need the token of an admin account; routes marked **Logged in** need any valid token:

```
Authorization: Bearer <token>
```

Errors: `400` invalid input · `401` not logged in · `403` not allowed · `404` not found · `409` duplicate or conflict · `500` server error.

#### Categories – `/api/categories`

| Method | URL | Access | Description |
|---|---|---|---|
| GET | `/api/categories` | Public | List all categories with the number of services in each |
| POST | `/api/categories` | Admin | Add a category |
| PUT | `/api/categories/:id` | Admin | Rename a category (its services are renamed too) |
| DELETE | `/api/categories/:id` | Admin | Delete a category (not allowed while a service uses it) |

**GET `/api/categories`**

Response `200`:
```json
{
  "success": true,
  "data": {
    "categories": [
      { "id": "6751a0c2e4b0a1f2c3d4e5f6", "name": "Programming", "serviceCount": 2, "createdAt": "2026-12-05T10:00:00.000Z", "updatedAt": "2026-12-05T10:00:00.000Z" }
    ]
  },
  "message": "Categories loaded."
}
```

**POST `/api/categories`**

Request:
```json
{ "name": "Music & Arts" }
```

Response `201`:
```json
{
  "success": true,
  "data": { "category": { "id": "6751a0c2e4b0a1f2c3d4e5f7", "name": "Music & Arts", "serviceCount": 0 } },
  "message": "Category added."
}
```

Response `409` (the name already exists, any letter case):
```json
{ "success": false, "data": null, "message": "Category already exists." }
```

**PUT `/api/categories/:id`**

Request:
```json
{ "name": "Coding" }
```

Response `200`:
```json
{
  "success": true,
  "data": { "category": { "id": "6751a0c2e4b0a1f2c3d4e5f6", "name": "Coding" }, "servicesUpdated": 2 },
  "message": "Category updated."
}
```

**DELETE `/api/categories/:id`**

Response `200`:
```json
{ "success": true, "data": { "id": "6751a0c2e4b0a1f2c3d4e5f7" }, "message": "Category deleted." }
```

Response `409` (services still use it):
```json
{ "success": false, "data": { "serviceCount": 2 }, "message": "This category still has services. Move or delete them first." }
```

#### Admin – `/api/admin`

| Method | URL | Access | Description |
|---|---|---|---|
| GET | `/api/admin/settings` | Public | Credit rules: welcome credits and credits per hour |
| PUT | `/api/admin/settings` | Admin | Update the credit rules |
| GET | `/api/admin/stats` | Admin | Numbers for the Admin Dashboard |
| GET | `/api/admin/requests?status=` | Admin | All service requests, newest first, optional status filter |
| GET | `/api/admin/users?search=&status=` | Admin | Members, searchable by name or email, optional status filter |
| GET | `/api/admin/users/:id` | Admin | One member with their number of active services |
| PATCH | `/api/admin/users/:id/status` | Admin | Suspend or activate a member (their services are hidden or shown) |
| PATCH | `/api/admin/users/:id/balance` | Admin | Add or deduct credits with a reason |

**GET `/api/admin/settings`**

Response `200`:
```json
{
  "success": true,
  "data": { "settings": { "welcomeCredits": 2, "creditsPerHour": 1 } },
  "message": "Settings loaded."
}
```

**PUT `/api/admin/settings`**

Request:
```json
{ "welcomeCredits": 5, "creditsPerHour": 1 }
```

Response `200`:
```json
{
  "success": true,
  "data": { "settings": { "welcomeCredits": 5, "creditsPerHour": 1 } },
  "message": "Settings saved successfully."
}
```

Response `400`:
```json
{ "success": false, "data": null, "message": "Credits per hour must be a whole number from 1 to 10." }
```

**GET `/api/admin/stats`**

Response `200`:
```json
{
  "success": true,
  "data": {
    "totalUsers": 6,
    "activeUsers": 5,
    "suspendedUsers": 1,
    "activeServices": 6,
    "totalRequests": 11,
    "completedSessions": 6,
    "requestsByStatus": { "Pending": 2, "Accepted": 1, "Awaiting confirmation": 0, "Completed": 6, "Rejected": 1, "Cancelled": 1 },
    "recentActivity": [
      { "id": "6751b1d3e4b0a1f2c3d4e600", "status": "Pending", "date": "2026-12-05T11:00:00.000Z", "service": "Web Design Basics", "seeker": "Nora Khalid", "provider": "Sara Ahmed" }
    ],
    "settings": { "welcomeCredits": 2, "creditsPerHour": 1 }
  },
  "message": "Statistics loaded."
}
```

**GET `/api/admin/requests?status=Completed`**

Response `200`:
```json
{
  "success": true,
  "data": {
    "requests": [
      {
        "_id": "6751b1d3e4b0a1f2c3d4e601",
        "serviceId": { "_id": "6751a9b2e4b0a1f2c3d4e610", "title": "Python Basics" },
        "seekerId": { "_id": "6751a1a1e4b0a1f2c3d4e620", "name": "Nora Khalid" },
        "providerId": { "_id": "6751a1a1e4b0a1f2c3d4e621", "name": "Mohammed Saad" },
        "credits": 2,
        "status": "Completed",
        "createdAt": "2026-12-05T09:00:00.000Z"
      }
    ]
  },
  "message": "1 request found."
}
```

Response `400` (unknown status):
```json
{ "success": false, "data": null, "message": "Invalid status." }
```

**GET `/api/admin/users?search=nora&status=Active`**

Response `200`:
```json
{
  "success": true,
  "data": {
    "users": [
      { "_id": "6751a1a1e4b0a1f2c3d4e620", "name": "Nora Khalid", "email": "nora@example.com", "role": "user", "status": "Active", "credits": 2, "joined": "2026-12-05T08:00:00.000Z" }
    ]
  },
  "message": "1 user found."
}
```

**GET `/api/admin/users/:id`**

Response `200`:
```json
{
  "success": true,
  "data": {
    "user": { "_id": "6751a1a1e4b0a1f2c3d4e620", "name": "Nora Khalid", "email": "nora@example.com", "status": "Active", "credits": 2 },
    "activeServices": 1,
    "completedSessions": 0
  },
  "message": "User loaded."
}
```

Response `404`:
```json
{ "success": false, "data": null, "message": "User not found." }
```

**PATCH `/api/admin/users/:id/status`**

Request:
```json
{ "status": "Suspended" }
```

Response `200`:
```json
{
  "success": true,
  "data": { "user": { "_id": "6751a1a1e4b0a1f2c3d4e620", "name": "Nora Khalid", "status": "Suspended" }, "servicesUpdated": 1 },
  "message": "Nora Khalid's account was suspended."
}
```

Response `403` (the account is an admin):
```json
{ "success": false, "data": null, "message": "Admin accounts can't be suspended or activated." }
```

**PATCH `/api/admin/users/:id/balance`**

`amount` is a whole number from -1000 to 1000 (not 0): positive adds credits, negative deducts them. The balance can't go below 0. The change is added to the member's Wallet history and they get a notification.

Request:
```json
{ "amount": 3, "reason": "Bonus for helping new members" }
```

Response `200`:
```json
{
  "success": true,
  "data": {
    "user": { "_id": "6751a1a1e4b0a1f2c3d4e620", "name": "Nora Khalid", "credits": 5 },
    "amount": 3,
    "reason": "Bonus for helping new members"
  },
  "message": "Balance updated successfully."
}
```

Response `400` (deducting more than the balance):
```json
{ "success": false, "data": { "credits": 2 }, "message": "Insufficient credits." }
```

#### Messages – `/api/messages`

Only active members can message each other, and nobody can message themselves.

| Method | URL | Access | Description |
|---|---|---|---|
| GET | `/api/messages/conversations` | Logged in | My conversations, newest first, with the last message and unread count |
| GET | `/api/messages/unread-count` | Logged in | Number of unread messages (for the badge) |
| GET | `/api/messages/:userId` | Logged in | The conversation with one member, oldest first |
| POST | `/api/messages` | Logged in | Send a message |
| PATCH | `/api/messages/:userId/read` | Logged in | Mark the messages I received from that member as read |

**GET `/api/messages/conversations`**

Response `200`:
```json
{
  "success": true,
  "data": {
    "conversations": [
      {
        "otherId": "6751a1a1e4b0a1f2c3d4e621",
        "user": { "_id": "6751a1a1e4b0a1f2c3d4e621", "name": "Mohammed Saad", "status": "Active", "role": "user" },
        "last": { "id": "6751c2e4e4b0a1f2c3d4e700", "fromId": "6751a1a1e4b0a1f2c3d4e621", "toId": "6751a1a1e4b0a1f2c3d4e620", "text": "See you Tuesday at 7!", "read": false, "sentAt": "2026-12-05T12:30:00.000Z" },
        "unread": 1,
        "canMessage": true
      }
    ]
  },
  "message": "Conversations loaded."
}
```

**GET `/api/messages/unread-count`**

Response `200`:
```json
{ "success": true, "data": { "count": 1 }, "message": "Unread messages counted." }
```

**GET `/api/messages/:userId`**

Response `200`:
```json
{
  "success": true,
  "data": {
    "user": { "_id": "6751a1a1e4b0a1f2c3d4e621", "name": "Mohammed Saad", "status": "Active", "role": "user" },
    "messages": [
      { "id": "6751c2e4e4b0a1f2c3d4e6ff", "fromId": "6751a1a1e4b0a1f2c3d4e620", "toId": "6751a1a1e4b0a1f2c3d4e621", "text": "Hi! Is Tuesday okay?", "read": true, "sentAt": "2026-12-05T12:20:00.000Z" }
    ],
    "canMessage": true
  },
  "message": "Conversation loaded."
}
```

**POST `/api/messages`**

Request:
```json
{ "toId": "6751a1a1e4b0a1f2c3d4e621", "text": "Hi! Is Tuesday okay?" }
```

Response `201`:
```json
{
  "success": true,
  "data": { "message": { "id": "6751c2e4e4b0a1f2c3d4e6ff", "fromId": "6751a1a1e4b0a1f2c3d4e620", "toId": "6751a1a1e4b0a1f2c3d4e621", "text": "Hi! Is Tuesday okay?", "read": false, "sentAt": "2026-12-05T12:20:00.000Z" } },
  "message": "Message sent."
}
```

Response `400` (messaging yourself):
```json
{ "success": false, "data": null, "message": "You can't message yourself." }
```

Response `403` (the other member is suspended):
```json
{ "success": false, "data": null, "message": "This member's account isn't active." }
```

**PATCH `/api/messages/:userId/read`**

Response `200`:
```json
{ "success": true, "data": { "updated": 1 }, "message": "Conversation marked as read." }
```

#### Notifications – `/api/notifications`

Each member can only see and change their own notifications. Notifications are created by other actions (request accepted, balance updated, …) through `utils/createNotification.js`.

| Method | URL | Access | Description |
|---|---|---|---|
| GET | `/api/notifications?unread=true&limit=50` | Logged in | My notifications, newest first, with the unread count |
| GET | `/api/notifications/unread-count` | Logged in | Number of unread notifications (for the bell) |
| PATCH | `/api/notifications/read-all` | Logged in | Mark all my notifications as read |
| PATCH | `/api/notifications/:id/read` | Logged in | Mark one notification as read |
| DELETE | `/api/notifications/:id` | Logged in | Delete one notification |

**GET `/api/notifications`**

Response `200`:
```json
{
  "success": true,
  "data": {
    "notifications": [
      { "id": "6751d3f5e4b0a1f2c3d4e800", "userId": "6751a1a1e4b0a1f2c3d4e620", "title": "Balance updated", "description": "An admin added 3 credits: Bonus for helping new members", "link": "/wallet", "read": false, "date": "2026-12-05T13:00:00.000Z" }
    ],
    "unreadCount": 1
  },
  "message": "Notifications loaded."
}
```

**GET `/api/notifications/unread-count`**

Response `200`:
```json
{ "success": true, "data": { "count": 1 }, "message": "Unread notifications counted." }
```

**PATCH `/api/notifications/read-all`**

Response `200`:
```json
{ "success": true, "data": { "updated": 1, "unreadCount": 0 }, "message": "All notifications marked as read." }
```

**PATCH `/api/notifications/:id/read`**

Response `200`:
```json
{
  "success": true,
  "data": { "notification": { "id": "6751d3f5e4b0a1f2c3d4e800", "title": "Balance updated", "read": true } },
  "message": "Notification marked as read."
}
```

Response `403` (someone else's notification):
```json
{ "success": false, "data": null, "message": "You can only manage your own notifications." }
```

**DELETE `/api/notifications/:id`**

Response `200`:
```json
{ "success": true, "data": { "id": "6751d3f5e4b0a1f2c3d4e800" }, "message": "Notification deleted." }
```

---

## Project Structure

```
SWE363-T16-Project-SkillSwap/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── README.md
├── AI_USAGE.md
├── .gitignore
│
├── server/
│   ├── server.js
│   ├── seed.js
│   ├── package.json
│   ├── package-lock.json
│   ├── .env.example
│   │
│   ├── config/
│   │   └── db.js
│   │
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── validate.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Service.js
│   │   ├── Request.js
│   │   ├── Transaction.js
│   │   ├── Review.js
│   │   ├── Category.js
│   │   ├── Settings.js
│   │   ├── Message.js
│   │   └── Notification.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── serviceController.js
│   │   ├── requestController.js
│   │   ├── transactionController.js
│   │   ├── reviewController.js
│   │   ├── categoryController.js
│   │   ├── adminController.js
│   │   ├── messageController.js
│   │   └── notificationController.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── serviceRoutes.js
│   │   ├── requestRoutes.js
│   │   ├── transactionRoutes.js
│   │   ├── reviewRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── messageRoutes.js
│   │   └── notificationRoutes.js
│   │
│   ├── utils/
│   │   ├── addTransaction.js
│   │   ├── createNotification.js
│   │   └── getServiceRatings.js
│   │
│   └── postman/
│       └── SkillSwap.postman_collection.json
│
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    │
    ├── api/
    │   └── client.js
    │
    ├── assets/
    │
    ├── context/
    │   └── AppContext.jsx
    │
    ├── data/
    │   └── languages.js
    │
    ├── components/
    │   ├── common/
    │   ├── auth/
    │   ├── user/
    │   └── admin/
    │
    └── pages/
        ├── auth/
        ├── user/
        ├── admin/
        ├── Messages.jsx
        └── Notifications.jsx
```

---

## Team Members and Roles

| Member | Phase 4 (Front-End) | Phase 5 (Back-End) |
|--------|---------------------|--------------------|
| Layan Alomari | Shared app state (AppContext), shared components and routing, user dashboard, My Services, Requests, Profile, Wallet, Messages and Notifications, integration | Service, request and transaction and review APIs; API client and AppContext integration; dashboard, My Services, Requests, Wallet, Messages and Notifications |
| Fatimah Bahri | Home, How It Works, Browse services, Service Details and the request service flow | Express server setup, MongoDB Atlas connection, CORS, error handling, environment configuration, seed script; Home, Browse, Service Details and request flow |
| Layan Althagafi | Admin pages: dashboard, users, user details, adjust balance, requests, categories, credit settings and admin account | Category, settings, admin, message and notification APIs; admin pages |
| Razan Almubarak | Project setup, authentication pages (Login, Register, Forgot Password, Reset Password), shared auth components and README | Authentication and user APIs (register, login, me, forgot and reset password, profile), auth middleware (`protect`, `adminOnly`, `validate`); Login, Register, Forgot, Reset and Edit Profile pages; Postman collection; README |

---

## AI Usage

AI tools were used during the front-end and back-end development phases. Each team member documented their AI-assisted work in `AI_USAGE.md`. The team also maintains the required AI Declaration and preserves the relevant AI conversations as evidence.