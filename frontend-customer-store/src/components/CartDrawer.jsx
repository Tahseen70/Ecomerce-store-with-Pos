import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import {
  setCartDrawerOpen,
  updateCartQuantity,
  removeFromCart,
  dismissPriceAlert,
} from "../features/cartSlice";

export default function CartDrawer() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, subtotal, priceChangeAlerts, drawerOpen } =
    useSelector((state) => state.cart);
  const storeSettings = useSelector((state) => state.catalog.storeSettings);
  const currencySymbol = storeSettings?.currencySymbol || "Rs.";
  const taxEnabled = Boolean(storeSettings?.taxEnabled);
  const taxPct = taxEnabled ? Number(storeSettings?.taxTransferPercent || 0) : 0;
  const taxTotal =
    taxEnabled && taxPct > 0
      ? Math.round(((subtotal * taxPct) / 100) * 100) / 100
      : 0;
  const grandTotal = Math.round((subtotal + taxTotal) * 100) / 100;

  if (!drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-[#F8FAFC] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="h-5 w-5 text-[#06B6D4]" />
            <h2 className="font-serif-display text-lg font-bold text-[#1E3A8A]">
              Your Cart ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => dispatch(setCartDrawerOpen(false))}
            className="rounded-full p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Real-Time Price/Stock Change Alerts */}
        {priceChangeAlerts.length > 0 && (
          <div className="space-y-1.5 border-b border-amber-200 bg-amber-50 px-5 py-3">
            {priceChangeAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start justify-between gap-2 text-xs text-amber-900"
              >
                <div className="flex items-center gap-1.5">
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>
                    {alert.type === "PRICE"
                      ? `Live sync: "${alert.productName}" updated from ${currencySymbol} ${alert.oldPrice} to ${currencySymbol} ${alert.newPrice}.`
                      : `Stock adjusted for "${alert.productName}" (${alert.newStock} available).`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => dispatch(dismissPriceAlert(alert.id))}
                  className="font-bold text-amber-700 hover:underline"
                >
                  OK
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Items */}
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-stone-400">
              <ShoppingCart className="mb-3 h-12 w-12 opacity-30" />
              <p className="font-serif-display text-lg text-stone-600">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs">
                Explore handcrafted frames, contacts, or accessories.
              </p>
            </div>
          ) : (
            items.map((item) => {
              const lensAddon = Number(item.lensOptions?.lensPriceAddon || 0);
              const unitTotal = item.unitPrice + lensAddon;
              return (
                <div
                  key={item.lineId}
                  className="flex gap-3.5 rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-xs"
                >
                  <img
                    src={
                      item.image ||
                      "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=300&q=80"
                    }
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="truncate text-sm font-bold text-[#1C1F26]">
                          {item.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => dispatch(removeFromCart(item.lineId))}
                          className="text-stone-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      {item.variantColor && (
                        <p className="text-[11px] text-stone-500">
                          Finish: {item.variantColor}
                        </p>
                      )}
                      {item.lensOptions?.usage && (
                        <p className="mt-0.5 text-[11px] font-medium text-[#3B82F6]">
                          {item.lensOptions.usage} • {item.lensOptions.lensIndex}
                        </p>
                      )}
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 rounded-full border border-stone-200 px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(
                              updateCartQuantity({
                                lineId: item.lineId,
                                delta: -1,
                              }),
                            )
                          }
                          className="p-1 text-stone-600 hover:text-stone-900"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono-num w-5 text-center text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(
                              updateCartQuantity({
                                lineId: item.lineId,
                                delta: 1,
                              }),
                            )
                          }
                          className="p-1 text-stone-600 hover:text-stone-900"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="font-mono-num text-sm font-bold text-stone-900">
                        {currencySymbol} {(unitTotal * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-stone-200 bg-white p-4 sm:p-6">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-stone-500">
                <span>Subtotal</span>
                <span className="font-mono-num">{currencySymbol} {subtotal.toLocaleString()}</span>
              </div>
              {taxEnabled && taxPct > 0 && (
                <div className="flex justify-between text-stone-500">
                  <span>Estimated Tax ({taxPct}%)</span>
                  <span className="font-mono-num">
                    {currencySymbol} {taxTotal.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-stone-100 pt-2 text-base font-bold text-stone-900">
                <span>Total</span>
                <span className="font-mono-num">{currencySymbol} {grandTotal.toLocaleString()}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                dispatch(setCartDrawerOpen(false));
                navigate("/checkout");
              }}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#090B10] text-xs font-bold tracking-wider text-white uppercase shadow-lg transition hover:bg-stone-800"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
