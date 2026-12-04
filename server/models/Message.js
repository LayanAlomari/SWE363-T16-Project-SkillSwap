const mongoose = require("mongoose");

// A chat message between two members.
// A conversation is all the messages between the same two users (fromId / toId),
// the same as src/data/messages.js. "read" = whether the receiver (toId) has opened it.
const messageSchema = new mongoose.Schema(
  {
    fromId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Sender is required."],
    },
    toId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Receiver is required."],
    },
    text: {
      type: String,
      required: [true, "Write a message first."],
      trim: true,
      minlength: [1, "Write a message first."],
      maxlength: [1000, "Messages can be at most 1000 characters."],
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
        ret.sentAt = ret.createdAt; // the front end calls this sentAt
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Members can't message themselves
messageSchema.pre("validate", function () {
  if (this.fromId && this.toId && this.fromId.equals(this.toId)) {
    this.invalidate("toId", "You can't message yourself.");
  }
});

// Loading one conversation, and counting a member's unread messages
messageSchema.index({ fromId: 1, toId: 1, createdAt: -1 });
messageSchema.index({ toId: 1, read: 1 });

module.exports = mongoose.models.Message || mongoose.model("Message", messageSchema);