const mongoose = require("mongoose");
const Review = require("../models/Review");
const Request = require("../models/Request");
const createNotification = require("../utils/createNotification");

// Makes an error that the error handler sends with this status code
const httpError = (statusCode, message) => Object.assign(new Error(message), { statusCode });

// POST /api/reviews
// The student of a completed session rates it once
const addReview = async (req, res) => {
  const { requestId, stars, comment = "" } = req.body;

  const request = await Request.findById(requestId).populate("serviceId", "title");
  if (!request) throw httpError(404, "Request not found.");
  if (!request.seekerId.equals(req.user._id)) throw httpError(403, "Only the student of this session can rate it.");
  if (request.status !== "Completed") throw httpError(400, "You can only rate a completed session.");
  if (request.rated) throw httpError(409, "You already rated this session.");

  // The review and the "rated" mark are saved together, or neither is
  const session = await mongoose.startSession();
  let review;
  try {
    await session.withTransaction(async () => {
      const marked = await Request.updateOne(
        { _id: request._id, rated: false },
        { $set: { rated: true } },
        { session }
      );
      if (marked.modifiedCount === 0) throw httpError(409, "You already rated this session.");

      [review] = await Review.create(
        [{
          requestId: request._id,
          serviceId: request.serviceId._id,
          reviewerId: req.user._id,
          providerId: request.providerId,
          stars,
          comment,
        }],
        { session }
      );
    });
  } finally {
    await session.endSession();
  }

  await createNotification(
    request.providerId,
    "New review",
    `${req.user.name} rated ${request.serviceId.title} ${stars} ${stars === 1 ? "star" : "stars"}.`,
    `/services/${request.serviceId._id}`
  );

  res.status(201).json({ success: true, data: review, message: "Thank you! Your rating has been submitted." });
};

// GET /api/reviews?serviceId=
// A service's reviews, newest first, with the reviewer's name
const listReviews = async (req, res) => {
  const reviews = await Review.find({ serviceId: req.query.serviceId })
    .sort({ createdAt: -1 })
    .populate("reviewerId", "name");
  res.json({ success: true, data: reviews, message: "Reviews loaded." });
};

module.exports = { addReview, listReviews };