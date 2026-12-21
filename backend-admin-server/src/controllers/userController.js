const bcrypt = require("bcryptjs");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");
const { signStaffToken } = require("../config/jwt");

const recordAudit = async ({ actor, action, targetType, targetId, details }) => {
  try {
    await AuditLog.create({
      actorId: actor ? actor._id : null,
      actorUsername: actor ? actor.username : "system",
      action,
      targetType,
      targetId: targetId ? String(targetId) : "",
      details: details || {},
    });
  } catch (err) {
    console.warn("AuditLog error:", err.message);
  }
};

const loginStaff = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Username and password are required" });
    }

    const user = await User.findOne({
      $or: [
        { username: username.trim().toLowerCase() },
        { email: username.trim().toLowerCase() },
      ],
    });

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Account is suspended or deactivated. Contact Super Admin.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signStaffToken(user);
    const safeUser = user.toObject();
    delete safeUser.passwordHash;

    await recordAudit({
      actor: user,
      action: "STAFF_LOGIN",
      targetType: "USER",
      targetId: user._id,
      details: { role: user.role },
    });

    return res.json({
      success: true,
      token,
      user: safeUser,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const getStaffProfile = async (req, res) => {
  return res.json({ success: true, user: req.user });
};

const getAllStaff = async (req, res) => {
  try {
    const staff = await User.find()
      .select("-passwordHash")
      .sort({ createdAt: -1 });
    return res.json({ success: true, staff });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const createStaff = async (req, res) => {
  try {
    const { username, email, password, role, fullName } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Username, email, and password are required",
      });
    }

    const existing = await User.findOne({
      $or: [
        { username: username.trim().toLowerCase() },
        { email: email.trim().toLowerCase() },
      ],
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Username or email already exists",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newStaff = await User.create({
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      fullName: fullName || username,
      passwordHash,
      role: ["SUPER_ADMIN", "MANAGER", "CASHIER"].includes(role)
        ? role
        : "CASHIER",
      isActive: true,
    });

    const safeStaff = newStaff.toObject();
    delete safeStaff.passwordHash;

    await recordAudit({
      actor: req.user,
      action: "CREATE_STAFF",
      targetType: "USER",
      targetId: newStaff._id,
      details: { username: newStaff.username, role: newStaff.role },
    });

    return res.status(201).json({ success: true, staff: safeStaff });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const updateStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, isActive, fullName, newPassword } = req.body;

    const target = await User.findById(id);
    if (!target) {
      return res.status(404).json({ success: false, message: "Staff not found" });
    }

    const updates = {};
    if (role && ["SUPER_ADMIN", "MANAGER", "CASHIER"].includes(role)) {
      target.role = role;
      updates.role = role;
    }
    if (typeof isActive === "boolean") {
      if (String(target._id) === String(req.user._id) && !isActive) {
        return res.status(400).json({
          success: false,
          message: "You cannot deactivate your own active Super Admin account",
        });
      }
      target.isActive = isActive;
      updates.isActive = isActive;
    }
    if (fullName !== undefined) {
      target.fullName = fullName;
      updates.fullName = fullName;
    }
    if (newPassword && newPassword.length >= 6) {
      const salt = await bcrypt.genSalt(10);
      target.passwordHash = await bcrypt.hash(newPassword, salt);
      updates.passwordReset = true;
    }

    await target.save();
    const safeStaff = target.toObject();
    delete safeStaff.passwordHash;

    await recordAudit({
      actor: req.user,
      action: "UPDATE_STAFF",
      targetType: "USER",
      targetId: target._id,
      details: updates,
    });

    return res.json({ success: true, staff: safeStaff });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const deleteStaff = async (req, res) => {
  try {
    const { id } = req.params;
    if (String(id) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete your own Super Admin account",
      });
    }

    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Staff not found" });
    }

    await recordAudit({
      actor: req.user,
      action: "DELETE_STAFF",
      targetType: "USER",
      targetId: id,
      details: { username: deleted.username },
    });

    return res.json({ success: true, message: "Staff account deleted" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    return res.json({ success: true, logs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  loginStaff,
  getStaffProfile,
  getAllStaff,
  createStaff,
  updateStaff,
  deleteStaff,
  getAuditLogs,
  recordAudit,
};
