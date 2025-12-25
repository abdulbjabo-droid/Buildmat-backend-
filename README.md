# 🏗️ BuildMat Backend API

> Building Materials E-commerce Platform Backend

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-blue.svg)](https://www.postgresql.org/)
[![Express](https://img.shields.io/badge/Express-4.18-black.svg)](https://expressjs.com/)

## 📋 Project Overview

**BuildMat** is a comprehensive e-commerce platform connecting builders with building material suppliers across Nigeria. This backend API powers the entire platform with secure authentication, product management, and order processing.

### 🎯 Project Information
- **Project Type:** Final Year Project
- **Institution:** [Your University Name]
- **Department:** Computer Science
- **Academic Year:** 2024/2025
- **Student:** [Your Name] - [Your Matric Number]
- **Supervisor:** [Supervisor Name]

---

## ✨ Key Features

### 🔐 Authentication & Security
- JWT-based authentication system
- Role-based access control (Buyer, Supplier, Admin)
- Secure password hashing (bcrypt)
- Token expiration management
- Protected API endpoints

### 📦 Product Management
- Create, Read, Update, Delete products
- Category-based filtering (8 categories)
- Search functionality
- Stock management
- Supplier-specific listings
- Product approval system

### 🛒 Order Management
- Multi-item order creation
- Order tracking system
- Status management (pending → confirmed → shipped → delivered)
- Supplier order fulfillment
- Buyer order history
- Payment method support (Online & COD)

### 💾 Database
- PostgreSQL 14+
- 10 normalized tables
- Proper relationships and constraints
- Transaction support
- Efficient indexing

### 🛡️ Security Features
- Input validation on all endpoints
- SQL injection prevention
- XSS protection
- CORS configuration
- Rate limiting ready
- Helmet security headers

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18 or higher
- PostgreSQL 14 or higher
- npm or yarn

### Installation Steps

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/buildmat-backend.git
cd buildmat-backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Setup environment variables**
```bash
copy .env.example .env
```

4. **Configure your .env file**
```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/buildmat
JWT_SECRET=your-super-secret-key-change-this
FRONTEND_URL=http://localhost:3000
```

5. **Create database and run migrations**
```bash
# Create database in PostgreSQL
createdb buildmat

# Run migrations (copy from migrations/001_create_tables.sql)
psql buildmat < migrations/001_create_tables.sql
```

6. **Start the server**
```bash
npm run dev
```

Server runs on: http://localhost:5000

---

## 📚 API Documentation

### Base URL