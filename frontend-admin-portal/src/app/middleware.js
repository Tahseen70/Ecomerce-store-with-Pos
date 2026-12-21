import { toast } from "react-toastify";
import {
  applyRemoteProductUpdate,
  applyRemoteStockUpdate,
  applyRemoteProductDelete,
  setSyncStatus,
} from "../features/productAdminSlice";
import { applyRemoteSettings } from "../features/settingsSlice";
import { connectAdminSocket, disconnectAdminSocket } from "../services/socketClient";

export const socketMiddleware = (store) => {
  let initialized = false;

  return (next) => (action) => {
    const result = next(action);

    const state = store.getState();
    if (state.auth.isAuthenticated && !initialized) {
      initialized = true;
      connectAdminSocket(state.auth.token, {
        onConnect: () => store.dispatch(setSyncStatus("LIVE")),
        onDisconnect: () => store.dispatch(setSyncStatus("DISCONNECTED")),
        onProductUpdated: (payload) => {
          store.dispatch(applyRemoteProductUpdate(payload));
        },
        onProductCreated: (payload) => {
          store.dispatch(applyRemoteProductUpdate(payload));
        },
        onProductDeleted: (payload) => {
          store.dispatch(applyRemoteProductDelete(payload));
        },
        onStockUpdated: (payload) => {
          store.dispatch(applyRemoteStockUpdate(payload));
        },
        onOrderCreated: (payload) => {
          if (payload.source === "WEB_STORE") {
            toast.info(`New Web Order ${payload.orderNumber}`, {
              autoClose: 3500,
            });
          }
        },
        onSettingsUpdated: (payload) => {
          store.dispatch(applyRemoteSettings(payload));
        },
      });
    }

    if (action.type === "auth/logoutUser") {
      initialized = false;
      disconnectAdminSocket();
      store.dispatch(setSyncStatus("DISCONNECTED"));
    }

    return result;
  };
};
