const express = require("express");
const { body, param } = require("express-validator");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  listServices,
  getMyServices,
  getService,
  createService,
  updateService,
  deleteService,
} = require("../controllers/serviceController");

const router = express.Router();

// Checks for adding and editing a service (same rules as the front-end form)
const serviceRules = [
  body("title").trim().isLength({ min: 3, max: 60 }).withMessage("The title must be 3 to 60 characters."),
  body("category").trim().notEmpty().withMessage("Please choose a category."),
  body("durationHours").isInt({ min: 1, max: 8 }).withMessage("Session length must be 1 to 8 hours.").toInt(),
  body("description").trim().isLength({ min: 20, max: 300 }).withMessage("The description must be 20 to 300 characters."),
];
const idRule = param("id").isMongoId().withMessage("Invalid service ID.");

// Public
router.get("/", listServices);

// Logged in ("/mine" comes before "/:id" so it isn't read as an ID)
router.get("/mine", protect, getMyServices);

router.get("/:id", idRule, validate, getService);
router.post("/", protect, serviceRules, validate, createService);
router.put("/:id", protect, idRule, serviceRules, validate, updateService);
router.delete("/:id", protect, idRule, validate, deleteService);

module.exports = router;