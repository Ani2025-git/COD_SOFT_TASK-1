const express = require("express");
const asyncHandler = require("express-async-handler");
const Application = require("../models/Application");
const Job = require("../models/Job");
const { protect, requireRole } = require("../middleware/auth");
const upload = require("../middleware/upload");
const sendEmail = require("../utils/sendEmail");

const router = express.Router();

// @route  POST /api/applications/:jobId  (candidate only)
router.post(
  "/:jobId",
  protect,
  requireRole("candidate"),
  upload.single("resume"),
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.jobId);
    if (!job || job.status !== "open") {
      res.status(404);
      throw new Error("This job is not available for applications");
    }

    const existing = await Application.findOne({ job: job._id, candidate: req.user._id });
    if (existing) {
      res.status(400);
      throw new Error("You have already applied to this job");
    }

    const { fullName, email, phone, coverLetter } = req.body;
    if (!fullName || !email) {
      res.status(400);
      throw new Error("Full name and email are required");
    }
    if (!req.file) {
      res.status(400);
      throw new Error("A resume file (PDF/DOC/DOCX) is required");
    }

    const application = await Application.create({
      job: job._id,
      candidate: req.user._id,
      employer: job.employer,
      fullName,
      email,
      phone,
      coverLetter,
      resumeUrl: `/uploads/${req.file.filename}`,
      resumeOriginalName: req.file.originalname,
    });

    job.applicantCount += 1;
    await job.save();

    sendEmail({
      to: email,
      subject: `Application received: ${job.title}`,
      html: `<p>Hi ${fullName},</p><p>We've received your application for <strong>${job.title}</strong> at ${job.companyName}. The employer will review it and update your application status — you can track it anytime from your Candidate Dashboard.</p>`,
    });

    res.status(201).json({ application });
  })
);

// @route  GET /api/applications/mine  (candidate only) - my applications
router.get(
  "/mine",
  protect,
  requireRole("candidate"),
  asyncHandler(async (req, res) => {
    const applications = await Application.find({ candidate: req.user._id })
      .populate("job", "title companyName location jobType status")
      .sort({ createdAt: -1 });
    res.json({ applications });
  })
);

// @route  GET /api/applications/job/:jobId  (employer only, must own job) - applicants for a job
router.get(
  "/job/:jobId",
  protect,
  requireRole("employer"),
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }
    if (job.employer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("You can only view applicants for your own job postings");
    }
    const applications = await Application.find({ job: job._id }).sort({ createdAt: -1 });
    res.json({ applications, job });
  })
);

// @route  PUT /api/applications/:id/status  (employer only, must own job)
router.put(
  "/:id/status",
  protect,
  requireRole("employer"),
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    const validStatuses = ["submitted", "under_review", "interview", "rejected", "hired"];
    if (!validStatuses.includes(status)) {
      res.status(400);
      throw new Error("Invalid status value");
    }

    const application = await Application.findById(req.params.id).populate("job", "title companyName");
    if (!application) {
      res.status(404);
      throw new Error("Application not found");
    }
    if (application.employer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("You can only update applications for your own job postings");
    }

    application.status = status;
    await application.save();

    const statusLabels = {
      submitted: "Submitted",
      under_review: "Under Review",
      interview: "Interview",
      rejected: "Not Selected",
      hired: "Hired",
    };

    sendEmail({
      to: application.email,
      subject: `Application update: ${application.job.title}`,
      html: `<p>Hi ${application.fullName},</p><p>Your application status for <strong>${application.job.title}</strong> at ${application.job.companyName} has been updated to: <strong>${statusLabels[status]}</strong>.</p>`,
    });

    res.json({ application });
  })
);

module.exports = router;
