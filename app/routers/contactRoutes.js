const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middlewire/authMiddleware");
const ContactController = require("../controller/ContactController");

// Web & API Routes
router.get("/page/contact-us", ContactController.renderContactPage);
router.post("/api/contact", ContactController.submitMessage);
router.post("/contact/submit", ContactController.submitMessage);

// Admin View Route
router.get("/admin/contact-messages", protect, authorize("Super Admin", "Admin"), ContactController.getAdminMessages);

// Admin Action API Routes (Status, Delete, Reply)
router.patch("/api/contact/:id/status", protect, authorize("Super Admin", "Admin"), ContactController.updateStatus);
router.delete("/api/contact/:id", protect, authorize("Super Admin", "Admin"), ContactController.deleteMessage);
router.post("/api/contact/:id/reply", protect, authorize("Super Admin", "Admin"), ContactController.replyMessage);

module.exports = router;