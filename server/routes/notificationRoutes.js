const express = require("express");
const { param, query, validationResult } = require("express-validator");
const { protect } = require("../middleware/auth");
const {
  listNotifications,
  getUnreadCount,
  markAllRead,
  markRead,
  deleteNotification,
} = require("../controllers/notificationController");

const router = express.Router();

// Replies 400 with every validation error, in the shared { success, data, message } format
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  const list = errors.array().map((e) => ({ field: e.path, message: e.msg }));
  return res.status(400).json({ success: false, data: { errors: list }, message: list[0].message });
};

const idParam = param("id").isMongoId().withMessage("Invalid notification id.");

// /api/notifications (members and the admin, once logged in; each sees only their own)
router.use(protect);

router.get(
  "/",
  query("unread").optional().isBoolean().withMessage("unread must be true or false.").bail().toBoolean(),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit must be from 1 to 100.").bail().toInt(),
  validate,
  listNotifications
);
router.get("/unread-count", getUnreadCount);
router.patch("/read-all", markAllRead);

router.patch("/:id/read", idParam, validate, markRead);
router.delete("/:id", idParam, validate, deleteNotification);

module.exports = router;