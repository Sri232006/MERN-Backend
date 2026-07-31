/**
 * Seed script — populates the database with realistic sample data.
 * Run: node seed/seedData.js
 * Clear + reseed: node seed/seedData.js --fresh
 */

const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User         = require("../models/User");
const Department   = require("../models/Department");
const Student      = require("../models/Student");
const Faculty      = require("../models/Faculty");
const Subject      = require("../models/Subject");
const Notification = require("../models/Notification");

const MONGO_URL = process.env.MONGO_URL;

// ── Sample data ────────────────────────────────────────────────────────────

const departments = [
  {
    code: "CSE", name: "Computer Science & Engineering",
    hodName: "Dr. Priya Sharma", color: "#1976d2",
    studentsCount: 240, facultyCount: 18, labsCount: 6,
    passRate: 94, avgAttendance: 88, establishedYear: 1985,
    totalCourses: 32, description: "Flagship CS department with modern labs and research facilities.",
  },
  {
    code: "ECE", name: "Electronics & Communication Engineering",
    hodName: "Dr. Ravi Kumar", color: "#388e3c",
    studentsCount: 180, facultyCount: 14, labsCount: 5,
    passRate: 91, avgAttendance: 86, establishedYear: 1988,
    totalCourses: 28, description: "Specialising in signal processing, VLSI, and embedded systems.",
  },
  {
    code: "MECH", name: "Mechanical Engineering",
    hodName: "Dr. Anita Nair", color: "#f57c00",
    studentsCount: 160, facultyCount: 12, labsCount: 4,
    passRate: 88, avgAttendance: 84, establishedYear: 1982,
    totalCourses: 26, description: "Covers thermal, manufacturing, and design engineering.",
  },
  {
    code: "DSAI", name: "Data Science & Artificial Intelligence",
    hodName: "Dr. Neha Gupta", color: "#7b1fa2",
    studentsCount: 120, facultyCount: 10, labsCount: 3,
    passRate: 96, avgAttendance: 91, establishedYear: 2018,
    totalCourses: 22, description: "Cutting-edge AI, ML and data analytics curriculum.",
  },
  {
    code: "MBA", name: "Master of Business Administration",
    hodName: "Dr. Suresh Pillai", color: "#c62828",
    studentsCount: 90, facultyCount: 8, labsCount: 1,
    passRate: 92, avgAttendance: 87, establishedYear: 1995,
    totalCourses: 20, description: "Management and entrepreneurship focused programme.",
  },
];

const users = [
  {
    name: "Dr. Arthur Pendelton", email: "admin@university.edu",
    password: "Admin@123", role: "Admin",
    department: "Central Administration", phone: "9000000001",
  },
  {
    name: "Dr. Priya Sharma", email: "hod.cse@university.edu",
    password: "Hod@1234", role: "HOD",
    department: "Computer Science & Engineering", phone: "9000000002",
  },
  {
    name: "Dr. Ravi Kumar", email: "hod.ece@university.edu",
    password: "Hod@1234", role: "HOD",
    department: "Electronics & Communication Engineering", phone: "9000000003",
  },
  {
    name: "Prof. Meena Iyer", email: "faculty.cse1@university.edu",
    password: "Faculty@123", role: "Faculty",
    department: "Computer Science & Engineering", phone: "9000000004",
  },
  {
    name: "Prof. Arun Menon", email: "faculty.cse2@university.edu",
    password: "Faculty@123", role: "Faculty",
    department: "Computer Science & Engineering", phone: "9000000005",
  },
  {
    name: "Rahul Verma", email: "student.cs001@university.edu",
    password: "Student@123", role: "Student",
    department: "Computer Science & Engineering", phone: "9000000006",
  },
  {
    name: "Sneha Reddy", email: "student.cs002@university.edu",
    password: "Student@123", role: "Student",
    department: "Computer Science & Engineering", phone: "9000000007",
  },
];

const faculty = [
  {
    empId: "FAC001", name: "Prof. Meena Iyer",
    email: "faculty.cse1@university.edu", phone: "9100000001",
    department: "Computer Science & Engineering", deptCode: "CSE",
    designation: "Associate Professor", experience: 12,
    qualification: "Ph.D. Computer Science", joiningDate: "2012-07-15",
    subjects: ["Data Structures", "Algorithms"], publications: 15, attendance: 95, status: "Active",
  },
  {
    empId: "FAC002", name: "Prof. Arun Menon",
    email: "faculty.cse2@university.edu", phone: "9100000002",
    department: "Computer Science & Engineering", deptCode: "CSE",
    designation: "Assistant Professor", experience: 7,
    qualification: "M.Tech Computer Science", joiningDate: "2017-08-01",
    subjects: ["Operating Systems", "Computer Networks"], publications: 6, attendance: 92, status: "Active",
  },
  {
    empId: "FAC003", name: "Prof. Lakshmi Devi",
    email: "faculty.ece1@university.edu", phone: "9100000003",
    department: "Electronics & Communication Engineering", deptCode: "ECE",
    designation: "Professor", experience: 18,
    qualification: "Ph.D. Electronics", joiningDate: "2006-06-10",
    subjects: ["Digital Electronics", "VLSI Design"], publications: 28, attendance: 97, status: "Active",
  },
  {
    empId: "FAC004", name: "Prof. Kiran Patil",
    email: "faculty.mech1@university.edu", phone: "9100000004",
    department: "Mechanical Engineering", deptCode: "MECH",
    designation: "Assistant Professor", experience: 5,
    qualification: "M.Tech Mechanical Engineering", joiningDate: "2019-07-20",
    subjects: ["Thermodynamics", "Fluid Mechanics"], publications: 3, attendance: 88, status: "Active",
  },
  {
    empId: "FAC005", name: "Dr. Kavya Nair",
    email: "faculty.dsai1@university.edu", phone: "9100000005",
    department: "Data Science & Artificial Intelligence", deptCode: "DSAI",
    designation: "Associate Professor", experience: 9,
    qualification: "Ph.D. Machine Learning", joiningDate: "2015-01-10",
    subjects: ["Machine Learning", "Deep Learning"], publications: 22, attendance: 96, status: "Active",
  },
];

const students = [
  {
    rollNumber: "CS2021001", name: "Rahul Verma",
    email: "student.cs001@university.edu", phone: "9200000001",
    department: "Computer Science & Engineering", deptCode: "CSE",
    year: "4th Year", semester: "7", section: "A",
    cgpa: 8.7, attendance: 91, feeStatus: "Paid",
    status: "Active", admissionYear: 2021, creditsCompleted: 168,
    dob: "2003-04-12", guardian: "Mr. Ramesh Verma", guardianPhone: "9200000100",
    address: "12, MG Road, Bangalore - 560001",
  },
  {
    rollNumber: "CS2021002", name: "Sneha Reddy",
    email: "student.cs002@university.edu", phone: "9200000002",
    department: "Computer Science & Engineering", deptCode: "CSE",
    year: "4th Year", semester: "7", section: "A",
    cgpa: 9.1, attendance: 95, feeStatus: "Paid",
    status: "Active", admissionYear: 2021, creditsCompleted: 172,
    dob: "2003-08-22", guardian: "Mrs. Sunita Reddy", guardianPhone: "9200000101",
    address: "45, Jubilee Hills, Hyderabad - 500033",
  },
  {
    rollNumber: "CS2022001", name: "Arjun Patel",
    email: "student.cs003@university.edu", phone: "9200000003",
    department: "Computer Science & Engineering", deptCode: "CSE",
    year: "3rd Year", semester: "5", section: "B",
    cgpa: 7.8, attendance: 83, feeStatus: "Pending",
    status: "Active", admissionYear: 2022, creditsCompleted: 120,
    dob: "2004-02-18", guardian: "Mr. Suresh Patel", guardianPhone: "9200000102",
    address: "78, Satellite Road, Ahmedabad - 380015",
  },
  {
    rollNumber: "EC2021001", name: "Divya Krishnan",
    email: "student.ec001@university.edu", phone: "9200000004",
    department: "Electronics & Communication Engineering", deptCode: "ECE",
    year: "4th Year", semester: "7", section: "A",
    cgpa: 8.3, attendance: 88, feeStatus: "Paid",
    status: "Active", admissionYear: 2021, creditsCompleted: 160,
    dob: "2003-11-05", guardian: "Mr. Krishnan", guardianPhone: "9200000103",
    address: "34, Anna Nagar, Chennai - 600040",
  },
  {
    rollNumber: "DS2023001", name: "Mohammed Farhan",
    email: "student.ds001@university.edu", phone: "9200000005",
    department: "Data Science & Artificial Intelligence", deptCode: "DSAI",
    year: "2nd Year", semester: "3", section: "A",
    cgpa: 9.4, attendance: 97, feeStatus: "Paid",
    status: "Active", admissionYear: 2023, creditsCompleted: 60,
    dob: "2005-07-30", guardian: "Mr. Farhan Sr.", guardianPhone: "9200000104",
    address: "23, Banjara Hills, Hyderabad - 500034",
  },
];

const subjects = [
  {
    code: "CS301", name: "Data Structures",
    department: "Computer Science & Engineering", deptCode: "CSE",
    facultyName: "Prof. Meena Iyer", credits: 4,
    semester: "3", type: "Theory", totalHours: 60,
    attendance: 88, syllabusProgress: 75,
  },
  {
    code: "CS302", name: "Algorithms",
    department: "Computer Science & Engineering", deptCode: "CSE",
    facultyName: "Prof. Meena Iyer", credits: 4,
    semester: "3", type: "Theory", totalHours: 60,
    attendance: 85, syllabusProgress: 70,
  },
  {
    code: "CS401", name: "Operating Systems",
    department: "Computer Science & Engineering", deptCode: "CSE",
    facultyName: "Prof. Arun Menon", credits: 3,
    semester: "4", type: "Theory", totalHours: 45,
    attendance: 90, syllabusProgress: 80,
  },
  {
    code: "CS402", name: "Computer Networks",
    department: "Computer Science & Engineering", deptCode: "CSE",
    facultyName: "Prof. Arun Menon", credits: 3,
    semester: "4", type: "Theory", totalHours: 45,
    attendance: 87, syllabusProgress: 65,
  },
  {
    code: "EC301", name: "Digital Electronics",
    department: "Electronics & Communication Engineering", deptCode: "ECE",
    facultyName: "Prof. Lakshmi Devi", credits: 4,
    semester: "3", type: "Theory", totalHours: 60,
    attendance: 91, syllabusProgress: 82,
  },
  {
    code: "DS301", name: "Machine Learning",
    department: "Data Science & Artificial Intelligence", deptCode: "DSAI",
    facultyName: "Dr. Kavya Nair", credits: 4,
    semester: "3", type: "Theory", totalHours: 60,
    attendance: 94, syllabusProgress: 78,
  },
];

const notifications = [
  {
    title: "Semester Exam Schedule Released",
    message: "The end-semester examination schedule for odd semester 2024-25 has been published. Check the portal.",
    type: "info", targetRole: "All", read: false,
  },
  {
    title: "Fee Payment Deadline",
    message: "Last date for semester fee payment is 30th August 2024. Late fees will be applicable after the deadline.",
    type: "warning", targetRole: "Student", read: false,
  },
  {
    title: "Faculty Development Programme",
    message: "A three-day FDP on AI & ML Applications is scheduled from 15-17 September 2024.",
    type: "info", targetRole: "Faculty", read: false,
  },
  {
    title: "HOD Meeting Rescheduled",
    message: "The monthly HOD meeting has been moved to 5th August 2024 at 10:00 AM in the Conference Hall.",
    type: "alert", targetRole: "HOD", read: false,
  },
  {
    title: "New Lab Equipment Installed",
    message: "CSE department has received new GPU servers for the AI/ML lab. Booking available from next week.",
    type: "success", targetRole: "All", read: false,
  },
];

const seed = async () => {
  try {
    let connected = false;
    const primaryUrl = process.env.MONGO_URL;
    const fallbackUrl = process.env.MONGO_LOCAL_URL || "mongodb://127.0.0.1:27017/cms_db";

    if (primaryUrl) {
      try {
        await mongoose.connect(primaryUrl, { serverSelectionTimeoutMS: 4000 });
        console.log("Connected to primary MongoDB for seeding...");
        connected = true;
      } catch (err) {
        console.warn("Primary MongoDB connection failed. Trying local fallback database...");
      }
    }

    if (!connected) {
      await mongoose.connect(fallbackUrl, { serverSelectionTimeoutMS: 5000 });
      console.log("Connected to local MongoDB for seeding...");
    }

    // Default to clearing data before seed to avoid duplicate key errors
    console.log("Clearing existing data...");
    await Promise.all([
      User.deleteMany({}),
      Department.deleteMany({}),
      Student.deleteMany({}),
      Faculty.deleteMany({}),
      Subject.deleteMany({}),
      Notification.deleteMany({}),
    ]);
    console.log("Existing data cleared.");

    // Departments
    const createdDepts = await Department.insertMany(departments);
    console.log(`✓ ${createdDepts.length} departments seeded`);

    // Users (passwords auto-hashed by pre-save hook)
    const createdUsers = [];
    for (const u of users) {
      const exists = await User.findOne({ email: u.email });
      if (!exists) {
        const user = await User.create(u);
        createdUsers.push(user);
      }
    }
    console.log(`✓ ${createdUsers.length} users seeded`);

    // Faculty
    const createdFaculty = await Faculty.insertMany(faculty);
    console.log(`✓ ${createdFaculty.length} faculty seeded`);

    // Students
    const createdStudents = await Student.insertMany(students);
    console.log(`✓ ${createdStudents.length} students seeded`);

    // Subjects — link faculty IDs where possible
    const subjectsWithFaculty = await Promise.all(
      subjects.map(async (subj) => {
        const f = await Faculty.findOne({ name: subj.facultyName });
        return { ...subj, facultyId: f ? f._id : null };
      })
    );
    const createdSubjects = await Subject.insertMany(subjectsWithFaculty);
    console.log(`✓ ${createdSubjects.length} subjects seeded`);

    // Notifications
    const createdNotifs = await Notification.insertMany(notifications);
    console.log(`✓ ${createdNotifs.length} notifications seeded`);

    console.log("\n✅ Seeding complete!");
    console.log("\nDefault login credentials:");
    console.log("  Admin   → admin@university.edu     / Admin@123");
    console.log("  HOD     → hod.cse@university.edu   / Hod@1234");
    console.log("  Faculty → faculty.cse1@university.edu / Faculty@123");
    console.log("  Student → student.cs001@university.edu / Student@123");

    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exit(1);
  }
};

seed();
