const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middlewire/authMiddleware");
const StaffController = require("../controller/staffController");
const multer = require("multer");
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage: storage });

router.get(
  "/profile",
  protect,
  authorize("Delivery Staff", "Admin", "Super Admin"),
  StaffController.getProfile
);

router.post(
  "/profile/update",
  protect,
  authorize("Delivery Staff", "Admin", "Super Admin"),
  upload.single("avatar"),
  StaffController.updateProfile
);
router.get(
  "/returns", 
  protect, 
  authorize("Delivery Staff", "Admin", "Super Admin"), 
  StaffController.getStaffReturns
);
module.exports = router;
