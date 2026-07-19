const express = require("express");
const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const sendEmail = require("../utils/sendEmail");

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });

// @route  POST /api/auth/register
router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { name, email, password, role, companyName } = req.body;

    if (!name || !email || !password || !role) {
      res.status(400);
      throw new Error("Please fill in all required fields");
    }
    if (!["employer", "candidate"].includes(role)) {
      res.status(400);
      throw new Error("Role must be 'employer' or 'candidate'");
    }
    if (role === "employer" && !companyName) {
      res.status(400);
      throw new Error("Company name is required for employer accounts");
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(400);
      throw new Error("An account with this email already exists");
    }

    const user = await User.create({ name, email, password, role, companyName });

    sendEmail({
      to: user.email,
      subject: "Welcome to JobBoard",
      html: `<p>Hi ${user.name},</p><p>Your ${role} account has been created successfully. Start exploring JobBoard today!</p>`,
    });

    res.status(201).json({
      user: user.toSafeObject(),
      token: generateToken(user._id),
    });
  })
);

// @route  POST /api/auth/login
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });

    if (user && (await user.matchPassword(password))) {
      res.json({
        user: user.toSafeObject(),
        token: generateToken(user._id),
      });
    } else {
      res.status(401);
      throw new Error("Invalid email or password");
    }
  })
);

// @route  GET /api/auth/me
router.get(
  "/me",
  protect,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user });
  })
);

module.exports = router;
