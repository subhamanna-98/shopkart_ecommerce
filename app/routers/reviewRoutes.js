const express = require('express');
const router = express.Router();

const { protect, authorize } = require("../middlewire/authMiddleware");
const ReviewController = require('../controller/reviewController');
const { checkUser } = require('../middlewire/authMiddleware');
// ==========================================
// 1. Customer & General Routes 
// ==========================================

router.get('/my-reviews', protect, authorize("Customer", "Super Admin", "Admin"), ReviewController.getCustomerReviewsPage);
router.post('/add', protect, authorize("Customer", "Super Admin", "Admin"), ReviewController.addReview);
router.post('/edit/:reviewId', protect, authorize("Customer"), ReviewController.editReview);
router.delete('/delete/:reviewId', protect, authorize("Customer", "Super Admin", "Admin"), ReviewController.deleteReview);
router.post('/delete/:reviewId', protect, authorize("Customer", "Super Admin", "Admin"), ReviewController.deleteReview); 
router.post('/report/:reviewId', protect, authorize("Customer"), ReviewController.reportReview);
router.get('/account/reviews',checkUser, protect, authorize("Customer"), ReviewController.getUserReviews);
router.delete('/delete/:id', protect,authorize("Customer"), ReviewController.deleteReview);
// ==========================================
// 2. Admin & Manager Routes 
// ==========================================


router.get('/admin/reviews', protect, authorize("Super Admin", "Admin", "Inventory Manager"), ReviewController.getAdminReviewsPage);


router.post('/admin/approve/:reviewId', protect, authorize("Super Admin", "Admin",), ReviewController.toggleReviewApproval);
router.post(
  "/admin/reply/:reviewId",
  protect,
  authorize("Super Admin", "Admin", "Inventory Manager"),
  ReviewController.replyOrRejectReview
);


router.post('/admin/delete/:reviewId', protect, authorize("Super Admin", "Admin"), ReviewController.deleteReview);
router.delete('/admin/delete/:reviewId', protect, authorize("Super Admin", "Admin"), ReviewController.deleteReview);

module.exports = router;