const { getIO } = require("../config/socket");

const emitProductUpdated = (product) => {
  try {
    const io = getIO();
    const payload = {
      id: String(product._id),
      product,
      timestamp: Date.now(),
    };
    io.to("catalog_sync").emit("PRODUCT_UPDATED", payload);
    io.to("catalog_sync").emit("catalog:productUpdated", payload);
  } catch (err) {
    console.warn("Socket emitProductUpdated skipped:", err.message);
  }
};

const emitProductCreated = (product) => {
  try {
    const io = getIO();
    const payload = {
      id: String(product._id),
      product,
      timestamp: Date.now(),
    };
    io.to("catalog_sync").emit("PRODUCT_CREATED", payload);
    io.to("catalog_sync").emit("catalog:productCreated", payload);
  } catch (err) {
    console.warn("Socket emitProductCreated skipped:", err.message);
  }
};

const emitProductDeleted = (productId) => {
  try {
    const io = getIO();
    const payload = {
      id: String(productId),
      timestamp: Date.now(),
    };
    io.to("catalog_sync").emit("PRODUCT_DELETED", payload);
    io.to("catalog_sync").emit("catalog:productDeleted", payload);
  } catch (err) {
    console.warn("Socket emitProductDeleted skipped:", err.message);
  }
};

module.exports = {
  emitProductUpdated,
  emitProductCreated,
  emitProductDeleted,
};
