module.exports = {
  ROLES: {
    ADMIN: "Admin",
    HOD: "HOD",
    FACULTY: "Faculty",
    STUDENT: "Student",
  },

  JWT_EXPIRES_IN: "7d",
  JWT_COOKIE_EXPIRES_IN: 7, // days

  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
  },

  ATTENDANCE_STATUS: {
    PRESENT: "Present",
    ABSENT: "Absent",
    LATE: "Late",
    EXCUSED: "Excused",
  },

  STUDENT_STATUS: {
    ACTIVE: "Active",
    INACTIVE: "Inactive",
    GRADUATED: "Graduated",
    SUSPENDED: "Suspended",
  },

  FACULTY_STATUS: {
    ACTIVE: "Active",
    INACTIVE: "Inactive",
    ON_LEAVE: "On Leave",
  },

  FEE_STATUS: {
    PAID: "Paid",
    PENDING: "Pending",
    OVERDUE: "Overdue",
  },

  SUBJECT_TYPES: {
    THEORY: "Theory",
    LAB: "Lab",
    ELECTIVE: "Elective",
    PROJECT: "Project",
  },

  NOTIFICATION_TYPES: {
    INFO: "info",
    WARNING: "warning",
    SUCCESS: "success",
    ERROR: "error",
    ALERT: "alert",
  },

  PASSWORD_RESET_EXPIRES: 10 * 60 * 1000, // 10 minutes in ms
};
