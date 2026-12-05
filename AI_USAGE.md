# AI Usage Log

## Phase 4 – Front-End
| ID  | Member | Tool (model) | Purpose | Files affected |
|-----|--------|--------------|---------|----------------|
| C01 | Layan Alomari | Claude (Opus 5.5) | Shared demo data and app state (users, services, requests, credits, reviews, notifications, messages) | src/data/*.js, src/context/AppContext.jsx |
| C02 | Layan Alomari | Claude (Opus 5.5) | Connecting login and register to the shared app state | src/main.jsx, src/pages/auth/Login.jsx, src/pages/auth/Register.jsx |
| C03 | Layan Alomari | Claude (Opus 5.5) | Shared components, brand colors and routing (navbar with avatar menu and notification bell, footer, layout, protected routes) | src/components/common/*.jsx, src/index.css, src/App.jsx |
| C04 | Layan Alomari | Claude (Opus 5.5) | User Dashboard | src/pages/user/UserDashboard.jsx |
| C05 | Layan Alomari | Claude (Opus 5.5) | My Services: add, edit and delete services, category search, session length dropdown | src/pages/user/MyServices.jsx, src/components/user/ServiceForm.jsx, src/components/user/CategoryCombobox.jsx, src/components/user/SelectMenu.jsx |
| C06 | Layan Alomari | Claude (Opus 5.5) | Requests: accept, reject, cancel, mark as done, session confirmation and rating | src/pages/user/Requests.jsx, src/components/user/RequestCard.jsx, src/components/user/RateModal.jsx, src/components/user/Stars.jsx |
| C07 | Layan Alomari | Claude (Opus 5.5) | Profile and Edit Profile: skills, languages and availability | src/pages/user/Profile.jsx, src/pages/user/EditProfile.jsx, src/components/user/TagInput.jsx |
| C08 | Layan Alomari | Claude (Opus 5.5) | Wallet and credit history | src/pages/user/Wallet.jsx |
| C09 | Layan Alomari | Claude (Opus 5.5) | Connecting Messages and Notifications to the shared data and matching their design | src/pages/Messages.jsx, src/pages/Notifications.jsx | 
| C10 | Fatimah Bahri | ChatGPT | Browse services, search and category filters, service details, and request service workflow | src/pages/Browse.jsx, src/pages/ServiceDetails.jsx, src/components/ServiceCard.jsx, src/components/RequestModal.jsx |
| C11 | Fatimah Bahri | ChatGPT | Login-required popup for guests and request form for logged-in users, including online and in-person sessions, date, time, meeting link, and location | src/components/LoginRequiredModal.jsx, src/components/RequestForm.jsx, src/pages/ServiceDetails.jsx |
| C12 | Fatimah Bahri | ChatGPT | Connecting service requests to the shared AppContext, including sending, accepting, rejecting, and cancelling requests | src/context/AppContext.jsx, src/components/RequestForm.jsx, src/pages/Requests.jsx |
| C13 | Fatimah Bahri | ChatGPT | Responsive layouts, removing duplicate pages, and refining the final user experience | src/pages/, src/components/, src/styles/ |
| C14 | Layan Alomari | Claude (Opus 5.5) | Credit settings in AppContext (welcome credits and credits per hour) and session details on request cards | src/context/AppContext.jsx, src/components/user/ServiceForm.jsx, src/pages/user/Wallet.jsx, src/pages/auth/Register.jsx, src/components/user/RequestCard.jsx |
| C15 | Razan Almubarak | Claude (Opus 5.5) | Set up the project structure and implemented the Login and Register pages. Developed reusable authentication components, including the shared authentication layout, input fields, checkbox, and success message box, to ensure consistency across the authentication screens. | package.json, vite.config.js, index.html, src/main.jsx, src/App.jsx, src/components/auth/*.jsx, src/pages/auth/Login.jsx, src/pages/auth/Register.jsx
| C16 | Razan Almubarak | Claude (Opus 5.5) | Designed and implemented the Forgot Password and Reset Password pages. Connected both pages to the shared authentication data and flow to allow users to request a password reset and create a new password through a consistent user experience. | src/pages/auth/ForgotPassword.jsx, src/pages/auth/ResetPassword.jsx, src/App.jsx
| C17 | Razan Almubarak | Claude (Opus 5.5) | Updated and refined all authentication pages to match the application’s overall design, layout, branding, and colour scheme. Added the required redirection logic to prevent logged-in users from accessing authentication pages and integrated the completed authentication work into the main application structure. | src/components/auth/.jsx, src/pages/auth/.jsx, src/App.jsx
| C18 | Layan Althagafi | ChatGPT (GPT-6) | Assisted in implementing and refining admin interface components, including the Admin Dashboard, User Management, Manage Categories, and Credit Settings pages. Provided guidance on component structure, styling consistency, and reusable UI elements. | src/pages/admin/.jsx, src/components/admin/.jsx |
| C19 | Layan Althagafi | ChatGPT (GPT-6) | Assisted with debugging and resolving integration issues, including React Router errors, missing imports, and Git merge conflicts. Provided guidance on integrating protected admin routes while preserving existing user functionality. | src/App.jsx, src/components/admin/AdminLayout.jsx |
| C20 | Layan Althagafi | ChatGPT (GPT-6) | Provided guidance on connecting admin features to the shared AppContext | src/context/AppContext.jsx, src/pages/admin/CreditSettings.jsx, src/components/admin/AdminNavbar.jsx |



## Phase 5 – Back-End

| ID | Member | Tool (model) | Purpose | Files affected |
|----|--------|--------------|---------|----------------|
| C01 | Fatimah Bahri | ChatGPT | Set up the Express back end, MongoDB Atlas connection, CORS, environment variables, centralized error handling, and server health check. | server/server.js, server/config/db.js, server/middleware/errorHandler.js, server/.env.example, server/package.json |
| C02 | Fatimah Bahri | ChatGPT | Added the database seed script for the default skill categories and administrator account. | server/seed.js, server/package.json |
| C03 | Fatimah Bahri | ChatGPT | Added authentication dependencies and improved database error responses for validation, invalid IDs, and duplicate records. | server/package.json, server/package-lock.json, server/middleware/errorHandler.js |
| C04 | Fatimah Bahri | ChatGPT | Tested the Login and Register API integration and identified the removal of mock user dependencies. During the final merge, Razan's authentication implementation was retained as the final version. | src/pages/auth/Login.jsx, src/pages/auth/Register.jsx |
| C05 | Fatimah Bahri | ChatGPT | Updated the request session form to send the session date and time as an ISO timestamp required by the back end. | src/components/user/RequestSessionForm.jsx |
| C06 | Fatimah Bahri | ChatGPT | Improved service details request validation, including displaying insufficient-credit errors directly on the page. | src/pages/user/ServiceDetails.jsx |
| C07 | Fatimah Bahri | ChatGPT | Removed obsolete front-end mock data after connecting the application to MongoDB and the Express API. | src/data/categories.js, src/data/messages.js, src/data/mockUsers.js, src/data/notifications.js, src/data/requests.js, src/data/reviews.js, src/data/services.js, src/data/transactions.js |
| C08 | Fatimah Bahri | ChatGPT | Updated the README with the Phase 5 back-end setup, environment variables, project structure, team roles, and usage information. | README.md |
