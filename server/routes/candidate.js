const express = require("express");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const { protect, requireRole } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

router.use(protect, requireRole("candidate"));

// @route  PUT /api/candidate/profile
router.put(
  "/profile",
  asyncHandler(async (req, res) => {
    const { name, headline, skills, location, bio } = req.body;
    const user = await User.findById(req.user._id);

    if (name) user.name = name;
    if (headline !== undefined) user.headline = headline;
    if (location !== undefined) user.location = location;
    if (bio !== undefined) user.bio = bio;
    if (skills !== undefined) {
      user.skills = Array.isArray(skills)
        ? skills
        : String(skills)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
    }

    await user.save();
    res.json({ user: user.toSafeObject() });
  })
);

// @route  POST /api/candidate/resume - upload/replace a standalone profile resume
router.post(
  "/resume",
  upload.single("resume"),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(400);
      throw new Error("No resume file uploaded");
    }
    const user = await User.findById(req.user._id);
    user.resumeUrl = `/uploads/${req.file.filename}`;
    user.resumeOriginalName = req.file.originalname;
    await user.save();
    res.json({ user: user.toSafeObject() });
  })
);

module.exports = router;
