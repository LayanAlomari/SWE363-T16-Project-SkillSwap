const mongoose = require("mongoose");

// User schema: account info, role, status, Time Credit balance, and public profile
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    status: { type: String, enum: ["Active", "Suspended"], default: "Active" },
    credits: { type: Number, default: 2, min: 0 },

    // Profile fields (shown on Profile and Edit Profile pages)
    headline: { type: String, trim: true, default: "" },
    bio: { type: String, trim: true, default: "" },
    skills: { type: [String], default: [] },
    wantsToLearn: { type: [String], default: [] },
    languages: { type: [String], default: [] },
    availability: { type: Object, default: {} }, // one entry per day, e.g. { Mon: ["6:00 PM"] }
    joined: { type: Date, default: Date.now },

    // Password reset (prototype: token is returned instead of emailed)
    resetToken: String,
    resetTokenExpires: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);