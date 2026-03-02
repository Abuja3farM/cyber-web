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
1. **Admin**: Full access to manage users, products, courses, blog, and access requests
2. **User**: View assigned products, request access to new products, access courses and blog

## Core Requirements (Static)
- [x] User authentication system (JWT-based)
- [x] Admin dashboard for user management
- [x] Admin dashboard for product management  
- [x] Product assignment to users
- [x] User dashboard with assigned products
- [x] Multi-language support (AR/EN with RTL)
- [x] Cyber-themed dark UI design

## What's Been Implemented (Jan 2026)

### Phase 1 - Core Features
- User authentication (login/logout)
- Admin dashboard (Users & Products management)
- User dashboard with assigned products
- Arabic/English language support with RTL

### Phase 2 - Enhanced Features (Added)
- **Self-registration system** - Users can register themselves
- **Profile page** - Update username, email, and change password
- **Notifications system** - Bell icon with unread count and notifications list
- **Courses management** - Admin can create/edit/delete courses with levels (beginner/intermediate/advanced)
- **Blog/News section** - Admin can create/edit/delete blog posts with tags
- **Access request system** - Users can request access to products, admin can approve/reject
- **Activity logs** - Track all user actions (login, create, update, delete)
- **Product catalog** - Users can browse all products and request access
- **Search & filter** - Search products by name, filter by category

### Backend APIs
```
Authentication:
- POST /api/auth/login
- POST /api/auth/register (new)
- GET /api/auth/me

Profile:
- PUT /api/profile
- POST /api/profile/change-password

Notifications:
- GET /api/notifications
- PUT /api/notifications/{id}/read
- PUT /api/notifications/read-all

Admin - Users:
- GET/POST /api/admin/users
- PUT/DELETE /api/admin/users/{id}

Admin - Products:
- GET/POST /api/admin/products
- PUT/DELETE /api/admin/products/{id}
- POST /api/admin/assign-products
- GET /api/admin/user-products/{user_id}

Admin - Courses:
- GET/POST /api/admin/courses
- PUT/DELETE /api/admin/courses/{id}

Admin - Blog:
- GET/POST /api/admin/blog
- PUT/DELETE /api/admin/blog/{id}

Admin - Access Requests:
- GET /api/admin/access-requests
- PUT /api/admin/access-requests/{id}/approve
- PUT /api/admin/access-requests/{id}/reject

Admin - Activity Logs:
- GET /api/admin/activity-logs

User:
- GET /api/user/products
- GET /api/products/catalog
- POST /api/access-requests
- GET /api/access-requests/my
- GET /api/courses
- GET /api/courses/{id}
- GET /api/blog
- GET /api/blog/{id}
- GET /api/categories
```

### Frontend Pages
- Login/Register Page
- Admin Dashboard (6 tabs: Users, Products, Courses, Blog, Access Requests, Activity Logs)
- User Dashboard (4 tabs: My Tools, Catalog, Courses, Blog)
- Profile Page
- Course Detail Page
- Blog Post Detail Page

## Default Credentials
- **Admin**: username: `admin`, password: `admin123`

## Backlog - P0/P1/P2 Features

### P0 (Critical)
- All core features implemented ✅

### P1 (High Priority)
- [ ] Email notifications for access request status
- [ ] Dashboard analytics/statistics
- [ ] Export users/products to CSV
- [ ] Bulk import products

### P2 (Nice to Have)
- [ ] Product usage tracking
- [ ] User activity dashboard
- [ ] Advanced search filters
- [ ] Comment system for blog posts
- [ ] Course progress tracking
- [ ] Certificate generation for courses

## Next Tasks
1. Add email notifications for access request status changes
2. Implement dashboard analytics with charts
3. Add export functionality for data
4. Add image upload feature for products/courses/blog
