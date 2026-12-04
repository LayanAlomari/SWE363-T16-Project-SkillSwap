const mongoose = require("mongoose");
const { matchedData } = require("express-validator");
const Message = require("../models/Message");
const User = require("../models/User");

// Every reply is { success, data, message }
const send = (res, status, data, message) => res.status(status).json({ success: status < 400, data, message });
// Passes errors from async handlers to the shared error handler
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const MAX_MESSAGES = 200; // newest messages loaded per conversation
const OTHER_USER_FIELDS = "name status role";

// The logged-in user's id as an ObjectId (needed inside aggregate pipelines)
const myId = (req) => new mongoose.Types.ObjectId(String(req.user._id ?? req.user.id));
const isActive = (user) => user?.status === "Active";

// GET /api/messages/conversations
// My conversations, newest first: [{ otherId, user, last, unread, canMessage }]
exports.getConversations = asyncHandler(async (req, res) => {
  const me = myId(req);

  const groups = await Message.aggregate([
    { $match: { $or: [{ fromId: me }, { toId: me }] } },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: { $cond: [{ $eq: ["$fromId", me] }, "$toId", "$fromId"] }, // the other member
        last: { $first: "$$ROOT" },
        unread: { $sum: { $cond: [{ $and: [{ $eq: ["$toId", me] }, { $eq: ["$read", false] }] }, 1, 0] } },
      },
    },
    { $sort: { "last.createdAt": -1 } },
  ]);

  const users = await User.find({ _id: { $in: groups.map((g) => g._id) } }).select(OTHER_USER_FIELDS);
  const userById = new Map(users.map((u) => [String(u._id), u]));

  const conversations = groups.map((g) => {
    const user = userById.get(String(g._id)) || null;
    return {
      otherId: g._id,
      user,
      last: {
        id: g.last._id,
        fromId: g.last.fromId,
        toId: g.last.toId,
        text: g.last.text,
        read: g.last.read,
        sentAt: g.last.createdAt,
      },
      unread: g.unread,
      canMessage: isActive(req.user) && isActive(user),
    };
  });

  return send(res, 200, { conversations }, "Conversations loaded.");
});

// GET /api/messages/unread-count
// Number for the red badge next to "Messages".
exports.getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Message.countDocuments({ toId: myId(req), read: false });
  return send(res, 200, { count }, "Unread messages counted.");
});

// GET /api/messages/:userId
// The conversation with one member, oldest first. Works for a new chat (no messages yet).
exports.getConversation = asyncHandler(async (req, res) => {
  const { userId } = matchedData(req, { locations: ["params"] });
  const me = myId(req);
  if (me.equals(userId)) return send(res, 400, null, "You can't message yourself.");

  const other = await User.findById(userId).select(OTHER_USER_FIELDS);
  if (!other) return send(res, 404, null, "Member not found.");

  const newestFirst = await Message.find({
    $or: [
      { fromId: me, toId: other._id },
      { fromId: other._id, toId: me },
    ],
  })
    .sort({ createdAt: -1 })
    .limit(MAX_MESSAGES);

  return send(
    res,
    200,
    { user: other, messages: newestFirst.reverse(), canMessage: isActive(req.user) && isActive(other) },
    "Conversation loaded."
  );
});

// POST /api/messages   body: { toId, text }
// Only active members can message each other, and nobody can message themselves.
exports.sendMessage = asyncHandler(async (req, res) => {
  const { toId, text } = matchedData(req, { locations: ["body"] });
  const me = myId(req);

  if (me.equals(toId)) return send(res, 400, null, "You can't message yourself.");
  if (!isActive(req.user)) return send(res, 403, null, "Your account isn't active, so you can't send messages.");

  const receiver = await User.findById(toId).select(OTHER_USER_FIELDS);
  if (!receiver) return send(res, 404, null, "Member not found.");
  if (!isActive(receiver)) return send(res, 403, null, "This member's account isn't active.");

  const message = await Message.create({ fromId: me, toId: receiver._id, text });
  return send(res, 201, { message }, "Message sent.");
});

// PATCH /api/messages/:userId/read
// Opening a conversation marks the messages I RECEIVED from that member as read.
exports.markConversationRead = asyncHandler(async (req, res) => {
  const { userId } = matchedData(req, { locations: ["params"] });
  const me = myId(req);
  if (me.equals(userId)) return send(res, 400, null, "You can't message yourself.");

  const result = await Message.updateMany({ fromId: userId, toId: me, read: false }, { $set: { read: true } });
  return send(res, 200, { updated: result.modifiedCount }, "Conversation marked as read.");
});