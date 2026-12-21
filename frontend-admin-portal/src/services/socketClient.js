import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

let socket = null;

export const connectAdminSocket = (token, onEvents = {}) => {
  if (socket && socket.connected) {
    return socket;
  }

  socket = io(SOCKET_URL, {
    auth: {
      token: token || "",
      clientType: "staff",
    },
    transports: ["websocket", "polling"],
  });

  socket.on("connect", () => {
    onEvents.onConnect?.(socket.id);
  });

  socket.on("disconnect", () => {
    onEvents.onDisconnect?.();
  });

  socket.on("PRODUCT_UPDATED", (payload) => {
    onEvents.onProductUpdated?.(payload);
  });

  socket.on("PRODUCT_CREATED", (payload) => {
    onEvents.onProductCreated?.(payload);
  });

  socket.on("PRODUCT_DELETED", (payload) => {
    onEvents.onProductDeleted?.(payload);
  });

  socket.on("STOCK_UPDATED", (payload) => {
    onEvents.onStockUpdated?.(payload);
  });

  socket.on("ORDER_CREATED", (payload) => {
    onEvents.onOrderCreated?.(payload);
  });

  socket.on("SETTINGS_UPDATED", (payload) => {
    onEvents.onSettingsUpdated?.(payload);
  });

  return socket;
};

export const disconnectAdminSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getAdminSocket = () => socket;
