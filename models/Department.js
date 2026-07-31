const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "Department code is required"],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [10, "Code cannot exceed 10 characters"],
    },
    name: {
      type: String,
      required: [true, "Department name is required"],
      trim: true,
      maxlength: [150, "Name cannot exceed 150 characters"],
    },
    hodName: { type: String, default: "" },
    hodAvatar: { type: String, default: "" },
    studentsCount: { type: Number, default: 0, min: 0 },
    facultyCount: { type: Number, default: 0, min: 0 },
    labsCount: { type: Number, default: 0, min: 0 },
    passRate: { type: Number, default: 0, min: 0, max: 100 },
    avgAttendance: { type: Number, default: 0, min: 0, max: 100 },
    color: { type: String, default: "#1976d2" },
    description: { type: String, default: "" },
    establishedYear: { type: Number, default: 2000 },
    totalCourses: { type: Number, default: 0, min: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

module.exports = mongoose.model("Department", departmentSchema);
