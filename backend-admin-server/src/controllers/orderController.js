const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Expense = require("../models/Expense");
const Setting = require("../models/Setting");
const { buildDateRange } = require("./expenseController");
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
  advancePayment = null,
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
      const reqColor = String(reqItem.variantColor || "").trim();

      // Check if this product tracks stock per color variant
      const existingCheck = await Product.findById(reqItem.productId, null, sessionOpt);
      const matchedVariant =
        existingCheck && reqColor
          ? (existingCheck.colorVariants || []).find(
              (v) =>
                String(v.colorName || "").trim().toLowerCase() ===
                reqColor.toLowerCase(),
            )
          : null;
      const tracksVariantStock =
        matchedVariant &&
        matchedVariant.stockQuantity !== null &&
        matchedVariant.stockQuantity !== undefined;

      const product = tracksVariantStock
        ? await Product.findOneAndUpdate(
            {
              _id: reqItem.productId,
              isActive: true,
              colorVariants: {
                $elemMatch: {
                  _id: matchedVariant._id,
                  stockQuantity: { $gte: qty },
                },
              },
            },
            {
              $inc: {
                stockQuantity: -qty,
                "colorVariants.$.stockQuantity": -qty,
              },
            },
            { new: true, ...sessionOpt },
          )
        : await Product.findOneAndUpdate(
            {
              _id: reqItem.productId,
              isActive: true,
              stockQuantity: { $gte: qty },
            },
            { $inc: { stockQuantity: -qty } },
            { new: true, ...sessionOpt },
          );

      if (!product) {
        const existing = existingCheck;
        const msg = existing
          ? tracksVariantStock
            ? `Insufficient stock for "${existing.name} (${matchedVariant.colorName})" (available: ${matchedVariant.stockQuantity}, requested: ${qty})`
            : `Insufficient stock for "${existing.name}" (available: ${existing.stockQuantity}, requested: ${qty})`
          : `Product not found: ${reqItem.productId}`;
        const err = new Error(msg);
        err.statusCode = 409;
        throw err;
      }

      const variantPrice =
        matchedVariant &&
        matchedVariant.priceOverride !== null &&
        matchedVariant.priceOverride !== undefined
          ? Number(matchedVariant.priceOverride)
          : null;
      const effectiveBase =
        variantPrice !== null ? variantPrice : product.getEffectivePrice();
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
        costPriceSnapshot: round2(product.costPrice || 0),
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

    const setting = await Setting.findOne(null, null, sessionOpt);
    const taxEnabled = Boolean(setting?.taxEnabled);
    const effectivePaymentMethod =
      source === "WEB_STORE" && advancePayment && Number(advancePayment.percent || 0) > 0
        ? "BANK_TRANSFER"
        : paymentMethod;

    let appliedTaxPct = 0;
    if (taxEnabled) {
      if (effectivePaymentMethod === "CASH") {
        appliedTaxPct = Number(setting?.taxCashPercent || 0);
      } else if (effectivePaymentMethod === "CARD") {
        appliedTaxPct = Number(setting?.taxCardPercent || 0);
      } else if (
        effectivePaymentMethod === "BANK_TRANSFER" ||
        effectivePaymentMethod === "ONLINE"
      ) {
        appliedTaxPct = Number(setting?.taxTransferPercent || 0);
      } else {
        appliedTaxPct = Number(setting?.taxCashPercent || 0);
      }
    }

    const netSubtotal = Math.max(0, round2(subtotal - discountAmount));
    const adjustedTax =
      taxEnabled && appliedTaxPct > 0
        ? round2((netSubtotal * appliedTaxPct) / 100)
        : 0;
    const grandTotal = round2(netSubtotal + adjustedTax);

    const advPercent =
      source === "WEB_STORE" && advancePayment
        ? Math.min(100, Math.max(0, Number(advancePayment.percent || 0)))
        : 0;
    const requiresAdvance = source === "WEB_STORE" && advPercent > 0;
    const advAmount = requiresAdvance
      ? round2((grandTotal * advPercent) / 100)
      : 0;
    const remainingAmt = requiresAdvance
      ? round2(Math.max(0, grandTotal - advAmount))
      : 0;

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
          paymentMethod: requiresAdvance ? "BANK_TRANSFER" : paymentMethod,
          payments:
            payments.length > 0
              ? payments
              : requiresAdvance
                ? [{ method: "BANK_TRANSFER", amount: advAmount }]
                : [{ method: paymentMethod === "SPLIT" ? "CASH" : paymentMethod, amount: grandTotal }],
          paymentStatus: requiresAdvance ? "PENDING_VERIFICATION" : "PAID",
          advancePaymentPercent: advPercent,
          advancePaymentAmount: advAmount,
          remainingAmount: remainingAmt,
          paymentReference: requiresAdvance
            ? String(advancePayment.reference || "").trim()
            : "",
          customerMarkedPaidAt: requiresAdvance ? new Date() : null,
          orderStatus:
            source === "POS_TERMINAL"
              ? "COMPLETED"
              : requiresAdvance
                ? "PENDING_PAYMENT"
                : "CONFIRMED",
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
      advancePaymentMarkedPaid = false,
      paymentReference = "",
    } = req.body;

    const setting = await Setting.findOne();
    const advancePercent =
      setting && setting.advancePaymentPercent !== undefined
        ? Number(setting.advancePaymentPercent)
        : 50;

    if (advancePercent > 0 && !advancePaymentMarkedPaid) {
      return res.status(400).json({
        success: false,
        message: `Please transfer the ${advancePercent}% advance payment and mark it as paid before placing your order.`,
      });
    }

    const order = await executeOrderWithAtomicStock({
      source: "WEB_STORE",
      customer: req.customer || null,
      customerDetails,
      deliveryMode: deliveryMode || "DELIVERY",
      items,
      paymentMethod: advancePercent > 0 ? "BANK_TRANSFER" : paymentMethod,
      advancePayment: {
        percent: advancePercent,
        reference: paymentReference,
      },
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
    const allowed = [
      "PENDING_PAYMENT",
      "CONFIRMED",
      "PROCESSING",
      "READY",
      "COMPLETED",
      "CANCELLED",
    ];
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

const verifyOrderPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, reason = "" } = req.body;

    if (!["ACCEPT", "REJECT"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be ACCEPT or REJECT",
      });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (order.paymentStatus !== "PENDING_VERIFICATION") {
      return res.status(400).json({
        success: false,
        message: `Order payment is already ${order.paymentStatus}`,
      });
    }

    if (action === "ACCEPT") {
      order.orderStatus = "CONFIRMED";
      order.paymentStatus = order.remainingAmount > 0 ? "PARTIAL" : "PAID";
      order.paymentVerifiedAt = new Date();
      order.paymentRejectionReason = "";
      await order.save();
    } else {
      order.orderStatus = "CANCELLED";
      order.paymentStatus = "REJECTED";
      order.paymentRejectionReason =
        String(reason || "").trim() ||
        "Advance bank payment could not be verified in our bank account.";
      await order.save();

      // Restock items when a pending-payment order is rejected
      for (const item of order.items || []) {
        const restockQty = Math.max(1, Number(item.qty || 1));
        const prod = await Product.findById(item.productId);
        const itemColor = String(item.variantColor || "").trim().toLowerCase();
        const matchedVariant =
          prod && itemColor
            ? (prod.colorVariants || []).find(
                (v) =>
                  String(v.colorName || "").trim().toLowerCase() === itemColor &&
                  v.stockQuantity !== null &&
                  v.stockQuantity !== undefined,
              )
            : null;

        const updated = matchedVariant
          ? await Product.findOneAndUpdate(
              { _id: item.productId, "colorVariants._id": matchedVariant._id },
              {
                $inc: {
                  stockQuantity: restockQty,
                  "colorVariants.$.stockQuantity": restockQty,
                },
              },
              { new: true },
            ).populate("categoryId", "name slug domainType taxPercentage")
          : await Product.findByIdAndUpdate(
              item.productId,
              { $inc: { stockQuantity: restockQty } },
              { new: true },
            ).populate("categoryId", "name slug domainType taxPercentage");
        if (updated) emitStockChanged(updated);
      }
    }

    return res.json({ success: true, order });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const trackOrder = async (req, res) => {
  try {
    const { orderNumber, contact } = req.query;
    if (!orderNumber || !contact) {
      return res.status(400).json({
        success: false,
        message: "Order number and phone/email are required",
      });
    }

    const cleanOrderNum = String(orderNumber).trim();
    const cleanContact = String(contact).trim().toLowerCase();

    const order = await Order.findOne({
      orderNumber: new RegExp(`^${cleanOrderNum.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "No order found with that order number",
      });
    }

    const orderPhone = String(order.customerDetails?.phone || "").trim().toLowerCase();
    const orderEmail = String(order.customerDetails?.email || "").trim().toLowerCase();

    if (cleanContact !== orderPhone && cleanContact !== orderEmail) {
      return res.status(403).json({
        success: false,
        message: "Phone or email does not match this order",
      });
    }

    return res.json({
      success: true,
      order: {
        orderNumber: order.orderNumber,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        deliveryMode: order.deliveryMode,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        subtotal: order.subtotal,
        discountAmount: order.discountAmount,
        taxAmount: order.taxAmount,
        grandTotal: order.grandTotal,
        advancePaymentPercent: order.advancePaymentPercent || 0,
        advancePaymentAmount: order.advancePaymentAmount || 0,
        remainingAmount: order.remainingAmount || 0,
        paymentReference: order.paymentReference || "",
        paymentRejectionReason: order.paymentRejectionReason || "",
        customerName: order.customerDetails?.name || "Guest",
        items: (order.items || []).map((it) => ({
          nameSnapshot: it.nameSnapshot,
          skuSnapshot: it.skuSnapshot,
          variantColor: it.variantColor,
          qty: it.qty,
          priceSnapshot: it.priceSnapshot,
          lensOptions: it.lensOptions,
        })),
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

const getSalesReports = async (req, res) => {
  try {
    const { period = "ALL", date, month, year } = req.query;
    const range = buildDateRange({ period, date, month, year });

    const orderFilter = { orderStatus: { $ne: "CANCELLED" } };
    const expenseFilter = {};
    if (range) {
      orderFilter.createdAt = { $gte: range.start, $lte: range.end };
      expenseFilter.date = { $gte: range.start, $lte: range.end };
    }

    const [orders, expenses, lowStockProducts, totalProducts] = await Promise.all([
      Order.find(orderFilter).sort({ createdAt: -1 }).limit(1000),
      Expense.find(expenseFilter).sort({ date: -1 }).limit(500),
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
    let totalCogs = 0;
    for (const o of orders) {
      for (const item of o.items) {
        const line = (item.priceSnapshot || 0) * (item.qty || 1);
        if (item.domainTypeSnapshot === "RMS") rmsRevenue += line;
        else opticalRevenue += line;
        totalCogs += (item.costPriceSnapshot || 0) * (item.qty || 1);
      }
    }

    const stockPurchaseExpenses = expenses
      .filter((e) => e.category === "STOCK_PURCHASE")
      .reduce((acc, e) => acc + (e.amount || 0), 0);
    const operatingExpenses = expenses
      .filter((e) => e.category !== "STOCK_PURCHASE")
      .reduce((acc, e) => acc + (e.amount || 0), 0);
    const totalExpenses = stockPurchaseExpenses + operatingExpenses;

    const grossProfit = totalRevenue - totalCogs;
    const netProfit = grossProfit - operatingExpenses;
    const netCashFlow = totalRevenue - totalExpenses;

    return res.json({
      success: true,
      period,
      dateRange: range
        ? { start: range.start.toISOString(), end: range.end.toISOString() }
        : null,
      summary: {
        totalRevenue: round2(totalRevenue),
        posRevenue: round2(posRevenue),
        webRevenue: round2(webRevenue),
        opticalRevenue: round2(opticalRevenue),
        rmsRevenue: round2(rmsRevenue),
        totalCogs: round2(totalCogs),
        grossProfit: round2(grossProfit),
        operatingExpenses: round2(operatingExpenses),
        stockPurchaseExpenses: round2(stockPurchaseExpenses),
        totalExpenses: round2(totalExpenses),
        netProfit: round2(netProfit),
        netCashFlow: round2(netCashFlow),
        totalOrders: orders.length,
        avgOrderValue: orders.length ? round2(totalRevenue / orders.length) : 0,
        lowStockCount: lowStockProducts.length,
        totalProducts,
      },
      lowStockProducts,
      recentOrders: orders.slice(0, 30),
      expenses,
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
  verifyOrderPayment,
  trackOrder,
  getSalesReports,
};
