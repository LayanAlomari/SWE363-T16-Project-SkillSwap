const express = require("express");
const { body, param, query } = require("express-validator");
const validate = require("../middleware/validate");
const { protect, adminOnly } = require("../middleware/auth");
const {
  listUsers,
  getUser,
  updateUserStatus,
  adjustBalance,
  listRequests,
  getStats,
  getSettings,
  updateSettings,
} = require("../controllers/adminController");

const router = express.Router();

const userIdParam = param("id").isMongoId().withMessage("Invalid user id.");

// /api/admin

// Public: the credit rules are shown on Register, My Services and Wallet
router.get("/settings", getSettings);

// Everything below needs a logged-in admin
router.use(protect, adminOnly);

router.get("/stats", getStats);

router.get(
  "/requests",
  query("status")
    .optional()
    .isIn(["Pending", "Accepted", "Awaiting confirmation", "Completed", "Rejected", "Cancelled"])
    .withMessage("Invalid status."),
  validate,
  listRequests
);

router.get(
  "/users",
  query("search").optional().isString().trim().isLength({ max: 100 }).withMessage("Search can be at most 100 characters."),
  query("status").optional().isIn(["Active", "Suspended"]).withMessage('Status must be "Active" or "Suspended".'),
  validate,
  listUsers
);

router.get("/users/:id", userIdParam, validate, getUser);

router.patch(
  "/users/:id/status",
  userIdParam,
  body("status").isIn(["Active", "Suspended"]).withMessage('Status must be "Active" or "Suspended".'),
  validate,
  updateUserStatus
);

router.patch(
  "/users/:id/balance",
  userIdParam,
  body("amount")
    .isInt({ min: -1000, max: 1000 })
    .withMessage("Enter a whole number of credits between -1000 and 1000.")
    .bail()
    .toInt()
    .custom((value) => value !== 0)
    .withMessage("Amount can't be 0."),
  body("reason")
    .isString()
    .withMessage("Please provide a reason.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Please provide a reason.")
    .bail()
    .isLength({ max: 200 })
    .withMessage("Reason can be at most 200 characters."),
  validate,
  adjustBalance
);

router.put(
  "/settings",
  body("welcomeCredits").isInt({ min: 0, max: 100 }).withMessage("Welcome credits must be a whole number from 0 to 100.").bail().toInt(),
  body("creditsPerHour").isInt({ min: 1, max: 10 }).withMessage("Credits per hour must be a whole number from 1 to 10.").bail().toInt(),
  validate,
  updateSettings
);

module.exports = router;