const Product = require("../models/Product");
const { getOrCreateSetting } = require("./settingController");
const { executeOrderWithAtomicStock } = require("./orderController");

const lookupBarcodeOrSku = async (req, res) => {
  try {
    const { code } = req.params;
    const product = await Product.findOne({
      isActive: true,
      $or: [
        { sku: code.trim().toUpperCase() },
        { barcode: code.trim() },
      ],
    }).populate("categoryId", "name slug domainType taxPercentage");

    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: `No active item found for "${code}"` });
    }
    return res.json({ success: true, product });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const createPosOrder = async (req, res) => {
  try {
    const {
      items,
      customerDetails,
      deliveryMode,
      tableNumber,
      discountType,
      discountValue,
      paymentMethod,
      payments,
    } = req.body;

    const order = await executeOrderWithAtomicStock({
      source: "POS_TERMINAL",
      cashier: req.user,
      customerDetails,
      deliveryMode: deliveryMode || "TAKE_AWAY",
      tableNumber,
      items,
      discountType: discountType || "NONE",
      discountValue: discountValue || 0,
      paymentMethod: paymentMethod || "CASH",
      payments: payments || [],
    });

    const setting = await getOrCreateSetting();

    return res.status(201).json({
      success: true,
      order,
      printableInvoice: {
        storeName: setting.storeName || "Concept Eyewear",
        storeAddress:
          setting.storeAddress || "F-7 Markaz, Jinnah Super, Islamabad, Pakistan",
        storePhone: setting.storePhone || "+92 51 111 234 567",
        taxId: setting.taxId || "NTN-PK-8841209",
        currencySymbol: setting.currencySymbol || "Rs.",
        currencyCode: setting.currencyCode || "PKR",
        orderNumber: order.orderNumber,
        cashierName: order.cashierName,
        createdAt: order.createdAt,
        items: order.items,
        subtotal: order.subtotal,
        discountAmount: order.discountAmount,
        taxAmount: order.taxAmount,
        grandTotal: order.grandTotal,
        paymentMethod: order.paymentMethod,
        payments: order.payments,
        customerDetails: order.customerDetails,
      },
    });
  } catch (err) {
    return res
      .status(err.statusCode || 500)
      .json({ success: false, message: err.message });
  }
};

module.exports = {
  lookupBarcodeOrSku,
  createPosOrder,
};
