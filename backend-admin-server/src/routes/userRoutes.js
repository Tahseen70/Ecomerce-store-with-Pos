const express = require("express");
const router = express.Router();
const {
  getAllStaff,
  createStaff,
  updateStaff,
  deleteStaff,
  getAuditLogs,
} = require("../controllers/userController");
const { requireStaffRole } = require("../middleware/authMiddleware");

router.get("/users", requireStaffRole(["SUPER_ADMIN"]), getAllStaff);
router.post("/users", requireStaffRole(["SUPER_ADMIN"]), createStaff);
router.patch("/users/:id", requireStaffRole(["SUPER_ADMIN"]), updateStaff);
router.delete("/users/:id", requireStaffRole(["SUPER_ADMIN"]), deleteStaff);
router.get("/audit-logs", requireStaffRole(["SUPER_ADMIN"]), getAuditLogs);

module.exports = router;
