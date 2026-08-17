const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middlewire/authMiddleware");
const CMSController = require("../controller/cmsController");
const upload = require("../middlewire/uploadMiddleware"); // Cloudinary Multer Middleware


// 1. Get CMS & Banners Admin Page
router.get(
  "/admin/cms",
  protect,
  authorize("Super Admin", "Admin"),
  CMSController.getAdminCMSPage
);

// 2. Create Banner (with image upload)
router.post(
  "/admin/banners/create",
  protect,
  authorize("Super Admin", "Admin"),
  upload.single("image"),
  CMSController.createBanner
);

// 3. Get Single Banner (For AJAX Edit Modal)
router.get(
  "/admin/banners/:id",
  protect,
  authorize("Super Admin", "Admin"),
  CMSController.getBannerById
);

// 4. Update Banner (with optional image replacement)
router.post(
  "/admin/banners/update/:id",
  protect,
  authorize("Super Admin", "Admin"),
  upload.single("image"),
  CMSController.updateBanner
);

// 5. Delete Banner
router.post(
  "/admin/banners/delete/:id",
  protect,
  authorize("Super Admin", "Admin"),
  CMSController.deleteBanner
);

// 6. Toggle Banner Status
router.post(
  "/admin/banners/toggle/:id",
  protect,
  authorize("Super Admin", "Admin"),
  CMSController.toggleBannerStatus
);

// 7. Get Single Static Page (For AJAX Edit Modal)
router.get(
  "/admin/static-pages/:id",
  protect,
  authorize("Super Admin", "Admin"),
  CMSController.getStaticPageById
);

// 8. Update Static Page
router.post(
  "/admin/static-pages/update/:id",
  protect,
  authorize("Super Admin", "Admin"),
  CMSController.updateStaticPage
);
router.post(
  "/admin/static-pages/create",
  protect,
  authorize("Super Admin", "Admin"),
  CMSController.createStaticPage
);
router.post(
  "/admin/static-pages/delete/:id",
  protect,
  authorize("Super Admin", "Admin"),
  CMSController.deleteStaticPage
);
// ==================== PUBLIC STATIC PAGE ROUTE ====================

// View Dynamic Static Page for Users (e.g., /page/about-us, /page/privacy-policy)
router.get("/page/:slug", CMSController.renderStaticPage);
module.exports = router;
