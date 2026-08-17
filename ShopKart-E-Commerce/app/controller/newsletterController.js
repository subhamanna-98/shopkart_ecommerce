const Newsletter = require("../models/Newsletter");

class NewsletterController {
  // 1. User subscribe API (AJAX request handle korbe)
  static async subscribe(req, res) {
    try {
      const { email } = req.body;

      if (!email) {
        return res
          .status(400)
          .json({ success: false, message: "Email is required" });
      }

      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Please enter a valid email address",
          });
      }

      // Check if already subscribed
      const existing = await Newsletter.findOne({ email });
      if (existing) {
        return res
          .status(400)
          .json({
            success: false,
            message: "This email is already subscribed!",
          });
      }

      await Newsletter.create({ email });
      return res
        .status(200)
        .json({ success: true, message: "Successfully subscribed!" });
    } catch (error) {
      console.error("Newsletter Subscription Error:", error);
      return res.status(500).json({ success: false, message: "Server error" });
    }
  }

  // 2. Admin: View all subscribers page (EJS render korbe)
  static async getSubscribers(req, res) {
    try {
      const subscribers = await Newsletter.find().sort({ createdAt: -1 });

      // Admin view render korbe (jemon: views/admin/subscribers.ejs)
      return res.render("admin/subscribers", {
        layout: "admin/layout", // Apnar admin layout thakle
        subscribers,
        user: req.user,
      });
    } catch (error) {
      console.error("Fetch Subscribers Error:", error);
      return res.status(500).render("500", { message: "Server error" });
    }
  }
}

module.exports = NewsletterController;
