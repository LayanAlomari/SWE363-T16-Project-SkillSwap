const crypto = require("crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const addTransaction = require("../utils/addTransaction");
const { httpError } = require("../middleware/auth");

// Input is already checked by express-validator in authRoutes.js.
// Errors are thrown with a statusCode; Express 5 sends them to errorHandler.

// Creates a login token that lasts 7 days
const createToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

// User data without the password
const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  status: user.status,
  credits: user.credits,
  headline: user.headline,
  bio: user.bio,
  skills: user.skills,
  wantsToLearn: user.wantsToLearn,
  languages: user.languages,
  availability: user.availability,
  joined: user.joined,
});

// Starting credits come from the admin Settings (Layan Althagafi): welcomeCredits.
// Falls back to 2 if Settings is not loaded yet.
const getStartingCredits = async () => {
  const Settings = mongoose.models.Settings;
  if (!Settings) return 2;
  const settings = Settings.getSettings ? await Settings.getSettings() : await Settings.findOne();
  return settings?.welcomeCredits ?? 2;
};

// POST /api/auth/register
const register = async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    throw httpError(409, "This email address is already registered.");
  }

  const credits = await getStartingCredits();
  const hashed = await bcrypt.hash(password, 10);

  // Start at 0; the welcome line adds the credits and records them in the wallet history
  let user = await User.create({ name, email, password: hashed, credits: 0 });
  if (credits > 0) {
    ({ user } = await addTransaction({ userId: user._id, type: "welcome", amount: credits, description: "Welcome credits" }));
  }

  res.status(201).json({
    success: true,
    data: { user: safeUser(user) },
    message: `Account created successfully! You have received ${credits} Time Credits.`,
  });
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() });
  const correct = user && (await bcrypt.compare(password, user.password));
  if (!correct) {
    throw httpError(401, "Invalid email or password.");
  }
  if (user.status === "Suspended") {
    throw httpError(403, "Your account has been suspended.");
  }

  res.status(200).json({
    success: true,
    data: { token: createToken(user), user: safeUser(user) },
    message: "Login successful! Welcome back to Skill Swap.",
  });
};

// GET /api/auth/me (requires protect)
const getMe = async (req, res) => {
  res.status(200).json({ success: true, data: { user: safeUser(req.user) }, message: "" });
};

// POST /api/auth/forgot-password
// Prototype: no real email is sent; the reset token is returned so the front end can open the Reset page.
const forgotPassword = async (req, res) => {
  const message = "If an account exists with this email, password reset instructions have been sent.";
  const user = await User.findOne({ email: req.body.email.toLowerCase() });

  if (!user) {
    return res.status(200).json({ success: true, data: null, message });
  }

  const resetToken = crypto.randomBytes(20).toString("hex");
  user.resetToken = resetToken;
  user.resetTokenExpires = Date.now() + 15 * 60 * 1000; // valid for 15 minutes
  await user.save();

  res.status(200).json({ success: true, data: { resetToken }, message });
};

// POST /api/auth/reset-password
const resetPassword = async (req, res) => {
  const { token, password } = req.body;

  const user = await User.findOne({ resetToken: token, resetTokenExpires: { $gt: Date.now() } });
  if (!user) {
    throw httpError(400, "This reset link is invalid or has expired.");
  }

  user.password = await bcrypt.hash(password, 10);
  user.resetToken = undefined;
  user.resetTokenExpires = undefined;
  await user.save();

  res.status(200).json({ success: true, data: null, message: "Your password has been reset successfully." });
};

module.exports = { register, login, getMe, forgotPassword, resetPassword };