import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import storefrontApi from "../services/storefrontApi";

export const fetchStoreCatalog = createAsyncThunk(
  "catalog/fetchStoreCatalog",
  async (_, { rejectWithValue }) => {
    try {
      const [prodRes, catRes, setRes, revRes] = await Promise.all([
        storefrontApi.get("/products"),
        storefrontApi.get("/categories"),
        storefrontApi.get("/settings"),
        storefrontApi.get("/reviews/featured"),
      ]);
      return {
        products: prodRes.data.products || [],
        categories: catRes.data.categories || [],
        setting: setRes.data.setting || null,
        featuredReviews: revRes.data.reviews || [],
      };
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to load catalog",
      );
    }
  },
);

export const fetchFeaturedReviews = createAsyncThunk(
  "catalog/fetchFeaturedReviews",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await storefrontApi.get("/reviews/featured");
      return data.reviews || [];
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to load reviews");
    }
  },
);

const getEffectivePrice = (p) =>
  p?.salePrice !== null && p?.salePrice !== undefined
    ? Number(p.salePrice)
    : Number(p?.basePrice || 0);

const computeMaxPrice = (productsById) => {
  const prices = Object.values(productsById || {})
    .filter((p) => p && p.isActive)
    .map(getEffectivePrice)
    .filter((n) => !Number.isNaN(n) && n > 0);
  if (prices.length === 0) return 0;
  return Math.ceil(Math.max(...prices));
};

const applyFilters = (productsById, activeFilters, searchQuery) => {
  const q = (searchQuery || "").trim().toLowerCase();
  return Object.values(productsById)
    .filter((p) => {
      if (!p || !p.isActive) return false;
      if (
        activeFilters.domainType !== "ALL" &&
        p.domainType !== activeFilters.domainType
      ) {
        return false;
      }
      if (activeFilters.categorySlug && activeFilters.categorySlug !== "ALL") {
        const slug = p.categoryId?.slug || "";
        if (slug !== activeFilters.categorySlug) return false;
      }
      if (activeFilters.brand && activeFilters.brand !== "ALL") {
        if ((p.brand || "") !== activeFilters.brand) return false;
      }
      if (
        activeFilters.frameShape !== "ALL" &&
        p.opticalSpecs?.frameShape !== activeFilters.frameShape
      ) {
        return false;
      }
      if (
        activeFilters.material !== "ALL" &&
        p.opticalSpecs?.material !== activeFilters.material
      ) {
        return false;
      }
      if (
        activeFilters.rimType !== "ALL" &&
        p.opticalSpecs?.rimType !== activeFilters.rimType
      ) {
        return false;
      }
      if (activeFilters.inStockOnly && p.stockQuantity <= 0) {
        return false;
      }
      const price = getEffectivePrice(p);
      if (
        activeFilters.priceRange[1] > 0 &&
        (price < activeFilters.priceRange[0] ||
          price > activeFilters.priceRange[1])
      ) {
        return false;
      }
      if (q) {
        const match =
          p.name.toLowerCase().includes(q) ||
          (p.brand && p.brand.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          p.sku.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (activeFilters.sortBy === "PRICE_ASC") {
        return (a.salePrice ?? a.basePrice) - (b.salePrice ?? b.basePrice);
      }
      if (activeFilters.sortBy === "PRICE_DESC") {
        return (b.salePrice ?? b.basePrice) - (a.salePrice ?? a.basePrice);
      }
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    })
    .map((p) => p._id);
};

const initialFilters = {
  domainType: "ALL",
  categorySlug: "ALL",
  brand: "ALL",
  frameShape: "ALL",
  material: "ALL",
  rimType: "ALL",
  inStockOnly: false,
  priceRange: [0, 0],
  sortBy: "FEATURED",
};

const catalogSlice = createSlice({
  name: "catalog",
  initialState: {
    productsById: {},
    filteredIds: [],
    categories: [],
    maxProductPrice: 0,
    activeFilters: initialFilters,
    searchQuery: "",
    socketConnected: false,
    featuredReviews: [],
    storeSettings: {
      storeName: "Concept Eyewear",
      tagline: "Precision Optics, Glasses & Lenses — Pakistan",
      storeAddress: "F-7 Markaz, Jinnah Super, Islamabad, Pakistan",
      storePhone: "+92 51 111 234 567",
      whatsappNumber: "+92 339 9234 567",
      currencyCode: "PKR",
      currencySymbol: "Rs.",
    },
    loading: false,
    error: null,
  },
  reducers: {
    setFilterCriteria: (state, action) => {
      state.activeFilters = { ...state.activeFilters, ...action.payload };
      state.filteredIds = applyFilters(
        state.productsById,
        state.activeFilters,
        state.searchQuery,
      );
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
      state.filteredIds = applyFilters(
        state.productsById,
        state.activeFilters,
        state.searchQuery,
      );
    },
    resetFilters: (state) => {
      const nextFilters = {
        ...initialFilters,
        priceRange: [0, state.maxProductPrice || 0],
      };
      state.activeFilters = nextFilters;
      state.searchQuery = "";
      state.filteredIds = applyFilters(state.productsById, nextFilters, "");
    },
    setSocketConnected: (state, action) => {
      state.socketConnected = action.payload;
    },
    syncProductFromSocket: (state, action) => {
      const product = action.payload;
      if (!product?._id) return;
      const prevMax = state.maxProductPrice;
      state.productsById[product._id] = product;
      const nextMax = computeMaxPrice(state.productsById);
      state.maxProductPrice = nextMax;
      if (
        state.activeFilters.priceRange[1] === 0 ||
        state.activeFilters.priceRange[1] >= prevMax ||
        state.activeFilters.priceRange[1] > nextMax
      ) {
        state.activeFilters.priceRange = [0, nextMax];
      }
      state.filteredIds = applyFilters(
        state.productsById,
        state.activeFilters,
        state.searchQuery,
      );
    },
    removeProductFromSocket: (state, action) => {
      const prevMax = state.maxProductPrice;
      delete state.productsById[action.payload];
      const nextMax = computeMaxPrice(state.productsById);
      state.maxProductPrice = nextMax;
      if (
        state.activeFilters.priceRange[1] >= prevMax ||
        state.activeFilters.priceRange[1] > nextMax
      ) {
        state.activeFilters.priceRange = [0, nextMax];
      }
      state.filteredIds = applyFilters(
        state.productsById,
        state.activeFilters,
        state.searchQuery,
      );
    },
    syncSettingsFromSocket: (state, action) => {
      const s = action.payload?.setting || action.payload;
      if (s) {
        state.storeSettings = { ...state.storeSettings, ...s };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStoreCatalog.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStoreCatalog.fulfilled, (state, action) => {
        state.loading = false;
        const map = {};
        for (const p of action.payload.products) {
          map[p._id] = p;
        }
        state.productsById = map;
        state.categories = action.payload.categories;
        const nextMax = computeMaxPrice(map);
        state.maxProductPrice = nextMax;
        if (
          state.activeFilters.priceRange[1] === 0 ||
          state.activeFilters.priceRange[1] > nextMax
        ) {
          state.activeFilters.priceRange = [0, nextMax];
        }
        if (action.payload.setting) {
          state.storeSettings = {
            ...state.storeSettings,
            ...action.payload.setting,
          };
        }
        if (action.payload.featuredReviews) {
          state.featuredReviews = action.payload.featuredReviews;
        }
        state.filteredIds = applyFilters(
          map,
          state.activeFilters,
          state.searchQuery,
        );
      })
      .addCase(fetchStoreCatalog.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchFeaturedReviews.fulfilled, (state, action) => {
        state.featuredReviews = action.payload;
      });
  },
});

export const {
  setFilterCriteria,
  setSearchQuery,
  resetFilters,
  setSocketConnected,
  syncProductFromSocket,
  removeProductFromSocket,
  syncSettingsFromSocket,
} = catalogSlice.actions;

export default catalogSlice.reducer;
