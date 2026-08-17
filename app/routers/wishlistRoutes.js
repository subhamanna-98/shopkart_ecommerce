const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewire/authMiddleware");
const { checkUser } = require('../middlewire/authMiddleware');
const WishlistController = require("../controller/wishlistController");

// Customer-ra shudhu access korte parbe
router.get("/",checkUser, protect, authorize("Customer"), WishlistController.getWishlist);
router.post("/toggle", protect, authorize("Customer"), WishlistController.toggleWishlist);
router.get("/remove/:productId", protect, authorize("Customer"), WishlistController.removeFromWishlist);
router.post("/add-all-to-cart", protect, authorize("Customer"), WishlistController.addAllToCart);
router.get("/share-link", protect, authorize("Customer"), WishlistController.shareWishlist);
router.get("/add/:productId", protect, authorize("Customer"), WishlistController.addToWishlistGet);

module.exports = router;