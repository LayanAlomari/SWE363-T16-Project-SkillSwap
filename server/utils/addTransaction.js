const User = require("../models/User");
const Transaction = require("../models/Transaction");

// Adds one line to a member's credit history AND changes their balance by the same amount,
// so the balance and the history always match.
// A negative amount is refused if the member doesn't have enough credits.
// Pass { session } to run it inside a MongoDB transaction together with other changes.
async function addTransaction({ userId, type, amount, requestId = null, description }, { session } = {}) {
  // Taking credits: only if the balance is high enough (checked and changed in one step)
  const filter = { _id: userId };
  if (amount < 0) filter.credits = { $gte: -amount };

  const user = await User.findOneAndUpdate(filter, { $inc: { credits: amount } }, { new: true, session });

  if (!user) {
    const exists = await User.exists({ _id: userId }).session(session ?? null);
    const err = new Error(exists ? "Not enough Time Credits." : "User not found.");
    err.statusCode = exists ? 400 : 404;
    throw err;
  }

  const [entry] = await Transaction.create(
    [{ userId, type, amount, requestId, description }],
    { session }
  );

  return { user, entry };
}

module.exports = addTransaction;