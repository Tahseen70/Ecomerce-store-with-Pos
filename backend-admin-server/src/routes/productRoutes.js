const express = require("express");
const router = express.Router();
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getProductAttributes,
  addProductAttribute,
  deleteProductAttribute,
  renameProductAttribute,
  getProducts,
  getProductById,
  uploadProductImage,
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
router.patch(
  "/categories/:id",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  updateCategory,
);
router.delete(
  "/categories/:id",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  deleteCategory,
);
router.get("/products/attributes", getProductAttributes);
router.post(
  "/products/attributes",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  addProductAttribute,
);
router.delete(
  "/products/attributes",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  deleteProductAttribute,
);
router.post(
  "/products/attributes/rename",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  renameProductAttribute,
);

router.get("/products", getProducts);
router.post(
  "/products/upload-image",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  uploadProductImage,
);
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
