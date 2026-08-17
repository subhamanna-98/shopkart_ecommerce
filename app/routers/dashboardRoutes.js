const express = require('express');
const router = express.Router();

const { protect, authorize } = require('../middlewire/authMiddleware');
const dashboardController = require('../controller/dashboardController');

// 🟢 Admin & Inventory Manager Dashboard Route
router.get(
  '/admin/dashboard',
  protect,
  authorize('Super Admin', 'Inventory Manager'),
  (req, res) => dashboardController.getDashboard(req, res)
);

module.exports = router;