const {
  emitProductUpdated,
  emitProductCreated,
  emitProductDeleted,
} = require("./priceUpdated");
const { emitStockChanged, emitOrderCreated } = require("./stockChanged");

module.exports = {
  emitProductUpdated,
  emitProductCreated,
  emitProductDeleted,
  emitStockChanged,
  emitOrderCreated,
};
