import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

export const fetchSettings = createAsyncThunk(
  "settings/fetchSettings",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/settings");
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to load settings",
      );
    }
  },
);

export const updateSettings = createAsyncThunk(
  "settings/updateSettings",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.put("/settings", payload);
      return data.setting;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to update settings",
      );
    }
  },
);

const settingsSlice = createSlice({
  name: "settings",
  initialState: {
    storeName: "Concept Eyewear",
    tagline: "Precision Optics & Studio Café — Pakistan",
    storeAddress: "F-7 Markaz, Jinnah Super, Islamabad, Pakistan",
    storePhone: "+92 51 111 234 567",
    whatsappNumber: "+92 339 9234 567",
    taxId: "NTN-PK-8841209",
    currencyCode: "PKR",
    currencySymbol: "Rs.",
    countryName: "Pakistan",
    googleMapsUrl: "https://share.google/aN9InOIrQag2I2APf",
    googleRating: "",
    googleReviewCount: "",
    supportedCurrencies: [
      { currencyCode: "PKR", currencySymbol: "Rs.", countryName: "Pakistan" },
      { currencyCode: "USD", currencySymbol: "$", countryName: "United States" },
      { currencyCode: "GBP", currencySymbol: "£", countryName: "United Kingdom" },
      { currencyCode: "EUR", currencySymbol: "€", countryName: "European Union" },
      { currencyCode: "AED", currencySymbol: "AED", countryName: "United Arab Emirates" },
      { currencyCode: "SAR", currencySymbol: "SAR", countryName: "Saudi Arabia" },
    ],
    loading: false,
    saving: false,
    error: null,
  },
  reducers: {
    applyRemoteSettings: (state, action) => {
      const s = action.payload?.setting || action.payload;
      if (!s) return;
      state.storeName = s.storeName || state.storeName;
      state.tagline = s.tagline || state.tagline;
      state.storeAddress = s.storeAddress || state.storeAddress;
      state.storePhone = s.storePhone || state.storePhone;
      state.whatsappNumber = s.whatsappNumber || state.whatsappNumber;
      state.taxId = s.taxId || state.taxId;
      state.currencyCode = s.currencyCode || state.currencyCode;
      state.currencySymbol = s.currencySymbol || state.currencySymbol;
      state.countryName = s.countryName || state.countryName;
      if (s.googleMapsUrl !== undefined) state.googleMapsUrl = s.googleMapsUrl;
      if (s.googleRating !== undefined) state.googleRating = s.googleRating;
      if (s.googleReviewCount !== undefined)
        state.googleReviewCount = s.googleReviewCount;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.loading = false;
        const s = action.payload.setting;
        if (s) {
          state.storeName = s.storeName;
          state.tagline = s.tagline;
          state.storeAddress = s.storeAddress;
          state.storePhone = s.storePhone;
          state.whatsappNumber = s.whatsappNumber;
          state.taxId = s.taxId;
          state.currencyCode = s.currencyCode;
          state.currencySymbol = s.currencySymbol;
          state.countryName = s.countryName;
          state.googleMapsUrl = s.googleMapsUrl || state.googleMapsUrl;
          state.googleRating = s.googleRating ?? state.googleRating;
          state.googleReviewCount =
            s.googleReviewCount ?? state.googleReviewCount;
        }
        if (action.payload.supportedCurrencies) {
          state.supportedCurrencies = action.payload.supportedCurrencies;
        }
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateSettings.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateSettings.fulfilled, (state, action) => {
        state.saving = false;
        const s = action.payload;
        if (s) {
          state.storeName = s.storeName;
          state.tagline = s.tagline;
          state.storeAddress = s.storeAddress;
          state.storePhone = s.storePhone;
          state.whatsappNumber = s.whatsappNumber;
          state.taxId = s.taxId;
          state.currencyCode = s.currencyCode;
          state.currencySymbol = s.currencySymbol;
          state.countryName = s.countryName;
          state.googleMapsUrl = s.googleMapsUrl || state.googleMapsUrl;
          state.googleRating = s.googleRating ?? state.googleRating;
          state.googleReviewCount =
            s.googleReviewCount ?? state.googleReviewCount;
        }
      })
      .addCase(updateSettings.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      });
  },
});

export const { applyRemoteSettings } = settingsSlice.actions;
export default settingsSlice.reducer;
