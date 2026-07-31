const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");
const { STUDENT_STATUS, FEE_STATUS } = require("../config/constants");

const studentSchema = new mongoose.Schema(
  {
    rollNumber: {
      type: String,
      required: [true, "Roll number is required"],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    photo: { type: String, default: "" },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
    },
    deptCode: {
      type: String,
      required: [true, "Department code is required"],
      uppercase: true,
      trim: true,
    },
    year: { type: String, default: "1st Year" },
    semester: { type: String, default: "1" },
    section: { type: String, default: "A" },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    phone: { type: String, default: "" },
    status: {
      type: String,
      enum: Object.values(STUDENT_STATUS),
      default: STUDENT_STATUS.ACTIVE,
    },
    cgpa: { type: Number, default: 0, min: 0, max: 10 },
    attendance: { type: Number, default: 0, min: 0, max: 100 },
    feeStatus: {
      type: String,
      enum: Object.values(FEE_STATUS),
      default: FEE_STATUS.PENDING,
    },
    dob: { type: String, default: "" },
    guardian: { type: String, default: "" },
    guardianPhone: { type: String, default: "" },
    address: { type: String, default: "" },
    admissionYear: { type: Number, default: new Date().getFullYear() },
    creditsCompleted: { type: Number, default: 0, min: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

studentSchema.index({ department: 1 });
studentSchema.index({ deptCode: 1 });
studentSchema.index({ status: 1 });
studentSchema.index({ name: "text", rollNumber: "text", email: "text" });

studentSchema.plugin(mongoosePaginate);

module.exports = mongoose.model("Student", studentSchema);
