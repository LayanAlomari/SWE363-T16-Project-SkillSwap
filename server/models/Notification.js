const mongoose = require("mongoose");

// A notification for one user. Created with utils/createNotification.js.
// link = the front-end page that opens when it is clicked, e.g. "/requests?tab=sent".
const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "A notification must belong to a user."],
    },
    title: {
      type: String,
      required: [true, "Notification title is required."],
      trim: true,
      maxlength: [100, "Notification title can be at most 100 characters."],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Notification description can be at most 500 characters."],
    },
    link: {
      type: String,
      trim: true,
      default: "",
      match: [/^(\/\S*)?$/, "Notification link must be a page path that starts with /."],
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        ret.id = ret._id;
        ret.date = ret.createdAt; // the front end calls this date
        delete ret.__v;
        return ret;
      },
    },
  }
);
// A user's notifications, newest first
notificationSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.models.Notification || mongoose.model("Notification", notificationSchema);