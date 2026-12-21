import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import storefrontApi from "../services/storefrontApi";

export const loginWithGoogleToken = createAsyncThunk(
  "customerAuth/loginWithGoogleToken",
  async (credential, { rejectWithValue }) => {
    try {
      const { data } = await storefrontApi.post("/auth/customer/google", {
        token: credential,
      });
      localStorage.setItem("customer_token", data.token);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Google sign-in failed",
      );
    }
  },
);

export const loginWithEmail = createAsyncThunk(
  "customerAuth/loginWithEmail",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await storefrontApi.post("/auth/customer/login", {
        email,
        password,
      });
      localStorage.setItem("customer_token", data.token);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Invalid email or password",
      );
    }
  },
);

export const registerCustomer = createAsyncThunk(
  "customerAuth/registerCustomer",
  async ({ name, email, password, phoneNumber }, { rejectWithValue }) => {
    try {
      const { data } = await storefrontApi.post("/auth/customer/register", {
        name,
        email,
        password,
        phoneNumber,
      });
      localStorage.setItem("customer_token", data.token);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Registration failed",
      );
    }
  },
);

export const fetchCustomerProfile = createAsyncThunk(
  "customerAuth/fetchCustomerProfile",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await storefrontApi.get("/customer/profile");
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to load profile");
    }
  },
);

export const savePrescriptionProfile = createAsyncThunk(
  "customerAuth/savePrescriptionProfile",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await storefrontApi.post("/customer/profile", payload);
      return data.customer;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to save profile");
    }
  },
);

const customerAuthSlice = createSlice({
  name: "customerAuth",
  initialState: {
    customer: null,
    token: localStorage.getItem("customer_token") || null,
    authProvider: null,
    savedPrescriptions: [],
    savedAddresses: [],
    orderHistory: [],
    reviewedOrderIds: [],
    isAuthenticated: false,
    loading: false,
    error: null,
  },
  reducers: {
    logoutCustomer: (state) => {
      state.customer = null;
      state.token = null;
      state.authProvider = null;
      state.savedPrescriptions = [];
      state.savedAddresses = [];
      state.orderHistory = [];
      state.isAuthenticated = false;
      localStorage.removeItem("customer_token");
    },
    clearCustomerError: (state) => {
      state.error = null;
    },
    markOrderReviewed: (state, action) => {
      if (!state.reviewedOrderIds.includes(action.payload)) {
        state.reviewedOrderIds.push(action.payload);
      }
    },
  },
  extraReducers: (builder) => {
    const applyAuthSuccess = (state, action) => {
      state.loading = false;
      state.customer = action.payload.customer;
      state.token = action.payload.token;
      state.authProvider = action.payload.customer.authProvider;
      state.savedPrescriptions = action.payload.customer.savedPrescriptions || [];
      state.savedAddresses = action.payload.customer.savedAddresses || [];
      state.isAuthenticated = true;
      state.error = null;
    };

    builder
      .addCase(loginWithGoogleToken.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginWithGoogleToken.fulfilled, applyAuthSuccess)
      .addCase(loginWithGoogleToken.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(loginWithEmail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginWithEmail.fulfilled, applyAuthSuccess)
      .addCase(loginWithEmail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(registerCustomer.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerCustomer.fulfilled, applyAuthSuccess)
      .addCase(registerCustomer.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchCustomerProfile.fulfilled, (state, action) => {
        state.customer = action.payload.customer;
        state.authProvider = action.payload.customer.authProvider;
        state.savedPrescriptions = action.payload.customer.savedPrescriptions || [];
        state.savedAddresses = action.payload.customer.savedAddresses || [];
        state.orderHistory = action.payload.orders || [];
        state.reviewedOrderIds = action.payload.reviewedOrderIds || [];
        state.isAuthenticated = true;
      })
      .addCase(savePrescriptionProfile.fulfilled, (state, action) => {
        state.customer = action.payload;
        state.savedPrescriptions = action.payload.savedPrescriptions || [];
        state.savedAddresses = action.payload.savedAddresses || [];
      });
  },
});

export const { logoutCustomer, clearCustomerError, markOrderReviewed } =
  customerAuthSlice.actions;
export default customerAuthSlice.reducer;
