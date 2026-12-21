import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";
import { customLocalStorage } from "./sessionPersistence";
import catalogReducer from "../features/catalogSlice";
import cartReducer from "../features/cartSlice";
import checkoutReducer from "../features/checkoutSlice";
import customerAuthReducer from "../features/customerAuthSlice";

const rootReducer = combineReducers({
  catalog: catalogReducer,
  cart: cartReducer,
  checkout: checkoutReducer,
  customerAuth: customerAuthReducer,
});

const persistConfig = {
  key: "atelier_storefront",
  storage: customLocalStorage,
  whitelist: ["cart", "customerAuth"],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);
export default store;
