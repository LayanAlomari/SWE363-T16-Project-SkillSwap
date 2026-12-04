const mongoose = require("mongoose");

// A service a member offers to teach.
// credits is set by the server: durationHours × creditsPerHour.
// rating and reviewsCount are not stored; they are calculated from reviews.
const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 60 },
    category: { type: String, required: true, trim: true },
    providerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    durationHours: { type: Number, required: true, min: 1, max: 8, validate: Number.isInteger },
    credits: { type: Number, required: true, min: 1 },
    description: { type: String, required: true, trim: true, minlength: 20, maxlength: 300 },
    // Hidden: the provider is suspended. Deleted: kept so old requests still show it.
    status: { type: String, enum: ["Active", "Hidden", "Deleted"], default: "Active" },
  },
  { timestamps: true }
);

// Makes searching by title and description fast
serviceSchema.index({ title: "text", description: "text" });

module.exports = mongoose.model("Service", serviceSchema);