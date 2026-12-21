const express = require("express");
const router = express.Router();
const {
  getSettings,
  updateSettings,
} = require("../controllers/settingController");
const { requireStaffRole } = require("../middleware/authMiddleware");

router.get("/settings", getSettings);
router.put(
  "/settings",
  requireStaffRole(["SUPER_ADMIN", "MANAGER"]),
  updateSettings,
);

module.exports = router;
