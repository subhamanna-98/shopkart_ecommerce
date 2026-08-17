const Setting = require("../models/Setting");
const Category = require("../models/Category");
// Helper to get or create default settings document
const getOrCreateSettings = async () => {
  let settings = await Setting.findOne();
  if (!settings) {
    settings = await Setting.create({});
  }
  return settings;
};

class SettingController {
  // Get Settings (Supports both EJS View Rendering and JSON API)
  static async getSettings(req, res) {
    try {
      const settings = await getOrCreateSettings();
      const categories = await Category.find();
      console.log("Data sent to EJS (Settings):", JSON.stringify(settings, null, 2));
      // Check if request expects JSON (API / AJAX)
      if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res.status(200).json({
          success: true,
          data: { settings, categories },
        });
      }

      // Render EJS view for admin panel
      return res.render("admin/settings", {
        settings,
        categories,
      });
    } catch (error) {
      console.error("Error fetching settings:", error);
      if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res.status(500).json({ success: false, message: error.message });
      }
      return res.status(500).send("Server Error");
    }
  }

  // Update Settings (Supports both Form Submit and JSON API PUT/POST)
  static async updateSettings(req, res) {
    try {
      // 1. Admin Alerts Checkbox conversion
      if (req.body.adminAlerts) {
        const alerts = req.body.adminAlerts;
        req.body.adminAlerts = {
          newOrder: alerts.newOrder === "on" || alerts.newOrder === true,
          lowStock: alerts.lowStock === "on" || alerts.lowStock === true,
          lowStockThreshold: Number(alerts.lowStockThreshold) || 10,
          paymentFailed:
            alerts.paymentFailed === "on" || alerts.paymentFailed === true,
          contactMessage:
            alerts.contactMessage === "on" || alerts.contactMessage === true,
          newReview: alerts.newReview === "on" || alerts.newReview === true,
          returnRefund:
            alerts.returnRefund === "on" || alerts.returnRefund === true,
        };
      } else {
        req.body.adminAlerts = {
          newOrder: false,
          lowStock: false,
          paymentFailed: false,
          contactMessage: false,
          newReview: false,
          returnRefund: false,
        };
      }

     // ==========================================
      // 2. Email Templates Checkbox handling 
      // ==========================================
      if (!req.body.emailTemplates) {
        req.body.emailTemplates = {};
      }
      
      const templates = ['orderConfirmation', 'paymentSuccess', 'shippingNotification', 'deliveryNotification', 'otpVerification', 'promotionalEmails'];
      templates.forEach(t => {
        req.body.emailTemplates[t] = req.body.emailTemplates[t] === "true" || req.body.emailTemplates[t] === true;
      });

    
     

      // 3. Payment Gateways Checkbox & Data conversion

      // 3. Payment Gateways Checkbox & Data conversion (Flat to Nested)
      req.body.paymentGateways = {
        razorpay: {
          enabled: req.body.razorpay?.enabled === "true" || req.body.razorpay?.enabled === "on" || req.body.razorpay?.enabled === true,
          mode: req.body.razorpay?.mode || "Test Mode",
          keyId: req.body.razorpay?.keyId || "",
          keySecret: req.body.razorpay?.keySecret || ""
        },
        stripe: {
          enabled: req.body.stripe?.enabled === "true" || req.body.stripe?.enabled === "on" || req.body.stripe?.enabled === true,
          mode: req.body.stripe?.mode || "Test Mode",
          publishableKey: req.body.stripe?.publishableKey || "",
          secretKey: req.body.stripe?.secretKey || "",
          webhookSecret: req.body.stripe?.webhookSecret || ""
        },
        cod: {
          enabled: req.body.cod?.enabled === "true" || req.body.cod?.enabled === "on" || req.body.cod?.enabled === true,
          additionalCharge: Number(req.body.cod?.additionalCharge) || 0
        }
      };

     
      delete req.body.razorpay;
      delete req.body.stripe;
      delete req.body.cod;

      // Shipping duplicate array fix
      if (Array.isArray(req.body.freeDeliveryAbove)) {
        req.body.freeDeliveryAbove = Number(req.body.freeDeliveryAbove[0]) || 0;
      }
      
      // General Settings / Free delivery limit & return days conversion
      if (req.body.freeDeliveryLimit !== undefined) {
        req.body.freeDeliveryLimit = Number(req.body.freeDeliveryLimit) || 499;
      }
      if (req.body.returnDays !== undefined) {
        req.body.returnDays = Number(req.body.returnDays) || 7;
      }

      // Default Tax Rate Conversion 
      if (req.body.defaultTaxRate !== undefined) {
        req.body.defaultTaxRate = Number(String(req.body.defaultTaxRate).replace('%', '')) || 0;
      }

      // Deal End Time Conversion
      if (req.body.dealEndTime) {
        req.body.dealEndTime = new Date(req.body.dealEndTime);
      }

      // Estimated Delivery Days & Countdown Hours conversion
      if (req.body.defaultDeliveryDays !== undefined) {
        req.body.defaultDeliveryDays = Number(req.body.defaultDeliveryDays) || 3;
      }
      if (req.body.deliveryCountdownHours !== undefined) {
        req.body.deliveryCountdownHours = Number(req.body.deliveryCountdownHours) || 3;
      }

      let settings = await Setting.findOne();
      if (!settings) {
        settings = new Setting(req.body);
      } else {
        settings.set(req.body);
      }

      await settings.save();

      req.flash("success_msg", "Settings updated successfully!");
      if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res.status(200).json({
          success: true,
          message: "Settings updated successfully",
          data: settings,
        });
      }

      return res.redirect("/admin/settings");
    } catch (error) {
      console.error("Error updating settings:", error);
      req.flash("error_msg", "Failed to update settings: " + error.message);
      if (req.xhr || req.headers.accept?.includes("application/json")) {
        return res.status(500).json({ success: false, message: error.message });
      }
      return res.status(500).send("Failed to update settings");
    }
  }

  // shipping

  // Shipping Zone Add Korar Controller 
  static async addShippingZone(req, res) {
    try {
      const {
        zoneName,
        icon,
        coveredAreas,
        deliveryCharge,
        freeDeliveryAbove,
        minDays,
        maxDays,
        codType,
      } = req.body;

      let settings = await Setting.findOne();
      if (!settings) settings = new Setting();

      settings.shippingZones.push({
        zoneName,
        icon: icon || "🏙",
        coveredAreas,
        deliveryCharge: Number(deliveryCharge) || 0,
        freeDeliveryAbove: Number(freeDeliveryAbove) || 0,
        minDays: Number(minDays) || 2,
        maxDays: Number(maxDays) || 5,
        codType: codType || "Available",
      });

      await settings.save();
      req.flash("success_msg", "Shipping zone added successfully!");
      return res.redirect("/admin/settings");
    } catch (error) {
      console.error(error);
      req.flash("error_msg", "Failed to add shipping zone");
      return res.redirect("/admin/settings");
    }
  }

  // Shipping Zone Update Korar Controller
  static async updateShippingZone(req, res) {
    try {
      const { zoneId } = req.params;
      const {
        zoneName,
        icon,
        coveredAreas,
        deliveryCharge,
        freeDeliveryAbove,
        minDays,
        maxDays,
        codType,
      } = req.body;

      await Setting.updateOne(
        { "shippingZones._id": zoneId },
        {
          $set: {
            "shippingZones.$.zoneName": zoneName,
            "shippingZones.$.icon": icon || "🏙",
            "shippingZones.$.coveredAreas": coveredAreas,
            "shippingZones.$.deliveryCharge": Number(deliveryCharge) || 0,
            "shippingZones.$.freeDeliveryAbove": Number(freeDeliveryAbove) || 0,
            "shippingZones.$.minDays": Number(minDays) || 2,
            "shippingZones.$.maxDays": Number(maxDays) || 5,
            "shippingZones.$.codType": codType || "Available",
          },
        }
      );

      req.flash("success_msg", "Shipping zone updated successfully!");
      return res.redirect("/admin/settings");
    } catch (error) {
      console.error(error);
      req.flash("error_msg", "Failed to update shipping zone");
      return res.redirect("/admin/settings");
    }
  }

  // Shipping Zone Delete Korar Controller
  static async deleteShippingZone(req, res) {
    try {
      const { zoneId } = req.params;
      await Setting.updateOne(
        {},
        { $pull: { shippingZones: { _id: zoneId } } }
      );
      req.flash("success_msg", "Shipping zone deleted successfully!");
      return res.redirect("/admin/settings");
    } catch (error) {
      console.error(error);
      req.flash("error_msg", "Failed to delete zone");
      return res.redirect("/admin/settings");
    }
  }

  // --- TAX SETTINGS METHODS ---

  // Add Category Tax Rate
  static async addCategoryTax(req, res) {
    try {
      const { category, taxRate, hsnCode } = req.body;

      let settings = await Setting.findOne();
      if (!settings) settings = new Setting();

      settings.categoryTaxRates.push({
        category,
        taxRate,
        hsnCode,
      });

      await settings.save();
      req.flash("success_msg", "Category tax rate added successfully!");
      return res.redirect("/admin/settings");
    } catch (error) {
      console.error(error);
      req.flash("error_msg", "Failed to add tax rate");
      return res.redirect("/admin/settings");
    }
  }

  // Update Category Tax Rate
  static async updateCategoryTax(req, res) {
    try {
      const { taxId } = req.params;
      const { category, taxRate, hsnCode } = req.body;

      await Setting.updateOne(
        { "categoryTaxRates._id": taxId },
        {
          $set: {
            "categoryTaxRates.$.category": category,
            "categoryTaxRates.$.taxRate": taxRate,
            "categoryTaxRates.$.hsnCode": hsnCode,
          },
        }
      );

      req.flash("success_msg", "Tax rate updated successfully!");
      return res.redirect("/admin/settings");
    } catch (error) {
      console.error(error);
      req.flash("error_msg", "Failed to update tax rate");
      return res.redirect("/admin/settings");
    }
  }

  // Delete Category Tax Rate
  static async deleteCategoryTax(req, res) {
    try {
      const { taxId } = req.params;

      await Setting.updateOne(
        {},
        { $pull: { categoryTaxRates: { _id: taxId } } }
      );

      req.flash("success_msg", "Tax rate deleted successfully!");
      return res.redirect("/admin/settings");
    } catch (error) {
      console.error(error);
      req.flash("error_msg", "Failed to delete tax rate");
      return res.redirect("/admin/settings");
    }
  }

  

 

  // Update Payment Gateways (Razorpay, Stripe, COD)
  static async updatePaymentGateways(req, res) {
    console.log("🔥 CONTROLLER HIT! REQ.BODY:", req.body);
  console.log("🔥 LOGGED IN USER:", req.user);
    try {
      console.log("RAW REQ.BODY:", req.body);
      const { razorpay, stripe, cod } = req.body;

      let settings = await Setting.findOne();
      if (!settings) settings = new Setting();

      settings.paymentGateways = {
        razorpay: {
          enabled: razorpay?.enabled === "true" || razorpay?.enabled === "on" || razorpay?.enabled === true,
          mode: razorpay?.mode || "Test Mode",
          keyId: razorpay?.keyId || "",
          keySecret: razorpay?.keySecret || "",
        },
        stripe: {
          enabled: stripe?.enabled === "true" || stripe?.enabled === "on" || stripe?.enabled === true,
          mode: stripe?.mode || "Test Mode",
          publishableKey: stripe?.publishableKey || "",
          secretKey: stripe?.secretKey || "",
          webhookSecret: stripe?.webhookSecret || "",
        },
       cod: {
  enabled: cod?.enabled === "true" || cod?.enabled === "on" || cod?.enabled === true,
  additionalCharge: Number(cod?.additionalCharge) || 0,
},
      };
console.log("COD Input Value from Form:", cod?.additionalCharge);
     
      await settings.save();
      
      console.log("Updated Settings Saved:", settings.paymentGateways); 

      req.flash("success_msg", "Payment gateways updated successfully!");
      return res.redirect("/admin/settings");
    } catch (error) {
      console.error("Error updating gateways:", error);
      req.flash("error_msg", "Failed to update payment gateways: " + error.message);
      return res.redirect("/admin/settings");
    }
  }
  // --- MARQUEE ANNOUNCEMENT METHODS ---

  // Add Marquee Announcement
  static async addMarqueeAnnouncement(req, res) {
    try {
      const { text } = req.body;

      let settings = await Setting.findOne();
      if (!settings) settings = new Setting();

      settings.marqueeAnnouncements.push({
        text,
        isActive: true,
      });

      await settings.save();
      req.flash("success_msg", "Announcement added successfully!");
      return res.redirect("/admin/settings");
    } catch (error) {
      console.error(error);
      req.flash("error_msg", "Failed to add announcement");
      return res.redirect("/admin/settings");
    }
  }

  // Delete Marquee Announcement
  static async deleteMarqueeAnnouncement(req, res) {
    try {
      const { announcementId } = req.params;
      await Setting.updateOne(
        {},
        { $pull: { marqueeAnnouncements: { _id: announcementId } } }
      );
      req.flash("success_msg", "Announcement deleted successfully!");
      return res.redirect("/admin/settings");
    } catch (error) {
      console.error(error);
      req.flash("error_msg", "Failed to delete announcement");
      return res.redirect("/admin/settings");
    }
  }
}

module.exports = SettingController;
