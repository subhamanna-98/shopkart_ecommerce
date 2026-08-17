const express = require('express');
const router = express.Router();
const authRoutes = require('./authRoutes');
const authapiRouter = require("./authRoutes")
const { protect, authorize } = require('../middlewire/authMiddleware');
const dashboardRouter = require("./dashboardRoutes")
const categoryRouter = require("./categoryRoutes")
const inventoryRouter = require("./inventoryRoutes")
const orderRoutes = require('./orderRoutes');

const BrandRouter = require("./brandRoutes")
const productRouter = require("./productRoutes")
const couponRouter = require("./couponRoutes")
const offerRouter = require("./offerRoutes")
const reviewRouter = require("./reviewRoutes")
const contactRoutes = require("./contactRoutes");
const privacyRouter = require("./privacyRouter")
const faqRoutes = require("./faqRoutes");

const cmsRouter = require("./cmsRoutes")



// delivary-management
const adminDeliveryRoutes = require('./adminDeliveryRoutes');
// stuff-management
const staffDeliveryRoutes = require('./staffDeliveryRoutes');

// admin-setting
const adminSettingRoutes = require('./adminSettingRoutes');
// report-analitic
const ReportAnaliticRouter = require("./ReportAnaliticRouter")
// admin-profile 
const adminProfileRoutes = require("./adminProfileRouter");
// cart-panel
const cartRoutes = require("./cartRoutes");
// newsletterrouter
const newsletterRouter = require("./newsletterRoutes")
// delas
const dealRoutes = require("./dealRoutes");
// wishlist
const wishlistRoutes = require("./wishlistRoutes");
// account 
const accountRoutes = require("./accountRoutes");
// payment
const paymentRoutes = require("./paymentRoutes");
// landing-page
const landingRouter = require("./landingRoutes");
router.use('/', authRoutes);
router.use("/api",authapiRouter)
// Protected Dashboards based on User Role
router.use("/",dashboardRouter)
// category
router.use("/",categoryRouter)

// brand
router.use("/",BrandRouter)
// product
router.use("/admin/products",productRouter)
// public-shop
// router.use("/products",productRouter)
// product-shop
router.use("/shop",productRouter)
// 2. Public product routes (Frontend category view, etc.)
const staffProfileRoutes = require("./staffRoutes");

router.use("/staff", staffProfileRoutes);

router.use("/products", productRouter);
// inventory
router.use("/admin/inventory",inventoryRouter)
// order
router.use("/orders",orderRoutes)
// coupon
router.use("/",couponRouter)

// offer
router.use("/",offerRouter)
// review
router.use("/reviews",reviewRouter)
// contact
router.use("/",contactRoutes)
// privacy
router.use("/",privacyRouter)
// faq
router.use("/",faqRoutes)

// cms
router.use("/",cmsRouter)


// delivary-management
router.use("/",adminDeliveryRoutes)
// stuff-management
router.use("/",staffDeliveryRoutes)
// report-analitic
router.use("/",ReportAnaliticRouter)
// admin-setting
router.use("/",adminSettingRoutes)
// admin-profile
router.use("/admin",adminProfileRoutes)
// cart-panel
router.use("/cart",cartRoutes)
// delas
router.use("/", dealRoutes);
// whislist
router.use("/wishlist",wishlistRoutes)
// newsletter-router
router.use("/",newsletterRouter)
// account
router.use("/",accountRoutes)
// payment
router.use("/payment",paymentRoutes)
// landing
router.use("/",landingRouter)

const chatRouter = require("./chatRoutes")
router.use("/",chatRouter)


module.exports = router;