import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import storefrontApi from "../services/storefrontApi";
import { clearCart } from "./cartSlice";

export const submitCustomerOrder = createAsyncThunk(
  "checkout/submitCustomerOrder",
  async (
    {
      customerDetails,
      deliveryMode,
      paymentMethod,
      advancePaymentMarkedPaid = false,
      paymentReference = "",
    },
    { getState, dispatch, rejectWithValue },
  ) => {
    try {
      const { cart } = getState();
      if (!cart.items.length) {
        return rejectWithValue("Your shopping bag is empty");
      }

      const payload = {
        items: cart.items.map((item) => ({
          productId: item.productId,
          qty: item.quantity,
          variantColor: item.variantColor,
          modifiers: item.modifiers || [],
          lensOptions: item.lensOptions || {},
          prescriptionData: item.prescriptionData || null,
        })),
        customerDetails,
        deliveryMode,
        paymentMethod: paymentMethod || "ONLINE",
        advancePaymentMarkedPaid,
        paymentReference,
      };

      const { data } = await storefrontApi.post("/orders/storefront", payload);
      dispatch(clearCart());
      return data.order;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Order placement failed",
      );
    }
  },
);

const checkoutSlice = createSlice({
  name: "checkout",
  initialState: {
    shippingAddress: {
      name: "",
      email: "",
      phone: "",
      street: "",
      city: "",
      state: "",
      zip: "",
    },
    deliveryMode: "DELIVERY",
    orderStatus: "IDLE",
    confirmedOrderReceipt: null,
    error: null,
  },
  reducers: {
    setShippingAddress: (state, action) => {
      state.shippingAddress = { ...state.shippingAddress, ...action.payload };
    },
    setDeliveryMode: (state, action) => {
      state.deliveryMode = action.payload;
    },
    resetCheckoutState: (state) => {
      state.orderStatus = "IDLE";
      state.confirmedOrderReceipt = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitCustomerOrder.pending, (state) => {
        state.orderStatus = "SUBMITTING";
        state.error = null;
      })
      .addCase(submitCustomerOrder.fulfilled, (state, action) => {
        state.orderStatus = "CONFIRMED";
        state.confirmedOrderReceipt = action.payload;
      })
      .addCase(submitCustomerOrder.rejected, (state, action) => {
        state.orderStatus = "FAILED";
        state.error = action.payload;
      });
  },
});

export const { setShippingAddress, setDeliveryMode, resetCheckoutState } =
  checkoutSlice.actions;

export default checkoutSlice.reducer;
