const mongoose = require("mongoose");

const ColorVariantSchema = new mongoose.Schema(
  {
    colorName: { type: String, required: true, trim: true },
    colorHex: { type: String, default: "#1A1A1A" },
    imageFront: { type: String, default: "" },
    imageSide: { type: String, default: "" },
    skuSuffix: { type: String, default: "" },
  },
  { _id: true },
);

const ModifierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, default: 0, min: 0 },
  },
  { _id: false },
);

const ProductSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    barcode: {
      type: String,
      trim: true,
      default: "",
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    brand: {
      type: String,
      trim: true,
      default: "Atelier Optique",
    },
    description: {
      type: String,
      default: "",
    },
    domainType: {
      type: String,
      enum: ["OPTICAL", "RMS"],
      required: true,
      default: "OPTICAL",
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },
    salePrice: {
      type: Number,
      default: null,
      min: 0,
    },
    costPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    saleStart: {
      type: Date,
      default: null,
    },
    saleEnd: {
      type: Date,
      default: null,
    },
    taxPercentage: {
      type: Number,
      default: 10,
      min: 0,
      max: 100,
    },
    stockQuantity: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    lowStockThreshold: {
      type: Number,
      default: 5,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    requiresPrescription: {
      type: Boolean,
      default: false,
    },
    images: {
      type: [String],
      default: [],
    },
    colorVariants: {
      type: [ColorVariantSchema],
      default: [],
    },
    opticalSpecs: {
      frameShape: {
        type: String,
        enum: [
          "Round",
          "Rectangle",
          "Aviator",
          "Cat-Eye",
          "Geometric",
          "Square",
          "Oval",
          "N/A",
        ],
        default: "N/A",
      },
      material: {
        type: String,
        enum: ["Acetate", "Titanium", "Metal", "Bio-Nylon", "Mixed", "N/A"],
        default: "N/A",
      },
      rimType: {
        type: String,
        enum: ["Full-Rim", "Half-Rim", "Rimless", "N/A"],
        default: "N/A",
      },
      frameWidth: {
        type: String,
        enum: ["Narrow", "Medium", "Wide", "N/A"],
        default: "Medium",
      },
      lensWidth: { type: Number, default: 50 },
      bridgeWidth: { type: Number, default: 20 },
      templeLength: { type: Number, default: 145 },
    },
    rmsSpecs: {
      prepTimeMins: { type: Number, default: 5 },
      kitchenCategory: { type: String, default: "Barista" },
      isPerishable: { type: Boolean, default: true },
      modifiers: { type: [ModifierSchema], default: [] },
    },
  },
  { timestamps: true },
);

ProductSchema.methods.getEffectivePrice = function () {
  if (this.salePrice !== null && this.salePrice !== undefined && this.salePrice >= 0) {
    const now = new Date();
    const afterStart = !this.saleStart || now >= this.saleStart;
    const beforeEnd = !this.saleEnd || now <= this.saleEnd;
    if (afterStart && beforeEnd) {
      return this.salePrice;
    }
  }
  return this.basePrice;
};

module.exports = mongoose.model("Product", ProductSchema);
