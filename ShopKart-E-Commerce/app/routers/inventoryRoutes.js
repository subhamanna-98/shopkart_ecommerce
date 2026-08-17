// routes/inventoryRoutes.js
const express = require('express');
const router = express.Router();



const { protect, authorize } = require('../middlewire/authMiddleware');
const InventoryController = require('../controller/inventoryController');

// ১.
router.get(
  '/', 
  protect, 
  authorize("Super Admin", "Inventory Manager"), 
  InventoryController.getInventoryPage
);

// ২. 
router.post(
  '/update/:id', 
  protect, 
  authorize("Super Admin", "Inventory Manager"), 
  InventoryController.updateStock
);

// ৩. 
router.get(
  '/history', 
  protect, 
  authorize("Super Admin", "Inventory Manager"), 
  InventoryController.getInventoryHistory
);

module.exports = router;