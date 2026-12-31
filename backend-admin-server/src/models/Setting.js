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
      default: "Precision Optics, Glasses & Lenses — Pakistan",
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
    advancePaymentPercent: {
      type: Number,
      default: 50,
      min: 0,
      max: 100,
    },
    bankName: {
      type: String,
      default: "",
      trim: true,
    },
    bankAccountTitle: {
      type: String,
      default: "",
      trim: true,
    },
    bankAccountNumber: {
      type: String,
      default: "",
      trim: true,
    },
    bankIban: {
      type: String,
      default: "",
      trim: true,
    },
    bankBranch: {
      type: String,
      default: "",
      trim: true,
    },
    bankQrImage: {
      type: String,
      default: "",
    },
    bankQrPublicId: {
      type: String,
      default: "",
    },
    paymentInstructions: {
      type: String,
      default:
        "Please transfer the advance amount to the bank account below and include your phone number or name in the payment reference. Once transferred, mark the payment as paid so our team can verify and confirm your order.",
      trim: true,
    },
    taxEnabled: {
      type: Boolean,
      default: false,
    },
    taxCashPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    taxCardPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    taxTransferPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    customBrands: {
      type: [String],
      default: [],
    },
    customFrameShapes: {
      type: [String],
      default: [],
    },
    customMaterials: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Setting", SettingSchema);
