const mongoose = require("mongoose");

// One line in a member's credit history (the Wallet page).
// amount: positive = credits added, negative = credits taken.
const TYPES = ["welcome", "earned", "spent", "held", "refunded", "admin"];

const transactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: TYPES, required: true },
    amount: {
      type: Number,
      required: true,
      validate: { validator: (v) => v !== 0, message: "Amount cannot be 0." },
    },
    // The request this entry belongs to (empty for welcome and admin entries)
    requestId: { type: mongoose.Schema.Types.ObjectId, ref: "Request", default: null },
    description: { type: String, required: true, trim: true, maxlength: 200 },
  },
  { timestamps: true }
);

// Fast lookup of one member's history, newest first
transactionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("Transaction", transactionSchema);
module.exports.TYPES = TYPES;