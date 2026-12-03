const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Creates a login token that lasts 7 days
const createToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

// Removes the password before sending user data back
const safeUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  status: user.status,
  credits: user.credits,
});

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { fullName, email, password, confirmPassword } = req.body;

    // Validation
    if (!fullName || !email || !password || !confirmPassword) {
      return res.status(400).json({ message: "Please fill in all fields." });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match." });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: "This email address is already registered." });
    }

    // Save the user with a hashed password and 2 starting credits
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ fullName, email, password: hashed, credits: 2 });

    return res.status(201).json({
      message: "Account created successfully! You have received 2 Time Credits.",
      user: safeUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong. Please try again." });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please enter your email and password." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    const correct = user && (await bcrypt.compare(password, user.password));
    if (!correct) {
      return res.status(401).json({ message: "Invalid email or password." });
    }
    if (user.status === "suspended") {
      return res.status(403).json({ message: "Your account has been suspended." });
    }

    return res.status(200).json({
      message: "Login successful! Welcome back to Skill Swap.",
      token: createToken(user),
      user: safeUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong. Please try again." });
  }
};

// GET /api/auth/me (requires protect)
const getMe = async (req, res) => {
  return res.status(200).json({ user: safeUser(req.user) });
};

module.exports = { register, login, getMe };