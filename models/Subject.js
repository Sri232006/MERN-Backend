const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");
const { SUBJECT_TYPES } = require("../config/constants");

const subjectSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "Subject code is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Subject name is required"],
      trim: true,
      maxlength: [150, "Name cannot exceed 150 characters"],
    },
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
    facultyName: { type: String, default: "" },
    facultyAvatar: { type: String, default: "" },
    // Optional reference to Faculty document
    facultyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Faculty",
      default: null,
    },
    credits: { type: Number, default: 3, min: 1, max: 10 },
    semester: { type: String, default: "1" },
    type: {
      type: String,
      enum: Object.values(SUBJECT_TYPES),
      default: SUBJECT_TYPES.THEORY,
    },
    totalHours: { type: Number, default: 60, min: 0 },
    attendance: { type: Number, default: 0, min: 0, max: 100 },
    syllabusProgress: { type: Number, default: 0, min: 0, max: 100 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

subjectSchema.index({ department: 1 });
subjectSchema.index({ deptCode: 1 });
subjectSchema.index({ semester: 1 });
subjectSchema.index({ name: "text", code: "text" });

subjectSchema.plugin(mongoosePaginate);

module.exports = mongoose.model("Subject", subjectSchema);
