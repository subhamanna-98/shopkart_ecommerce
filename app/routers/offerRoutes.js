const express = require('express');
const router = express.Router();

// Assuming you have authentication middlewares setup
const { protect, authorize } = require('../middlewire/authMiddleware');
const offerController = require('../controller/offerController');

// ==========================================
// Admin Offer Management Routes
// ==========================================

// Get Offers Page (or JSON list)
router.get(
  '/admin/offers', 
  protect, 
  authorize('Super Admin'), 
  offerController.getOffersPage
);

// Create New Offer
router.post(
  '/admin/offer/create', 
  protect, 
  authorize('Super Admin'), 
  offerController.createOffer
);

// Update Offer (Direct form submit triggers this route)
router.post(
  '/admin/offer/update/:id', 
  protect, 
  authorize('Super Admin'), 
  offerController.updateOffer
);

// Delete Offer (AJAX/Fetch delete)
router.delete(
  '/admin/offer/delete/:id', 
  protect, 
  authorize('Super Admin'), 
  offerController.deleteOffer
);

module.exports = router;