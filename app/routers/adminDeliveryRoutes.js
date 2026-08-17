const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../middlewire/authMiddleware');
const deliveryController = require('../controller/deliveryController');

// @route   GET /admin/dashboard
// @desc    Get all delivery management dashboard data (EJS/JSON)
router.get(
  '/admin/delivery-staff',
  protect,
  authorize('Super Admin'),
  deliveryController.getDeliveryDashboard
);

// @route   POST /admin/deliveries/assign
// @desc    Assign staff to an order
router.post(
  '/admin/deliveries/assign',
  protect,
  authorize('Super Admin'),
  deliveryController.assignStaff
);

// @route   POST /admin/deliveries/dispatch/:orderId
// @desc    Dispatch order (In Transit)
router.post(
  '/admin/deliveries/dispatch/:orderId',
  protect,
  authorize('Super Admin'),
  deliveryController.dispatchOrder
);

// @route   POST /admin/deliveries/reschedule/:orderId
// @desc    Reschedule failed delivery
router.post(
  '/admin/deliveries/reschedule/:orderId',
  protect,
  authorize('Super Admin'),
  deliveryController.rescheduleDelivery
);

module.exports = router;