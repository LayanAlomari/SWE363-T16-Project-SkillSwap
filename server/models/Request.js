const mongoose = require("mongoose");

// A request from a student (seeker) to a teacher (provider) for one service.
// Credits: held on Accepted, sent to the provider on Completed, returned on Cancelled.
const STATUSES = ["Pending", "Accepted", "Awaiting confirmation", "Completed", "Rejected", "Cancelled"];

const requestSchema = new mongoose.Schema(
  {
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    seekerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    providerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // The price when the request was sent
    credits: { type: Number, required: true, min: 1 },
    status: { type: String, enum: STATUSES, default: "Pending" },

    sessionAt: { type: Date, required: true },
    sessionType: { type: String, enum: ["Online", "In-person"], default: "Online" },
    meetingLink: { type: String, trim: true, default: "" },
    location: { type: String, trim: true, default: "" },
    message: { type: String, trim: true, maxlength: 300, default: "" },

    // When the provider marked it done (used for the 48-hour automatic confirmation)
    markedDoneAt: { type: Date, default: null },
    // The seeker said the session hasn't happened yet
    notYet: { type: Boolean, default: false },
    // The seeker already left a review
    rated: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Fast lookups for "requests I sent" and "requests I received"
requestSchema.index({ seekerId: 1, createdAt: -1 });
requestSchema.index({ providerId: 1, createdAt: -1 });

module.exports = mongoose.model("Request", requestSchema);
module.exports.STATUSES = STATUSES;