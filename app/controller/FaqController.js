const Faq = require("../models/FaqModel");

class FaqController {
  // Render FAQ Page for Users
  static async renderFaqPage(req, res) {
    try {
      const faqs = await Faq.find().sort({ createdAt: -1 });
      return res.render("pages/faq", { user: req.user || null, faqs });
    } catch (error) {
      console.error("Render FAQ Error:", error);
      return res.status(500).send("Server Error");
    }
  }

  // Admin: Add FAQ
  static async addFaq(req, res) {
    try {
      const { question, answer, category } = req.body;
      await Faq.create({ question, answer, category });
      return res.status(201).json({ success: true, message: "FAQ added successfully" });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = FaqController;