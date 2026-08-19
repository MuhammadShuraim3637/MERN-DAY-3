# Product Management System - REST API (MERN Stack - Day 2)

A production-ready RESTful API for managing products built using Node.js, Express.js, and MongoDB (Mongoose). Features layered architecture, centralized async error handling, and environment-based configuration.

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



🛠️ Tech Stack & Dependencies
Runtime Environment: Node.js

Framework: Express.js (v5.x)

Database: MongoDB Atlas / Local MongoDB with Mongoose ORM

Dev Tools: Nodemon, Dotenv, CORS

🚀 Getting Started
Prerequisites
Ensure you have the following installed on your local machine:

Node.js (v18+ recommended)

Git

MongoDB Atlas Account or local MongoDB installed
