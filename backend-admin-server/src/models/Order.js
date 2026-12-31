const mongoose = require("mongoose");

const OrderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    skuSnapshot: { type: String, default: "" },
    nameSnapshot: { type: String, required: true },
    domainTypeSnapshot: {
      type: String,
      enum: ["OPTICAL", "RMS"],
      default: "OPTICAL",
    },
    variantColor: { type: String, default: "" },
    priceSnapshot: { type: Number, required: true, min: 0 },
    costPriceSnapshot: { type: Number, default: 0, min: 0 },
    taxPercentageSnapshot: { type: Number, default: 0, min: 0 },
    qty: { type: Number, required: true, min: 1 },
    note: { type: String, default: "" },
    modifiers: [
      {
        name: { type: String },
        price: { type: Number, default: 0 },
      },
    ],
    lensOptions: {
      usage: { type: String, default: "" },
      lensIndex: { type: String, default: "" },
      coatings: { type: [String], default: [] },
      lensPriceAddon: { type: Number, default: 0 },
    },
    prescriptionSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  { _id: false },
);

const PaymentSplitSchema = new mongoose.Schema(
  {
    method: {
      type: String,
      enum: ["CASH", "CARD", "BANK_TRANSFER", "ONLINE"],
      required: true,
    },
    amount: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const OrderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    source: {
      type: String,
      enum: ["POS_TERMINAL", "WEB_STORE"],
      required: true,
    },
    cashierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    cashierName: {
      type: String,
      default: "",
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
    },
    customerDetails: {
      name: { type: String, default: "Walk-in Customer" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
      address: {
        street: { type: String, default: "" },
        city: { type: String, default: "" },
        state: { type: String, default: "" },
        zip: { type: String, default: "" },
      },
    },
    deliveryMode: {
      type: String,
      enum: ["DELIVERY", "IN_STORE_PICKUP", "DINE_IN", "TAKE_AWAY"],
      default: "TAKE_AWAY",
    },
    tableNumber: {
      type: String,
      default: "",
    },
    items: {
      type: [OrderItemSchema],
      required: true,
      validate: [(arr) => arr.length > 0, "Order must contain at least one item"],
    },
    subtotal: { type: Number, required: true, min: 0 },
    discountType: {
      type: String,
      enum: ["FIXED", "PERCENTAGE", "NONE"],
      default: "NONE",
    },
    discountValue: { type: Number, default: 0, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    taxAmount: { type: Number, required: true, min: 0 },
    grandTotal: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ["CASH", "CARD", "BANK_TRANSFER", "SPLIT", "ONLINE"],
      default: "CASH",
    },
    payments: {
      type: [PaymentSplitSchema],
      default: [],
    },
    paymentStatus: {
      type: String,
      enum: ["PAID", "PARTIAL", "PENDING", "PENDING_VERIFICATION", "REJECTED", "REFUNDED"],
      default: "PAID",
    },
    advancePaymentPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    advancePaymentAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    remainingAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentReference: {
      type: String,
      default: "",
      trim: true,
    },
    customerMarkedPaidAt: {
      type: Date,
      default: null,
    },
    paymentVerifiedAt: {
      type: Date,
      default: null,
    },
    paymentRejectionReason: {
      type: String,
      default: "",
      trim: true,
    },
    orderStatus: {
      type: String,
      enum: ["PENDING_PAYMENT", "CONFIRMED", "PROCESSING", "READY", "COMPLETED", "CANCELLED"],
      default: "COMPLETED",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Order", OrderSchema);
