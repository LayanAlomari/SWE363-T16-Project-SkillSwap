const Service = require("../models/Service");
const Request = require("../models/Request");
const User = require("../models/User");
const Settings = require("../models/Settings");
const Category = require("../models/Category");
const getServiceRatings = require("../utils/getServiceRatings");

// Requests that are still going on (a service with these can't be deleted)
const ACTIVE_STATUSES = ["Pending", "Accepted", "Awaiting confirmation"];

// Makes an error that the error handler sends with this status code
const httpError = (statusCode, message) => Object.assign(new Error(message), { statusCode });

// Price of a service: hours × credits per hour (set by the admin)
const priceFor = async (hours) => hours * (await Settings.getSettings()).creditsPerHour;

// Checks the category exists in the admin's list (not case-sensitive)
const checkCategory = async (name) => {
  const found = await Category.exists({ nameKey: name.trim().toLowerCase() });
  if (!found) throw httpError(400, "Please choose a category from the list.");
};

// Adds rating and reviewsCount to each service (they are calculated from the reviews)
const withRatings = async (services) => {
  const ratings = await getServiceRatings(services.map((s) => s._id));
  return services.map((s) => ({ ...s.toJSON(), ...(ratings[String(s._id)] || { rating: 0, reviewsCount: 0 }) }));
};

// Escapes special characters so the search text is matched as plain text
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/services?search=&category=
// Active services, newest first, with the provider's name
const listServices = async (req, res) => {
  const { search = "", category = "" } = req.query;
  const filter = { status: "Active" };

  if (category && category !== "All Categories") filter.category = category;

  if (search.trim()) {
    const text = new RegExp(escapeRegex(search.trim()), "i");
    // Also match services whose provider's name contains the search text
    const providers = await User.find({ name: text }).select("_id");
    filter.$or = [
      { title: text },
      { description: text },
      { category: text },
      { providerId: { $in: providers.map((u) => u._id) } },
    ];
  }

  const services = await Service.find(filter).sort({ createdAt: -1 }).populate("providerId", "name");
  res.json({ success: true, data: await withRatings(services), message: "Services loaded." });
};

// GET /api/services/mine
// The logged-in member's services (not deleted)
const getMyServices = async (req, res) => {
  const services = await Service.find({ providerId: req.user._id, status: { $ne: "Deleted" } }).sort({ createdAt: -1 });
  res.json({ success: true, data: await withRatings(services), message: "Your services loaded." });
};

// GET /api/services/:id
// One active service with the provider's name
const getService = async (req, res) => {
  const service = await Service.findById(req.params.id).populate("providerId", "name");
  if (!service || service.status !== "Active") throw httpError(404, "Service not found.");
  const [rated] = await withRatings([service]);
  res.json({ success: true, data: rated, message: "Service loaded." });
};

// POST /api/services
// The server sets the provider and the price
const createService = async (req, res) => {
  const { title, category, durationHours, description } = req.body;
  await checkCategory(category);
  const service = await Service.create({
    title,
    category,
    durationHours,
    description,
    providerId: req.user._id,
    credits: await priceFor(durationHours),
  });
  res.status(201).json({ success: true, data: service, message: `"${service.title}" was added to your services.` });
};

// Finds a service and checks it belongs to the logged-in member
const findOwnService = async (req, action) => {
  const service = await Service.findById(req.params.id);
  if (!service || service.status === "Deleted") throw httpError(404, "Service not found.");
  if (!service.providerId.equals(req.user._id)) throw httpError(403, `You can only ${action} your own services.`);
  return service;
};

// PUT /api/services/:id
// Requests that were already sent keep the price they were sent with
const updateService = async (req, res) => {
  const service = await findOwnService(req, "edit");
  const { title, category, durationHours, description } = req.body;
  await checkCategory(category);
  Object.assign(service, { title, category, durationHours, description, credits: await priceFor(durationHours) });
  await service.save();
  res.json({ success: true, data: service, message: "Your changes were saved." });
};

// DELETE /api/services/:id
// Kept as "Deleted" if it has old requests, removed completely if it has none
const deleteService = async (req, res) => {
  const service = await findOwnService(req, "delete");

  const active = await Request.exists({ serviceId: service._id, status: { $in: ACTIVE_STATUSES } });
  if (active) throw httpError(400, "This service has active requests. Complete or reject them before deleting it.");

  const hasHistory = await Request.exists({ serviceId: service._id });
  if (hasHistory) {
    service.status = "Deleted";
    await service.save();
  } else {
    await service.deleteOne();
  }
  res.json({ success: true, data: null, message: `"${service.title}" was deleted.` });
};

module.exports = { listServices, getMyServices, getService, createService, updateService, deleteService };