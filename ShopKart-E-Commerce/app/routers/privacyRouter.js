const express = require("express");
const PrivacyController = require("../controller/privacyController");
const router = express.Router();

// Public Privacy Policy Route (Must be placed before /page/:slug)
router.get("/page/privacy-policy", PrivacyController.renderPrivacyPage);

module.exports = router;