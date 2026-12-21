const { getIO } = require("../config/socket");

const emitStockChanged = (product) => {
  try {
    const io = getIO();
    const payload = {
      id: String(product._id),
      sku: product.sku,
      stockQuantity: product.stockQuantity,
      lowStockThreshold: product.lowStockThreshold,
      isActive: product.isActive,
      product,
      timestamp: Date.now(),
    };
    io.to("catalog_sync").emit("STOCK_UPDATED", payload);
    io.to("catalog_sync").emit("inventory:stockAdjusted", payload);
  } catch (err) {
    console.warn("Socket emitStockChanged skipped:", err.message);
  }
};

const emitOrderCreated = (order) => {
  try {
    const io = getIO();
    io.to("catalog_sync").emit("ORDER_CREATED", {
      orderId: String(order._id),
      orderNumber: order.orderNumber,
      source: order.source,
      grandTotal: order.grandTotal,
      timestamp: Date.now(),
    });
  } catch (err) {
    console.warn("Socket emitOrderCreated skipped:", err.message);
  }
};

module.exports = {
  emitStockChanged,
  emitOrderCreated,
};
