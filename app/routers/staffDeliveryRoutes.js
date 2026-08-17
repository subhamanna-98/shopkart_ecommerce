const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middlewire/authMiddleware");
const deliveryController = require("../controller/deliveryController");

// @route   POST /api/staff/login
// @desc    Delivery staff login (Public route, no protection needed)
router.post("/staff/login", deliveryController.staffLogin);

// @route   GET /api/staff/orders/:staffId
// @desc    Get assigned orders for delivery boy
router.get(
  "/api/staff/orders/:staffId",
  protect,
  authorize("Delivery Staff", "Super Admin"),
  deliveryController.getStaffAssignedOrders
);

// @route   POST /api/staff/update-status/:orderId
// @desc    Update order status to Delivered or Failed by staff
router.post(
  "/api/staff/update-status/:orderId",
  protect,
  authorize("Delivery Staff", "Super Admin"),
  deliveryController.updateOrderStatusByStaff
);
// ==========================================
// 1. ADMIN ROUTES (Delivery Management Page)
// ==========================================

// ড্যাশবোর্ড বা ডেলিভারি ম্যানেজমেন্ট পেজ লোড করার রাউট
router.get(
  "/admin/deliveries",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  deliveryController.getDeliveryDashboard
);

// অর্ডার এ স্টাফ অ্যাসাইন করার রাউট
router.post(
  "/admin/deliveries/assign",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  deliveryController.assignStaff
);

// অর্ডার ডিসপ্যাচ করার রাউট (Ready to Dispatch -> In Transit)
router.post(
  "/admin/deliveries/dispatch/:orderId",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  deliveryController.dispatchOrder
);

// ফেল করা অর্ডার রিশিডিউল করার রাউট
router.post(
  "/admin/deliveries/reschedule/:orderId",
  protect,
  authorize("Super Admin", "Inventory Manager"),
  deliveryController.rescheduleDelivery
);

// স্টাফ ড্যাশবোর্ড পেজ রেন্ডার করার রাউট
router.get(
  '/staff/dashboard', 
  protect, 
  authorize('Delivery Staff', 'Super Admin'), 
  deliveryController.getStaffDashboard
);
module.exports = router;
