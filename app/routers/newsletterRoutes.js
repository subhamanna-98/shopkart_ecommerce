const express = require("express");
const NewsletterController = require("../controller/newsletterController");
const { protect, authorize } = require("../middlewire/authMiddleware");
const router = express.Router();




// Public API route for user subscription
router.post("/api/subscribe", protect, authorize("Customer"), NewsletterController.subscribe);

// Admin route to view subscribers list (Admin middleware add kore dite paren)
router.get("/admin/subscribers", protect, authorize( "Admin", "Super Admin"), NewsletterController.getSubscribers);

module.exports = router;