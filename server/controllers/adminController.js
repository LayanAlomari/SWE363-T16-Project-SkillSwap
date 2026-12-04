const { matchedData } = require("express-validator");
const User = require("../models/User");
const Service = require("../models/Service");
const Request = require("../models/Request");
const Settings = require("../models/Settings");
const addTransaction = require("../utils/addTransaction");
const createNotification = require("../utils/createNotification");

// Every reply is { success, data, message }
const send = (res, status, data, message) => res.status(status).json({ success: status < 400, data, message });
// Passes errors from async handlers to the shared error handler
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Fields the admin pages show. The password and reset fields are never sent.
const USER_FIELDS = "name email role status credits joined headline bio skills wantsToLearn languages availability createdAt";
const REQUEST_STATUSES = ["Pending", "Accepted", "Awaiting confirmation", "Completed", "Rejected", "Cancelled"];

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

// ---------- Users ----------

// GET /api/admin/users?search=&status=
// Members (not admins), searchable by name or email, filterable by status.
exports.listUsers = asyncHandler(async (req, res) => {
  const { search, status } = matchedData(req, { locations: ["query"] });

  const filter = { role: { $ne: "admin" } };
  if (status) filter.status = status;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  const users = await User.find(filter).select(USER_FIELDS).sort({ createdAt: 1 });
  return send(res, 200, { users }, `${plural(users.length, "user")} found.`);
});

// GET /api/admin/users/:id
// One member, with the number of active services (User Details page).
exports.getUser = asyncHandler(async (req, res) => {
  const { id } = matchedData(req, { locations: ["params"] });

  const user = await User.findById(id).select(USER_FIELDS);
  if (!user) return send(res, 404, null, "User not found.");

  const [activeServices, completedSessions] = await Promise.all([
    Service.countDocuments({ providerId: user._id, status: "Active" }),
    Request.countDocuments({ status: "Completed", $or: [{ providerId: user._id }, { seekerId: user._id }] }),
  ]);

  return send(res, 200, { user, activeServices, completedSessions }, "User loaded.");
});

// PATCH /api/admin/users/:id/status   body: { status: "Active" | "Suspended" }
// Suspending hides the member's services; activating shows them again.
exports.updateUserStatus = asyncHandler(async (req, res) => {
  const { id, status } = matchedData(req, { locations: ["params", "body"] });

  const user = await User.findById(id).select(USER_FIELDS);
  if (!user) return send(res, 404, null, "User not found.");
  if (user.role === "admin") return send(res, 403, null, "Admin accounts can't be suspended or activated.");
  if (user.status === status) return send(res, 200, { user, servicesUpdated: 0 }, `${user.name} is already ${status.toLowerCase()}.`);

  user.status = status;
  await user.save();

  // Deleted services stay deleted
  const result = await Service.updateMany(
    { providerId: user._id, status: { $ne: "Deleted" } },
    { $set: { status: status === "Suspended" ? "Hidden" : "Active" } }
  );

  if (status === "Active") {
    await createNotification(user._id, "Account reactivated", "Your account is active again and your services are visible.", "/dashboard");
  }

  const action = status === "Suspended" ? "suspended" : "activated";
  return send(res, 200, { user, servicesUpdated: result.modifiedCount }, `${user.name}'s account was ${action}.`);
});

// PATCH /api/admin/users/:id/balance   body: { amount, reason }
// amount > 0 adds credits, amount < 0 deducts them. The balance can't go below 0.
exports.adjustBalance = asyncHandler(async (req, res) => {
  const { id, amount, reason } = matchedData(req, { locations: ["params", "body"] });

  const user = await User.findById(id).select("role credits");
  if (!user) return send(res, 404, null, "User not found.");
  if (user.role === "admin") return send(res, 400, null, "Admin accounts don't have a credit balance.");

  // addTransaction changes the balance AND adds the history line in one step,
  // and refuses (statusCode 400) if a deduction would take the balance below 0
  try {
    await addTransaction({ userId: user._id, type: "admin", amount, requestId: null, description: reason });
  } catch (err) {
    if (err.statusCode === 400) return send(res, 400, { credits: user.credits }, "Insufficient credits.");
    if (err.statusCode === 404) return send(res, 404, null, "User not found.");
    throw err;
  }

  // Reload with only the safe fields (no password)
  const updated = await User.findById(user._id).select(USER_FIELDS);

  await createNotification(
    updated._id,
    "Balance updated",
    `An admin ${amount > 0 ? "added" : "removed"} ${plural(Math.abs(amount), "credit")}: ${reason}`,
    "/wallet"
  );

  return send(res, 200, { user: updated, amount, reason }, "Balance updated successfully.");
});

// ---------- Requests ----------

// GET /api/admin/requests?status=
// Every request, newest first, with the service title and both names (Manage Requests page).
exports.listRequests = asyncHandler(async (req, res) => {
  const { status } = matchedData(req, { locations: ["query"] });
  const filter = status ? { status } : {};

  const requests = await Request.find(filter)
    .sort({ createdAt: -1 })
    .populate("serviceId", "title")
    .populate("seekerId", "name")
    .populate("providerId", "name");

  return send(res, 200, { requests }, `${plural(requests.length, "request")} found.`);
});

// ---------- Statistics ----------

// GET /api/admin/stats
// Numbers for the Admin Dashboard and Manage Requests cards.
exports.getStats = asyncHandler(async (req, res) => {
  const [totalUsers, suspendedUsers, activeServices, statusCounts, recent, settings] = await Promise.all([
    User.countDocuments({ role: { $ne: "admin" } }),
    User.countDocuments({ role: { $ne: "admin" }, status: "Suspended" }),
    Service.countDocuments({ status: "Active" }),
    Request.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Request.find()
      .sort({ createdAt: -1 })
      .limit(3)
      .populate({ path: "serviceId", select: "title", strictPopulate: false })
      .populate({ path: "seekerId", select: "name", strictPopulate: false })
      .populate({ path: "providerId", select: "name", strictPopulate: false })
      .lean(),
    Settings.getSettings(),
  ]);

  const requestsByStatus = Object.fromEntries(REQUEST_STATUSES.map((s) => [s, 0]));
  statusCounts.forEach(({ _id, count }) => {
    requestsByStatus[_id] = count;
  });
  const totalRequests = statusCounts.reduce((sum, { count }) => sum + count, 0);

  const recentActivity = recent.map((r) => ({
    id: r._id,
    status: r.status,
    date: r.createdAt,
    service: r.serviceId?.title ?? null,
    seeker: r.seekerId?.name ?? null,
    provider: r.providerId?.name ?? null,
  }));

  return send(
    res,
    200,
    {
      totalUsers,
      activeUsers: totalUsers - suspendedUsers,
      suspendedUsers,
      activeServices,
      totalRequests,
      completedSessions: requestsByStatus.Completed,
      requestsByStatus,
      recentActivity,
      settings,
    },
    "Statistics loaded."
  );
});

// ---------- Credit settings ----------

// GET /api/admin/settings  (public: the Register, My Services and Wallet pages show these numbers)
exports.getSettings = asyncHandler(async (req, res) => {
  const settings = await Settings.getSettings();
  return send(res, 200, { settings }, "Settings loaded.");
});

// PUT /api/admin/settings  (admin)   body: { welcomeCredits, creditsPerHour }
// Only affects new members and services added or edited from now on.
exports.updateSettings = asyncHandler(async (req, res) => {
  const { welcomeCredits, creditsPerHour } = matchedData(req, { locations: ["body"] });

  const settings = await Settings.findOneAndUpdate(
    { key: "global" },
    { $set: { welcomeCredits, creditsPerHour } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  return send(res, 200, { settings }, "Settings saved successfully.");
});