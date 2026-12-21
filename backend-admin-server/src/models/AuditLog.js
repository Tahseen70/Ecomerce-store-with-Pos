const mongoose = require("mongoose");

const AuditLogSchema = new mongoose.Schema(
  {
    actorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    actorUsername: {
      type: String,
      default: "system",
    },
    action: {
      type: String,
      required: true,
    },
    targetType: {
      type: String,
      default: "SYSTEM",
    },
    targetId: {
      type: String,
      default: "",
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("AuditLog", AuditLogSchema);
