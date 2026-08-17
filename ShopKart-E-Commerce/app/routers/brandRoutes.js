const express = require("express");
const router = express.Router();

const upload = require("../utlis/multer");
const { protect, authorize } = require("../middlewire/authMiddleware"); // auth middleware
const brandController = require("../controller/brandController");

//
router.get(
  "/admin/brands",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  (req, res) => brandController.getAllBrands(req, res)
);
router.post(
  "/admin/brands",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  upload.single("logo"),
  (req, res) => brandController.createBrand(req, res)
);
router.put(
  "/admin/brands/:id",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  upload.single("logo"),
  (req, res) => brandController.updateBrand(req, res)
);
router.delete(
  "/admin/brands/:id",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  (req, res) => brandController.deleteBrand(req, res)
);
router.patch(
  "/admin/brands/:id/status",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  (req, res) => brandController.toggleBrandStatus(req, res)
);

module.exports = router;
