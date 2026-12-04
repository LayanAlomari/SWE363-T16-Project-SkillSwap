const express = require("express");
const { body, param } = require("express-validator");
const validate = require("../middleware/validate");
const { protect, adminOnly } = require("../middleware/auth");
const {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const router = express.Router();

const idParam = param("id").isMongoId().withMessage("Invalid category id.");
const nameBody = body("name")
  .isString()
  .withMessage("Enter a category name.")
  .bail()
  .trim()
  .notEmpty()
  .withMessage("Enter a category name.")
  .bail()
  .isLength({ min: 2, max: 40 })
  .withMessage("Category name must be 2 to 40 characters.");

// /api/categories
router.get("/", listCategories); // public: Browse and the service form need them
router.post("/", protect, adminOnly, nameBody, validate, createCategory);
router.put("/:id", protect, adminOnly, idParam, nameBody, validate, updateCategory);
router.delete("/:id", protect, adminOnly, idParam, validate, deleteCategory);

module.exports = router;