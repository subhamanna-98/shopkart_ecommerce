const express = require("express");
const router = express.Router();

const { protect,authorize } = require("../middlewire/authMiddleware"); 
const upload = require("../middlewire/uploadMiddleware"); 
const { updateAdminProfile, getAdminProfile } = require("../controller/adminProfileController");


// 🟢 Admin Profile Update Route
router.post(
  "/profile/update",
  protect,authorize("Super Admin", "Admin"),
  upload.single("avatar"), 
  updateAdminProfile
);
// 🟢 Get Admin Profile Page
router.get(
  "/profile",
  protect,authorize("Super Admin", "Admin"),
  getAdminProfile
);
module.exports = router;