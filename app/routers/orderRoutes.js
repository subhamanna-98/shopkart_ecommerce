const express = require("express");
const router = express.Router();
const OrderController = require("../controller/orderController");
const { protect, authorize } = require("../middlewire/authMiddleware");

// Customer Routes
router.post("/create", protect, authorize("Customer", "Admin", "Super Admin"), OrderController.createOrder);
router.get("/my-orders", protect, authorize("Customer"), OrderController.getMyOrders);
router.get("/confirmation/:id", protect, OrderController.getOrderConfirmation);
router.get("/invoice/:id", protect,authorize("Customer"), OrderController.downloadInvoice);
router.get("/track/:id", protect, authorize("Customer"),OrderController.trackOrderPage);
router.post("/cancel/:id",protect,authorize("Customer"), OrderController.cancelOrder);

router.get(
  '/return/:id', 
  protect,
  authorize("Customer"), 
  OrderController.returnOrderPage
);


router.post(
  '/return/:id', 
  protect, 
  authorize("Customer"),
  OrderController.submitReturnRequest
);

// Admin & Manager Routes
router.post("/admin/update-order/:orderId", protect, authorize("Super Admin", "Admin"), OrderController.adminUpdateOrder);
router.get("/admin/all", protect, authorize("Super Admin", "Admin", "Inventory Manager"), OrderController.getAllOrdersAdmin);
router.get("/admin/details/:id", protect, authorize("Super Admin", "Admin", "Inventory Manager"), OrderController.getAdminOrderDetails)
router.post("/admin/update-status/:orderId", protect, authorize("Super Admin", "Admin", "Delivery Staff"), OrderController.updateOrderStatus);
router.post("/admin/assign-staff/:orderId", protect, authorize("Super Admin", "Admin"), OrderController.assignStaff);

module.exports = router;