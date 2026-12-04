const Transaction = require("../models/Transaction");
const Request = require("../models/Request");
const User = require("../models/User");
const { completeOverdue } = require("./requestController");

// GET /api/transactions
// The logged-in member's balance, credits on hold, and full credit history (newest first)
const getWallet = async (req, res) => {
  // Finish any session that waited too long for confirmation, so the numbers are up to date
  await completeOverdue(req.user._id);

  const [user, history, held] = await Promise.all([
    // Read the balance again, since the step above may have changed it
    User.findById(req.user._id).select("credits"),
    Transaction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate({ path: "requestId", select: "serviceId", populate: { path: "serviceId", select: "title" } }),
    // Credits held for requests that are accepted but not finished yet
    Request.aggregate([
      { $match: { seekerId: req.user._id, status: { $in: ["Accepted", "Awaiting confirmation"] } } },
      { $group: { _id: null, total: { $sum: "$credits" } } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      balance: user.credits,
      onHold: held[0]?.total ?? 0,
      transactions: history,
    },
    message: "Wallet loaded.",
  });
};

module.exports = { getWallet };