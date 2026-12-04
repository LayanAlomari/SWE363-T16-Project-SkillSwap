const express = require("express");
const { param, query } = require("express-validator");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const {
  listNotifications,
  getUnreadCount,
  markAllRead,
  markRead,
  deleteNotification,
} = require("../controllers/notificationController");

const router = express.Router();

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