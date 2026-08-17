const mongoose = require("mongoose");

const settingSchema = new mongoose.Schema(
  {
    // 1. General Settings
    storeName: { type: String, default: "ShopKart" },
    supportEmail: { type: String, default: "support@shopkart.com" },
    supportPhone: { type: String, default: "+91 1800-123-4567" },
    currency: { type: String, default: "Indian Rupee (₹)" },
    storeAddress: {
      type: String,
      default: "Sector V, Salt Lake, Kolkata, West Bengal — 700091",
    },
    logoUrl: { type: String, default: "" },

    // 2. Shipping Rules
   // SettingSchema-er vitore shippingZones field-ti add korun:
shippingZones: [
  {
    zoneName: { type: String, required: true },
    icon: { type: String, default: "🏙" },
    coveredAreas: { type: String, required: true },
    deliveryCharge: { type: Number, required: true },
    freeDeliveryAbove: { type: Number, default: 0 },
    minDays: { type: Number, default: 2 },
    maxDays: { type: Number, default: 5 },
    codType: { type: String, default: "Available" },
    isActive: { type: Boolean, default: true }
  }
],

    // 3. Tax Settings
    // 3. Tax Settings
    taxCalculationMethod: {
      type: String,
      default: "Inclusive",
    },
    defaultTaxRate: { type: mongoose.Schema.Types.Mixed, default: 18 }, // String বা Number দুটোই নিতে পারবে
    enableGstInvoicing: { type: Boolean, default: false },
    chargeTaxOnShipping: { type: Boolean, default: false },
    gstin: { type: String, default: "19AAAAA0000A1Z5" },
    panNumber: { type: String, default: "AAAAA0000A" },
    categoryTaxRates: [
      {
        category: String,
        taxRate: { type: mongoose.Schema.Types.Mixed, default: 0 }, // Mixed দিলে পার্সেন্টেজ সহ স্ট্রিং সেভ হলেও আর এরর দেবে না
        hsnCode: String,
      },
    ],

    // 4. Email (SMTP) Settings
    smtpHost: { type: String, default: process.env.EMAIL_HOST || "smtp.gmail.com" },
    smtpPort: { type: Number, default: Number(process.env.EMAIL_PORT) || 587 },
    smtpUsername: { type: String, default: process.env.EMAIL_USER || "" },
    smtpPassword: { type: String, default: process.env.EMAIL_PASS || "" },
    smtpFromName: { type: String, default: "ShopKart" },
    smtpEncryption: { type: String, default: "TLS" },
    emailTemplates: {
      orderConfirmation: { type: Boolean, default: true },
      paymentSuccess: { type: Boolean, default: true },
      shippingNotification: { type: Boolean, default: true },
      deliveryNotification: { type: Boolean, default: true },
      otpVerification: { type: Boolean, default: true },
      promotionalEmails: { type: Boolean, default: false },
    },

    // 5. Notifications Settings
    adminAlerts: {
      newOrder: { type: Boolean, default: true },
      lowStock: { type: Boolean, default: true },
      lowStockThreshold: { type: Number, default: 10 },
      paymentFailed: { type: Boolean, default: true },
      contactMessage: { type: Boolean, default: true },
      newReview: { type: Boolean, default: true },
      returnRefund: { type: Boolean, default: false },
    },
    notificationChannels: {
      dashboard: { type: Boolean, default: true },
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
    },

    // 6. Payment Gateways (Razorpay, Stripe, COD)
   
// gateways: [
//   {
//     gatewayName: { type: String, required: true }, // ex: "Stripe", "Razorpay", "PayPal"
//     mode: { type: String, default: "Live Mode" },   // "Live Mode" 0r "Test Mode"
//     apiKey: { type: String, default: "" },          // Publishable Key / Key ID
//     secretKey: { type: String, default: "" },       // Secret Key / Key Secret
//     webhookSecret: { type: String, default: "" },
//     additionalParam: { type: String, default: "" }, // (যেমন Max Limit)
//     enabled: { type: Boolean, default: true }
//   }
// ],
// 6. Payment Gateways (Object based configuration for Razorpay, Stripe, etc.)
    paymentGateways: {
      razorpay: {
        enabled: { type: Boolean, default: false },
        mode: { type: String, default: "Test Mode" },
        keyId: { type: String, default: "" },
        keySecret: { type: String, default: "" }
      },
      stripe: {
        enabled: { type: Boolean, default: false },
        mode: { type: String, default: "Test Mode" },
        publishableKey: { type: String, default: "" },
        secretKey: { type: String, default: "" },
        webhookSecret: { type: String, default: "" }
      },
      cod: {
        enabled: { type: Boolean, default: true },
        additionalCharge: { type: Number, default: 0 }
      }
    },
    marqueeAnnouncements: [
  {
    text: { type: String, required: true }, // e.g. "<b>60% OFF</b> Electronics · <b>NEW</b> Festive Fashion Drop"
    isActive: { type: Boolean, default: true }
  }
],
// 1. General Settings er vitore ba nicher dike eta add korun:
freeDeliveryLimit: { type: Number, default: 499 },
returnDays: { type: Number, default: 7 },

// Deal of the Day Settings (Landing Page) - Sabai ek e object er bhitore thakbe
    dealTitle: { type: String, default: "Home Theatre System — flat 40% off" },
    dealDescription: { type: String, default: "Limited stock. Grab it before the timer runs out and the price resets." },
    dealCouponCode: { type: String, default: "SAVE40" },
    dealBadgeText: { type: String, default: "DEAL OF THE DAY" },
    dealEndTime: { type: Date },
    dealLink: { type: String, default: "#" },
    newsletterTitle: {
  type: String,
  default: "Get ₹100 off your first order"
},
newsletterDescription: {
  type: String,
  default: "Subscribe for early access to deals, restocks and price drops."
},
defaultDeliveryDays: { type: Number, default: 3 }, 
deliveryCountdownHours: { type: Number, default: 3 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Setting", settingSchema);
