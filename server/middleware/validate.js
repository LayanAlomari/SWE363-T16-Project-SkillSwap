const { validationResult } = require("express-validator");

// Runs after express-validator checks; returns the first error as 400 in the shared format
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, data: null, message: errors.array()[0].msg });
  }
  next();
};

module.exports = validate;