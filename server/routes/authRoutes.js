const express = require("express");
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");

const router = express.Router();

// Reusable checks

const emailCheck = body("email").trim().isEmail().withMessage("Please enter a valid email address.");
const passwordCheck = body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters.");
const confirmCheck = body("confirmPassword")
  .custom((value, { req }) => value === req.body.password)
  .withMessage("Passwords do not match.");

// Public routes

router.post(
  "/register",
  [body("name").trim().notEmpty().withMessage("Please enter your name."), emailCheck, passwordCheck, confirmCheck],
  validate,
  register
);
router.post("/login", [emailCheck, body("password").notEmpty().withMessage("Please enter your password.")], validate, login);
router.post("/forgot-password", [emailCheck], validate, forgotPassword);
router.post(
  "/reset-password",
  [body("token").notEmpty().withMessage("Reset token is missing."), passwordCheck, confirmCheck],
  validate,
  resetPassword
);

// Protected route: needs a valid token
router.get("/me", protect, getMe);

module.exports = router;