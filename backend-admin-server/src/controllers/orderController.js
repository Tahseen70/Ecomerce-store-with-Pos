const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { emitStockChanged, emitOrderCreated } = require("../sockets");

const round2 = (n) => Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;

const generateOrderNumber = (source) => {
  const prefix = source === "POS_TERMINAL" ? "POS" : "WEB";
  const ts = Date.now().toString().slice(-6);
  const rand = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${ts}-${rand}`;
};

const executeOrderWithAtomicStock = async ({
  source,
  cashier,
  customer,
  customerDetails,
  deliveryMode,
  tableNumber,
  items,
  discountType = "NONE",
  discountValue = 0,
  paymentMethod = "CASH",
  payments = [],
}) => {
  if (!Array.isArray(items) || items.length === 0) {
    const err = new Error("Order must contain at least one item");
    err.statusCode = 400;
    throw err;
  }

  let session = null;
  let useTransaction = false;

  try {
    session = await mongoose.startSession();
    session.startTransaction();
    useTransaction = true;
  } catch {
    useTransaction = false;
  }

  const runCore = async (activeSession) => {
    const sessionOpt = activeSession ? { session: activeSession } : {};
    const orderItems = [];
    const updatedProducts = [];
    let subtotal = 0;
    let taxAmount = 0;

    for (const reqItem of items) {
      const qty = Math.max(1, Number(reqItem.qty || reqItem.quantity || 1));
      const product = await Product.findOneAndUpdate(
        {
          _id: reqItem.productId,
          isActive: true,
          stockQuantity: { $gte: qty },
        },
        { $inc: { stockQuantity: -qty } },
        { new: true, ...sessionOpt },
      );

      if (!product) {
        const existing = await Product.findById(reqItem.productId, null, sessionOpt);
        const msg = existing
          ? `Insufficient stock for "${existing.name}" (available: ${existing.stockQuantity}, requested: ${qty})`
          : `Product not found: ${reqItem.productId}`;
        const err = new Error(msg);
        err.statusCode = 409;
        throw err;
      }

      const effectiveBase = product.getEffectivePrice();
      const unitBase =
        source === "POS_TERMINAL" && reqItem.overridePrice !== undefined
          ? Number(reqItem.overridePrice)
          : effectiveBase;

      const modifiersTotal = Array.isArray(reqItem.modifiers)
        ? reqItem.modifiers.reduce((acc, m) => acc + Number(m.price || 0), 0)
        : 0;
      const lensAddon = Number(reqItem.lensOptions?.lensPriceAddon || 0);
      const unitPrice = round2(unitBase + modifiersTotal + lensAddon);

      const lineSubtotal = round2(unitPrice * qty);
      const taxPct = Number(product.taxPercentage || 0);
      const lineTax = round2((lineSubtotal * taxPct) / 100);

      subtotal = round2(subtotal + lineSubtotal);
      taxAmount = round2(taxAmount + lineTax);

      orderItems.push({
        productId: product._id,
        skuSnapshot: product.sku,
        nameSnapshot: product.name,
        domainTypeSnapshot: product.domainType,
        variantColor: reqItem.variantColor || "",
        priceSnapshot: unitPrice,
        taxPercentageSnapshot: taxPct,
        qty,
        note: reqItem.note || "",
        modifiers: reqItem.modifiers || [],
        lensOptions: reqItem.lensOptions || {},
        prescriptionSnapshot: reqItem.prescriptionData || reqItem.prescriptionSnapshot || null,
      });

      updatedProducts.push(product);
    }

    let discountAmount = 0;
    if (discountType === "PERCENTAGE") {
      discountAmount = round2((subtotal * Number(discountValue || 0)) / 100);
    } else if (discountType === "FIXED") {
      discountAmount = Math.min(subtotal, round2(Number(discountValue || 0)));
    }

    const taxableRatio = subtotal > 0 ? Math.max(0, (subtotal - discountAmount) / subtotal) : 1;
    const adjustedTax = round2(taxAmount * taxableRatio);
    const grandTotal = round2(Math.max(0, subtotal - discountAmount + adjustedTax));

    const [order] = await Order.create(
      [
        {
          orderNumber: generateOrderNumber(source),
          source,
          cashierId: cashier ? cashier._id : null,
          cashierName: cashier ? cashier.fullName || cashier.username : "",
          customerId: customer ? customer._id : null,
          customerDetails: customerDetails || {
            name: customer ? customer.name : "Walk-in Customer",
            email: customer ? customer.email : "",
            phone: customer ? customer.phoneNumber : "",
          },
          deliveryMode:
            deliveryMode ||
            (source === "POS_TERMINAL" ? "TAKE_AWAY" : "DELIVERY"),
          tableNumber: tableNumber || "",
          items: orderItems,
          subtotal,
          discountType,
          discountValue: Number(discountValue || 0),
          discountAmount,
          taxAmount: adjustedTax,
          grandTotal,
          paymentMethod,
          payments:
            payments.length > 0
              ? payments
              : [{ method: paymentMethod === "SPLIT" ? "CASH" : paymentMethod, amount: grandTotal }],
          paymentStatus: "PAID",
          orderStatus: source === "POS_TERMINAL" ? "COMPLETED" : "CONFIRMED",
        },
      ],
      sessionOpt,
    );

    return { order, updatedProducts };
  };

  try {
    let result;
    const executeAttempt = async () => {
      try {
        const res = await runCore(useTransaction ? session : null);
        if (useTransaction && session) {
          await session.commitTransaction();
        }
        return res;
      } catch (txErr) {
        if (useTransaction && session && session.inTransaction()) {
          await session.abortTransaction();
        }
        // Fallback if MongoDB instance is standalone (not a replica set)
        if (
          useTransaction &&
          txErr.message &&
          txErr.message.includes("Transaction numbers are only allowed on a replica set")
        ) {
          return await runCore(null);
        }
        throw txErr;
      }
    };

    try {
      result = await executeAttempt();
    } catch (err) {
      // On WiredTiger WriteConflict during concurrent last-unit checkout, retry once
      // so the second caller cleanly receives the 409 Insufficient Stock response.
      const isWriteConflict =
        err.code === 112 ||
        (err.errorLabels && err.errorLabels.includes("TransientTransactionError"));
      if (isWriteConflict && useTransaction) {
        session.startTransaction();
        result = await executeAttempt();
      } else {
        throw err;
      }
    }

    // Broadcast real-time stock updates & order notifications
    for (const prod of result.updatedProducts) {
      const populated = await Product.findById(prod._id).populate(
        "categoryId",
        "name slug domainType taxPercentage",
      );
      emitStockChanged(populated || prod);
    }
    emitOrderCreated(result.order);

    return result.order;
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const createStorefrontOrder = async (req, res) => {
  try {
    const {
      items,
      customerDetails,
      deliveryMode,
      paymentMethod = "ONLINE",
    } = req.body;

    const order = await executeOrderWithAtomicStock({
      source: "WEB_STORE",
      customer: req.customer || null,
      customerDetails,
      deliveryMode: deliveryMode || "DELIVERY",
      items,
      paymentMethod,
    });

    return res.status(201).json({ success: true, order });
  } catch (err) {
    return res
      .status(err.statusCode || 500)
      .json({ success: false, message: err.message });
  }
};

const getOrders = async (req, res) => {
  try {
    const { source, status, limit = 50 } = req.query;
    const filter = {};
    if (source && source !== "ALL") filter.source = source;
    if (status && status !== "ALL") filter.orderStatus = status;

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    return res.json({ success: true, orders });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body;
    const allowed = ["CONFIRMED", "PROCESSING", "READY", "COMPLETED", "CANCELLED"];
    if (!allowed.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { orderStatus },
      { new: true },
    );
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    return res.json({ success: true, order });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const getSalesReports = async (req, res) => {
  try {
    const [orders, lowStockProducts, totalProducts] = await Promise.all([
      Order.find().sort({ createdAt: -1 }).limit(500),
      Product.find({
        isActive: true,
        $expr: { $lte: ["$stockQuantity", "$lowStockThreshold"] },
      }).select("name sku stockQuantity lowStockThreshold domainType"),
      Product.countDocuments({ isActive: true }),
    ]);

    const totalRevenue = orders.reduce((acc, o) => acc + (o.grandTotal || 0), 0);
    const posRevenue = orders
      .filter((o) => o.source === "POS_TERMINAL")
      .reduce((acc, o) => acc + (o.grandTotal || 0), 0);
    const webRevenue = orders
      .filter((o) => o.source === "WEB_STORE")
      .reduce((acc, o) => acc + (o.grandTotal || 0), 0);

    let opticalRevenue = 0;
    let rmsRevenue = 0;
    for (const o of orders) {
      for (const item of o.items) {
        const line = (item.priceSnapshot || 0) * (item.qty || 1);
        if (item.domainTypeSnapshot === "RMS") rmsRevenue += line;
        else opticalRevenue += line;
      }
    }

    return res.json({
      success: true,
      summary: {
        totalRevenue: round2(totalRevenue),
        posRevenue: round2(posRevenue),
        webRevenue: round2(webRevenue),
        opticalRevenue: round2(opticalRevenue),
        rmsRevenue: round2(rmsRevenue),
        totalOrders: orders.length,
        avgOrderValue: orders.length ? round2(totalRevenue / orders.length) : 0,
        lowStockCount: lowStockProducts.length,
        totalProducts,
      },
      lowStockProducts,
      recentOrders: orders.slice(0, 20),
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  executeOrderWithAtomicStock,
  createStorefrontOrder,
  getOrders,
  updateOrderStatus,
  getSalesReports,
};
