const mongoose = require("mongoose");

const EXPENSE_CATEGORIES = [
  "STOCK_PURCHASE",
  "RENT",
  "UTILITIES",
  "SALARIES",
  "MARKETING",
  "SUPPLIES",
  "MAINTENANCE",
  "OTHER",
];

const ExpenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: EXPENSE_CATEGORIES,
      default: "OTHER",
      index: true,
    },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, default: Date.now, index: true },
    note: { type: String, default: "", trim: true },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      default: null,
    },
    quantityAdded: { type: Number, default: 0, min: 0 },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    createdByName: { type: String, default: "" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Expense", ExpenseSchema);
module.exports.EXPENSE_CATEGORIES = EXPENSE_CATEGORIES;
