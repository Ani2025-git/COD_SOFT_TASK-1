const express = require("express");
const asyncHandler = require("express-async-handler");
const Job = require("../models/Job");
const Application = require("../models/Application");
const User = require("../models/User");
const { protect, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(protect, requireRole("employer"));

// @route  GET /api/employer/jobs - all jobs posted by this employer
router.get(
  "/jobs",
  asyncHandler(async (req, res) => {
    const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 });
    res.json({ jobs });
  })
);

// @route  GET /api/employer/stats - quick dashboard counters
router.get(
  "/stats",
  asyncHandler(async (req, res) => {
    const [openJobs, closedJobs, totalApplications] = await Promise.all([
      Job.countDocuments({ employer: req.user._id, status: "open" }),
      Job.countDocuments({ employer: req.user._id, status: "closed" }),
      Application.countDocuments({ employer: req.user._id }),
    ]);
    res.json({ openJobs, closedJobs, totalApplications });
  })
);

// @route  PUT /api/employer/profile
router.put(
  "/profile",
  asyncHandler(async (req, res) => {
    const { name, companyName, companyWebsite, companyDescription } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (companyName) user.companyName = companyName;
    if (companyWebsite !== undefined) user.companyWebsite = companyWebsite;
    if (companyDescription !== undefined) user.companyDescription = companyDescription;

    await user.save();
    res.json({ user: user.toSafeObject() });
  })
);

module.exports = router;
