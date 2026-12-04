const express = require("express");
const { body, param, query } = require("express-validator");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  listRequests,
  sendRequest,
  acceptRequest,
  rejectRequest,
  cancelRequest,
  markDone,
  confirmDone,
  reportNotDone,
} = require("../controllers/requestController");

const router = express.Router();

// Every request route needs a logged-in member
router.use(protect);

// Checks for sending a request
const sendRules = [
  body("serviceId").isMongoId().withMessage("Invalid service ID."),
  body("sessionAt").isISO8601().withMessage("Please choose a valid date and time.").toDate(),
  body("sessionType").optional().isIn(["Online", "In-person"]).withMessage("Session type must be Online or In-person."),
  body("meetingLink")
    .if(body("sessionType").not().equals("In-person"))
    .trim()
    .isURL({ protocols: ["http", "https"], require_protocol: true })
    .withMessage("Please enter a meeting link that starts with http:// or https://."),
  body("location")
    .if(body("sessionType").equals("In-person"))
    .trim()
    .notEmpty()
    .withMessage("Please enter where you will meet."),
  body("message").optional().trim().isLength({ max: 300 }).withMessage("The message can be at most 300 characters."),
];
const idRule = param("id").isMongoId().withMessage("Invalid request ID.");

router.get("/", query("view").optional().isIn(["sent", "received"]).withMessage("view must be sent or received."), validate, listRequests);
router.post("/", sendRules, validate, sendRequest);

router.patch("/:id/accept", idRule, validate, acceptRequest);
router.patch("/:id/reject", idRule, validate, rejectRequest);
router.patch("/:id/cancel", idRule, validate, cancelRequest);
router.patch("/:id/done", idRule, validate, markDone);
router.patch("/:id/confirm", idRule, validate, confirmDone);
router.patch("/:id/not-done", idRule, validate, reportNotDone);

module.exports = router;