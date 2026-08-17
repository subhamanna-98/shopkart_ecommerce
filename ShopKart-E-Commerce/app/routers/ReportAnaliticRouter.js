const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewire/authMiddleware");
const ReportAnaliticController = require("../controller/ReportAnaliticController");

// ক্লাসের ইনস্ট্যান্স থেকে মেথড কল করা
router.get("/admin/reports", protect, authorize("Super Admin", "Admin"), ReportAnaliticController.getAdminReports);
router.get(
    "/admin/customers", 
    protect, 
    authorize("Admin", "Super Admin"), 
    ReportAnaliticController.getCustomersPage
);
module.exports = router;