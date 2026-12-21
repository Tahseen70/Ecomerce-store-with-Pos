const mongoose = require("mongoose");

const SavedPrescriptionSchema = new mongoose.Schema(
  {
    profileName: { type: String, required: true, trim: true },
    odSphere: { type: Number, min: -20, max: 20, default: 0 },
    odCyl: { type: Number, min: -6, max: 6, default: 0 },
    odAxis: { type: Number, min: 1, max: 180, default: 90 },
    odAdd: { type: Number, min: 0, max: 4, default: 0 },
    osSphere: { type: Number, min: -20, max: 20, default: 0 },
    osCyl: { type: Number, min: -6, max: 6, default: 0 },
    osAxis: { type: Number, min: 1, max: 180, default: 90 },
    osAdd: { type: Number, min: 0, max: 4, default: 0 },
    pd: { type: Number, min: 50, max: 80, default: 63 },
  },
  { _id: true },
);

const SavedAddressSchema = new mongoose.Schema(
  {
    label: { type: String, default: "Home", trim: true },
    street: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    zip: { type: String, required: true, trim: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true },
);

const CustomerSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: function () {
        return this.authProvider === "LOCAL";
      },
    },
    googleId: {
      type: String,
      sparse: true,
      index: true,
    },
    authProvider: {
      type: String,
      enum: ["LOCAL", "GOOGLE"],
      default: "LOCAL",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      trim: true,
      default: "",
    },
    avatarUrl: {
      type: String,
      default: "",
    },
    savedPrescriptions: [SavedPrescriptionSchema],
    savedAddresses: [SavedAddressSchema],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Customer", CustomerSchema);
