const mongoose = require("mongoose");
const Request = require("../models/Request");
const Service = require("../models/Service");
const Transaction = require("../models/Transaction");
const addTransaction = require("../utils/addTransaction");
const createNotification = require("../utils/createNotification");

const AWAITING = "Awaiting confirmation";
// If the student doesn't answer within this many hours, the session is confirmed automatically
const CONFIRM_HOURS = 48;

// Makes an error that the error handler sends with this status code
const httpError = (statusCode, message) => Object.assign(new Error(message), { statusCode });
const creditsText = (n) => `${n} ${n === 1 ? "credit" : "credits"}`;

// Runs fn inside a MongoDB transaction: all its changes are saved together, or none are
const inTransaction = async (fn) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
};

// Loads a request with the names used in messages
const loadRequest = (id, session) =>
  Request.findById(id)
    .session(session)
    .populate("serviceId", "title")
    .populate("seekerId", "name")
    .populate("providerId", "name");

// Changes the status only if it is still one of `from`, so the same step can't run twice
const moveStatus = async (r, from, set, session, action) => {
  const updated = await Request.findOneAndUpdate(
    { _id: r._id, status: { $in: from } },
    { $set: set },
    { new: true, session }
  );
  if (!updated) throw httpError(400, `This request can no longer be ${action}.`);
  return updated;
};

// Moves the held credits to the provider. Used by confirm and by the automatic confirmation.
const finishRequest = async (r, session) => {
  const title = r.serviceId.title;
  const updated = await moveStatus(r, [AWAITING], { status: "Completed" }, session, "confirmed");

  // The student's "held" line becomes "spent" (their balance already went down when it was held)
  await Transaction.updateOne(
    { requestId: r._id, userId: r.seekerId._id, type: "held" },
    { $set: { type: "spent", description: `${title} with ${r.providerId.name}` } },
    { session }
  );
  await addTransaction(
    { userId: r.providerId._id, type: "earned", amount: r.credits, requestId: r._id, description: `${title} for ${r.seekerId.name}` },
    { session }
  );
  await createNotification(
    r.providerId._id,
    "Credits received",
    `You received ${creditsText(r.credits)} for ${title} with ${r.seekerId.name}.`,
    "/wallet",
    { session }
  );
  return updated;
};

// Completes the logged-in member's sessions that waited more than CONFIRM_HOURS for confirmation
const completeOverdue = async (userId) => {
  const limit = new Date(Date.now() - CONFIRM_HOURS * 60 * 60 * 1000);
  const overdue = await Request.find({
    status: AWAITING,
    markedDoneAt: { $lte: limit },
    $or: [{ seekerId: userId }, { providerId: userId }],
  }).select("_id");

  for (const { _id } of overdue) {
    await inTransaction(async (session) => {
      const r = await loadRequest(_id, session);
      if (r && r.status === AWAITING) await finishRequest(r, session);
    }).catch((err) => console.error("[auto-confirm]", err.message));
  }
};

// GET /api/requests?view=sent|received
const listRequests = async (req, res) => {
  await completeOverdue(req.user._id);
  const field = req.query.view === "received" ? "providerId" : "seekerId";
  const requests = await Request.find({ [field]: req.user._id })
    .sort({ createdAt: -1 })
    .populate("serviceId", "title category durationHours")
    .populate("seekerId", "name")
    .populate("providerId", "name");
  res.json({ success: true, data: requests, message: "Requests loaded." });
};

// POST /api/requests
// No credits move yet: they are held when the provider accepts
const sendRequest = async (req, res) => {
  const { serviceId, sessionAt, sessionType = "Online", meetingLink = "", location = "", message = "" } = req.body;

  const service = await Service.findById(serviceId).populate("providerId", "name");
  if (!service || service.status !== "Active") throw httpError(404, "Service not found.");
  if (service.providerId._id.equals(req.user._id)) throw httpError(400, "You cannot request your own service.");
  if (req.user.credits < service.credits) throw httpError(400, "Not enough Time Credits.");
  if (sessionAt <= new Date()) throw httpError(400, "Please choose a date and time in the future.");

  const request = await Request.create({
    serviceId: service._id,
    seekerId: req.user._id,
    providerId: service.providerId._id,
    credits: service.credits,
    sessionAt,
    sessionType,
    meetingLink: sessionType === "Online" ? meetingLink : "",
    location: sessionType === "In-person" ? location : "",
    message,
  });
  await createNotification(service.providerId._id, "New service request", `${req.user.name} requested ${service.title}.`, "/requests");

  res.status(201).json({ success: true, data: request, message: "Request sent! The provider will be notified." });
};

// Builds one action (accept, reject…): checks who is asking and the current status,
// then runs the step inside a transaction
const action = (role, from, verb, step) => async (req, res) => {
  const result = await inTransaction(async (session) => {
    const r = await loadRequest(req.params.id, session);
    if (!r) throw httpError(404, "Request not found.");

    const allowedId = role === "provider" ? r.providerId._id : r.seekerId._id;
    if (!allowedId.equals(req.user._id)) {
      throw httpError(403, role === "provider" ? "Only the teacher of this session can do this." : "Only the student of this session can do this.");
    }
    if (role === "seeker" && verb === "cancelled" && r.status === AWAITING) {
      throw httpError(400, "This session was marked as done. Confirm it, or tell us it didn't happen.");
    }
    if (!from.includes(r.status)) throw httpError(400, `This request can no longer be ${verb}.`);

    return step(r, session);
  });
  res.json({ success: true, data: result.request, message: result.message });
};

// PATCH /api/requests/:id/accept (provider): the student's credits are held
const acceptRequest = action("provider", ["Pending"], "accepted", async (r, session) => {
  const request = await moveStatus(r, ["Pending"], { status: "Accepted" }, session, "accepted");
  try {
    await addTransaction(
      { userId: r.seekerId._id, type: "held", amount: -r.credits, requestId: r._id, description: `Held for ${r.serviceId.title} with ${r.providerId.name}` },
      { session }
    );
  } catch (err) {
    if (err.statusCode === 400) throw httpError(400, `${r.seekerId.name} no longer has enough credits for this request.`);
    throw err;
  }
  await createNotification(r.seekerId._id, "Request accepted", `${r.providerId.name} accepted your request for ${r.serviceId.title}.`, "/requests", { session });
  return { request, message: "Request accepted. The credits are now held until the session is done." };
});

// PATCH /api/requests/:id/reject (provider): no credits move
const rejectRequest = action("provider", ["Pending"], "rejected", async (r, session) => {
  const request = await moveStatus(r, ["Pending"], { status: "Rejected" }, session, "rejected");
  await createNotification(r.seekerId._id, "Request rejected", `${r.providerId.name} couldn't take your request for ${r.serviceId.title}.`, "/requests", { session });
  return { request, message: "Request rejected." };
});

// PATCH /api/requests/:id/cancel (seeker): held credits come back
const cancelRequest = action("seeker", ["Pending", "Accepted"], "cancelled", async (r, session) => {
  const wasAccepted = r.status === "Accepted";
  const request = await moveStatus(r, ["Pending", "Accepted"], { status: "Cancelled" }, session, "cancelled");
  if (wasAccepted) {
    await addTransaction(
      { userId: r.seekerId._id, type: "refunded", amount: r.credits, requestId: r._id, description: `Refund for cancelled ${r.serviceId.title}` },
      { session }
    );
  }
  await createNotification(r.providerId._id, "Request cancelled", `${r.seekerId.name} cancelled the request for ${r.serviceId.title}.`, "/requests", { session });
  return {
    request,
    message: wasAccepted ? `Request cancelled. ${creditsText(r.credits)} returned to your balance.` : "Request cancelled.",
  };
});

// PATCH /api/requests/:id/done (provider): waits for the student to confirm
const markDone = action("provider", ["Accepted"], "marked as done", async (r, session) => {
  const request = await moveStatus(r, ["Accepted"], { status: AWAITING, markedDoneAt: new Date(), notYet: false }, session, "marked as done");
  await createNotification(
    r.seekerId._id,
    "Please confirm your session",
    `${r.providerId.name} marked ${r.serviceId.title} as done. Please confirm it took place.`,
    "/requests",
    { session }
  );
  return { request, message: `Marked as done. ${r.seekerId.name} will be asked to confirm it.` };
});

// PATCH /api/requests/:id/confirm (seeker): the held credits go to the provider
const confirmDone = action("seeker", [AWAITING], "confirmed", async (r, session) => {
  const request = await finishRequest(r, session);
  return { request, message: `Thanks for confirming! ${creditsText(r.credits)} sent to ${r.providerId.name}.` };
});

// PATCH /api/requests/:id/not-done (seeker): back to Accepted, credits stay held
const reportNotDone = action("seeker", [AWAITING], "changed", async (r, session) => {
  const request = await moveStatus(r, [AWAITING], { status: "Accepted", markedDoneAt: null, notYet: true }, session, "changed");
  await createNotification(r.providerId._id, "Session not confirmed", `${r.seekerId.name} said ${r.serviceId.title} hasn't happened yet.`, "/requests", { session });
  return { request, message: "Okay, the session is back to Accepted and your credits are still held." };
});

module.exports = {
  completeOverdue,
  listRequests,
  sendRequest,
  acceptRequest,
  rejectRequest,
  cancelRequest,
  markDone,
  confirmDone,
  reportNotDone,
};