const express = require("express");
const { body, param } = require("express-validator");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const {
  getConversations,
  getUnreadCount,
  getConversation,
  sendMessage,
  markConversationRead,
} = require("../controllers/messageController");

const router = express.Router();

const userIdParam = param("userId").isMongoId().withMessage("Invalid member id.");

// /api/messages (members and the admin, once logged in)
router.use(protect);

// Fixed paths first, so they aren't read as a :userId
router.get("/conversations", getConversations);
router.get("/unread-count", getUnreadCount);

router.post(
  "/",
  body("toId").isMongoId().withMessage("Choose a valid member to message."),
  body("text")
    .isString()
    .withMessage("Write a message first.")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Write a message first.")
    .bail()
    .isLength({ max: 1000 })
    .withMessage("Messages can be at most 1000 characters."),
  validate,
  sendMessage
);

router.get("/:userId", userIdParam, validate, getConversation);
router.patch("/:userId/read", userIdParam, validate, markConversationRead);

module.exports = router;