const Offer = require('../models/offerModel');

const Product = require('../models/Product');
const Category = require('../models/Category');
const Brand = require('../models/Brand');



const Order = require("../models/Order");
const User = require("../models/User");



const Newsletter = require("../models/Newsletter");
const Coupon = require("../models/Coupon")
const Review = require("../models/Review")
const  Contact = require("../models/ContactMessage")
class OfferController {
  
  // ==========================================
  // GET: Load Offers Page & API List
  // ==========================================
  async getOffersPage(req, res) {
    try {
      const offers = await Offer.find().sort({ createdAt: -1 });

      // API / JSON Response
      if (req.xhr || req.headers.accept?.includes('json')) {
        return res.status(200).json({ success: true, count: offers.length, data: offers });
      }

      // Fetching related data for the Create/Edit form dropdowns
      const products = await Product.find().select('name _id');
      const categories = await Category.find().select('name _id');
      const brands = await Brand.find().select('name _id');

       const totalProducts = await Product.countDocuments();
                const totalCategories = await Category.countDocuments();
                const totalOrders = await Order.countDocuments();
                const totalCustomers = await User.countDocuments({ role: "Customer" });
                const totalNewsletter = await Newsletter.countDocuments();
                const totalCoupons = await Coupon.countDocuments(); 
            const totalReviews = await Review.countDocuments();
            const totalContactMessages = await Contact.countDocuments();
            const totalBrands = await Brand.countDocuments();
            const totalinventory = await Newsletter.countDocuments()
            const totalOffer = await Offer.countDocuments()
      // EJS Render
      res.render('admin/offers', {
        title: 'Offer Management',
        user: req.user,
        offers,
        products,
        categories,
        brands,
         totalProducts,
        totalCategories,
        totalBrands,
        totalCustomers,
        totalCoupons,
        totalReviews,
        totalContactMessages,
        totalOrders,
        totalinventory,
        totalOffer
      });
    } catch (error) {
      console.error('Error fetching offers:', error);
      if (req.xhr || req.headers.accept?.includes('json')) {
        return res.status(500).json({ success: false, message: 'Server error loading offers' });
      }
      if (req.flash) req.flash('error_msg', 'Server error loading offers');
      res.redirect('/admin/dashboard');
    }
  }

  // ==========================================
  // POST: Create New Offer
  // ==========================================
  async createOffer(req, res) {
    try {
      const { 
        title, offerType, discountType, discountValue, 
        applicableOn, targetId, startDate, endDate 
      } = req.body;

      // Determine 'onModel' based on 'applicableOn'
      let onModel = null;
      let finalTargetId = targetId;

      if (applicableOn === 'product') onModel = 'Product';
      else if (applicableOn === 'category') onModel = 'Category';
      else if (applicableOn === 'brand') onModel = 'Brand';
      else if (applicableOn === 'all') {
        onModel = null;
        finalTargetId = null; // No specific target if applicable on all
      }

      const newOffer = await Offer.create({
        title,
        offerType,
        discountType,
        discountValue,
        applicableOn,
        targetId: finalTargetId,
        onModel,
        startDate,
        endDate
      });

      // API / JSON Response
      if (req.xhr || req.headers.accept?.includes('json')) {
        return res.status(201).json({ success: true, message: 'Offer created successfully', data: newOffer });
      }

      // EJS Response
      if (req.flash) req.flash('success_msg', 'Offer created successfully');
      res.redirect('/admin/offers');
    } catch (error) {
      console.error('Error creating offer:', error);
      if (req.xhr || req.headers.accept?.includes('json')) {
        return res.status(500).json({ success: false, message: 'Server error creating offer' });
      }
      if (req.flash) req.flash('error_msg', 'Error creating offer');
      res.redirect('/admin/offers');
    }
  }

  // ==========================================
  // POST/PUT: Update Offer
  // ==========================================
  async updateOffer(req, res) {
    try {
      const { id } = req.params;
      const { 
        title, offerType, discountType, discountValue, 
        applicableOn, targetId, startDate, endDate, isActive 
      } = req.body;

      let onModel = null;
      let finalTargetId = targetId;

      if (applicableOn === 'product') onModel = 'Product';
      else if (applicableOn === 'category') onModel = 'Category';
      else if (applicableOn === 'brand') onModel = 'Brand';
      else if (applicableOn === 'all') {
        onModel = null;
        finalTargetId = null;
      }

      const updatedOffer = await Offer.findByIdAndUpdate(
        id,
        {
          title,
          offerType,
          discountType,
          discountValue,
          applicableOn,
          targetId: finalTargetId,
          onModel,
          startDate,
          endDate,
          // Handle checkbox logic for direct form submit
          isActive: isActive === 'on' || isActive === 'true' || isActive === true
        },
        { new: true, runValidators: true }
      );

      if (!updatedOffer) {
        if (req.xhr || req.headers.accept?.includes('json')) {
          return res.status(404).json({ success: false, message: 'Offer not found' });
        }
        if (req.flash) req.flash('error_msg', 'Offer not found');
        return res.redirect('/admin/offers');
      }

      // API / JSON Response
      if (req.xhr || req.headers.accept?.includes('json')) {
        return res.status(200).json({ success: true, message: 'Offer updated successfully', data: updatedOffer });
      }

      // EJS Response (Direct form submit triggers flash message properly)
      if (req.flash) req.flash('success_msg', 'Offer updated successfully');
      res.redirect('/admin/offers');
    } catch (error) {
      console.error('Error updating offer:', error);
      if (req.xhr || req.headers.accept?.includes('json')) {
        return res.status(500).json({ success: false, message: 'Server error updating offer' });
      }
      if (req.flash) req.flash('error_msg', 'Error updating offer');
      res.redirect('/admin/offers');
    }
  }

  // ==========================================
  // DELETE: Delete Offer
  // ==========================================
  async deleteOffer(req, res) {
    try {
      const { id } = req.params;
      const deletedOffer = await Offer.findByIdAndDelete(id);

      if (!deletedOffer) {
        return res.status(404).json({ success: false, message: 'Offer not found' });
      }

      // Returns JSON since delete is usually handled via fetch/AJAX in EJS
      res.status(200).json({ success: true, message: 'Offer deleted successfully' });
    } catch (error) {
      console.error('Error deleting offer:', error);
      res.status(500).json({ success: false, message: 'Server error deleting offer' });
    }
  }
}

module.exports = new OfferController();