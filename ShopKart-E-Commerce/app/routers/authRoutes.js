const express = require('express');
const router = express.Router();

const upload = require('../config/imageConfig');
const authController = require('../controller/authController');

// --- GET Views ---
router.get('/register', authController.renderRegister);
router.get('/login', authController.renderLogin);
router.get('/verify-otp', authController.renderVerifyOTP);
router.get('/forgot-password', authController.renderForgotPassword);
router.get('/reset-password', authController.renderResetPassword);

// --- POST Actions ---
router.post('/register', upload.single('avatar'), authController.register);
router.post('/verify-otp', authController.verifyOTP);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.get('/logout', authController.logout);

module.exports = router;