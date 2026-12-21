import { createSlice } from "@reduxjs/toolkit";

const round2 = (n) => Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;

const recalculateTotals = (state) => {
  let subtotal = 0;
  let taxTotal = 0;

  for (const item of state.items) {
    const lensAddon = Number(item.lensOptions?.lensPriceAddon || 0);
    const modAddon = (item.modifiers || []).reduce(
      (s, m) => s + Number(m.price || 0),
      0,
    );
    const lineSub = round2((item.unitPrice + lensAddon + modAddon) * item.quantity);
    const lineTax = round2((lineSub * (item.taxPercentage || 0)) / 100);
    subtotal = round2(subtotal + lineSub);
    taxTotal = round2(taxTotal + lineTax);
  }

  state.subtotal = subtotal;
  state.taxTotal = taxTotal;
  state.grandTotal = round2(subtotal + taxTotal);
};

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: [],
    subtotal: 0,
    taxTotal: 0,
    grandTotal: 0,
    priceChangeAlerts: [],
    drawerOpen: false,
  },
  reducers: {
    setCartDrawerOpen: (state, action) => {
      state.drawerOpen = action.payload;
    },
    addToCart: (state, action) => {
      const {
        product,
        variantId = "",
        variantColor = "",
        quantity = 1,
        prescriptionData = null,
        lensOptions = null,
        modifiers = [],
      } = action.payload;

      const unitPrice =
        product.salePrice !== null && product.salePrice !== undefined
          ? Number(product.salePrice)
          : Number(product.basePrice);

      const existing = state.items.find(
        (i) =>
          i.productId === product._id &&
          i.variantColor === variantColor &&
          !prescriptionData &&
          !lensOptions?.usage &&
          (!modifiers || modifiers.length === 0),
      );

      if (existing) {
        existing.quantity = Math.min(
          product.stockQuantity,
          existing.quantity + quantity,
        );
      } else {
        state.items.push({
          lineId: `${product._id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId: product._id,
          sku: product.sku,
          name: product.name,
          brand: product.brand,
          image: product.images?.[0] || "",
          domainType: product.domainType,
          variantId,
          variantColor,
          quantity,
          maxStock: product.stockQuantity,
          unitPrice,
          taxPercentage: product.taxPercentage || 0,
          prescriptionData,
          lensOptions,
          modifiers,
        });
      }
      recalculateTotals(state);
      state.drawerOpen = true;
    },
    updateCartQuantity: (state, action) => {
      const { lineId, delta } = action.payload;
      const item = state.items.find((i) => i.lineId === lineId);
      if (!item) return;
      const next = item.quantity + delta;
      if (next <= 0) {
        state.items = state.items.filter((i) => i.lineId !== lineId);
      } else if (next <= item.maxStock) {
        item.quantity = next;
      }
      recalculateTotals(state);
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((i) => i.lineId !== action.payload);
      recalculateTotals(state);
    },
    reconcileCartWithLiveCatalog: (state, action) => {
      const product = action.payload;
      if (!product?._id) return;

      const livePrice =
        product.salePrice !== null && product.salePrice !== undefined
          ? Number(product.salePrice)
          : Number(product.basePrice);

      let changed = false;
      for (const item of state.items) {
        if (item.productId === product._id) {
          if (item.unitPrice !== livePrice) {
            state.priceChangeAlerts.push({
              id: `${product._id}-${Date.now()}`,
              productName: product.name,
              oldPrice: item.unitPrice,
              newPrice: livePrice,
              type: "PRICE",
            });
            item.unitPrice = livePrice;
            changed = true;
          }
          if (item.maxStock !== product.stockQuantity) {
            item.maxStock = product.stockQuantity;
            if (item.quantity > product.stockQuantity) {
              item.quantity = Math.max(0, product.stockQuantity);
              state.priceChangeAlerts.push({
                id: `${product._id}-stk-${Date.now()}`,
                productName: product.name,
                newStock: product.stockQuantity,
                type: "STOCK",
              });
            }
            changed = true;
          }
        }
      }
      state.items = state.items.filter((i) => i.quantity > 0);
      if (changed) {
        recalculateTotals(state);
      }
    },
    dismissPriceAlert: (state, action) => {
      state.priceChangeAlerts = state.priceChangeAlerts.filter(
        (a) => a.id !== action.payload,
      );
    },
    clearCart: (state) => {
      state.items = [];
      state.subtotal = 0;
      state.taxTotal = 0;
      state.grandTotal = 0;
      state.priceChangeAlerts = [];
    },
  },
});

export const {
  setCartDrawerOpen,
  addToCart,
  updateCartQuantity,
  removeFromCart,
  reconcileCartWithLiveCatalog,
  dismissPriceAlert,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
