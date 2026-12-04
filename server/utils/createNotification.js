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
// Adds the same notification for every admin, e.g. when a new member joins:
//   await notifyAdmins("New member", `${user.name} joined Skill Swap.`, "/admin/users");
async function notifyAdmins(title, description = "", link = "", options = {}) {
  try {
    const admins = await User.find({ role: "admin" }).select("_id").lean();
    return await Promise.all(admins.map((admin) => createNotification(admin._id, title, description, link, options)));
  } catch (err) {
    if (options.throwOnError) throw err;
    console.error("[notifyAdmins]", err.message);
    return [];
  }
}

module.exports = createNotification;
module.exports.createNotification = createNotification;
module.exports.notifyAdmins = notifyAdmins;