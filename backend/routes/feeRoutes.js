const express = require("express");
const {
  addFee,
  getFees,
  collectFee,
  getPendingFeesReport,
  getReceipt,
  onlinePayment,
  updateFee,
  deleteFee,
} = require("../Controller/feeController");
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.use(protect);

router.get("/pending", authorize("admin"), asyncHandler(getPendingFeesReport));
router.get("/receipt/:receiptNumber", authorize("admin", "student"), asyncHandler(getReceipt));
router.post("/online-payment", authorize("student", "admin"), asyncHandler(onlinePayment));
router.post("/collect", authorize("admin"), asyncHandler(collectFee));

router.route("/")
  .get(authorize("admin", "student"), asyncHandler(getFees))
  .post(authorize("admin"), asyncHandler(addFee));

router.route("/:id")
  .put(authorize("admin"), asyncHandler(updateFee))
  .delete(authorize("admin"), asyncHandler(deleteFee));

module.exports = router;
