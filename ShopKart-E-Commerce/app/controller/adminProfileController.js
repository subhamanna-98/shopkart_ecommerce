const User = require("../models/User");

// 🟢 ADMIN PROFILE UPDATE CONTROLLER
// 🟢 RENDER ADMIN PROFILE PAGE
exports.getAdminProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      req.flash("error_msg", "User not found");
      return res.redirect("/admin/dashboard");
    }

    return res.render("admin/profile", {
      user,
      title: "Admin Profile",
    });
  } catch (error) {
    console.error("Error loading profile page:", error);
    req.flash("error_msg", "Failed to load profile");
    return res.redirect("/admin/dashboard");
  }
};
exports.updateAdminProfile = async (req, res) => {
  try {
    const userId = req.user._id; 
    const { name, phone } = req.body;

    let user = await User.findById(userId);
    if (!user) {
      if (req.xhr || req.headers.accept?.includes("json")) {
        return res.status(404).json({ success: false, message: "Admin not found" });
      }
      req.flash("error_msg", "Admin not found");
      return res.redirect("/admin/dashboard");
    }

   
    if (name) user.name = name;
    if (phone) user.phone = phone;

    
    if (req.file) {
      user.avatar = req.file.path;
    }

    await user.save();

    
    if (req.xhr || req.headers.accept?.includes("json")) {
      return res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: user,
      });
    }

    req.flash("success_msg", "Profile updated successfully!");
    return res.redirect("/admin/dashboard"); 
  } catch (error) {
    console.error("Error updating admin profile:", error);
    if (req.xhr || req.headers.accept?.includes("json")) {
      return res.status(500).json({ success: false, message: error.message });
    }
    req.flash("error_msg", "Failed to update profile");
    return res.redirect("/admin/dashboard");
  }
};