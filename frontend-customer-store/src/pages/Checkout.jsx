import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { CheckCircle2, Truck, Store, ArrowRight } from "lucide-react";
import {
  submitCustomerOrder,
  setDeliveryMode,
  resetCheckoutState,
} from "../features/checkoutSlice";

export default function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, subtotal, taxTotal, grandTotal } = useSelector(
    (state) => state.cart,
  );
  const currencySymbol = useSelector(
    (state) => state.catalog.storeSettings?.currencySymbol || "Rs.",
  );
  const { customer, savedAddresses } = useSelector(
    (state) => state.customerAuth,
  );
  const { deliveryMode, orderStatus, confirmedOrderReceipt, error } =
    useSelector((state) => state.checkout);

  const [form, setForm] = useState({
    name: customer?.name || "",
    email: customer?.email || "",
    phone: customer?.phoneNumber || "",
    street: savedAddresses?.[0]?.street || "",
    city: savedAddresses?.[0]?.city || "",
    state: savedAddresses?.[0]?.state || "",
    zip: savedAddresses?.[0]?.zip || "",
  });

  useEffect(() => {
    return () => {
      if (orderStatus === "CONFIRMED") {
        dispatch(resetCheckoutState());
      }
    };
  }, [dispatch, orderStatus]);

  if (orderStatus === "CONFIRMED" && confirmedOrderReceipt) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
        <div className="rounded-3xl border border-emerald-200 bg-white p-6 text-center shadow-xl sm:rounded-[2rem] sm:p-10">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-700" />
          <p className="mt-4 text-xs font-bold tracking-widest text-[#06B6D4] uppercase">
            Order Confirmed
          </p>
          <h1 className="font-serif-display mt-1 text-3xl font-bold text-stone-900">
            Thank You, {confirmedOrderReceipt.customerDetails?.name}
          </h1>
          <p className="font-mono-num mt-2 text-sm font-bold text-stone-700">
            Order #{confirmedOrderReceipt.orderNumber}
          </p>
          <p className="mt-2 text-xs text-stone-500">
            Your order has been synced with our optical lab and inventory
            ledger.
          </p>

          <div className="my-6 rounded-2xl bg-stone-50 p-5 text-left text-xs">
            {(confirmedOrderReceipt.items || []).map((it, i) => (
              <div key={i} className="flex justify-between py-1.5">
                <span>
                  {it.qty}x {it.nameSnapshot}
                </span>
                <span className="font-mono-num font-bold">
                  {currencySymbol} {(it.priceSnapshot * it.qty).toLocaleString()}
                </span>
              </div>
            ))}
            <div className="mt-2 flex justify-between border-t border-stone-200 pt-2 text-sm font-bold">
              <span>Total Paid</span>
              <span className="font-mono-num">
                {currencySymbol} {Number(confirmedOrderReceipt.grandTotal).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                const ordNum = confirmedOrderReceipt.orderNumber;
                const contact =
                  confirmedOrderReceipt.customerDetails?.phone ||
                  confirmedOrderReceipt.customerDetails?.email ||
                  "";
                dispatch(resetCheckoutState());
                navigate(
                  `/track-order?orderNumber=${encodeURIComponent(ordNum)}&contact=${encodeURIComponent(contact)}`,
                );
              }}
              className="rounded-full bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] px-7 py-3 text-xs font-bold tracking-wider text-white uppercase shadow-md"
            >
              Track This Order
            </button>
            <button
              type="button"
              onClick={() => {
                dispatch(resetCheckoutState());
                navigate("/catalog");
              }}
              className="rounded-full bg-[#090B10] px-7 py-3 text-xs font-bold tracking-wider text-white uppercase"
            >
              Continue Browsing
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(
      submitCustomerOrder({
        customerDetails: {
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: {
            street: form.street,
            city: form.city,
            state: form.state,
            zip: form.zip,
          },
        },
        deliveryMode,
        paymentMethod: "ONLINE",
      }),
    );
    if (submitCustomerOrder.fulfilled.match(res)) {
      toast.success("Order placed successfully!");
    } else {
      toast.error(res.payload || "Checkout failed");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="font-serif-display mb-6 text-2xl font-bold text-stone-900 sm:mb-8 sm:text-3xl">
        Concept Eye Wear Checkout
      </h1>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-8 lg:grid-cols-3"
      >
        <div className="space-y-6 lg:col-span-2">
          {/* Fulfillment Mode */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
            <button
              type="button"
              onClick={() => dispatch(setDeliveryMode("DELIVERY"))}
              className={`flex items-center gap-3 rounded-2xl border p-4 text-left ${
                deliveryMode === "DELIVERY"
                  ? "border-[#090B10] bg-white shadow-md"
                  : "border-stone-200 bg-white/60"
              }`}
            >
              <Truck className="h-5 w-5 text-[#06B6D4]" />
              <div>
                <p className="text-sm font-bold">Courier Delivery</p>
                <p className="text-xs text-stone-500">Insured optical shipping</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => dispatch(setDeliveryMode("IN_STORE_PICKUP"))}
              className={`flex items-center gap-3 rounded-2xl border p-4 text-left ${
                deliveryMode === "IN_STORE_PICKUP"
                  ? "border-[#090B10] bg-white shadow-md"
                  : "border-stone-200 bg-white/60"
              }`}
            >
              <Store className="h-5 w-5 text-[#3B82F6]" />
              <div>
                <p className="text-sm font-bold">In-Store Studio Pickup</p>
                <p className="text-xs text-stone-500">
                  F-7 Markaz, Jinnah Super, Islamabad
                </p>
              </div>
            </button>
          </div>

          <div className="space-y-4 rounded-3xl border border-stone-200 bg-white p-6">
            <h2 className="text-sm font-bold tracking-wider text-stone-500 uppercase">
              Contact & Delivery Details
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-11 rounded-xl border border-stone-300 px-3.5 text-sm"
              />
              <input
                required
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="h-11 rounded-xl border border-stone-300 px-3.5 text-sm"
              />
              <input
                required
                placeholder="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="h-11 rounded-xl border border-stone-300 px-3.5 text-sm sm:col-span-2"
              />
              {deliveryMode === "DELIVERY" && (
                <>
                  <input
                    required
                    placeholder="Street Address"
                    value={form.street}
                    onChange={(e) =>
                      setForm({ ...form, street: e.target.value })
                    }
                    className="h-11 rounded-xl border border-stone-300 px-3.5 text-sm sm:col-span-2"
                  />
                  <input
                    required
                    placeholder="City"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="h-11 rounded-xl border border-stone-300 px-3.5 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      required
                      placeholder="State"
                      value={form.state}
                      onChange={(e) =>
                        setForm({ ...form, state: e.target.value })
                      }
                      className="h-11 rounded-xl border border-stone-300 px-3.5 text-sm"
                    />
                    <input
                      required
                      placeholder="ZIP"
                      value={form.zip}
                      onChange={(e) =>
                        setForm({ ...form, zip: e.target.value })
                      }
                      className="h-11 rounded-xl border border-stone-300 px-3.5 text-sm"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="h-fit rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="font-serif-display mb-4 text-xl font-bold">
            Order Summary
          </h2>
          <div className="space-y-2.5 border-b border-stone-100 pb-4 text-xs">
            {items.map((item) => (
              <div key={item.lineId} className="flex justify-between">
                <span className="pr-2 text-stone-700">
                  {item.quantity}x {item.name}
                </span>
                <span className="font-mono-num font-bold">
                  {currencySymbol}{" "}
                  {(
                    (item.unitPrice +
                      Number(item.lensOptions?.lensPriceAddon || 0)) *
                    item.quantity
                  ).toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          <div className="my-4 space-y-1.5 text-xs">
            <div className="flex justify-between text-stone-500">
              <span>Subtotal</span>
              <span className="font-mono-num">{currencySymbol} {subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-stone-500">
              <span>Tax</span>
              <span className="font-mono-num">{currencySymbol} {taxTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between border-t border-stone-100 pt-2 text-base font-bold text-stone-900">
              <span>Grand Total</span>
              <span className="font-mono-num">{currencySymbol} {grandTotal.toLocaleString()}</span>
            </div>
          </div>

          {error && (
            <p className="mb-3 rounded-xl bg-rose-50 p-2.5 text-xs text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={orderStatus === "SUBMITTING" || items.length === 0}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#3B82F6] text-xs font-bold tracking-wider text-white uppercase shadow-lg hover:bg-emerald-900 disabled:opacity-50"
          >
            {orderStatus === "SUBMITTING" ? (
              "Confirming Order..."
            ) : (
              <>
                Place Order
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
