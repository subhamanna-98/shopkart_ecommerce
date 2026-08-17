const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middlewire/authMiddleware");
const SettingController = require("../controller/settingController");

// @route   GET /admin/settings
router.get(
  "/admin/settings",
  protect,
  authorize("Super Admin"),
  SettingController.getSettings
);

// @route   POST /admin/settings/update
router.post(
  "/admin/settings/update",
  protect,
  authorize("Super Admin"),
  SettingController.updateSettings
);


// shipping-

router.post(
  "/admin/settings/shipping/add",
  protect,
  authorize("Super Admin"),
  SettingController.addShippingZone
);
router.get(
  "/admin/settings/shipping/delete/:zoneId",
  protect,
  authorize("Super Admin"),
  SettingController.deleteShippingZone
);
router.post(
  "/admin/settings/shipping/update/:zoneId",
  protect,
  authorize("Super Admin"),
  SettingController.updateShippingZone
);

// --- Tax Settings Routes ---
router.post(
  "/admin/settings/tax/add",
  protect,
  authorize("Super Admin"),
  SettingController.addCategoryTax
);

router.post(
  "/admin/settings/tax/update/:taxId",
  protect,
  authorize("Super Admin"),
  SettingController.updateCategoryTax
);

router.get(
  "/admin/settings/tax/delete/:taxId",
  protect,
  authorize("Super Admin"),
  SettingController.deleteCategoryTax
);


// --- Payment Gateway Routes (Add, Update, Delete) ---
// --- Payment Gateway Routes ---
router.post(
  "/admin/settings/payment/update",
  protect,
  authorize("Super Admin"),
  SettingController.updatePaymentGateways
);


// --- Marquee Announcement Routes ---
router.post(
  "/admin/settings/marquee/add",
  protect,
  authorize("Super Admin"),
  SettingController.addMarqueeAnnouncement
);

router.get(
  "/admin/settings/marquee/delete/:announcementId",
  protect,
  authorize("Super Admin"),
  SettingController.deleteMarqueeAnnouncement
);
module.exports = router;
