const express = require("express");
const { body, param } = require("express-validator");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const { updateMe, getUserProfile } = require("../controllers/userController");

const router = express.Router();

// Update my profile (logged-in user only)
router.put(
  "/me",
  protect,
  [
    body("name").optional().trim().notEmpty().withMessage("Name cannot be empty."),
    body("headline").optional().isString().isLength({ max: 100 }).withMessage("Headline must be under 100 characters."),
    body("bio").optional().isString().isLength({ max: 500 }).withMessage("Bio must be under 500 characters."),
    body("skills").optional().isArray().withMessage("Skills must be a list."),
    body("wantsToLearn").optional().isArray().withMessage("Wants to learn must be a list."),
    body("languages").optional().isArray().withMessage("Languages must be a list."),
    body("availability").optional().isObject().withMessage("Availability must be an object."),
  ],
  validate,
  updateMe
);

// View any member's public profile
router.get("/:id", [param("id").isMongoId().withMessage("Invalid user ID.")], validate, getUserProfile);

module.exports = router;