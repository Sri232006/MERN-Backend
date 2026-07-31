# College Management System — Backend API

A production-ready REST API built with **Node.js**, **Express.js**, and **MongoDB** to power the College Management System React frontend.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Validation | express-validator |
| Security | helmet, cors, express-rate-limit |
| File Upload | multer |
| Logging | morgan |
| Email | nodemailer |

---

## Project Structure

```
backend/
├── config/           # DB connection, constants
├── controllers/      # Route handler logic
├── middleware/        # auth, errorHandler, validate, upload
├── models/           # Mongoose schemas
├── routes/           # Express routers
├── utils/            # asyncHandler, apiResponse, jwtHelper, paginate
├── validators/       # express-validator chains
├── uploads/          # Uploaded files (avatars, photos)
├── logs/             # Reserved for log files
├── seed/             # Database seed script
├── app.js            # Express app setup
├── server.js         # Server entry point
├── .env.example      # Environment variable template
└── package.json
```

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env and fill in your MONGO_URL and JWT_SECRET
```

### 3. Seed sample data
```bash
# Fresh seed (clears existing data first)
node seed/seedData.js --fresh

# Additive seed (skips existing records)
node seed/seedData.js
```

### 4. Start the server
```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

The API will be available at `http://localhost:5000`

---

## Default Login Credentials (after seeding)

| Role | Email | Password |
|---|---|---|
| Admin | admin@university.edu | Admin@123 |
| HOD | hod.cse@university.edu | Hod@1234 |
| Faculty | faculty.cse1@university.edu | Faculty@123 |
| Student | student.cs001@university.edu | Student@123 |

---

## API Reference

### Base URL
```
http://localhost:5000/api
```

### Health Check
```
GET /health
```

---

### Authentication — /api/auth

| Method | Route | Access | Description |
|---|---|---|---|
| POST | /login | Public | Login and receive JWT |
| POST | /logout | Public | Clear auth cookie |
| GET | /me | Protected | Get current user profile |
| PUT | /me | Protected | Update own profile |
| PUT | /change-password | Protected | Change password |
| POST | /forgot-password | Public | Request password reset token |
| POST | /reset-password/:token | Public | Reset password with token |
| POST | /register | Admin | Create a new system user |

**Login request:**
```json
{
  "email": "admin@university.edu",
  "password": "Admin@123"
}
```

**Login response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "...",
      "name": "Dr. Arthur Pendelton",
      "email": "admin@university.edu",
      "role": "Admin"
    }
  },
  "message": "Login successful"
}
```

---

### Departments — /api/departments

| Method | Route | Access | Description |
|---|---|---|---|
| GET | / | All | List departments (paginated) |
| GET | /:id | All | Get department by ID |
| POST | / | Admin | Create department |
| PUT | /:id | Admin, HOD | Update department |
| DELETE | /:id | Admin | Delete department |

**Query params for GET /:** `search`, `page`, `limit`, `sort`

---

### Students — /api/students

| Method | Route | Access | Description |
|---|---|---|---|
| GET | / | Admin, HOD, Faculty | List students (paginated + filtered) |
| GET | /:id | All | Get student by ID |
| POST | / | Admin, HOD | Create student |
| PUT | /:id | Admin, HOD | Update student |
| DELETE | /:id | Admin | Delete student |

**Query params:** `search`, `department`, `deptCode`, `year`, `semester`, `section`, `status`, `feeStatus`, `page`, `limit`, `sort`

---

### Faculty — /api/faculty

| Method | Route | Access | Description |
|---|---|---|---|
| GET | / | All | List faculty (paginated + filtered) |
| GET | /:id | All | Get faculty by ID |
| POST | / | Admin, HOD | Create faculty |
| PUT | /:id | Admin, HOD | Update faculty |
| DELETE | /:id | Admin | Delete faculty |

**Query params:** `search`, `department`, `deptCode`, `designation`, `status`, `page`, `limit`, `sort`

---

### Subjects — /api/subjects

| Method | Route | Access | Description |
|---|---|---|---|
| GET | / | All | List subjects |
| GET | /:id | All | Get subject by ID |
| POST | / | Admin, HOD | Create subject |
| PUT | /:id | Admin, HOD, Faculty | Update subject |
| DELETE | /:id | Admin, HOD | Delete subject |

---

### Attendance — /api/attendance

| Method | Route | Access | Description |
|---|---|---|---|
| GET | / | All | List attendance records |
| POST | / | Admin, HOD, Faculty | Mark attendance |
| PUT | /:id | Admin, HOD, Faculty | Update attendance record |
| DELETE | /:id | Admin, HOD | Delete attendance record |
| GET | /summary | Admin, HOD, Faculty | Per-student attendance % |
| GET | /monthly | Admin, HOD, Faculty | Monthly chart data by department |

---

### Notifications — /api/notifications

| Method | Route | Access | Description |
|---|---|---|---|
| GET | / | All | Get notifications for current user |
| POST | / | Admin, HOD | Create notification |
| PUT | /:id | Admin, HOD | Update notification |
| PATCH | /:id | All | Mark single notification as read |
| PATCH | /mark-all-read | All | Mark all as read |
| DELETE | /:id | Admin, HOD | Delete notification |

---

### Reports — /api/reports

| Method | Route | Access | Description |
|---|---|---|---|
| GET | /summary | Admin, HOD, Faculty | System summary stats |
| GET | /system-stats | Admin | All collection counts |
| GET | /charts | Admin, HOD, Faculty | Chart data for frontend |
| GET | /department/:deptCode | Admin, HOD | Full department report |

---

### Dashboards — /api/dashboard

| Method | Route | Access | Description |
|---|---|---|---|
| GET | /admin | Admin | Admin dashboard data |
| GET | /hod | HOD | HOD dashboard data |
| GET | /faculty | Faculty | Faculty dashboard data |
| GET | /student | Student | Student dashboard data |

---

## Response Format

### Success
```json
{
  "success": true,
  "data": {},
  "message": "Request completed successfully"
}
```

### Paginated
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 120,
    "totalPages": 6,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "message": "..."
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email is required"
  }
}
```

---

## Authentication

All protected routes require a `Bearer` token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

Alternatively the token is automatically read from the `jwt` HttpOnly cookie set on login.

---

## Role-Based Access

| Role | Access |
|---|---|
| Admin | Full access to everything |
| HOD | Department-scoped read/write; cannot delete or manage other departments |
| Faculty | Read access to students/subjects in their department; can mark attendance |
| Student | Read-only personal data (profile, attendance, subjects) |

---

## Environment Variables

See `.env.example` for all required variables.

| Variable | Required | Description |
|---|---|---|
| MONGO_URL | Yes | MongoDB Atlas connection string |
| JWT_SECRET | Yes | Secret for signing JWTs |
| PORT | No | Server port (default: 5000) |
| NODE_ENV | No | development / production |
| CLIENT_URL | No | Frontend origin for CORS |
| JWT_COOKIE_EXPIRES_IN | No | Cookie expiry in days (default: 7) |
