import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = Router();

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

const isText = (v) => typeof v === "string" && v.trim() !== "";

// POST /api/auth/register
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (![name, email, password].every(isText)) {
    return res
      .status(400)
      .json({ message: "Naam, email aur password zaroori hain" });
  }
  if (password.length < 6) {
    return res
      .status(400)
      .json({ message: "Password kam se kam 6 akshar ka ho" });
  }
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ message: "Valid email daalo" });
  }

  try {
    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res
        .status(409)
        .json({ message: "Is email se account pehle se hai" });
    }

    const user = await User.create({ name, email, password });
    res.status(201).json({ token: signToken(user), user: userResponse(user) });
  } catch (err) {
    res.status(500).json({ message: "Account nahi ban paya" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (![email, password].every(isText)) {
    return res.status(400).json({ message: "Email aur password zaroori hain" });
  }

  try {
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Email ya password galat hai" });
    }

    res.json({ token: signToken(user), user: userResponse(user) });
  } catch (err) {
    res.status(500).json({ message: "Login nahi ho paya" });
  }
});

// GET /api/auth/me  (login zaroori)
router.get("/me", protect, (req, res) => {
  res.json({ user: userResponse(req.user) });
});

export default router;
