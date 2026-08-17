const Contact = require("../models/ContactMessage");
const sendEmail = require("../utlis/sendEmail");

class ContactController {
  
  // Render Contact Page (Web)
  static async renderContactPage(req, res) {
    try {
      return res.render("pages/contact", { user: req.user || null });
    } catch (error) {
      console.error("Render Contact Error:", error);
      return res.status(500).send("Server Error");
    }
  }

  // Submit Contact Message
  static async submitMessage(req, res) {
    try {
      const { name, email, phone, subject, message } = req.body;
      if (!name || !email || !subject || !message) {
        return res.status(400).json({ success: false, message: "Please fill in all required fields." });
      }
      await Contact.create({ name, email, phone, subject, message });
      if (req.headers['content-type'] && req.headers['content-type'].includes('urlencoded')) {
        return res.redirect('/page/contact-us?success=true');
      }
      return res.status(201).json({ success: true, message: "Message sent successfully!" });
    } catch (error) {
      console.error("Submit Message Error:", error);
      return res.status(500).json({ success: false, message: "Server Error" });
    }
  }

  // Get Admin Messages Page
  static async getAdminMessages(req, res) {
    try {
      const messages = await Contact.find().sort({ createdAt: -1 });
      const unreadCount = await Contact.countDocuments({ status: { $ne: 'Read' } });

      return res.render("admin/contact-messages", {
        user: req.user,
        messages,
        unreadCount
      });
    } catch (error) {
      console.error("Get Admin Messages Error:", error);
      return res.status(500).send("Server Error");
    }
  }

  // Update Status API
  static async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      await Contact.findByIdAndUpdate(id, { status });
      return res.status(200).json({ success: true, message: "Status updated successfully" });
    } catch (error) {
      console.error("Update Status Error:", error);
      return res.status(500).json({ success: false, message: "Server Error" });
    }
  }

  // Delete Message API (Fixing 500 error)
  static async deleteMessage(req, res) {
    try {
      const { id } = req.params;
      const deleted = await Contact.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Message not found" });
      }
      return res.status(200).json({ success: true, message: "Message deleted successfully" });
    } catch (error) {
      console.error("Delete Message Error:", error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }

  // Send Professional HTML Reply Email to Customer
  static async replyMessage(req, res) {
    try {
      const { id } = req.params;
      const { replyMessage } = req.body;

      if (!replyMessage) {
        return res.status(400).json({ success: false, message: "Reply message cannot be empty." });
      }

      const contact = await Contact.findById(id);
      if (!contact) {
        return res.status(404).json({ success: false, message: "Message not found." });
      }

      // Professional HTML Email Template for Customer
      const htmlTemplate = `
        <div style="font-family: 'Manrope', Arial, sans-serif; background-color: #FAF9FC; padding: 30px; color: #1E1530;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #E4DFEE; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
            <div style="background: #1B1130; padding: 24px; text-align: center;">
              <h2 style="color: #ffffff; margin: 0; font-family: 'Space Grotesk', sans-serif;">Shop<span style="color: #FF4B72;">Kart</span> Support</h2>
            </div>
            <div style="padding: 30px;">
              <p style="font-size: 16px; margin-top: 0;">Hello <b>${contact.name}</b>,</p>
              <p style="font-size: 14.5px; color: #6B6180; line-height: 1.6;">Thank you for reaching out to us regarding your query: <b>"${contact.subject}"</b></p>
              <div style="background: #F1EEF7; border-left: 4px solid #6E3AC9; padding: 18px; border-radius: 6px; margin: 20px 0; font-size: 14px; line-height: 1.7; color: #1E1530;">
                ${replyMessage.replace(/\n/g, '<br>')}
              </div>
              <p style="font-size: 14px; color: #6B6180; margin-bottom: 30px;">If you have any further questions, feel free to reply to this email or contact our support team.</p>
              <p style="font-size: 14px; margin-bottom: 0;">Best Regards,<br><b>ShopKart Team</b></p>
            </div>
            <div style="background: #FAF9FC; padding: 15px; text-align: center; font-size: 12px; color: #9585B8; border-top: 1px solid #E4DFEE;">
              &copy; 2026 ShopKart E-Commerce. All rights reserved.
            </div>
          </div>
        </div>
      `;

      await sendEmail({
        email: contact.email,
        subject: `Response regarding your query: ${contact.subject}`,
        message: `Hello ${contact.name},\n\n${replyMessage}\n\nBest Regards,\nShopKart Team`,
        html: htmlTemplate
      });

      contact.status = "Resolved";
      await contact.save();

      return res.status(200).json({ success: true, message: "Reply sent successfully to customer!" });
    } catch (error) {
      console.error("Reply Message Error:", error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = ContactController;