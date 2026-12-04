const mongoose = require("mongoose");

// A skill category, e.g. "Programming" or "Photography".
// Services store the category by its name (the same as the front end), so renaming a
// category also renames it on its services (see categoryController.updateCategory).
const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required."],
      trim: true,
      minlength: [2, "Category name must be at least 2 characters."],
      maxlength: [40, "Category name can be at most 40 characters."],
    },
    // Lower-case copy of the name, so "programming" and "Programming" count as the same category
    nameKey: {
      type: String,
      unique: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        ret.id = ret._id;
        delete ret.nameKey;
        delete ret.__v;
        return ret;
      },
    },
  }
);

categorySchema.pre("validate", function () {
  if (this.name) this.nameKey = this.name.trim().toLowerCase();
});

module.exports = mongoose.models.Category || mongoose.model("Category", categorySchema);