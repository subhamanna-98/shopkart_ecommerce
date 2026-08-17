const express = require("express");
const router = express.Router();

const { uploadProductImages } = require("../config/cloudinary");
const { body } = require("express-validator");
const { protect, authorize } = require("../middlewire/authMiddleware");
const { checkUser } = require('../middlewire/authMiddleware');
const ProductController = require("../controller/productController");

const productValidationRules = [
  body("name").trim().notEmpty().withMessage("Product name is required"),
  body("sku").trim().notEmpty().withMessage("Base SKU is required"),
  body("price").isNumeric().withMessage("Price must be a valid number"),
  body("stock").isNumeric().withMessage("Stock must be a valid number"),
  body("category").isMongoId().withMessage("Valid Category ID required"),
  body("brand").isMongoId().withMessage("Valid Brand ID required"),
];

router.get(
  "/",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  ProductController.getProductsPage
);

router.post(
  "/",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  uploadProductImages,
  productValidationRules,
  ProductController.createProduct
);

router.put(
  "/:id",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  uploadProductImages,
  ProductController.updateProduct
);

router.delete(
  "/:id",
  protect,
  authorize("Super Admin"),
  ProductController.deleteProduct
);
// get-shop
router.get("/shop",checkUser, ProductController.getShopPage);
router.get(
  "/add",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  ProductController.getAddProductPage
);
router.get('/details/pdt', ProductController.getProductDetails);
router.get("/details/:id", ProductController.getProductDetails);
router.get("/:id", ProductController.getProductDetails);

router.get("/category/:categoryId", ProductController.getProductsByCategory);

;

module.exports = router;