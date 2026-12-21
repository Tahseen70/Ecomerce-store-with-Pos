const mongoose = require("mongoose");

const PrescriptionSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
      index: true,
    },
    profileName: {
      type: String,
      default: "Primary Rx",
      trim: true,
    },
    odSphere: { type: Number, min: -20, max: 20, default: 0 },
    odCyl: { type: Number, min: -6, max: 6, default: 0 },
    odAxis: { type: Number, min: 1, max: 180, default: 90 },
    odAdd: { type: Number, min: 0, max: 4, default: 0 },
    osSphere: { type: Number, min: -20, max: 20, default: 0 },
    osCyl: { type: Number, min: -6, max: 6, default: 0 },
    osAxis: { type: Number, min: 1, max: 180, default: 90 },
    osAdd: { type: Number, min: 0, max: 4, default: 0 },
    pd: { type: Number, min: 50, max: 80, default: 63 },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Prescription", PrescriptionSchema);
