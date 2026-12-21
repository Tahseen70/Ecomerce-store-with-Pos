import { io } from "socket.io-client";
import { toast } from "react-toastify";
import {
  syncProductFromSocket,
  removeProductFromSocket,
  setSocketConnected,
  syncSettingsFromSocket,
  fetchFeaturedReviews,
} from "../features/catalogSlice";
import { reconcileCartWithLiveCatalog } from "../features/cartSlice";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

let socket = null;

export const initStorefrontSocket = (store) => {
  if (socket && socket.connected) return socket;

  const token = localStorage.getItem("customer_token") || "";

  socket = io(SOCKET_URL, {
    auth: {
      token,
      clientType: "storefront",
    },
    transports: ["websocket", "polling"],
  });

  socket.on("connect", () => {
    store.dispatch(setSocketConnected(true));
  });

  socket.on("disconnect", () => {
    store.dispatch(setSocketConnected(false));
  });

  const handleProductSync = (payload) => {
    const product = payload?.product || payload;
    if (!product?._id) return;
    store.dispatch(syncProductFromSocket(product));
    store.dispatch(reconcileCartWithLiveCatalog(product));

    const itemsInCart = store.getState().cart.items;
    const affected = itemsInCart.find((i) => i.productId === product._id);
    if (affected) {
      toast.info(
        `Live Update: "${product.name}" pricing or availability was updated.`,
        { toastId: `sync-${product._id}` },
      );
    }
  };

  socket.on("PRODUCT_UPDATED", handleProductSync);
  socket.on("PRODUCT_CREATED", handleProductSync);
  socket.on("STOCK_UPDATED", handleProductSync);
  socket.on("PRODUCT_DELETED", (payload) => {
    if (payload?.id) {
      store.dispatch(removeProductFromSocket(payload.id));
    }
  });

  socket.on("SETTINGS_UPDATED", (payload) => {
    store.dispatch(syncSettingsFromSocket(payload));
  });

  socket.on("REVIEWS_UPDATED", () => {
    store.dispatch(fetchFeaturedReviews());
  });

  return socket;
};

export const disconnectStorefrontSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
