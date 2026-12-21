const mongoose = require("mongoose");

const SettingSchema = new mongoose.Schema(
  {
    storeName: {
      type: String,
      default: "Concept Eyewear",
      trim: true,
    },
    tagline: {
      type: String,
      default: "Precision Optics & Studio Café — Pakistan",
      trim: true,
    },
    storeAddress: {
      type: String,
      default: "F-7 Markaz, Jinnah Super, Islamabad, Pakistan",
      trim: true,
    },
    storePhone: {
      type: String,
      default: "+92 51 111 234 567",
      trim: true,
    },
    whatsappNumber: {
      type: String,
      default: "+92 339 9234 567",
      trim: true,
    },
    taxId: {
      type: String,
      default: "NTN-PK-8841209",
      trim: true,
    },
    currencyCode: {
      type: String,
      enum: ["PKR", "USD", "GBP", "EUR", "AED", "SAR"],
      default: "PKR",
      required: true,
    },
    currencySymbol: {
      type: String,
      default: "Rs.",
      required: true,
    },
    countryName: {
      type: String,
      default: "Pakistan",
    },
    countryCode: {
      type: String,
      default: "PK",
    },
    utcOffset: {
      type: Number,
      default: 5,
    },
    googleMapsUrl: {
      type: String,
      default: "https://share.google/aN9InOIrQag2I2APf",
      trim: true,
    },
    googleRating: {
      type: String,
      default: "",
      trim: true,
    },
    googleReviewCount: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Setting", SettingSchema);
