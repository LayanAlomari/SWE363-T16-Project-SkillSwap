const express = require("express");
const { protect } = require("../middleware/auth");
const { getWallet } = require("../controllers/transactionController");

const router = express.Router();

// The logged-in member's wallet
router.get("/", protect, getWallet);

module.exports = router;