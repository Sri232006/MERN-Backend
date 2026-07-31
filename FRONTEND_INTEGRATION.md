# College Management System — Frontend Integration Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication Method
All protected routes require a JWT token in the request header:
```
Authorization: Bearer <token>
```
The token is returned from the login endpoint and also set as an HttpOnly cookie automatically.

---

## Standard Response Format

### Success
```json
{
  "success": true,
  "data": {},
  "message": "Request completed successfully"
}
```

### Paginated Success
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
    "code": "ERROR_CODE",
    "message": "Human readable message"
  }
}
```

### Error Codes Reference
| Code | HTTP Status | Meaning |
|---|---|---|
| INVALID_CREDENTIALS | 401 | Wrong email or password |
| UNAUTHORIZED | 401 | No token or invalid token |
| TOKEN_EXPIRED | 401 | JWT has expired |
| FORBIDDEN | 403 | Role not permitted |
| ACCOUNT_INACTIVE | 403 | User account deactivated |
| NOT_FOUND | 404 | Resource does not exist |
| VALIDATION_ERROR | 400 | Invalid input fields |
| DUPLICATE_KEY | 409 | Unique field already exists |
| RATE_LIMIT_EXCEEDED | 429 | Too many requests |
| SERVER_ERROR | 500 | Internal server error |

---

## 1. Authentication — `/api/auth`

### POST /api/auth/login
**Access:** Public

**Request Body:**
```json
{
  "email": "admin@university.edu",
  "password": "Admin@123"
}
```

**Success Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "name": "Dr. Arthur Pendelton",
      "email": "admin@university.edu",
      "role": "Admin",
      "department": "Central Administration",
      "phone": "9000000001",
      "avatar": "",
      "status": "Active"
    }
  },
  "message": "Login successful"
}
```

**Store in frontend:**
```js
localStorage.setItem('token', data.data.token);
localStorage.setItem('user', JSON.stringify(data.data.user));
localStorage.setItem('role', data.data.user.role);
```

---

### POST /api/auth/logout
**Access:** Public

**Response:**
```json
{ "success": true, "data": {}, "message": "Logged out successfully" }
```

---

### GET /api/auth/me
**Access:** Protected (All roles)

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "name": "Dr. Arthur Pendelton",
    "email": "admin@university.edu",
    "role": "Admin",
    "department": "Central Administration",
    "phone": "9000000001",
    "location": "",
    "avatar": "",
    "joiningDate": "",
    "status": "Active"
  },
  "message": "User profile retrieved"
}
```

---

### PUT /api/auth/me
**Access:** Protected (All roles) — update own profile

**Request Body (all fields optional):**
```json
{
  "name": "Updated Name",
  "phone": "9999999999",
  "location": "Chennai",
  "avatar": "https://example.com/avatar.jpg",
  "department": "CSE"
}
```

---

### PUT /api/auth/change-password
**Access:** Protected (All roles)

**Request Body:**
```json
{
  "currentPassword": "OldPassword@123",
  "newPassword": "NewPassword@123"
}
```

---

### POST /api/auth/forgot-password
**Access:** Public

**Request Body:**
```json
{ "email": "user@university.edu" }
```

**Dev Response** (returns token directly in development):
```json
{
  "success": true,
  "data": {
    "resetToken": "abc123...",
    "resetURL": "http://localhost:5000/api/auth/reset-password/abc123..."
  }
}
```

---

### POST /api/auth/reset-password/:token
**Access:** Public

**Request Body:**
```json
{
  "password": "NewPassword@123",
  "confirmPassword": "NewPassword@123"
}
```

---

### POST /api/auth/register
**Access:** Admin only — creates a new system user

**Request Body:**
```json
{
  "name": "Prof. New Faculty",
  "email": "faculty.new@university.edu",
  "password": "Faculty@123",
  "role": "Faculty",
  "department": "Computer Science & Engineering",
  "phone": "9000000099"
}
```

**Roles allowed:** `Admin` | `HOD` | `Faculty` | `Student`

---

## 2. Departments — `/api/departments`

All routes require authentication. All roles can read. Only Admin can create/delete.

### GET /api/departments
**Access:** All roles

**Query Parameters:**
| Param | Type | Example | Description |
|---|---|---|---|
| search | string | `CSE` | Search by name or code |
| page | number | `1` | Page number |
| limit | number | `20` | Results per page |
| sort | string | `-createdAt` | Sort field (prefix `-` for descending) |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "code": "CSE",
      "name": "Computer Science & Engineering",
      "hodName": "Dr. Priya Sharma",
      "hodAvatar": "",
      "studentsCount": 240,
      "facultyCount": 18,
      "labsCount": 6,
      "passRate": 94,
      "avgAttendance": 88,
      "color": "#1976d2",
      "description": "Flagship CS department...",
      "establishedYear": 1985,
      "totalCourses": 32
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 5, "totalPages": 1 }
}
```

---

### GET /api/departments/:id
**Access:** All roles

**Response:** Single department object inside `data`.

---

### POST /api/departments
**Access:** Admin only

**Request Body:**
```json
{
  "code": "CIVIL",
  "name": "Civil Engineering",
  "hodName": "Dr. Ramesh Kumar",
  "color": "#5d4037",
  "description": "Infrastructure and structural engineering",
  "establishedYear": 1990,
  "labsCount": 3,
  "totalCourses": 24
}
```

---

### PUT /api/departments/:id
**Access:** Admin, HOD

**Request Body:** Any updatable fields (all optional).

---

### DELETE /api/departments/:id
**Access:** Admin only

**Response:**
```json
{ "success": true, "data": {}, "message": "Department deleted successfully" }
```

---

## 3. Students — `/api/students`

### GET /api/students
**Access:** Admin, HOD, Faculty
> HOD and Faculty automatically see only their own department's students.

**Query Parameters:**
| Param | Type | Example | Description |
|---|---|---|---|
| search | string | `Rahul` | Search name, rollNumber, email |
| department | string | `Computer Science` | Filter by department name |
| deptCode | string | `CSE` | Filter by dept code |
| year | string | `4th Year` | Filter by year |
| semester | string | `7` | Filter by semester |
| section | string | `A` | Filter by section |
| status | string | `Active` | Active / Inactive / Graduated / Suspended |
| feeStatus | string | `Paid` | Paid / Pending / Overdue |
| page | number | `1` | Page number |
| limit | number | `20` | Results per page |
| sort | string | `-createdAt` | Sort field |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d2",
      "rollNumber": "CS2021001",
      "name": "Rahul Verma",
      "photo": "",
      "department": "Computer Science & Engineering",
      "deptCode": "CSE",
      "year": "4th Year",
      "semester": "7",
      "section": "A",
      "email": "student.cs001@university.edu",
      "phone": "9200000001",
      "status": "Active",
      "cgpa": 8.7,
      "attendance": 91,
      "feeStatus": "Paid",
      "dob": "2003-04-12",
      "guardian": "Mr. Ramesh Verma",
      "guardianPhone": "9200000100",
      "address": "12, MG Road, Bangalore",
      "admissionYear": 2021,
      "creditsCompleted": 168
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 5 }
}
```

---

### GET /api/students/:id
**Access:** Admin, HOD, Faculty, Student

---

### POST /api/students
**Access:** Admin, HOD

**Required Fields:** `rollNumber`, `name`, `email`, `department`, `deptCode`

**Request Body:**
```json
{
  "rollNumber": "CS2024001",
  "name": "New Student",
  "email": "student.new@university.edu",
  "phone": "9876543210",
  "department": "Computer Science & Engineering",
  "deptCode": "CSE",
  "year": "1st Year",
  "semester": "1",
  "section": "A",
  "cgpa": 0,
  "attendance": 0,
  "feeStatus": "Pending",
  "status": "Active",
  "admissionYear": 2024,
  "dob": "2006-01-15",
  "guardian": "Mr. Parent Name",
  "guardianPhone": "9876543211",
  "address": "123, Main Street, City"
}
```

---

### PUT /api/students/:id
**Access:** Admin, HOD — all fields optional

---

### DELETE /api/students/:id
**Access:** Admin only

---

## 4. Faculty — `/api/faculty`

### GET /api/faculty
**Access:** All roles
> HOD automatically sees only their own department's faculty.

**Query Parameters:**
| Param | Type | Example | Description |
|---|---|---|---|
| search | string | `Meena` | Search name, empId, email |
| department | string | `Computer Science` | Filter by department |
| deptCode | string | `CSE` | Filter by dept code |
| designation | string | `Professor` | Filter by designation |
| status | string | `Active` | Active / Inactive / On Leave |
| page | number | `1` | Page number |
| limit | number | `20` | Results per page |
| sort | string | `-createdAt` | Sort field |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d3",
      "empId": "FAC001",
      "name": "Prof. Meena Iyer",
      "photo": "",
      "department": "Computer Science & Engineering",
      "deptCode": "CSE",
      "designation": "Associate Professor",
      "subjects": ["Data Structures", "Algorithms"],
      "experience": 12,
      "status": "Active",
      "email": "faculty.cse1@university.edu",
      "phone": "9100000001",
      "qualification": "Ph.D. Computer Science",
      "joiningDate": "2012-07-15",
      "publications": 15,
      "attendance": 95
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 5 }
}
```

---

### POST /api/faculty
**Access:** Admin, HOD

**Required Fields:** `empId`, `name`, `email`, `department`, `deptCode`

```json
{
  "empId": "FAC010",
  "name": "Prof. New Faculty",
  "email": "faculty.new@university.edu",
  "phone": "9100000010",
  "department": "Computer Science & Engineering",
  "deptCode": "CSE",
  "designation": "Assistant Professor",
  "experience": 2,
  "qualification": "M.Tech",
  "joiningDate": "2024-07-01",
  "subjects": ["Web Development"],
  "publications": 0,
  "attendance": 0,
  "status": "Active"
}
```

---

### GET /api/faculty/:id — All roles
### PUT /api/faculty/:id — Admin, HOD (all fields optional)
### DELETE /api/faculty/:id — Admin only

---

## 5. Subjects — `/api/subjects`

### GET /api/subjects
**Access:** All roles
> Faculty automatically sees only their own department's subjects.

**Query Parameters:**
| Param | Type | Example | Description |
|---|---|---|---|
| search | string | `Data Structures` | Search name or code |
| department | string | `Computer Science` | Filter by department |
| deptCode | string | `CSE` | Filter by dept code |
| semester | string | `3` | Filter by semester |
| type | string | `Theory` | Theory / Lab / Elective / Project |
| page | number | `1` | Page number |
| limit | number | `20` | Results per page |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d4",
      "code": "CS301",
      "name": "Data Structures",
      "department": "Computer Science & Engineering",
      "deptCode": "CSE",
      "facultyName": "Prof. Meena Iyer",
      "facultyAvatar": "",
      "facultyId": { "_id": "...", "name": "Prof. Meena Iyer", "photo": "", "empId": "FAC001" },
      "credits": 4,
      "semester": "3",
      "type": "Theory",
      "totalHours": 60,
      "attendance": 88,
      "syllabusProgress": 75
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 6 }
}
```

---

### POST /api/subjects
**Access:** Admin, HOD

**Required Fields:** `code`, `name`, `department`, `deptCode`

```json
{
  "code": "CS501",
  "name": "Machine Learning",
  "department": "Computer Science & Engineering",
  "deptCode": "CSE",
  "facultyName": "Prof. Meena Iyer",
  "facultyId": "64f1a2b3c4d5e6f7a8b9c0d3",
  "credits": 4,
  "semester": "5",
  "type": "Theory",
  "totalHours": 60,
  "syllabusProgress": 0
}
```

---

### GET /api/subjects/:id — All roles
### PUT /api/subjects/:id — Admin, HOD, Faculty (all fields optional)
### DELETE /api/subjects/:id — Admin, HOD

---

## 6. Attendance — `/api/attendance`

### GET /api/attendance
**Access:** All roles
> Students see only their own records. Faculty sees only their department.

**Query Parameters:**
| Param | Type | Example | Description |
|---|---|---|---|
| studentId | string | `64f1...` | Filter by student MongoDB ID |
| subjectId | string | `64f1...` | Filter by subject MongoDB ID |
| department | string | `Computer Science` | Filter by department |
| deptCode | string | `CSE` | Filter by dept code |
| status | string | `Present` | Present / Absent / Late / Excused |
| date | string | `2024-08-01` | Filter by specific date (ISO format) |
| month | string | `Jan` | Filter by month name |
| year | number | `2024` | Filter by year |
| semester | string | `7` | Filter by semester |
| section | string | `A` | Filter by section |
| page | number | `1` | Page number |
| limit | number | `20` | Results per page |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d5",
      "studentId": { "_id": "...", "name": "Rahul Verma", "rollNumber": "CS2021001", "photo": "" },
      "subjectId": { "_id": "...", "name": "Data Structures", "code": "CS301" },
      "studentName": "Rahul Verma",
      "rollNumber": "CS2021001",
      "subjectName": "Data Structures",
      "subjectCode": "CS301",
      "facultyName": "Prof. Meena Iyer",
      "department": "Computer Science & Engineering",
      "deptCode": "CSE",
      "date": "2024-08-01T00:00:00.000Z",
      "status": "Present",
      "remarks": "",
      "semester": "7",
      "section": "A",
      "month": "Aug",
      "year": 2024
    }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 1 }
}
```

---

### POST /api/attendance
**Access:** Admin, HOD, Faculty — mark attendance

**Request Body:**
```json
{
  "studentId": "64f1a2b3c4d5e6f7a8b9c0d2",
  "subjectId": "64f1a2b3c4d5e6f7a8b9c0d4",
  "date": "2024-08-01",
  "status": "Present",
  "remarks": "",
  "section": "A",
  "semester": "7"
}
```
> Duplicate attendance (same student + subject + date) returns 409 DUPLICATE_KEY.

---

### PUT /api/attendance/:id
**Access:** Admin, HOD, Faculty

```json
{ "status": "Absent", "remarks": "Medical leave" }
```

---

### DELETE /api/attendance/:id
**Access:** Admin, HOD

---

### GET /api/attendance/summary
**Access:** Admin, HOD, Faculty

**Query Parameters:** `department`, `deptCode`, `subjectId`, `semester`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f1...",
      "studentName": "Rahul Verma",
      "rollNumber": "CS2021001",
      "department": "Computer Science & Engineering",
      "total": 45,
      "present": 41,
      "absent": 4,
      "late": 0,
      "attendancePercentage": 91.11
    }
  ]
}
```

---

### GET /api/attendance/monthly
**Access:** Admin, HOD, Faculty

**Query Parameters:** `year` (default: current year)

**Response** (pivoted by department — feeds frontend chart directly):
```json
{
  "success": true,
  "data": [
    { "month": "Jan", "CSE": 93, "ECE": 90, "MECH": 85, "DSAI": 95, "MBA": 91 },
    { "month": "Feb", "CSE": 88, "ECE": 87, "MECH": 82 }
  ]
}
```

---

## 7. Notifications — `/api/notifications`

### GET /api/notifications
**Access:** All roles — returns only notifications relevant to the logged-in user's role

**Query Parameters:**
| Param | Type | Example | Description |
|---|---|---|---|
| read | boolean | `false` | Filter unread only |
| page | number | `1` | Page number |
| limit | number | `20` | Results per page |

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d6",
      "title": "Semester Exam Schedule Released",
      "message": "The end-semester examination schedule has been published.",
      "type": "info",
      "read": false,
      "targetRole": "All",
      "timestamp": "2024-07-30T10:00:00.000Z",
      "createdAt": "2024-07-30T10:00:00.000Z"
    }
  ],
  "unreadCount": 3,
  "pagination": { "page": 1, "limit": 20, "total": 5 }
}
```
> `unreadCount` — use this for the notification badge in the frontend navbar.

**Notification types:** `info` | `warning` | `success` | `error` | `alert`

---

### POST /api/notifications
**Access:** Admin, HOD

```json
{
  "title": "Holiday Notice",
  "message": "College will be closed on 15th August for Independence Day.",
  "type": "info",
  "targetRole": "All"
}
```
**targetRole options:** `All` | `Admin` | `HOD` | `Faculty` | `Student`

---

### PATCH /api/notifications/mark-all-read
**Access:** All roles — marks all user's notifications as read

**No request body needed.**

---

### PATCH /api/notifications/:id
**Access:** All roles — marks single notification as read

**No request body needed.**

---

### PUT /api/notifications/:id
**Access:** Admin, HOD — update notification content

---

### DELETE /api/notifications/:id
**Access:** Admin, HOD

---

## 8. Reports & Analytics — `/api/reports`

### GET /api/reports/summary
**Access:** Admin, HOD, Faculty

**Response:**
```json
{
  "success": true,
  "data": {
    "totalStudents": 5,
    "totalFaculty": 5,
    "totalDepartments": 5,
    "totalSubjects": 6,
    "activeStudents": 5,
    "activeFaculty": 5,
    "avgCgpa": 8.66,
    "avgAttendance": 90.8
  }
}
```

---

### GET /api/reports/system-stats
**Access:** Admin only

**Response:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 7,
    "totalStudents": 5,
    "totalFaculty": 5,
    "totalDepartments": 5,
    "totalSubjects": 6,
    "totalAttendanceRecords": 0,
    "totalNotifications": 5
  }
}
```

---

### GET /api/reports/charts
**Access:** Admin, HOD, Faculty

**Query Parameters:** `year` (default: current year)

**Response:**
```json
{
  "success": true,
  "data": {
    "attendanceOverview": [
      { "month": "Jan", "CSE": 93, "ECE": 90, "MECH": 85 }
    ],
    "departmentDistribution": [
      { "name": "CSE", "fullName": "Computer Science & Engineering", "value": 3 }
    ],
    "academicPerformance": [
      {
        "deptCode": "DSAI",
        "department": "Data Science & Artificial Intelligence",
        "avgCgpa": 9.4,
        "avgAttendance": 97,
        "studentCount": 1
      }
    ],
    "feeStatusDistribution": [
      { "status": "Paid", "count": 4 },
      { "status": "Pending", "count": 1 }
    ],
    "studentStatusBreakdown": [
      { "status": "Active", "count": 5 }
    ],
    "facultyDesignationBreakdown": [
      { "designation": "Associate Professor", "count": 2 },
      { "designation": "Assistant Professor", "count": 2 },
      { "designation": "Professor", "count": 1 }
    ],
    "subjectTypeDistribution": [
      { "type": "Theory", "count": 6 }
    ]
  }
}
```

---

### GET /api/reports/department/:deptCode
**Access:** Admin, HOD

**Example:** `GET /api/reports/department/CSE`

**Response:**
```json
{
  "success": true,
  "data": {
    "department": { "code": "CSE", "name": "Computer Science & Engineering", "..." : "..." },
    "totalStudents": 3,
    "totalFaculty": 2,
    "totalSubjects": 4,
    "avgCgpa": 8.53,
    "avgAttendance": 89.67,
    "feeBreakdown": { "Paid": 2, "Pending": 1 },
    "statusBreakdown": { "Active": 3 },
    "students": [ "...array of student objects..." ],
    "faculty": [ "...array of faculty objects..." ],
    "subjects": [ "...array of subject objects..." ]
  }
}
```

---

## 9. Dashboards — `/api/dashboard`

Each dashboard is role-gated — you can only access your own role's dashboard.

### GET /api/dashboard/admin
**Access:** Admin only

**Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalStudents": 5,
      "totalFaculty": 5,
      "totalDepartments": 5,
      "totalSubjects": 6,
      "activeStudents": 5,
      "activeFaculty": 5,
      "avgCgpa": 8.66,
      "avgAttendance": 90.8
    },
    "deptBreakdown": [
      { "_id": "CSE", "name": "Computer Science & Engineering", "count": 3 }
    ],
    "recentStudents": [
      { "name": "Rahul Verma", "rollNumber": "CS2021001", "department": "CSE", "status": "Active" }
    ],
    "recentFaculty": [
      { "name": "Prof. Meena Iyer", "empId": "FAC001", "department": "CSE", "designation": "Associate Professor" }
    ],
    "feeStats": [
      { "_id": "Paid", "count": 4 }, { "_id": "Pending", "count": 1 }
    ],
    "recentNotifications": [ "...5 latest notifications..." ]
  }
}
```

---

### GET /api/dashboard/hod
**Access:** HOD only
> Uses the `department` field from the HOD's user profile to scope all data.

**Response:**
```json
{
  "success": true,
  "data": {
    "department": { "code": "CSE", "name": "Computer Science & Engineering", "...": "..." },
    "stats": {
      "totalStudents": 3,
      "totalFaculty": 2,
      "totalSubjects": 4,
      "avgCgpa": 8.53,
      "avgAttendance": 89.67
    },
    "yearBreakdown": [
      { "_id": "3rd Year", "count": 1 },
      { "_id": "4th Year", "count": 2 }
    ],
    "feeStats": [ { "_id": "Paid", "count": 2 }, { "_id": "Pending", "count": 1 } ],
    "recentStudents": [ "...5 students..." ],
    "recentFaculty": [ "...5 faculty members..." ],
    "notifications": [ "...5 latest notifications..." ]
  }
}
```

---

### GET /api/dashboard/faculty
**Access:** Faculty only

**Response:**
```json
{
  "success": true,
  "data": {
    "facultyProfile": {
      "empId": "FAC001",
      "name": "Prof. Meena Iyer",
      "designation": "Associate Professor",
      "subjects": ["Data Structures", "Algorithms"],
      "attendance": 95
    },
    "stats": {
      "totalSubjects": 2,
      "totalStudents": 3
    },
    "mySubjects": [ "...subject objects assigned to this faculty..." ],
    "attendanceStats": [
      { "_id": "64f1...", "total": 45, "present": 41, "pct": 91.1 }
    ],
    "recentStudents": [ "...8 students in department..." ],
    "notifications": [ "...5 latest notifications..." ]
  }
}
```

---

### GET /api/dashboard/student
**Access:** Student only
> Matches student record by the logged-in user's email.

**Response:**
```json
{
  "success": true,
  "data": {
    "studentProfile": {
      "rollNumber": "CS2021001",
      "name": "Rahul Verma",
      "department": "Computer Science & Engineering",
      "year": "4th Year",
      "semester": "7",
      "cgpa": 8.7,
      "attendance": 91,
      "feeStatus": "Paid"
    },
    "stats": {
      "cgpa": 8.7,
      "overallAttendance": 0,
      "creditsCompleted": 168,
      "totalSubjects": 2,
      "feeStatus": "Paid"
    },
    "subjects": [ "...subject objects for student's dept + semester..." ],
    "attendanceBySubject": [
      {
        "subjectId": "64f1...",
        "subjectName": "Data Structures",
        "subjectCode": "CS301",
        "credits": 4,
        "total": 0,
        "present": 0,
        "absent": 0,
        "percentage": 0
      }
    ],
    "notifications": [ "...5 latest notifications..." ]
  }
}
```

---

---

## 10. Role-Based Access Summary

| Endpoint | Admin | HOD | Faculty | Student |
|---|---|---|---|---|
| POST /auth/login | ✅ | ✅ | ✅ | ✅ |
| GET /auth/me | ✅ | ✅ | ✅ | ✅ |
| POST /auth/register | ✅ | ❌ | ❌ | ❌ |
| GET /departments | ✅ | ✅ | ✅ | ✅ |
| POST /departments | ✅ | ❌ | ❌ | ❌ |
| PUT /departments/:id | ✅ | ✅ | ❌ | ❌ |
| DELETE /departments/:id | ✅ | ❌ | ❌ | ❌ |
| GET /students | ✅ | ✅ (dept only) | ✅ (dept only) | ❌ |
| GET /students/:id | ✅ | ✅ | ✅ | ✅ |
| POST /students | ✅ | ✅ | ❌ | ❌ |
| PUT /students/:id | ✅ | ✅ | ❌ | ❌ |
| DELETE /students/:id | ✅ | ❌ | ❌ | ❌ |
| GET /faculty | ✅ | ✅ | ✅ | ✅ |
| POST /faculty | ✅ | ✅ | ❌ | ❌ |
| PUT /faculty/:id | ✅ | ✅ | ❌ | ❌ |
| DELETE /faculty/:id | ✅ | ❌ | ❌ | ❌ |
| GET /subjects | ✅ | ✅ | ✅ (dept only) | ✅ |
| POST /subjects | ✅ | ✅ | ❌ | ❌ |
| PUT /subjects/:id | ✅ | ✅ | ✅ | ❌ |
| DELETE /subjects/:id | ✅ | ✅ | ❌ | ❌ |
| GET /attendance | ✅ | ✅ | ✅ (dept only) | ✅ (own only) |
| POST /attendance | ✅ | ✅ | ✅ | ❌ |
| PUT /attendance/:id | ✅ | ✅ | ✅ | ❌ |
| DELETE /attendance/:id | ✅ | ✅ | ❌ | ❌ |
| GET /attendance/summary | ✅ | ✅ | ✅ | ❌ |
| GET /attendance/monthly | ✅ | ✅ | ✅ | ❌ |
| GET /notifications | ✅ | ✅ | ✅ | ✅ |
| POST /notifications | ✅ | ✅ | ❌ | ❌ |
| GET /reports/summary | ✅ | ✅ | ✅ | ❌ |
| GET /reports/system-stats | ✅ | ❌ | ❌ | ❌ |
| GET /reports/charts | ✅ | ✅ | ✅ | ❌ |
| GET /reports/department/:code | ✅ | ✅ | ❌ | ❌ |
| GET /dashboard/admin | ✅ | ❌ | ❌ | ❌ |
| GET /dashboard/hod | ❌ | ✅ | ❌ | ❌ |
| GET /dashboard/faculty | ❌ | ❌ | ✅ | ❌ |
| GET /dashboard/student | ❌ | ❌ | ❌ | ✅ |

---

## 11. Frontend Integration — Axios Setup

```js
// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true, // sends JWT cookie automatically
});

// Attach token from localStorage to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

## 12. Frontend Service Methods

```js
// Auth
export const login = (data) => api.post('/auth/login', data);
export const logout = () => api.post('/auth/logout');
export const getMe = () => api.get('/auth/me');
export const updateMe = (data) => api.put('/auth/me', data);
export const changePassword = (data) => api.put('/auth/change-password', data);
export const forgotPassword = (data) => api.post('/auth/forgot-password', data);
export const resetPassword = (token, data) => api.post(`/auth/reset-password/${token}`, data);
export const registerUser = (data) => api.post('/auth/register', data);

// Departments
export const getDepartments = (params) => api.get('/departments', { params });
export const getDepartment = (id) => api.get(`/departments/${id}`);
export const createDepartment = (data) => api.post('/departments', data);
export const updateDepartment = (id, data) => api.put(`/departments/${id}`, data);
export const deleteDepartment = (id) => api.delete(`/departments/${id}`);

// Students
export const getStudents = (params) => api.get('/students', { params });
export const getStudent = (id) => api.get(`/students/${id}`);
export const createStudent = (data) => api.post('/students', data);
export const updateStudent = (id, data) => api.put(`/students/${id}`, data);
export const deleteStudent = (id) => api.delete(`/students/${id}`);

// Faculty
export const getFaculty = (params) => api.get('/faculty', { params });
export const getFacultyMember = (id) => api.get(`/faculty/${id}`);
export const createFaculty = (data) => api.post('/faculty', data);
export const updateFaculty = (id, data) => api.put(`/faculty/${id}`, data);
export const deleteFaculty = (id) => api.delete(`/faculty/${id}`);

// Subjects
export const getSubjects = (params) => api.get('/subjects', { params });
export const getSubject = (id) => api.get(`/subjects/${id}`);
export const createSubject = (data) => api.post('/subjects', data);
export const updateSubject = (id, data) => api.put(`/subjects/${id}`, data);
export const deleteSubject = (id) => api.delete(`/subjects/${id}`);

// Attendance
export const getAttendance = (params) => api.get('/attendance', { params });
export const markAttendance = (data) => api.post('/attendance', data);
export const updateAttendance = (id, data) => api.put(`/attendance/${id}`, data);
export const deleteAttendance = (id) => api.delete(`/attendance/${id}`);
export const getAttendanceSummary = (params) => api.get('/attendance/summary', { params });
export const getMonthlyAttendance = (params) => api.get('/attendance/monthly', { params });

// Notifications
export const getNotifications = (params) => api.get('/notifications', { params });
export const createNotification = (data) => api.post('/notifications', data);
export const markNotificationRead = (id) => api.patch(`/notifications/${id}`);
export const markAllNotificationsRead = () => api.patch('/notifications/mark-all-read');
export const deleteNotification = (id) => api.delete(`/notifications/${id}`);

// Reports
export const getReportSummary = () => api.get('/reports/summary');
export const getSystemStats = () => api.get('/reports/system-stats');
export const getCharts = (params) => api.get('/reports/charts', { params });
export const getDepartmentReport = (deptCode) => api.get(`/reports/department/${deptCode}`);

// Dashboards
export const getAdminDashboard = () => api.get('/dashboard/admin');
export const getHodDashboard = () => api.get('/dashboard/hod');
export const getFacultyDashboard = () => api.get('/dashboard/faculty');
export const getStudentDashboard = () => api.get('/dashboard/student');
```

---

## 13. Default Test Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@university.edu | Admin@123 |
| HOD (CSE) | hod.cse@university.edu | Hod@1234 |
| HOD (ECE) | hod.ece@university.edu | Hod@1234 |
| Faculty | faculty.cse1@university.edu | Faculty@123 |
| Student | student.cs001@university.edu | Student@123 |

---

## 14. Quick Test (PowerShell)

```powershell
# Test login
Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" `
  -Method Post -ContentType "application/json" `
  -Body '{"email":"admin@university.edu","password":"Admin@123"}'

# Health check
Invoke-RestMethod -Uri "http://localhost:5000/health"
```

---

## 15. Important Notes for Frontend Team

1. **Token storage** — Store the JWT from login in `localStorage` as `token`. Clear it on logout.
2. **Role-based routing** — Read `user.role` from login response to redirect to the correct dashboard.
3. **Pagination** — All list endpoints return a `pagination` object. Use `pagination.hasNextPage` to show load-more buttons.
4. **unreadCount** — The `GET /notifications` response includes `unreadCount` — use this for the notification bell badge.
5. **HOD scoping** — The HOD's `department` field on their user profile controls which department data they see. Make sure this is set correctly when registering HOD users.
6. **Student dashboard** — Requires a Student record with the same email as the User account. The seed data already has this wired up.
7. **Faculty dashboard** — Requires a Faculty record with the same email as the User account. Same as above.
8. **Image uploads** — Upload to `POST /api/auth/me` with form-data `avatar` field, or store URLs externally (Cloudinary, etc.) and pass the URL string directly.
9. **CORS** — The backend allows requests from `http://localhost:5173` (Vite default). Update `CLIENT_URL` in `.env` if your frontend runs on a different port.
10. **Error handling** — Always check `response.data.success`. If `false`, show `response.data.error.message` to the user.
