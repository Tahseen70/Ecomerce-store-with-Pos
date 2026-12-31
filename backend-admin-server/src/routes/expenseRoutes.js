const express = require("express");
const router = express.Router();
const {
  getExpenses,
  createExpense,
  deleteExpense,
} = require("../controllers/expenseController");
const { requireStaffRole } = require("../middleware/authMiddleware");

router.get(
  "/expenses",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  getExpenses,
);
router.post(
  "/expenses",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  createExpense,
);
router.delete(
  "/expenses/:id",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  deleteExpense,
);

module.exports = router;
