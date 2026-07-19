const express = require("express");
const asyncHandler = require("express-async-handler");
const Job = require("../models/Job");
const { protect, requireRole } = require("../middleware/auth");

const router = express.Router();

// @route  GET /api/jobs
// @desc   Search + list open jobs. Query params: q, category, jobType, location, page, limit
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { q, category, jobType, location, page = 1, limit = 10, featured } = req.query;

    const filter = { status: "open" };
    if (q) filter.$text = { $search: q };
    if (category) filter.category = category;
    if (jobType) filter.jobType = jobType;
    if (location) filter.location = { $regex: location, $options: "i" };

    const pageNum = Math.max(parseInt(page), 1);
    const limitNum = featured ? parseInt(limit) : Math.min(parseInt(limit) || 10, 50);
    const skip = (pageNum - 1) * limitNum;

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .sort(q ? { score: { $meta: "textScore" } } : { createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Job.countDocuments(filter),
    ]);

    res.json({
      jobs,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum) || 1,
    });
  })
);

// @route  GET /api/jobs/categories
// @desc   Distinct list of categories, for search filter dropdown
router.get(
  "/categories",
  asyncHandler(async (req, res) => {
    const categories = await Job.distinct("category", { status: "open" });
    res.json({ categories });
  })
);

// @route  GET /api/jobs/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id).populate(
      "employer",
      "companyName companyWebsite companyDescription name"
    );
    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }
    res.json({ job });
  })
);

// @route  POST /api/jobs  (employer only)
router.post(
  "/",
  protect,
  requireRole("employer"),
  asyncHandler(async (req, res) => {
    const {
      title,
      description,
      responsibilities,
      requirements,
      category,
      jobType,
      location,
      salaryMin,
      salaryMax,
      currency,
    } = req.body;

    if (!title || !description || !category || !jobType || !location) {
      res.status(400);
      throw new Error("Please fill in all required job fields");
    }

    const job = await Job.create({
      employer: req.user._id,
      title,
      companyName: req.user.companyName || req.user.name,
      description,
      responsibilities,
      requirements,
      category,
      jobType,
      location,
      salaryMin: salaryMin || undefined,
      salaryMax: salaryMax || undefined,
      currency: currency || "USD",
    });

    res.status(201).json({ job });
  })
);

// @route  PUT /api/jobs/:id  (employer, must own job)
router.put(
  "/:id",
  protect,
  requireRole("employer"),
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }
    if (job.employer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("You can only edit your own job postings");
    }

    const fields = [
      "title",
      "description",
      "responsibilities",
      "requirements",
      "category",
      "jobType",
      "location",
      "salaryMin",
      "salaryMax",
      "currency",
      "status",
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) job[f] = req.body[f];
    });

    await job.save();
    res.json({ job });
  })
);

// @route  DELETE /api/jobs/:id  (employer, must own job)
router.delete(
  "/:id",
  protect,
  requireRole("employer"),
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }
    if (job.employer.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("You can only delete your own job postings");
    }
    await job.deleteOne();
    res.json({ message: "Job deleted" });
  })
);

module.exports = router;
