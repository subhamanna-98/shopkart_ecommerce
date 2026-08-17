const express = require("express");
const router = express.Router();
const LandingController = require("../controller/landingController");
const { checkUser } = require("../middlewire/authMiddleware");
// Customer Home / Landing Page Route
router.get("/",checkUser, LandingController.getLandingPage);

module.exports = router;