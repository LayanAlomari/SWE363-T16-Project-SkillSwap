const mongoose = require("mongoose");

// A rating a student gives after a completed session (one per request)
const reviewSchema = new mongoose.Schema(
  {
    requestId: { type: mongoose.Schema.Types.ObjectId, ref: "Request", required: true, unique: true },
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    providerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    stars: { type: Number, required: true, min: 1, max: 5, validate: Number.isInteger },
    comment: { type: String, trim: true, maxlength: 300, default: "" },
  },
  { timestamps: true }
);

// A service's reviews, newest first
reviewSchema.index({ serviceId: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);