const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const RoutineTemplate = require("../models/RoutineTemplate");
const DailyRoutine = require("../models/DailyRoutine");

// GET current user
router.get("/me", auth, async (req, res) => {
  const user = await User.findById(req.userId).select(
    "name email avatarUrl createdAt"
  );
  res.json(user);
});

router.put("/profile", auth, async (req, res) => {
  const { name, avatarUrl } = req.body;

  const update = {};
  if (name) update.name = name;
  if (avatarUrl) update.avatarUrl = avatarUrl;

  const user = await User.findByIdAndUpdate(req.userId, update, {
    new: true,
  }).select("name email avatarUrl createdAt");

  res.json(user);
});

// Register
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!password) {
    return res.status(400).json({ msg: "Password missing" });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(400).json({ msg: "User already exists" });
  }

  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hash });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

  res.json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  });
});

// Login
router.post("/login", async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return res.status(400).json({ msg: "Invalid" });

  const ok = await bcrypt.compare(req.body.password, user.password);
  if (!ok) return res.status(400).json({ msg: "Invalid" });

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
  res.json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
  });
});

// DELETE account
router.delete("/delete-account", auth, async (req, res) => {
  try {
    const userId = req.userId;

    // delete all user-related data
    await RoutineTemplate.deleteMany({ userId });
    await DailyRoutine.deleteMany({ userId });
    await User.findByIdAndDelete(userId);

    res.json({ msg: "Account deleted successfully" });
  } catch (err) {
    console.error("Delete account failed", err);
    res.status(500).json({ msg: "Account deletion failed" });
  }
});

module.exports = router;
