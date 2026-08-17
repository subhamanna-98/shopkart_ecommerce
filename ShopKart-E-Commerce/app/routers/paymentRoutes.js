// const express = require("express");
// const router = express.Router();
// const PaymentController = require("../controller/paymentController"); 
// const { protect, authorize } = require("../middlewire/authMiddleware");


// router.post("/create-razorpay-order", protect, authorize("Customer", "Admin","Super Admin"), PaymentController.createRazorpayOrder);


// router.post("/verify-payment", protect, authorize("Customer", "Admin","Super Admin"), PaymentController.verifyPayment);

// module.exports = router;

const express = require('express');
const router = express.Router();

const {  protect, authorize } = require('../middlewire/authMiddleware'); 
const paymentController = require('../controller/PaymentController');

router.post('/create-order', protect, authorize("Customer", "Admin","Super Admin"), paymentController.createOrder);
router.post('/verify-payment',protect, authorize("Customer", "Admin","Super Admin"), paymentController.verifyPayment);

module.exports = router;