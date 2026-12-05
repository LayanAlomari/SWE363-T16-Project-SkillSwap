# Skill Swap – Skill-Swap Barter Board

**SWE 363 – Web Engineering · Team 16 · Phase 4 (Front-End)**

Skill Swap is a platform where members trade skills instead of money. A member offers a service (for example, "I'll explain algorithms for one hour") and gets help from another member in return (for example, "UI design review" or "video editing"). Every hour of help earns **Time Credits**, and members spend those credits to request help from others.

This repository contains the full Skill Swap application, including a React front end and a Node.js/Express back end connected to MongoDB Atlas.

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
- Profile and edit profile (skills, languages, availability), public member profiles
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

| Tool | Purpose |
|------|---------|
| [React 18](https://react.dev/) | UI library |
| [Vite 6](https://vitejs.dev/) | Development server and build tool |
| [React Router 6](https://reactrouter.com/) | Page routing |
| [Tailwind CSS 4](https://tailwindcss.com/) | Styling |
| [lucide-react](https://lucide.dev/) | Icons |

The exact versions are listed in `package.json`.

---

## Setup and Installation

### Requirements
- [Node.js](https://nodejs.org/) version 18 or newer (the LTS version is recommended)
- npm (installed with Node.js)
- Git

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/LayanAlomari/SWE363-T16-Project-SkillSwap.git
   cd SWE363-T16-Project-SkillSwap
   ```

2. **Install the dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open the app** at the address shown in the terminal, usually http://localhost:5173

### Other commands

| Command | What it does |
|---------|--------------|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the production version into the `dist` folder |
| `npm run preview` | Serves the production build locally |

### Environment variables

The back end uses environment variables stored in `server/.env`.

Create `server/.env` based on `server/.env.example`:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret
ADMIN_PASSWORD=your_admin_password

---

## Usage

### Test accounts

| Email | Password | Notes |
| --- | --- | --- |
| sara@email.com | sara123 | Best account for trying the user features: has services and both sent and received requests, 5 credits |
| ahmed@email.com | ahmed123 | 12 credits |
| mohammed@email.com | mohammed123 | Has an accepted request waiting |
| nora@email.com | nora123 | New member, 2 credits |
| fatimah@example.com | fatimah123 | 2 credits |
| najlaa@email.com | najlaa123 | Suspended: shows the "account has been suspended" message |
| admin@skillswap.com | admin123 | Admin account |

You can also create a new account from **Sign Up**.

### Example walkthrough

1. Open the home page and click **Browse** to search the available services.
2. Open a service and click **Request**. As a visitor you will be asked to log in.
3. Log in as `sara@email.com` and request the service, choosing online or in person and a date and time.
4. Log out, log in as the service provider, and accept the request from **Requests**.
5. After the session, the provider marks it as done, then the member who requested it confirms and rates it. The held Time Credits move to the provider and appear in the **Wallet**.
6. Log in as `admin@skillswap.com` to manage users, requests, categories and the Time Credit settings.
7. To test password recovery, open **Forgot Password?** on the login page, enter a registered email, then use the demo reset link to choose a new password.

### About the data

Application data is stored in MongoDB Atlas. The front end communicates with the Express API, while only the authentication token is stored locally in the browser.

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

---

## Team Members and Roles 

| Member | Role |
|--------|------|
| Layan Alomari | Shared app state and data (AppContext), shared components and routing, user dashboard, My Services, Requests, Profile, Wallet, Messages and Notifications, integration |
| Fatimah Bahri | Home, How It Works, Browse services, Service Details and the request service flow |
| Layan Althagafi | Admin pages: dashboard, users, user details, adjust balance, requests, categories, credit settings and admin account |
| Razan Almubarak | Project setup, authentication pages (Login, Register, Forgot Password, Reset Password), shared auth components and README |

---

## Team Members and Roles

| Member | Role |
|--------|------|
| Layan Alomari | Service, request and transaction APIs; shared app state and API integration; dashboard, My Services, Requests, Profile, Wallet, Messages and Notifications |
| Fatimah Bahri | Express server setup, MongoDB Atlas connection, CORS, centralized error handling, environment configuration, seed script and reviews; Home, Browse, Service Details and request service flow |
| Layan Althagafi | Category, settings, admin, message and notification APIs; admin dashboard, users, requests, categories, credit settings and admin account |
| Razan Almubarak | Authentication and user APIs; Login, Register, Forgot Password, Reset Password, profile and authentication components |
---

## AI Usage

AI tools were used during the front-end and back-end development phases. Each team member documented their AI-assisted work in `AI_USAGE.md`. The team also maintains the required AI Declaration and preserves the relevant AI conversations as evidence.
