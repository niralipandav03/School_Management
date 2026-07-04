const express = require("express");
const { getAdminDashboard } = require("../Controller/dashboardController");
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router
  .route("/admin")
  .get(protect, authorize("admin"), asyncHandler(getAdminDashboard))
  .post(protect, authorize("admin"), asyncHandler(getAdminDashboard));

  const {
    getDashboardStats,
  } = require('../Controller/dashboardController');
  
  router.get('/stats', getDashboardStats);
    
module.exports = router;
