const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");
const { FACULTY_STATUS } = require("../config/constants");

const facultySchema = new mongoose.Schema(
  {
    empId: {
      type: String,
      required: [true, "Employee ID is required"],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Faculty name is required"],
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
    designation: { type: String, default: "Assistant Professor" },
    subjects: { type: [String], default: [] },
    experience: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: Object.values(FACULTY_STATUS),
      default: FACULTY_STATUS.ACTIVE,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    phone: { type: String, default: "" },
    qualification: { type: String, default: "" },
    joiningDate: { type: String, default: "" },
    publications: { type: Number, default: 0, min: 0 },
    attendance: { type: Number, default: 0, min: 0, max: 100 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

facultySchema.index({ department: 1 });
facultySchema.index({ deptCode: 1 });
facultySchema.index({ status: 1 });
facultySchema.index({ name: "text", empId: "text", email: "text" });

facultySchema.plugin(mongoosePaginate);

module.exports = mongoose.model("Faculty", facultySchema);
