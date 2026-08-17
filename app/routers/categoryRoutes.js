const express = require("express");
const router = express.Router();

const { upload } = require("../config/cloudinary");
const { protect, authorize } = require("../middlewire/authMiddleware");
const categoryController = require("../controller/categoryController");

// GET Categories
router.get(
  "/admin/categories",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  (req, res) => categoryController.getCategories(req, res)
);

// CREATE Category (Cloudinary Middleware Upload)
router.post(
  "/admin/categories",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  upload.single("image"),
  (req, res) => categoryController.createCategory(req, res)
);

// UPDATE Category
router.put(
  "/admin/categories/:id",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  upload.single("image"),
  (req, res) => categoryController.updateCategory(req, res)
);

// DELETE Category
router.delete(
  "/admin/categories/:id",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  (req, res) => categoryController.deleteCategory(req, res)
);

module.exports = router;
