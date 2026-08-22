# Product Management System - REST API (MERN Stack)

A production-ready RESTful API for managing products built using Node.js, Express.js, and MongoDB (Mongoose). Features layered architecture, centralized async error handling, search filtering, and paginated responses.

---

## 🏗️ Project Architecture

```text
server/
├── node_modules/
├── src/
│   ├── config/
│   │   └── db.js                 # MongoDB connection setup
│   ├── controllers/
│   │   └── product.controller.js # Request/Response handling
│   ├── middleware/
│   │   └── error.middleware.js   # Centralized error handling
│   ├── models/
│   │   └── product.model.js      # Mongoose Schema & Validation
│   ├── routes/
│   │   └── product.routes.js     # Express routes definition
│   ├── services/
│   │   └── product.service.js    # Database queries & Business logic
│   ├── utils/
│   │   └── asyncHandler.js       # Wrapper for async error handling
│   └── app.js                    # Express app middleware & routes configuration
├── .env                          # Environment variables (Git-ignored)
├── .gitignore                    # Files ignored by Git
├── package.json                  # Dependencies & scripts
└── server.js                     # Application entry point (Server listener)



🚀 Key Features
Complete CRUD Operations: Create, Read, Update, and Delete products.

Search Functionality: Regex-based case-insensitive search across name, category, and description (/search?q=name).

Advanced Pagination: Efficient database query pagination using .skip() and .limit() with total count and page metadata (/paginate?page=1&limit=10).

Centralized Error Handling: Global middleware paired with asyncHandler wrappers to handle asynchronous route errors cleanly.

Layered Architecture: Clear separation of routes, controllers, services, and models.
