const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");
const { ATTENDANCE_STATUS } = require("../config/constants");

const attendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: [true, "Student ID is required"],
    },
    studentName: { type: String, default: "" },
    rollNumber: { type: String, default: "" },
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Subject ID is required"],
    },
    subjectName: { type: String, default: "" },
    subjectCode: { type: String, default: "" },
    facultyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Faculty",
      default: null,
    },
    facultyName: { type: String, default: "" },
    department: { type: String, default: "" },
    deptCode: { type: String, default: "" },
    date: {
      type: Date,
      required: [true, "Date is required"],
    },
    status: {
      type: String,
      enum: Object.values(ATTENDANCE_STATUS),
      required: [true, "Status is required"],
    },
    remarks: { type: String, default: "" },
    semester: { type: String, default: "" },
    section: { type: String, default: "" },
    month: { type: String, default: "" }, // e.g. "Jan", "Feb" — for chart grouping
    year: { type: Number, default: new Date().getFullYear() },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

attendanceSchema.index({ studentId: 1, date: 1 });
attendanceSchema.index({ subjectId: 1, date: 1 });
attendanceSchema.index({ department: 1, date: 1 });
attendanceSchema.index({ date: 1 });

attendanceSchema.plugin(mongoosePaginate);

module.exports = mongoose.model("Attendance", attendanceSchema);
