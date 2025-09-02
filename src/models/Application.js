const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    role: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["Awaiting", "Processing", "Next Stage", "Rejected"],
      default: "Awaiting",
    },
    company: { type: String, required: true, trim: true }, // plain string now
    location: { type: String, trim: true },
    salary: { type: Number },
    notes: { type: String, trim: true },
    dateApplied: { type: Date, default: Date.now }, // track application date
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
