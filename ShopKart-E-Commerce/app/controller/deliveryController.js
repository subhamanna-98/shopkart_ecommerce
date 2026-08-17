const Order = require('../models/Order');
const DeliveryStaff = require('../models/DeliveryStaff');
const DeliveryLog = require('../models/DeliveryLog');
const sendEmail = require('../utlis/sendEmail'); 
const getDeliverySuccessTemplate = require('../utlis/emailTemplates/deliverySuccessTemplate');
const User = require("../models/User")
class DeliveryController {
  
  // Get all deliveries dashboard data (Supports both API JSON & EJS Rendering)
  async getDeliveryDashboard(req, res) {
    try {
      const readyToDispatch = await Order.find({ currentStatus: 'Ready to Dispatch' })
  .populate('assignedStaff')
  .populate('customer');

const inTransit = await Order.find({ currentStatus: 'In Transit' })
  .populate('assignedStaff')
  .populate('customer');

const deliveredToday = await Order.find({ currentStatus: 'Delivered' })
  .populate('assignedStaff')
  .populate('customer');
      const failedDeliveries = await Order.find({ currentStatus: 'Failed' }).populate('assignedStaff');
      const returnPickups = await Order.find({ currentStatus: 'Return Pickup' }).populate('assignedStaff');
      
      const staffList = await DeliveryStaff.find({ status: 'Active' });

      // Counts for stat cards & tabs
      const counts = {
        ready: readyToDispatch.length,
        transit: inTransit.length,
        delivered: deliveredToday.length,
        failed: failedDeliveries.length,
        returns: returnPickups.length
      };

      // If API request (JSON)
      if (req.xhr || req.headers.accept?.includes('application/json')) {
        return res.status(200).json({
          success: true,
          counts,
          data: { readyToDispatch, inTransit, deliveredToday, failedDeliveries, returnPickups, staffList }
        });
      }

      // If EJS Page Rendering
      res.render('admin/delivery-management', {
        counts,
        readyToDispatch,
        inTransit,
        deliveredToday,
        failedDeliveries,
        returnPickups,
        staffList,
        user: req.user
      });
    } catch (error) {
      console.error('Error fetching delivery dashboard:', error);
      res.status(500).json({ success: false, message: 'Server Error' });
    }
  }

  // Assign Delivery Staff to an Order
  // Assign Delivery Staff to an Order
  async assignStaff(req, res) {
    try {
      console.log("BODY DATA RECEIVED:", req.body);
      const { orderId, staffId } = req.body;

      const order = await Order.findById(orderId);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }

      const staff = await DeliveryStaff.findById(staffId);
      if (!staff) {
        return res.status(404).json({ success: false, message: 'Delivery staff not found' });
      }

      
      order.assignedStaff = staffId;
      
      await order.save();

     
      await DeliveryLog.create({
        orderId: order._id,
        staffId: staffId,
        status: 'Assigned'
      });

      
      const updatedOrder = await Order.findById(orderId).populate('assignedStaff');

      res.status(200).json({ 
        success: true, 
        message: 'Staff assigned successfully', 
        order: updatedOrder 
      });
    } catch (error) {
      console.error('Error assigning staff:', error);
      res.status(500).json({ success: false, message: 'Server Error' });
    }
  }

  // Dispatch Order (Move from Ready to Dispatch -> In Transit)
  async dispatchOrder(req, res) {
    try {
      const { orderId } = req.params;

      const order = await Order.findById(orderId);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }

     
      if (!order.assignedStaff) {
        return res.status(400).json({ success: false, message: 'Please assign staff first!' });
      }

      
      order.currentStatus = 'In Transit';
      await order.save();

    
      await DeliveryLog.findOneAndUpdate(
        { orderId: order._id, status: 'Assigned' },
        { status: 'In Transit' },
        { sort: { createdAt: -1 } }
      );

      res.status(200).json({ success: true, message: 'Order dispatched successfully' });
    } catch (error) {
      console.error('Error dispatching order:', error);
      res.status(500).json({ success: false, message: 'Server Error' });
    }
  }

  // Reschedule Failed Delivery
  async rescheduleDelivery(req, res) {
    try {
      const { orderId } = req.params;

      const order = await Order.findById(orderId);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }

      order.currentStatus = 'Ready to Dispatch';
      order.failReason = null;
      await order.save();

      res.status(200).json({ success: true, message: 'Order rescheduled to ready state', order });
    } catch (error) {
      console.error('Error rescheduling delivery:', error);
      res.status(500).json({ success: false, message: 'Server Error' });
    }
  }

  // Staff Login
  async staffLogin(req, res) {
    try {
      const { phone, staffId } = req.body;
      const staff = await DeliveryStaff.findOne({ phone, staffId });
      
      if (!staff) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      // Token ba session generate korar logic ekhane thakbe (e.g., JWT)
      res.status(200).json({ success: true, message: 'Login successful', staff });
    } catch (error) {
      console.error('Staff Login Error:', error);
      res.status(500).json({ success: false, message: 'Server Error' });
    }
  }

  // Get Assigned Orders for a Specific Staff
  async getStaffAssignedOrders(req, res) {
    try {
      const { staffId } = req.params;
      const orders = await Order.find({ 
        assignedStaff: staffId, 
        currentStatus: 'In Transit' 
      });

      res.status(200).json({ success: true, orders });
    } catch (error) {
      console.error('Error fetching staff orders:', error);
      res.status(500).json({ success: false, message: 'Server Error' });
    }
  }

  // Update Order Status by Staff (Delivered or Failed)
  async updateOrderStatusByStaff(req, res) {
    try {
      const { orderId } = req.params;
      const { status, failReason } = req.body; // status: 'Delivered' or 'Failed'

      const order = await Order.findById(orderId);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }

      order.currentStatus = status;
      if (status === 'Failed') {
        order.failReason = failReason || 'Customer unreachable';
      }
      await order.save();

      // Delivery Log update
      await DeliveryLog.create({
        orderId: order._id,
        staffId: order.assignedStaff,
        deliveredAt: status === 'Delivered' ? new Date() : null,
        status: status,
        reason: failReason || null
      });
      if (status === 'Delivered') {
        try {
          const userRecord = await User.findById(order.customer?.userId || order.user);
          const customerEmail = userRecord?.email || order.customer?.email || order.deliveryAddress?.email;
          const customerName = userRecord?.name || order.customer?.name || "Valued Customer";

          if (customerEmail) {
            const formattedDate = new Date().toLocaleString('en-US', { 
              day: 'numeric', month: 'short', year: 'numeric', 
              hour: 'numeric', minute: 'numeric', hour12: true 
            });

            await sendEmail({
              email: customerEmail,
              subject: `✅ Delivered! Your order has arrived - ${order.orderId}`,
              html: getDeliverySuccessTemplate({
                customerName: customerName,
                orderId: order.orderId,
                deliveredAt: formattedDate,
                receivedBy: `${customerName} (Verified)`,
                deliveryAgent: "ShopKart Delivery Partner",
                reviewUrl: `https://yourdomain.com/orders/review/${order._id}`,
                helpUrl: `https://yourdomain.com/help`
              })
            });
            console.log("✅ Staff Delivery success email sent to:", customerEmail);
          }
        } catch (deliveryEmailErr) {
          console.error("❌ Delivery Email Error by Staff:", deliveryEmailErr.message);
        }
      }
      res.status(200).json({ success: true, message: `Order marked as ${status}`, order });
    } catch (error) {
      console.error('Error updating order status by staff:', error);
      res.status(500).json({ success: false, message: 'Server Error' });
    }
  }

  async getStaffDashboard(req, res) {
    try {
     
      const staffId = req.user.id || req.user._id;

     
      const assignedOrders = await Order.find({ assignedStaff: staffId })
        .populate('customer')
        .sort({ createdAt: -1 });

      const counts = {
        total: assignedOrders.length,
        pending: assignedOrders.filter(o => o.currentStatus === 'Ready to Dispatch' || o.currentStatus === 'Assigned').length,
        transit: assignedOrders.filter(o => o.currentStatus === 'In Transit').length,
        delivered: assignedOrders.filter(o => o.currentStatus === 'Delivered').length,
        failed: assignedOrders.filter(o => o.currentStatus === 'Failed').length,
        returns: assignedOrders.filter(o => o.currentStatus === 'Return Pickup').length
      };

     
      res.render('staff/dashboard', {
        staff: req.user, 
        assignedOrders,
        counts,
        user: req.user
      });
    } catch (error) {
      console.error('Error loading staff dashboard:', error);
      res.status(500).json({ success: false, message: 'Server Error' });
    }
  }
}

module.exports = new DeliveryController();