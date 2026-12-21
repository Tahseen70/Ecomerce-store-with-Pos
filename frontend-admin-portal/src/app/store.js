import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/authSlice";
import productAdminReducer from "../features/productAdminSlice";
import posBillingReducer from "../features/posBillingSlice";
import staffAdminReducer from "../features/staffAdminSlice";
import settingsReducer from "../features/settingsSlice";
import { socketMiddleware } from "./middleware";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    productAdmin: productAdminReducer,
    posBilling: posBillingReducer,
    staffAdmin: staffAdminReducer,
    settings: settingsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(socketMiddleware),
});

export default store;
