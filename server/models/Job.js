const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    employer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    companyName: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    responsibilities: { type: String },
    requirements: { type: String },
    category: { type: String, required: true, trim: true }, // e.g. Engineering, Design, Sales
    jobType: {
      type: String,
      enum: ["Full-time", "Part-time", "Contract", "Internship", "Remote"],
      required: true,
    },
    location: { type: String, required: true, trim: true },
    salaryMin: { type: Number },
    salaryMax: { type: Number },
    currency: { type: String, default: "USD" },
    status: { type: String, enum: ["open", "closed"], default: "open" },
    applicantCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Text index for keyword search across title/description/company
jobSchema.index({ title: "text", description: "text", companyName: "text", category: "text" });

module.exports = mongoose.model("Job", jobSchema);
