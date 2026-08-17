const Order = require("../models/Order");
const Product = require("../models/Product");
const PDFDocument = require("pdfkit");
const Wishlist = require("../models/wishlistModel");
const User = require("../models/User");
const Cart = require("../models/cartModel");
const sendEmail = require("../utlis/sendEmail");
const getPaymentSuccessTemplate = require("../utlis/emailTemplates/paymentSuccessTemplate");
const getDeliverySuccessTemplate = require("../utlis/emailTemplates/deliverySuccessTemplate");

const Category = require("../models/Category");

const Brand = require("../models/Brand");

const Review = require("../models/Review");
const Offer = require("../models/offerModel");
const Coupon = require("../models/Coupon");

const Contact = require("../models/ContactMessage");
const Newsletter = require("../models/Newsletter");

class OrderController {
  // 1. Create New Order (Customer Checkout)
  static async createOrder(req, res) {
    try {
      const {
        deliveryAddress,
        items,
        paymentMethod,
        totalAmount,
        subtotal,
        discountAmount,
        deliveryCharge,
        taxAmount,
        couponCode,
      } = req.body;

      const userId = req.user._id || req.user.id;
      const name = req.user.name || "Customer";
      const phone = req.user.phone || "";
      const avatar = req.user.avatar || "";

      if (!items || items.length === 0) {
        if (req.xhr || req.headers.accept?.includes("json")) {
          return res
            .status(400)
            .json({ success: false, message: "No items in order." });
        }
        req.flash("error_msg", "Your cart is empty.");
        return res.redirect("/cart");
      }

      const formattedItems = items.map((item) => ({
        productId: item.productId || item.product,
        productName: item.productName || item.name || "Product Item",
        productImage: item.productImage || item.image || "",
        quantity: Number(item.quantity) || 1,
        price: Number(item.price) || 0,
        size: item.size || "",
        color: item.color || "",
      }));

      const orderId = "ORD-" + Date.now();

      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + 4);
      const options = {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      };
      const formattedDeliveryDate = deliveryDate.toLocaleDateString(
        "en-US",
        options
      );

      const newOrder = new Order({
        orderId,
        customer: { userId, name, phone, avatar },
        deliveryAddress,
        items: formattedItems,
        paymentMethod,
        subtotal: subtotal || totalAmount,
        discount: discountAmount || 0,
        deliveryCharge:
          deliveryCharge !== undefined ? Number(deliveryCharge) : 50,
        tax: taxAmount || 0,
        totalAmount,
        estimatedDelivery: formattedDeliveryDate,
        currentStatus: "Processing",
        couponCode: couponCode || null,
      });

      await newOrder.save();

      try {
        let customerEmail = "";
        let customerName = "Valued Customer";

        if (newOrder.customer) {
          customerName = newOrder.customer.name || customerName;
          customerEmail = newOrder.customer.email || customerEmail;
        }

        if (!customerEmail && newOrder.customer?.userId) {
          const userDoc = await User.findById(newOrder.customer.userId);
          if (userDoc) {
            customerEmail = userDoc.email;
            customerName = userDoc.name || customerName;
          }
        }

        if (!customerEmail && newOrder.deliveryAddress?.email) {
          customerEmail = newOrder.deliveryAddress.email;
        }

        if (customerEmail) {
          await sendEmail({
            email: customerEmail,
            subject: `Order Confirmation & Invoice - ${newOrder.orderId}`,
            html: getPaymentSuccessTemplate({
              customerName: customerName,
              orderId: newOrder.orderId,
              paymentId:
                newOrder.paymentInfo?.id ||
                newOrder.paymentMethod ||
                "Online / COD",
              totalAmount: newOrder.totalAmount,
              deliveryAddress: `${newOrder.deliveryAddress?.street || ""}, ${
                newOrder.deliveryAddress?.city || ""
              }`,
              trackingUrl: `https://yourdomain.com/orders/confirmation/${newOrder._id}`,
            }),
          });
          console.log(
            "Order placement & invoice email sent to:",
            customerEmail
          );
        }
      } catch (emailErr) {
        console.error("Order Email Sending Error:", emailErr.message);
      }

      if (req.xhr || req.headers.accept?.includes("json")) {
        return res.status(201).json({
          success: true,
          message: "Order placed successfully!",
          order: newOrder,
          redirectUrl: `/orders/confirmation/${newOrder._id}`,
        });
      }

      req.flash("success_msg", "Order placed successfully!");
      return res.redirect(`/orders/confirmation/${newOrder._id}`);
    } catch (error) {
      console.error("Create Order Error:", error);
      if (req.xhr || req.headers.accept?.includes("json")) {
        return res.status(500).json({ success: false, message: error.message });
      }
      req.flash("error_msg", "Failed to place order: " + error.message);
      return res.redirect("back");
    }
  }

  // 2. Get Customer's Orders

  static async getMyOrders(req, res) {
    try {
      const userId = req.user._id || req.user.id;
      const { status } = req.query; // Query parameter theke status nilam

      let filter = { "customer.userId": userId };
      if (status && status !== "All") {
        filter.currentStatus = status;
      }

      const orders = await Order.find(filter).sort({ createdAt: -1 });

      // Total counts ba stats calculate korar jonno (Sidebar ebong Badges-er jonno)
      const totalOrders = await Order.countDocuments({
        "customer.userId": userId,
      });
      const wishlist = await Wishlist.findOne({ userId: req.user?._id });
      const wishlistCount = wishlist ? wishlist.products.length : 0;

      const cart = await Cart.findOne({ userId: req.user?._id });
      const cartCount = cart
        ? cart.items.reduce((acc, item) => acc + item.quantity, 0)
        : 0;

      return res.render("customer/my-orders", {
        user: req.user,
        orders,
        stats: { totalOrders },
        wishlistCount,
        cartCount,
        totalOrders,
      });
    } catch (error) {
      console.error("Get Orders Error:", error);
      req.flash("error_msg", "Failed to load orders.");
      return res.redirect("/");
    }
  }

  // 6. Get Single Order Details / Confirmation Page
  static async getOrderConfirmation(req, res) {
    try {
      const orderId = req.params.id;
      const order = await Order.findById(orderId);

      if (!order) {
        if (req.flash) req.flash("error_msg", "Order not found.");
        return res.redirect("/");
      }

      return res.render("customer/order-success", {
        title: "Order Confirmation",
        order,
        user: req.user,
      });
    } catch (error) {
      console.error("Confirmation Error:", error);
      return res.status(500).send("Server Error");
    }
  }
  // cancel
  static async cancelOrder(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?._id || req.user?.id;

     
      const order = await Order.findOne({
        $or: [{ _id: id }, { orderId: id }],
      });

      if (!order) {
        if (req.flash) req.flash("error_msg", "Order not found.");
        return res
          .status(404)
          .json({ success: false, message: "Order not found." });
      }

      
      if (
        order.currentStatus === "Delivered" ||
        order.currentStatus === "Cancelled"
      ) {
        if (req.flash)
          req.flash(
            "error_msg",
            `Order cannot be cancelled as it is already ${order.currentStatus.toLowerCase()}.`
          );
        return res.status(400).json({
          success: false,
          message: `Order cannot be cancelled as it is already ${order.currentStatus.toLowerCase()}.`,
        });
      }

      
      order.currentStatus = "Cancelled";
      await order.save();

     

      if (req.flash)
        req.flash("success_msg", "Order has been cancelled successfully.");

     
      if (
        req.xhr ||
        req.headers.accept?.indexOf("json") > -1 ||
        req.body.isApi
      ) {
        return res.status(200).json({
          success: true,
          message: "Order cancelled successfully.",
        });
      }

      
      return res.redirect("/orders/my-orders");
    } catch (error) {
      console.error("Cancel Order Error:", error);
      if (req.body.isApi || req.xhr) {
        return res
          .status(500)
          .json({ success: false, message: "Internal Server Error" });
      }
      return res.status(500).send("Server Error");
    }
  }
  // pdf
  static async downloadInvoice(req, res) {
    try {
      const { id } = req.params;

      
      const order = await Order.findOne({
        $or: [{ _id: id }, { orderId: id }],
      });

      if (!order) {
        if (req.flash) req.flash("error_msg", "Invoice not found.");
        return res.redirect("/");
      }

      return res.render("customer/invoice", {
        title: `Invoice - ${order.orderId || order._id}`,
        order,
        user: req.user || order.customer,
        subtotal: order.subtotal || 0,
        deliveryCharge: order.deliveryCharge || 0,
        grandTotal: order.totalAmount || order.grandTotal || 0,
        discount: order.discount || 0,
      });
    } catch (error) {
      console.error("Invoice Error:", error);
      return res.status(500).send("Server Error");
    }
  }

  // track-order

  static async trackOrderPage(req, res) {
    try {
      const { id } = req.params;
      const order = await Order.findOne({
        $or: [{ _id: id }, { orderId: id }],
      });

      if (!order) {
        req.flash("error_msg", "Order not found for tracking.");
        return res.redirect("/");
      }

      res.render("customer/order-tracking", {
        user: req.user,
        order,
      });
    } catch (error) {
      console.error("Tracking Error:", error);
      req.flash("error_msg", "Could not load tracking details.");
      return res.redirect("/");
    }
  }
  //

  static async returnOrderPage(req, res) {
    try {
      const { id } = req.params;
    
      const order = await Order.findOne({ _id: id, user: req.user._id });

      if (!order) {
        if (req.xhr || req.headers.accept.indexOf("json") > -1) {
          return res
            .status(404)
            .json({ success: false, message: "Order not found." });
        }
        req.flash("error_msg", "Order not found.");
        return res.redirect("/");
      }

      if (order.currentStatus !== "Delivered") {
        req.flash(
          "error_msg",
          "Only delivered orders can be returned or exchanged."
        );
        return res.redirect(`/orders/confirmation/${order._id}`);
      }

      res.render("customer/return-order", {
        user: req.user,
        order,
      });
    } catch (error) {
      console.error("Return Page Error:", error);
      req.flash("error_msg", "Could not load return page.");
      return res.redirect("/");
    }
  }

  static async submitReturnRequest(req, res) {
    try {
      const { id } = req.params;
      const { requestType, reason, comments } = req.body;

      
      const order = await Order.findOne({ _id: id, user: req.user._id });

      if (!order) {
        return res
          .status(404)
          .json({ success: false, message: "Order not found." });
      }

      order.currentStatus = "Return Pickup"; 
      order.returnReason = `${requestType} - ${reason} (${
        comments || "No comments"
      })`;

      await order.save();

      return res.status(200).json({
        success: true,
        message: `${requestType} request submitted successfully!`,
      });
    } catch (error) {
      console.error("Submit Return Error:", error);
      return res
        .status(500)
        .json({ success: false, message: "Server error occurred." });
    }
  }

  // 3. Admin: Get All Orders
 static async getAllOrdersAdmin(req, res) {
    try {
      const { status } = req.query;
      let filter = {};
      if (status && status !== "All") {
        filter.currentStatus = status;
      }

      // Pagination Configuration
      const page = parseInt(req.query.page) || 1;
      const limit = 8; 
      const skip = (page - 1) * limit;

      // Total orders count based on filter (for pagination calculation)
      const totalFilteredOrders = await Order.countDocuments(filter);
      const totalPages = Math.ceil(totalFilteredOrders / limit) || 1;

      // Fetch orders with pagination & sorting
      const orders = await Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      // Dashboard Counts
      const totalCategories = await Category.countDocuments();
      const totalOrders = await Order.countDocuments();
      const totalCustomers = await User.countDocuments({ role: "Customer" });
      const totalNewsletter = await Newsletter.countDocuments();
      const totalCoupons = await Coupon.countDocuments();
      const totalReviews = await Review.countDocuments();
      const totalContactMessages = await Contact.countDocuments();
      const totalBrands = await Brand.countDocuments();
      const totalProducts = await Product.countDocuments();

      return res.render("admin/orders", {
        user: req.user,
        orders,
        currentStatus: status || "All",
        currentPage: page,
        totalPages,
        totalFilteredOrders,
        totalCategories,
        totalOrders,
        totalCustomers,
        totalNewsletter,
        totalCoupons,
        totalReviews,
        totalContactMessages,
        totalBrands,
        totalProducts,
      });
    } catch (error) {
      console.error("Admin Orders Error:", error);
      if (req.flash) req.flash("error_msg", "Failed to load admin orders.");
      return res.redirect("/admin/dashboard");
    }
  }
  //
  // 7. Admin: Get Single Order Details Page
  static async getAdminOrderDetails(req, res) {
    try {
      const { id } = req.params;
      const order = await Order.findById(id).populate("assignedStaff");

      if (!order) {
        if (req.flash) req.flash("error_msg", "Order not found.");
        return res.redirect("/orders/admin/all");
      }
      let customerTotalOrders = 0;
      if (order.customer && order.customer.userId) {
        customerTotalOrders = await Order.countDocuments({
          "customer.userId": order.customer.userId,
        });
      }
      const totalOrders = await Order.countDocuments();
      const staffList = await User.find({ role: "Delivery Staff" });
      return res.render("admin/order-details", {
        user: req.user,
        order,
        customerTotalOrders,
        totalOrders,
        staffList,
      });
    } catch (error) {
      console.error("Admin Order Details Error:", error);
      if (req.flash) req.flash("error_msg", "Failed to load order details.");
      return res.redirect("/orders/admin/all");
    }
  }
  static async adminUpdateOrder(req, res) {
    try {
      const { orderId } = req.params;
      const { currentStatus, assignedStaff } = req.body;

      const order = await Order.findById(orderId);
      if (!order) {
        if (req.flash) req.flash("error_msg", "Order not found.");
        return res.redirect("back");
      }

      if (currentStatus) {
        order.currentStatus = currentStatus;
      }

      if (assignedStaff) {
        order.assignedStaff = assignedStaff;
      }

      await order.save();

      if (req.flash)
        req.flash("success_msg", "Order updated successfully by Admin!");
      return res.redirect("/orders/admin/all");
    } catch (error) {
      console.error("Admin Update Error:", error);
      if (req.flash) req.flash("error_msg", "Failed to update order.");
      return res.redirect("/orders/admin/all");
    }
  }
  
  // 4. Admin/Staff: Update Order Status
  static async updateOrderStatus(req, res) {
    try {
      const { orderId } = req.params;
      const { currentStatus, failReason, returnReason, assignedStaff } =
        req.body;

    
      const order = await Order.findById(orderId).populate("customer.userId");
      if (!order) {
        if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
          return res
            .status(404)
            .json({ success: false, message: "Order not found." });
        }
        if (req.flash) req.flash("error_msg", "Order not found.");
        return res.redirect("/staff/dashboard");
      }

      
      if (currentStatus) order.currentStatus = currentStatus;
      if (failReason) order.failReason = failReason;
      if (returnReason) order.returnReason = returnReason;

     
      if (assignedStaff !== undefined) {
        order.assignedStaff = assignedStaff === "" ? null : assignedStaff;
      }

      await order.save();

      
      if (currentStatus === "Delivered") {
        try {
          let customerEmail = "";
          let customerName = "Valued Customer";

          if (order.customer) {
            customerName = order.customer.name || customerName;
            customerEmail = order.customer.email || customerEmail;
          }

          if (!customerEmail && order.customer?.userId) {
            const userDoc = await User.findById(order.customer.userId);
            if (userDoc) {
              customerEmail = userDoc.email;
              customerName = userDoc.name || customerName;
            }
          }

          if (!customerEmail && order.deliveryAddress?.email) {
            customerEmail = order.deliveryAddress.email;
          }

          if (customerEmail) {
            const formattedDate = new Date().toLocaleString("en-US", {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "numeric",
              minute: "numeric",
              hour12: true,
            });

          
            await sendEmail({
              email: customerEmail,
              subject: `✅ Delivered! Your order has arrived - ${order.orderId}`,
              html: getDeliverySuccessTemplate({
                customerName: customerName,
                orderId: order.orderId,
                deliveredAt: formattedDate,
                receivedBy: `${customerName} (Verified)`,
                deliveryAgent: order.assignedStaff
                  ? "Assigned Delivery Staff"
                  : "ShopKart Delivery Partner",
                reviewUrl: `https://yourdomain.com/orders/review/${order._id}`,
                helpUrl: `https://yourdomain.com/help`,
              }),
            });
            
          }
        } catch (deliveryEmailErr) {
          console.error("Delivery Email Error:", deliveryEmailErr.message);
        }
      }

      
      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(200).json({
          success: true,
          message: "Order status updated successfully.",
        });
      }

      
      if (req.flash)
        req.flash("success_msg", "Order status updated successfully!");
      return res.redirect("/staff/dashboard");
    } catch (error) {
      console.error("Update Status Error:", error);

      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res
          .status(500)
          .json({ success: false, message: "Failed to update status." });
      }

      if (req.flash) req.flash("error_msg", "Failed to update status.");
      return res.redirect("/staff/dashboard");
    }
  }
  //
  // 5. Admin: Assign Delivery Staff
  static async assignStaff(req, res) {
    try {
      const { orderId } = req.params;
      const { staffId } = req.body;

      await Order.findByIdAndUpdate(orderId, {
        assignedStaff: staffId || null,
      });

      
      if (req.xhr || req.headers.accept.indexOf("json") > -1) {
        return res.status(200).json({
          success: true,
          message: "Delivery staff assigned successfully.",
        });
      }

      
      if (req.flash)
        req.flash("success_msg", "Delivery staff assigned successfully.");
      return res.redirect("/orders/admin/all");
    } catch (error) {
      console.error("Assign Staff Error:", error);

      if (req.xhr || req.headers.accept.indexOf("json") > -1) {
        return res
          .status(500)
          .json({ success: false, message: "Failed to assign staff." });
      }

      if (req.flash) req.flash("error_msg", "Failed to assign staff.");
      return res.redirect("/orders/admin/all");
    }
  }
}

module.exports = OrderController;
