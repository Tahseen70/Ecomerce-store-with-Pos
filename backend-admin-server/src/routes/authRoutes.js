const express = require("express");
const router = express.Router();
const { loginStaff, getStaffProfile } = require("../controllers/userController");
const {
  googleAuthCustomer,
  registerCustomer,
  loginCustomer,
  getCustomerProfile,
  updateCustomerProfile,
} = require("../controllers/googleAuthController");
const {
  requireStaffRole,
  requireCustomer,
} = require("../middleware/authMiddleware");

// Admin / Staff Auth
router.post("/auth/admin/login", loginStaff);
router.get(
  "/auth/admin/me",
  requireStaffRole(["SUPER_ADMIN", "MANAGER", "CASHIER"]),
  getStaffProfile,
);

// Customer Auth (Google OAuth + Local)
router.post("/auth/customer/google", googleAuthCustomer);
router.post("/auth/customer/register", registerCustomer);
router.post("/auth/customer/login", loginCustomer);

// Customer Profile, Prescriptions & Addresses
router.get("/customer/profile", requireCustomer, getCustomerProfile);
router.post("/customer/profile", requireCustomer, updateCustomerProfile);

module.exports = router;
