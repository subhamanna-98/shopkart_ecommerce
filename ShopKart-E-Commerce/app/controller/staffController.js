const User = require("../models/User");
const Order = require("../models/Order");

class StaffController {
  
  
  static async getProfile(req, res) {
    try {
      const staffId = req.user._id || req.user.id;
      const staff = await User.findById(staffId);

      if (!staff) {
        if (req.flash) req.flash("error_msg", "Staff profile not found.");
        return res.redirect("/");
      }

     
      const assignedCount = await Order.countDocuments({ assignedStaff: staffId });
      const deliveredCount = await Order.countDocuments({ assignedStaff: staffId, currentStatus: "Delivered" });
      const failedCount = await Order.countDocuments({ assignedStaff: staffId, currentStatus: "Failed" });

      res.render("staff/profile", {
        user: req.user,
        staff,
        stats: {
          assignedCount,
          deliveredCount,
          failedCount
        }
      });
    } catch (error) {
      console.error("Staff Profile Error:", error);
      if (req.flash) req.flash("error_msg", "Could not load profile.");
      return res.redirect("/staff/dashboard");
    }
  }

 
 static async updateProfile(req, res) {
    try {
      const staffId = req.user._id || req.user.id;
      
     
      const name = req.body?.name;
      const phone = req.body?.phone;

      const updateData = {};
      if (name) updateData.name = name;
      if (phone !== undefined) updateData.phone = phone;
      
     
      if (req.file) {
        updateData.avatar = `/uploads/${req.file.filename}`;
      }

      const updatedStaff = await User.findByIdAndUpdate(staffId, updateData, { new: true });

      if (!updatedStaff) {
        return res.status(404).json({ success: false, message: "Staff not found." });
      }

      if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
        return res.status(200).json({ success: true, message: "Profile updated successfully!", user: updatedStaff });
      }

      if (req.flash) req.flash("success_msg", "Profile updated successfully!");
      return res.redirect("/staff/profile");

    } catch (error) {
      console.error("Update Staff Profile Error:", error);
      if (req.xhr || req.headers.accept?.indexOf('json') > -1) {
        return res.status(500).json({ success: false, message: "Server error occurred." });
      }
      if (req.flash) req.flash("error_msg", "Failed to update profile.");
      return res.redirect("/staff/profile");
    }
  }

  static async getStaffReturns(req, res) {
    try {
      const staffId = req.user._id || req.user.id;

      
      const returnOrders = await Order.find({
        assignedStaff: staffId,
        currentStatus: { $in: ['Return Pickup', 'Returned', 'Refunded', 'Exchange'] }
      }).sort({ updatedAt: -1 });

      res.render("staff/returns", { 
        user: req.user, 
        returnOrders 
      });

    } catch (error) {
      console.error("Staff Returns Error:", error);
      if (req.flash) req.flash("error_msg", "Could not load return/exchange orders.");
      return res.redirect("/staff/dashboard");
    }
  }
}

module.exports = StaffController;