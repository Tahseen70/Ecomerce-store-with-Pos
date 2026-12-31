import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

export const fetchProducts = createAsyncThunk(
  "productAdmin/fetchProducts",
  async (params = {}, { rejectWithValue }) => {
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get("/products", { params: { includeInactive: "true", ...params } }),
        api.get("/categories"),
      ]);
      return {
        products: prodRes.data.products || [],
        categories: catRes.data.categories || [],
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch catalog",
      );
    }
  },
);

export const createCategory = createAsyncThunk(
  "productAdmin/createCategory",
  async (categoryData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/categories", categoryData);
      return data.category;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to create category",
      );
    }
  },
);

export const createProduct = createAsyncThunk(
  "productAdmin/createProduct",
  async (productData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/products", productData);
      return data.product;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to create product",
      );
    }
  },
);

export const updateProductPriceAndStock = createAsyncThunk(
  "productAdmin/updateProductPriceAndStock",
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/products/${id}`, updates);
      return data.product;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to update product",
      );
    }
  },
);

export const bulkUpdatePrices = createAsyncThunk(
  "productAdmin/bulkUpdatePrices",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/products/bulk-price", payload);
      return data.products;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Bulk price update failed",
      );
    }
  },
);

export const deleteProduct = createAsyncThunk(
  "productAdmin/deleteProduct",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/products/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to delete product",
      );
    }
  },
);

const productAdminSlice = createSlice({
  name: "productAdmin",
  initialState: {
    entities: {},
    ids: [],
    categories: [],
    filters: {
      domainType: "ALL",
      categoryId: "ALL",
      search: "",
    },
    loading: false,
    syncStatus: "DISCONNECTED",
    error: null,
  },
  reducers: {
    setCatalogFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    setSyncStatus: (state, action) => {
      state.syncStatus = action.payload;
    },
    applyRemoteProductUpdate: (state, action) => {
      const product = action.payload?.product || action.payload;
      if (!product?._id) return;
      state.entities[product._id] = product;
      if (!state.ids.includes(product._id)) {
        state.ids.unshift(product._id);
      }
    },
    applyRemoteStockUpdate: (state, action) => {
      const { id, stockQuantity, product } = action.payload || {};
      if (product && product._id) {
        state.entities[product._id] = product;
      } else if (id && state.entities[id]) {
        state.entities[id].stockQuantity = stockQuantity;
      }
    },
    applyRemoteProductDelete: (state, action) => {
      const id = action.payload?.id || action.payload;
      delete state.entities[id];
      state.ids = state.ids.filter((itemId) => itemId !== id);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        const map = {};
        const ids = [];
        for (const p of action.payload.products) {
          map[p._id] = p;
          ids.push(p._id);
        }
        state.entities = map;
        state.ids = ids;
        state.categories = action.payload.categories;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        const p = action.payload;
        state.entities[p._id] = p;
        if (!state.ids.includes(p._id)) state.ids.unshift(p._id);
      })
      .addCase(updateProductPriceAndStock.fulfilled, (state, action) => {
        const p = action.payload;
        state.entities[p._id] = p;
      })
      .addCase(bulkUpdatePrices.fulfilled, (state, action) => {
        for (const p of action.payload) {
          state.entities[p._id] = p;
        }
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        delete state.entities[action.payload];
        state.ids = state.ids.filter((id) => id !== action.payload);
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        const cat = action.payload;
        if (cat && !state.categories.some((c) => c._id === cat._id)) {
          state.categories.push(cat);
          state.categories.sort((a, b) => a.name.localeCompare(b.name));
        }
      });
  },
});

export const {
  setCatalogFilters,
  setSyncStatus,
  applyRemoteProductUpdate,
  applyRemoteStockUpdate,
  applyRemoteProductDelete,
} = productAdminSlice.actions;

export default productAdminSlice.reducer;
