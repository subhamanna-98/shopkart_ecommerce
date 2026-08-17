

const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order'); 
const Cart = require('../models/cartModel'); 
const sendEmail = require('../utlis/sendEmail'); 
const getPaymentSuccessTemplate = require('../utlis/emailTemplates/paymentSuccessTemplate'); 
const User = require("../models/User")
class PaymentController {
  constructor() {
    this.razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });

    this.createOrder = this.createOrder.bind(this);
    this.verifyPayment = this.verifyPayment.bind(this);
  }

  
  async createOrder(req, res) {
    try {
      const { amount } = req.body;

      const options = {
        amount: Math.round(amount * 100), 
        currency: "INR",
        receipt: `receipt_shopkart_${Date.now()}`
      };

      const order = await this.razorpayInstance.orders.create(options);

      return res.status(200).json({
        success: true,
        keyId: process.env.RAZORPAY_KEY_ID,
        orderId: order.id,
        amount: order.amount
      });
    } catch (error) {
      console.error("Razorpay Order Error:", error);
      return res.status(500).json({ 
        success: false, 
        message: "Failed to create payment order" 
      });
    }
  }

  async verifyPayment(req, res) {
    try {
      const { 
        razorpay_order_id, 
        razorpay_payment_id, 
        razorpay_signature, 
        orderData 
      } = req.body;

     
      const safeOrderData = orderData || {};

   
      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest("hex");

      const isAuthentic = expectedSignature === razorpay_signature;

      if (!isAuthentic) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment signature"
        });
      }

    
      const cart = await Cart.findOne({ 
        $or: [{ userId: req.user?._id }, { user: req.user?._id }] 
      }).populate("items.productId");
let discountAmount = cart && cart.appliedCoupon && cart.appliedCoupon.discountAmount ? cart.appliedCoupon.discountAmount : (safeOrderData.discount || 0);
let appliedCouponCode = cart && cart.appliedCoupon && cart.appliedCoupon.code ? cart.appliedCoupon.code : (safeOrderData.couponCode || null);
      let formattedItems = [];

      if (cart && cart.items && cart.items.length > 0) {
        formattedItems = cart.items.map(item => {
          const prod = item.productId || item.product || {};
          return {
            productId: prod._id || item.productId || item.product,
            productName: prod.name || prod.title || item.name || "Product Item",
            productImage: prod.thumbnail || prod.image || (prod.images && prod.images[0]) || "",
            quantity: Number(item.quantity) || 1,
            price: Number(item.price || prod.price) || 0,
            size: item.size || "",
            color: item.color || ""
          };
        });
      } else if (safeOrderData.items && safeOrderData.items.length > 0) {
        formattedItems = safeOrderData.items;
      }

      if (formattedItems.length === 0) {
        return res.status(400).json({ 
          success: false, 
          message: "Cart is empty or not found during payment verification" 
        });
      }

      
      const userId = req.user?._id || req.user?.id;
      const freshUser = userId ? await User.findById(userId) : null;
      let selectedAddr = null;
      
      const userAddresses = freshUser?.addresses || req.user?.addresses || [];

      if (safeOrderData.deliveryAddressId && userAddresses.length > 0) {
        selectedAddr = userAddresses.find(addr => 
          addr && addr._id && addr._id.toString() === safeOrderData.deliveryAddressId.toString()
        );
      }

      if (!selectedAddr && userAddresses.length > 0) {
        selectedAddr = userAddresses.find(addr => addr && addr.isDefault) || userAddresses[0];
      }

   
      const formattedDeliveryAddress = {
        fullName: selectedAddr?.fullName || req.user?.name || "Customer",
        street: selectedAddr?.street || "Standard Delivery Address",
        city: selectedAddr?.city || "N/A",
        state: selectedAddr?.state || "N/A",
        zipCode: selectedAddr?.zipCode || "N/A",
        phone: selectedAddr?.phone || req.user?.phone || "N/A"
      };

      
      const newOrder = new Order({
        user: userId,
        orderId: razorpay_order_id,
        items: formattedItems,
        totalAmount: safeOrderData.totalAmount || 0,
        subtotal: safeOrderData.subtotal || safeOrderData.totalAmount || 0,
        deliveryAddress: formattedDeliveryAddress,
        paymentMethod: "Online", 
        discount: discountAmount,       
  couponCode: appliedCouponCode,
        customer: {
          userId: userId,
          name: req.user?.name || "Customer",
          phone: req.user?.phone || "",
          avatar: req.user?.avatar || ""
        },
        paymentInfo: {
          id: razorpay_payment_id,
          status: "Paid",
          method: "Online"
        },
        currentStatus: "Processing"
      });

      const savedOrder = await newOrder.save();

     
      if (userId) {
        await Cart.findOneAndDelete({ $or: [{ userId: userId }, { user: userId }] });
      }

      
      // if (req.user && req.user.email) {
      //   const streetVal = savedOrder.deliveryAddress?.street || "Standard Address";
      //   const cityVal = savedOrder.deliveryAddress?.city || "";
      //   const zipVal = savedOrder.deliveryAddress?.zipCode || "";

      //   await sendEmail({
      //     email: req.user.email,
      //     subject: `Order Confirmation & Invoice - ${savedOrder.orderId}`,
      //     html: getPaymentSuccessTemplate({
      //       orderId: savedOrder.orderId,
      //       paymentId: savedOrder.paymentInfo?.id || razorpay_payment_id,
      //       totalAmount: savedOrder.totalAmount,
      //       deliveryAddress: `${streetVal}, ${cityVal} - ${zipVal}`.trim(),
      //       trackingUrl: `https://yourdomain.com/orders/confirmation/${savedOrder._id}`
      //     })
      //   }).catch(err => console.log("Email sending failed:", err.message));
      // }
    
      try {
        let customerEmail = req.user?.email || freshUser?.email || savedOrder.deliveryAddress?.email;
        let customerName = req.user?.name || freshUser?.name || savedOrder.customer?.name || "Valued Customer";
console.log("Target Customer Email Found:", customerEmail);
        if (customerEmail) {
          const streetVal = savedOrder.deliveryAddress?.street || "Standard Address";
          const cityVal = savedOrder.deliveryAddress?.city || "";
          const zipVal = savedOrder.deliveryAddress?.zipCode || "";

          await sendEmail({
            email: customerEmail,
            subject: `Order Confirmation & Invoice - ${savedOrder.orderId}`,
            html: getPaymentSuccessTemplate({
              customerName: customerName,
              orderId: savedOrder.orderId,
              paymentId: savedOrder.paymentInfo?.id || razorpay_payment_id || "Online Paid",
              totalAmount: savedOrder.totalAmount,
              deliveryAddress: `${streetVal}, ${cityVal} - ${zipVal}`.trim(),
              trackingUrl: `https://yourdomain.com/orders/confirmation/${savedOrder._id}`
            })
          });
          console.log("Order & Payment success email sent successfully to:", customerEmail);
        } else {
          console.log("Email Warning: Customer email not found for order:", savedOrder.orderId);
        }
      } catch (emailErr) {
        console.error("Email sending failed during verification:", emailErr.message);
      }
      return res.status(200).json({
        success: true,
        message: "Payment verified successfully",
        redirectUrl: `/orders/confirmation/${savedOrder._id}`
      });

    } catch (error) {
      console.error("Payment Verification Error:", error);
      return res.status(500).json({ 
        success: false, 
        message: "Internal Server Error during verification: " + error.message 
      });
    }
  }
}

module.exports = new PaymentController();