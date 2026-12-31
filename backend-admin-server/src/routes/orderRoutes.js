const express = require("express");
const router = express.Router();
const {
  createStorefrontOrder,
  getOrders,
  updateOrderStatus,
  verifyOrderPayment,
  trackOrder,
  getSalesReports,
} = require("../controllers/orderController");
const {
  lookupBarcodeOrSku,
  createPosOrder,
} = require("../controllers/posController");
const {
  requireStaffRole,
  optionalCustomer,
} = require("../middleware/authMiddleware");

router.get(
  "/pos/lookup/:code",
  requireStaffRole(["SUPER_ADMIN", "MANAGER", "CASHIER"]),
  lookupBarcodeOrSku,
);

router.post(
  "/orders/pos",
  requireStaffRole(["SUPER_ADMIN", "MANAGER", "CASHIER"]),
  createPosOrder,
);

router.post("/orders/storefront", optionalCustomer, createStorefrontOrder);
router.get("/orders/track", trackOrder);

router.get(
  "/orders",
  requireStaffRole(["SUPER_ADMIN", "MANAGER", "CASHIER"]),
  getOrders,
);

router.patch(
  "/orders/:id/status",
  requireStaffRole(["SUPER_ADMIN", "MANAGER", "CASHIER"]),
  updateOrderStatus,
);

router.patch(
  "/orders/:id/verify-payment",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  verifyOrderPayment,
);

router.get(
  "/reports/sales",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  getSalesReports,
);

module.exports = router;
