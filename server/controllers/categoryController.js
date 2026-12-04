const { matchedData } = require("express-validator");
const Category = require("../models/Category");
const Service = require("../models/Service");

// Every reply is { success, data, message }
const send = (res, status, data, message) => res.status(status).json({ success: status < 400, data, message });
// Passes errors from async handlers to the shared error handler
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Services that still use a category. Deleted services are kept only for old requests,
// so they don't block deleting a category (same rule as the front end).
const servicesUsing = (name) => ({ category: name, status: { $ne: "Deleted" } });

const isDuplicateKey = (err) => err && err.code === 11000;

// GET /api/categories  (public)
// All categories, with how many services use each one.
exports.listCategories = asyncHandler(async (req, res) => {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ createdAt: 1 }),
    Service.aggregate([{ $match: { status: { $ne: "Deleted" } } }, { $group: { _id: "$category", count: { $sum: 1 } } }]),
  ]);
  const countByName = new Map(counts.map((c) => [c._id, c.count]));
  const data = categories.map((c) => ({ ...c.toJSON(), serviceCount: countByName.get(c.name) || 0 }));
  return send(res, 200, { categories: data }, "Categories loaded.");
});

// POST /api/categories  (admin)   body: { name }
exports.createCategory = asyncHandler(async (req, res) => {
  const { name } = matchedData(req, { locations: ["body"] });

  if (await Category.exists({ nameKey: name.toLowerCase() })) {
    return send(res, 409, null, "Category already exists.");
  }
  try {
    const category = await Category.create({ name });
    return send(res, 201, { category: { ...category.toJSON(), serviceCount: 0 } }, "Category added.");
  } catch (err) {
    if (isDuplicateKey(err)) return send(res, 409, null, "Category already exists.");
    throw err;
  }
});

// PUT /api/categories/:id  (admin)   body: { name }
// Renames the category and the services that use it.
exports.updateCategory = asyncHandler(async (req, res) => {
  const { id, name } = matchedData(req, { locations: ["params", "body"] });

  const category = await Category.findById(id);
  if (!category) return send(res, 404, null, "Category not found.");

  const taken = await Category.exists({ _id: { $ne: category._id }, nameKey: name.toLowerCase() });
  if (taken) return send(res, 409, null, "Category already exists.");

  const oldName = category.name;
  if (oldName === name) {
    return send(res, 200, { category, servicesUpdated: 0 }, "No changes to save.");
  }

  category.name = name;
  try {
    await category.save();
  } catch (err) {
    if (isDuplicateKey(err)) return send(res, 409, null, "Category already exists.");
    throw err;
  }

  // Services store the category name, so they move to the new name too (deleted ones included,
  // so old requests still show the right category).
  const result = await Service.updateMany({ category: oldName }, { $set: { category: name } });

  return send(res, 200, { category, servicesUpdated: result.modifiedCount }, "Category updated.");
});

// DELETE /api/categories/:id  (admin)
// Not allowed while a service still uses the category.
exports.deleteCategory = asyncHandler(async (req, res) => {
  const { id } = matchedData(req, { locations: ["params"] });

  const category = await Category.findById(id);
  if (!category) return send(res, 404, null, "Category not found.");

  const serviceCount = await Service.countDocuments(servicesUsing(category.name));
  if (serviceCount > 0) {
    return send(
      res,
      409,
      { serviceCount },
      "This category still has services. Move or delete them first."
    );
  }

  await category.deleteOne();
  return send(res, 200, { id: category._id }, "Category deleted.");
});