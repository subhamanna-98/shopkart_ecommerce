const express = require("express");
const router = express.Router();
const FaqController = require("../controller/FaqController");

// Public FAQ Page
router.get("/page/faq", FaqController.renderFaqPage);

// Admin API to add FAQ
router.post("/api/admin/faq", FaqController.addFaq);

module.exports = router;
