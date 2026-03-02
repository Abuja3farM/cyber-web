# CyberTools - PRD (Product Requirements Document)

## Original Problem Statement
إنشاء موقع إلكتروني لبيع أدوات السيبرانية مع:
- دعم متعدد اللغات (عربي/إنجليزي)
- منتجات مجانية (بدون نظام شراء)
- نظام تسجيل دخول للمستخدمين
- لوحة تحكم للأدمن لإنشاء المستخدمين وتعيين المنتجات

## Architecture
- **Frontend**: React + Tailwind CSS + Shadcn/UI
- **Backend**: FastAPI + Python
- **Database**: MongoDB
- **Authentication**: JWT

## User Personas
1. **Admin**: Full access to create users, products, and assign products to users
2. **User**: View and download assigned cybersecurity tools

## Core Requirements
- [x] User authentication system (JWT-based)
- [x] Admin dashboard for user management
- [x] Admin dashboard for product management
- [x] Product assignment to users
- [x] User dashboard with assigned products
- [x] Multi-language support (AR/EN with RTL)
- [x] Cyber-themed dark UI design

## What's Been Implemented (Jan 2026)

### Backend APIs
- `/api/auth/login` - User login
- `/api/auth/me` - Get current user
- `/api/admin/users` - CRUD operations for users
- `/api/admin/products` - CRUD operations for products
- `/api/admin/assign-products` - Assign products to users
- `/api/admin/user-products/{user_id}` - Get user's assigned products
- `/api/user/products` - Get logged-in user's products
- `/api/init-admin` - Initialize default admin

### Frontend Pages
- Login Page (cyber-themed)
- Admin Dashboard (Users & Products tabs)
- User Dashboard (view assigned products)

### Features
- JWT Authentication
- Role-based access control (Admin/User)
- Create/Edit/Delete Users
- Create/Edit/Delete Products
- Assign multiple products to users
- Arabic RTL support
- Language toggle (EN/AR)

## Default Credentials
- **Admin**: username: `admin`, password: `admin123`

## Backlog - P0/P1/P2 Features

### P0 (Critical)
- All core features implemented ✅

### P1 (High Priority)
- [ ] Product categories filter
- [ ] Search functionality for products
- [ ] User profile edit
- [ ] Password reset functionality

### P2 (Nice to Have)
- [ ] Product usage analytics
- [ ] Email notifications
- [ ] Export users/products list
- [ ] Bulk import products

## Next Tasks
1. Add product categories filtering
2. Implement search functionality
3. Add password reset feature
4. Add product images upload
