const express = require("express");
const router = express.Router();
const { protect } = require("../middlewire/authMiddleware");
const AccountController = require("../controller/accountController");
const { checkUser } = require('../middlewire/authMiddleware');
const upload = require('../middlewire/uploadMiddleware')
const checkCustomerRole = (req, res, next) => {
  if (!req.user || !['Customer', 'customer'].includes(req.user.role)) {
    if (req.xhr || req.headers.accept?.includes('json') || req.path.startsWith('/api')) {
      return res.status(403).json({ success: false, message: 'Access denied: Customer role required' });
    }
    if (req.flash) req.flash('error_msg', 'Access denied.');
    return res.redirect('/');
  }
  next();
};

// Account Overview Route
router.get("/account", protect, checkCustomerRole, AccountController.getAccountOverview);

// My Orders Route


// Saved Addresses Route
router.get("/account/addresses",checkUser, protect, checkCustomerRole, AccountController.getAddresses);

// Add New Address Action
router.post("/account/address/add", protect, checkCustomerRole, AccountController.addAddress);

router.post('/account/address/edit/:id', protect, checkCustomerRole, AccountController.updateAddress);

// Delete address
router.post('/account/address/delete/:id', protect, checkCustomerRole, AccountController.deleteAddress);

// coupon
router.get(
  "/account/coupons",
  checkUser,
  protect,
  checkCustomerRole,
  AccountController.getUserCouponsPage
);
// get-profile
router.get(
  '/account/profile',
  protect,
  checkCustomerRole,
  AccountController.getProfilePage
);
// update-profile
router.post(
  '/account/update-profile',
  protect,
  checkCustomerRole,
  upload.single('avatar'), 
  AccountController.updateProfile
);
router.post(
  '/account/delete', 
  protect, 
  checkCustomerRole, 
  AccountController.deleteAccount
);
module.exports = router;