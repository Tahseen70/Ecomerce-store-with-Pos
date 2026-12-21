const express = require("express");
const router = express.Router();
const {
  getCategories,
  createCategory,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  bulkUpdatePrices,
  deleteProduct,
} = require("../controllers/productController");
const { requireStaffRole } = require("../middleware/authMiddleware");

router.get("/categories", getCategories);
router.post(
  "/categories",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  createCategory,
);

router.get("/products", getProducts);
router.get("/products/:id", getProductById);
router.post(
  "/products",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  createProduct,
);
router.post(
  "/products/bulk-price",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  bulkUpdatePrices,
);
router.patch(
  "/products/:id",
  requireStaffRole(["SUPER_ADMIN", "MANAGER", "CASHIER"]),
  updateProduct,
);
router.delete(
  "/products/:id",
  requireStaffRole(["SUPER_ADMIN"]),
  deleteProduct,
);

module.exports = router;
