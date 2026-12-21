import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

export const finalizeAndGenerateBill = createAsyncThunk(
  "posBilling/finalizeAndGenerateBill",
  async (_, { getState, rejectWithValue }) => {
    try {
      const { posBilling } = getState();
      const { activeCart } = posBilling;
      if (!activeCart.items.length) {
        return rejectWithValue("Cart is empty");
      }

      const payload = {
        items: activeCart.items.map((item) => ({
          productId: item.productId,
          qty: item.qty,
          variantColor: item.variantColor,
          overridePrice: item.unitPrice,
          note: item.note,
          modifiers: item.modifiers,
          prescriptionData: item.prescriptionData,
        })),
        customerDetails: activeCart.customerInfo,
        deliveryMode: activeCart.deliveryMode,
        tableNumber: activeCart.tableNumber,
        discountType: activeCart.discountType,
        discountValue: activeCart.discountValue,
        paymentMethod: activeCart.paymentMethod,
        payments: activeCart.payments,
      };

      const { data } = await api.post("/orders/pos", payload);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to finalize POS order",
      );
    }
  },
);

const loadHeldBills = () => {
  try {
    return JSON.parse(localStorage.getItem("pos_held_bills") || "[]");
  } catch {
    return [];
  }
};

const createEmptyCart = () => ({
  items: [],
  customerInfo: {
    name: "Walk-in Customer",
    phone: "",
    email: "",
  },
  deliveryMode: "TAKE_AWAY",
  tableNumber: "",
  discountType: "NONE",
  discountValue: 0,
  paymentMethod: "CASH",
  payments: [],
});

const posBillingSlice = createSlice({
  name: "posBilling",
  initialState: {
    activeCart: createEmptyCart(),
    heldBills: loadHeldBills(),
    lastGeneratedInvoice: null,
    printModalOpen: false,
    printMode: "THERMAL_80MM",
    submitting: false,
    error: null,
  },
  reducers: {
    addItemToBill: (state, action) => {
      const { product, variantColor = "", note = "", modifiers = [] } = action.payload;
      const effectivePrice =
        product.salePrice !== null && product.salePrice !== undefined
          ? Number(product.salePrice)
          : Number(product.basePrice);

      const modKey = modifiers.map((m) => m.name).join(",");
      const existing = state.activeCart.items.find(
        (i) =>
          i.productId === product._id &&
          i.variantColor === variantColor &&
          (i.modifiers || []).map((m) => m.name).join(",") === modKey &&
          !note,
      );

      if (existing) {
        if (existing.qty + 1 <= product.stockQuantity) {
          existing.qty += 1;
        }
      } else {
        state.activeCart.items.push({
          lineId: `${product._id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId: product._id,
          sku: product.sku,
          name: product.name,
          domainType: product.domainType,
          variantColor,
          unitPrice: effectivePrice,
          taxPercentage: product.taxPercentage || 0,
          qty: 1,
          maxStock: product.stockQuantity,
          note,
          modifiers,
          prescriptionData: null,
        });
      }
    },
    updateItemQty: (state, action) => {
      const { lineId, delta } = action.payload;
      const item = state.activeCart.items.find((i) => i.lineId === lineId);
      if (!item) return;
      const nextQty = item.qty + delta;
      if (nextQty <= 0) {
        state.activeCart.items = state.activeCart.items.filter(
          (i) => i.lineId !== lineId,
        );
      } else if (nextQty <= item.maxStock) {
        item.qty = nextQty;
      }
    },
    updateItemPriceOrNote: (state, action) => {
      const { lineId, unitPrice, note, prescriptionData } = action.payload;
      const item = state.activeCart.items.find((i) => i.lineId === lineId);
      if (!item) return;
      if (unitPrice !== undefined) item.unitPrice = Math.max(0, Number(unitPrice));
      if (note !== undefined) item.note = note;
      if (prescriptionData !== undefined) item.prescriptionData = prescriptionData;
    },
    removeItemFromBill: (state, action) => {
      state.activeCart.items = state.activeCart.items.filter(
        (i) => i.lineId !== action.payload,
      );
    },
    setCustomerInfo: (state, action) => {
      state.activeCart.customerInfo = {
        ...state.activeCart.customerInfo,
        ...action.payload,
      };
    },
    setOrderMeta: (state, action) => {
      const { deliveryMode, tableNumber, paymentMethod, payments } = action.payload;
      if (deliveryMode !== undefined) state.activeCart.deliveryMode = deliveryMode;
      if (tableNumber !== undefined) state.activeCart.tableNumber = tableNumber;
      if (paymentMethod !== undefined) state.activeCart.paymentMethod = paymentMethod;
      if (payments !== undefined) state.activeCart.payments = payments;
    },
    applyBillDiscount: (state, action) => {
      const { discountType, discountValue } = action.payload;
      state.activeCart.discountType = discountType;
      state.activeCart.discountValue = Math.max(0, Number(discountValue || 0));
    },
    clearCurrentBill: (state) => {
      state.activeCart = createEmptyCart();
      state.error = null;
    },
    holdCurrentBill: (state, action) => {
      if (!state.activeCart.items.length) return;
      const held = {
        holdId: `HOLD-${Date.now().toString().slice(-5)}`,
        label:
          action.payload ||
          state.activeCart.customerInfo.name ||
          "Held Customer",
        heldAt: new Date().toISOString(),
        cart: state.activeCart,
      };
      state.heldBills.unshift(held);
      localStorage.setItem("pos_held_bills", JSON.stringify(state.heldBills));
      state.activeCart = createEmptyCart();
    },
    recallHeldBill: (state, action) => {
      const holdId = action.payload;
      const found = state.heldBills.find((b) => b.holdId === holdId);
      if (!found) return;
      state.activeCart = found.cart;
      state.heldBills = state.heldBills.filter((b) => b.holdId !== holdId);
      localStorage.setItem("pos_held_bills", JSON.stringify(state.heldBills));
    },
    deleteHeldBill: (state, action) => {
      state.heldBills = state.heldBills.filter(
        (b) => b.holdId !== action.payload,
      );
      localStorage.setItem("pos_held_bills", JSON.stringify(state.heldBills));
    },
    setPrintModal: (state, action) => {
      state.printModalOpen = action.payload.open;
      if (action.payload.mode) state.printMode = action.payload.mode;
      if (action.payload.invoice) state.lastGeneratedInvoice = action.payload.invoice;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(finalizeAndGenerateBill.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(finalizeAndGenerateBill.fulfilled, (state, action) => {
        state.submitting = false;
        state.lastGeneratedInvoice = action.payload.printableInvoice || action.payload.order;
        state.printModalOpen = true;
        state.activeCart = createEmptyCart();
      })
      .addCase(finalizeAndGenerateBill.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      });
  },
});

export const {
  addItemToBill,
  updateItemQty,
  updateItemPriceOrNote,
  removeItemFromBill,
  setCustomerInfo,
  setOrderMeta,
  applyBillDiscount,
  clearCurrentBill,
  holdCurrentBill,
  recallHeldBill,
  deleteHeldBill,
  setPrintModal,
} = posBillingSlice.actions;

export default posBillingSlice.reducer;
