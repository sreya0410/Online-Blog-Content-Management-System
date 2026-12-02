# BlogSpace — Online Blog Content Management System

> **Live Application:** [https://online-blog-content-management-syst.vercel.app](https://online-blog-content-management-syst.vercel.app)  
> **Backend Health Check:** [https://online-blog-content-management-system.onrender.com/api/health](https://online-blog-content-management-system.onrender.com/api/health)  
> *Note: Hosted on Render's free tier, so the first request after ~15 minutes of inactivity may take 30–50 seconds while the backend wakes up.*

## 1. Project Introduction
**BlogSpace (Online Blog CMS)** is a full-stack web application built with the **MERN** stack (**MongoDB, Express.js, React.js, Node.js**). It provides a centralized publishing platform where readers can discover, search, and comment on articles; registered authors can write, save drafts, edit, and publish stories; and administrators can moderate content, organize categories, and oversee registered users through an analytics dashboard.

---

## 2. Project Objectives
- Design and build a modular full-stack REST API backed by a NoSQL document database.
- Implement secure user authentication and stateless authorization using **JWT** and **bcrypt** password hashing.
- Enforce **Role-Based Access Control (RBAC)** separating unauthenticated guests, standard authors (`user`), and platform administrators (`admin`).
- Support the full blog publishing lifecycle (**Draft → Published → Edit → Delete**).
- Provide responsive, accessible reader discovery via keyword search, category filtering, author filtering, and pagination.
- Enable community discussion through moderated commenting and provide a secure token-based password reset workflow.

---

## 3. Features

### Reader & Discovery Features
- Browse published blog posts with pagination on the homepage.
- Read full blog articles with author details, publication date, estimated reading time, and cover images.
- Search articles by title or content keywords (with safe regex escaping and pagination).
- Filter articles by official categories or view all published posts by a specific author.
- Responsive navigation and layout across desktop, tablet, and mobile screens.

### Author & Account Features
- User registration (strictly assigned `user` role) and login with duplicate email validation.
- View and update user profile (name, bio, avatar URL, and password).
- Create blog posts with category selection, optional cover image preview, and **Save Draft** / **Publish Now** options.
- Manage personal stories (**All**, **Published**, **Drafts** tabs) with quick Publish/Unpublish, Edit, and Delete actions.
- Add comments on published posts and delete own comments.
- Forgot Password and Reset Password flow using time-limited SHA-256 hashed tokens and SMTP email delivery.

### Administrator Features
- Dashboard analytics displaying live database counts: **Total Users**, **Published Stories**, **Draft Stories**, and **Total Comments**.
- User management: inspect registered users, promote/demote roles, and delete accounts (with cascade cleanup and self-demotion/self-deletion safeguards).
- Content moderation: view all posts (including drafts) and remove inappropriate posts or comments.
- Category management: create, edit, and delete categories (with referential integrity checks preventing deletion of in-use categories).

---

## 4. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Database** | MongoDB & Mongoose ODM | Stores `User`, `BlogPost`, `Category`, and `Comment` collections with schema validation & references |
| **Backend** | Node.js & Express.js | RESTful API server, routing, controllers, and centralized error handling |
| **Frontend** | React.js & React Router 6 | Single-Page Application (SPA) with protected routes and responsive CSS design system |
| **HTTP Client** | Axios | API communication with automatic `Bearer` token attachment and error interceptors |
| **Security** | JWT (`jsonwebtoken`), `bcryptjs`, `crypto` | Stateless authentication, password hashing, RBAC middleware, and hashed reset tokens |
| **Email** | Nodemailer | SMTP email delivery for password reset links |

---

## 5. Folder Structure

```text
Online-Blog-CMS/
├── client/                              # React.js Frontend
│   ├── public/
│   │   └── index.html                   # HTML entry template
│   ├── src/
│   │   ├── components/                  # Reusable UI & Route Guard components
│   │   │   ├── AdminNav.jsx             # Admin sub-page navigation tabs
│   │   │   ├── AdminRoute.jsx           # Route guard for admin role only
│   │   │   ├── BlogCard.jsx             # Article preview card with cover fallback
│   │   │   ├── CategoryList.jsx         # Horizontal topic filter pills
│   │   │   ├── CommentSection.jsx       # Post comments thread & submission form
│   │   │   ├── Footer.jsx               # Dynamic site footer
│   │   │   ├── LoadingSpinner.jsx       # Shared loading indicator
│   │   │   ├── Navbar.jsx               # Responsive navigation bar + mobile drawer
│   │   │   ├── ProtectedRoute.jsx       # Route guard for authenticated users
│   │   │   └── SearchBar.jsx            # Keyword search input component
│   │   ├── context/
│   │   │   └── AuthContext.js           # Global auth state & session persistence
│   │   ├── pages/                       # Application pages (19 views)
│   │   │   ├── AdminCategoriesPage.jsx
│   │   │   ├── AdminCommentsPage.jsx
│   │   │   ├── AdminDashboardPage.jsx
│   │   │   ├── AdminPostsPage.jsx
│   │   │   ├── AdminUsersPage.jsx
│   │   │   ├── AuthorPostsPage.jsx
│   │   │   ├── CategoryPostsPage.jsx
│   │   │   ├── CreatePostPage.jsx
│   │   │   ├── EditPostPage.jsx
│   │   │   ├── ForgotPasswordPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── MyPostsPage.jsx
│   │   │   ├── NotFoundPage.jsx
│   │   │   ├── PostDetailPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── ResetPasswordPage.jsx
│   │   │   └── SearchPage.jsx
│   │   ├── services/                    # Axios API service modules
│   │   │   ├── adminService.js
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── categoryService.js
│   │   │   ├── commentService.js
│   │   │   └── postService.js
│   │   ├── utils/
│   │   │   ├── avatar.js                # SVG initials avatar & cover fallback helpers
│   │   │   └── media.js                 # Category visual themes & cover presets
│   │   ├── App.js                       # Application router & route definitions
│   │   ├── index.css                    # Design tokens, base styles & media queries
│   │   └── index.js                     # React DOM entry point
│   ├── .env.example                     # Frontend environment template
│   ├── package.json                     # Frontend dependencies & scripts
│   └── vercel.json                      # Vercel SPA rewrite configuration
│
├── server/                              # Node.js & Express.js Backend
│   ├── config/
│   │   └── db.js                        # Mongoose MongoDB connection helper
│   ├── controllers/                     # Business logic for each resource
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── categoryController.js
│   │   ├── commentController.js
│   │   └── postController.js
│   ├── middleware/
│   │   ├── authMiddleware.js            # JWT verification (protect) & RBAC (admin)
│   │   └── errorMiddleware.js           # 404 handler & centralized error formatter
│   ├── models/                          # Mongoose schemas
│   │   ├── BlogPost.js
│   │   ├── Category.js
│   │   ├── Comment.js
│   │   ├── User.js
│   │   └── index.js
│   ├── routes/                          # Express REST API routers
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── commentRoutes.js
│   │   └── postRoutes.js
│   ├── scripts/
│   │   ├── seedAdmin.js                 # Secure CLI script to seed initial admin
│   │   └── seedDemoData.js              # Optional CLI script to seed sample posts & categories
│   ├── tests/                           # Unit & E2E integration test suites
│   │   ├── admin.test.js
│   │   ├── auth.test.js
│   │   ├── e2e_integration.test.js
│   │   ├── password_reset.test.js
│   │   ├── post.test.js
│   │   └── reader_content.test.js
│   ├── utils/
│   │   ├── generateToken.js             # JWT signing helper
│   │   └── sendEmail.js                 # Nodemailer SMTP helper
│   ├── .env.example                     # Backend environment template
│   ├── package.json                     # Backend dependencies & scripts
│   └── server.js                        # Express server entry point
│
├── .gitignore                           # Excludes node_modules, .env files & build artifacts
├── package.json                         # Root concurrently dev scripts
└── README.md                            # Project documentation
```

---

## 6. Installation Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) (MongoDB Atlas cloud cluster or local MongoDB Community Server)

### Clone & Install Dependencies
From your terminal:

```bash
# 1. Clone the repository
git clone <your-repository-url>
cd Online-Blog-CMS

# 2. Install root dev tools (concurrently, nodemon)
npm install

# 3. Install backend dependencies
cd server && npm install

# 4. Install frontend dependencies
cd ../client && npm install
cd ..
```

---

## 7. Environment Variables

Never commit `.env` files or credentials to version control. Use the `.env.example` templates to create local `.env` files.

### Backend (`server/.env`)
Create `server/.env` based on `server/.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/online_blog_cms?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000

# Initial Admin Account Seed Configuration
ADMIN_NAME=Super Administrator
ADMIN_EMAIL=admin@blogcms.com
ADMIN_PASSWORD=Admin@12345

# Email Service Configuration (Nodemailer SMTP for Password Reset)
SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=2525
SMTP_SECURE=false
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
FROM_NAME=Online Blog CMS
FROM_EMAIL=noreply@blogcms.com
```

### Frontend (`client/.env`)
Create `client/.env` based on `client/.env.example`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 8. MongoDB Setup

### Option A: MongoDB Atlas (Cloud)
1. Create a free M0 cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, allow your IP address (or `0.0.0.0/0` for development).
4. Copy the Node.js connection string and paste it into `MONGO_URI` in `server/.env`, including `/online_blog_cms` before `?retryWrites=true`.

### Option B: Local MongoDB
1. Install and start the local MongoDB Community Server (`mongodb://localhost:27017`).
2. Set `MONGO_URI=mongodb://localhost:27017/online_blog_cms` in `server/.env`.

---

## 9. Administrator Account Setup

For security, there is **no public registration endpoint for administrators**—all public sign-ups are forced to `role: 'user'`. To create the initial administrator account securely via CLI:

1. Ensure `MONGO_URI`, `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are set in `server/.env`.
2. Run the seeder script from the `server` directory:
   ```bash
   cd server
   npm run seed:admin
   ```
3. Log in at `http://localhost:3000/login` using your seeded administrator credentials.

### Optional: Seed Sample Demo Posts & Categories
To populate initial categories (`Technology`, `Food`, `Travel`, `Lifestyle`, `Education`), two sample authors, and sample published/draft posts on a fresh database:
```bash
cd server
npm run seed:demo
```

---

## 10. How to Run Frontend and Backend

### Run Both Simultaneously (Recommended)
From the root `Online-Blog-CMS` folder:
```bash
npm run dev
```
- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:5000` (Health check: `http://localhost:5000/api/health`)

### Run Separately
- **Backend only:** `npm run server`
- **Frontend only:** `npm run client`

### Run Tests & Production Build
```bash
# Backend unit test suites (106 tests)
cd server && npm test

# Backend end-to-end integration test against MongoDB
cd server && node tests/e2e_integration.test.js

# Frontend production build
cd client && npm run build
```

---

## 11. Production Deployment

The live application is deployed across three services:

| Component | Platform | Configuration Summary |
| :--- | :--- | :--- |
| **Frontend (React)** | Vercel | Root Directory: `client`, Build: `npm run build`, Output: `build`, SPA routing via `client/vercel.json`, `REACT_APP_API_URL` pointing to Render `/api` |
| **Backend (Express API)** | Render | Root Directory: `server`, Build: `npm install`, Start: `npm start`, `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` set to the Vercel domain |
| **Database** | MongoDB Atlas | Managed cloud cluster connected securely via `MONGO_URI` |

- **Live Frontend:** [https://online-blog-content-management-syst.vercel.app](https://online-blog-content-management-syst.vercel.app)
- **Live Backend API:** [https://online-blog-content-management-system.onrender.com](https://online-blog-content-management-system.onrender.com)
