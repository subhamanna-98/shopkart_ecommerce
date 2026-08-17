const express = require("express");
const DealController = require("../controller/DealController");
const { checkUser } = require('../middlewire/authMiddleware');
const router = express.Router();
 


router.get("/deals",checkUser, DealController.getDealsPage);

module.exports = router;