const express = require("express");
const { body, query } = require("express-validator");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { addReview, listReviews } = require("../controllers/reviewController");

const router = express.Router();

// Checks for a new review
const reviewRules = [
  body("requestId").isMongoId().withMessage("Invalid request ID."),
  body("stars").isInt({ min: 1, max: 5 }).withMessage("Please choose a rating from 1 to 5 stars.").toInt(),
  body("comment").optional().trim().isLength({ max: 300 }).withMessage("The comment can be at most 300 characters."),
];

// Public: Service Details shows them
router.get("/", query("serviceId").isMongoId().withMessage("Invalid service ID."), validate, listReviews);

// Logged in: the student of a completed session
router.post("/", protect, reviewRules, validate, addReview);

module.exports = router;