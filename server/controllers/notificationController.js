const { matchedData } = require("express-validator");
const Notification = require("../models/Notification");

// Every reply is { success, data, message }
const send = (res, status, data, message) => res.status(status).json({ success: status < 400, data, message });
// Passes errors from async handlers to the shared error handler
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const DEFAULT_LIMIT = 50;
const myId = (req) => String(req.user._id ?? req.user.id);

// Loads one notification and checks it belongs to the logged-in user.
// Replies 404 / 403 itself and returns null when the caller should stop.
async function findMine(req, res) {
  const { id } = matchedData(req, { locations: ["params"] });
  const notification = await Notification.findById(id);
  if (!notification) {
    send(res, 404, null, "Notification not found.");
    return null;
  }
  if (String(notification.userId) !== myId(req)) {
    send(res, 403, null, "You can only manage your own notifications.");
    return null;
  }
  return notification;
}

// GET /api/notifications?unread=true&limit=50
// My notifications, newest first, plus the unread count for the bell.
exports.listNotifications = asyncHandler(async (req, res) => {
  const { unread, limit = DEFAULT_LIMIT } = matchedData(req, { locations: ["query"] });
  const filter = { userId: myId(req) };
  if (unread === true) filter.read = false;

  const [notifications, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).limit(limit),
    Notification.countDocuments({ userId: myId(req), read: false }),
  ]);

  return send(res, 200, { notifications, unreadCount }, "Notifications loaded.");
});

// GET /api/notifications/unread-count
exports.getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({ userId: myId(req), read: false });
  return send(res, 200, { count }, "Unread notifications counted.");
});

// PATCH /api/notifications/read-all
exports.markAllRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany({ userId: myId(req), read: false }, { $set: { read: true } });
  return send(res, 200, { updated: result.modifiedCount, unreadCount: 0 }, "All notifications marked as read.");
});

// PATCH /api/notifications/:id/read
exports.markRead = asyncHandler(async (req, res) => {
  const notification = await findMine(req, res);
  if (!notification) return;

  if (!notification.read) {
    notification.read = true;
    await notification.save();
  }
  return send(res, 200, { notification }, "Notification marked as read.");
});

// DELETE /api/notifications/:id
exports.deleteNotification = asyncHandler(async (req, res) => {
  const notification = await findMine(req, res);
  if (!notification) return;

  await notification.deleteOne();
  return send(res, 200, { id: notification._id }, "Notification deleted.");
});