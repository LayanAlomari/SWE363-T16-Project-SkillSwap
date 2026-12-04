const mongoose = require("mongoose");
const Review = require("../models/Review");

// Returns { "<serviceId>": { rating: 4.5, reviewsCount: 2 }, ... } for the given service ids
async function getServiceRatings(serviceIds) {
  const ids = serviceIds.map((id) => new mongoose.Types.ObjectId(String(id)));
  const rows = await Review.aggregate([
    { $match: { serviceId: { $in: ids } } },
    { $group: { _id: "$serviceId", avg: { $avg: "$stars" }, count: { $sum: 1 } } },
  ]);
  return Object.fromEntries(
    rows.map((r) => [String(r._id), { rating: Math.round(r.avg * 10) / 10, reviewsCount: r.count }])
  );
}

module.exports = getServiceRatings;