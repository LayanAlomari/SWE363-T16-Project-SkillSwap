const mongoose = require("mongoose");
const Notification = require("../models/Notification");
const User = require("../models/User");

async function createNotification(userId, title, description = "", link = "", options = {}) {
  try {
    if (!userId || !mongoose.isValidObjectId(userId)) {
      throw new Error("createNotification: a valid userId is required.");
    }
    if (typeof title !== "string" || !title.trim()) {
      throw new Error("createNotification: a title is required.");
    }

    const [notification] = await Notification.create(
      [{ userId, title, description, link }],
      options.session ? { session: options.session } : {}
    );
    return notification;
  } catch (err) {
    if (options.throwOnError) throw err;
    console.error("[createNotification]", err.message);
    return null;
  }
}