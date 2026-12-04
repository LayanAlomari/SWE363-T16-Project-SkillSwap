const mongoose = require("mongoose");

// The platform's credit rules. 
// - welcomeCredits: credits a new member starts with (read by Register)
// - creditsPerHour: price of one hour of service (service price = hours x creditsPerHour)
const DEFAULT_SETTINGS = { welcomeCredits: 2, creditsPerHour: 1 };

const wholeNumber = {
  validator: Number.isInteger,
  message: "{PATH} must be a whole number.",
};

const settingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "global",
      unique: true,
      immutable: true,
    },
    welcomeCredits: {
      type: Number,
      default: DEFAULT_SETTINGS.welcomeCredits,
      min: [0, "Welcome credits can't be negative."],
      max: [100, "Welcome credits can be at most 100."],
      validate: wholeNumber,
    },
    creditsPerHour: {
      type: Number,
      default: DEFAULT_SETTINGS.creditsPerHour,
      min: [1, "Credits per hour must be at least 1."],
      max: [10, "Credits per hour can be at most 10."],
      validate: wholeNumber,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret._id;
        delete ret.key;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Returns the settings, creating them with the defaults the first time.
// Usage anywhere: const settings = await Settings.getSettings();
settingsSchema.statics.getSettings = function () {
  return this.findOneAndUpdate(
    { key: "global" },
    { $setOnInsert: { key: "global" } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
};

const Settings = mongoose.models.Settings || mongoose.model("Settings", settingsSchema);

module.exports = Settings;
module.exports.DEFAULT_SETTINGS = DEFAULT_SETTINGS;