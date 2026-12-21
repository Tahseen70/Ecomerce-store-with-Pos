const express = require("express");
const router = express.Router();
const {
  getFeaturedReviews,
  getAllReviewsAdmin,
  createCustomerReview,
  toggleFeatureReview,
  deleteReview,
} = require("../controllers/reviewController");
const {
  requireCustomer,
  requireStaffRole,
} = require("../middleware/authMiddleware");

router.get("/reviews/featured", getFeaturedReviews);
router.post("/reviews", requireCustomer, createCustomerReview);
router.get(
  "/reviews",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  getAllReviewsAdmin,
);
router.patch(
  "/reviews/:id/feature",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  toggleFeatureReview,
);
router.delete(
  "/reviews/:id",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  deleteReview,
);

module.exports = router;
