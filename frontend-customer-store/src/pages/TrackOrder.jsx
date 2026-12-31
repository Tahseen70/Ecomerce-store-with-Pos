import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Search,
  Package,
  CheckCircle2,
  Clock,
  Truck,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import storefrontApi from "../services/storefrontApi";

const STEPS = [
  { id: "CONFIRMED", label: "Order Confirmed", icon: CheckCircle2 },
  { id: "PROCESSING", label: "Optical Lab / Prep", icon: Sparkles },
  { id: "READY", label: "Ready for Dispatch", icon: Package },
  { id: "COMPLETED", label: "Delivered / Completed", icon: Truck },
];

export default function TrackOrder() {
  const [searchParams] = useSearchParams();
  const currencySymbol = useSelector(
    (state) => state.catalog.storeSettings?.currencySymbol || "Rs.",
  );

  const [orderNumber, setOrderNumber] = useState(
    searchParams.get("orderNumber") || "",
  );
  const [contact, setContact] = useState(searchParams.get("contact") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);

  const lookupOrder = async (ordNum, contactVal) => {
    if (!ordNum.trim() || !contactVal.trim()) return;
    try {
      setLoading(true);
      setError("");
      const { data } = await storefrontApi.get("/orders/track", {
        params: {
          orderNumber: ordNum.trim(),
          contact: contactVal.trim(),
        },
      });
      setOrder(data.order);
    } catch (err) {
      setOrder(null);
      setError(
        err.response?.data?.message ||
          "Could not find an order matching that Order # and phone/email.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialOrd = searchParams.get("orderNumber");
    const initialContact = searchParams.get("contact");
    if (initialOrd && initialContact) {
      lookupOrder(initialOrd, initialContact);
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    lookupOrder(orderNumber, contact);
  };

  const currentStepIdx = order
    ? STEPS.findIndex((s) => s.id === order.orderStatus)
    : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-14">
      <div className="mb-8 text-center">
        <p className="bg-gradient-to-r from-[#00D4FF] to-[#A855F7] bg-clip-text text-xs font-bold tracking-widest text-transparent uppercase">
          Guest &amp; Member Order Lookup
        </p>
        <h1 className="font-serif-display mt-1 text-3xl font-bold text-stone-900 sm:text-4xl">
          Track Your Order
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Enter your order number (e.g. <span className="font-mono-num font-semibold">WEB-123456-789</span>) and the phone number or email used at checkout.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold tracking-wider text-stone-600 uppercase">
              Order Number
            </label>
            <input
              required
              placeholder="e.g. WEB-123456-789"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              className="font-mono-num h-11 w-full rounded-xl border border-stone-300 px-3.5 text-sm focus:border-[#00D4FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold tracking-wider text-stone-600 uppercase">
              Phone Number or Email
            </label>
            <input
              required
              placeholder="e.g. 03001234567 or you@email.com"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="h-11 w-full rounded-xl border border-stone-300 px-3.5 text-sm focus:border-[#00D4FF] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#090B10] text-xs font-bold tracking-widest text-white uppercase shadow-md transition hover:bg-gradient-to-r hover:from-[#00D4FF] hover:to-[#A855F7] disabled:opacity-50"
        >
          <Search className="h-4 w-4" />
          {loading ? "Checking Status..." : "Track Order"}
        </button>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            {error}
          </div>
        )}
      </form>

      {order && (
        <div className="mt-8 space-y-6 rounded-3xl border border-stone-200 bg-white p-5 shadow-lg sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
            <div>
              <p className="font-mono-num text-sm font-extrabold text-stone-900">
                Order #{order.orderNumber}
              </p>
              <p className="text-xs text-stone-500">
                Placed on {new Date(order.createdAt).toLocaleString()} •{" "}
                {order.customerName}
              </p>
            </div>
            <span
              className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase ${
                order.orderStatus === "CANCELLED"
                  ? "bg-rose-100 text-rose-800"
                  : order.orderStatus === "COMPLETED"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-cyan-100 text-cyan-900"
              }`}
            >
              {order.orderStatus}
            </span>
          </div>

          {order.orderStatus !== "CANCELLED" && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {STEPS.map((st, idx) => {
                const Icon = st.icon;
                const done = idx <= currentStepIdx;
                return (
                  <div
                    key={st.id}
                    className={`rounded-2xl border p-3 text-center transition ${
                      done
                        ? "border-cyan-400 bg-cyan-50/70 text-stone-900"
                        : "border-stone-200 bg-stone-50 text-stone-400"
                    }`}
                  >
                    <Icon
                      className={`mx-auto mb-1.5 h-5 w-5 ${
                        done ? "text-[#06B6D4]" : "text-stone-300"
                      }`}
                    />
                    <p className="text-[11px] font-bold">{st.label}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div>
            <h3 className="mb-3 text-xs font-bold tracking-wider text-stone-500 uppercase">
              Order Items ({order.deliveryMode})
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-stone-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-stone-200 bg-stone-50 text-[11px] font-bold text-stone-500 uppercase">
                  <tr>
                    <th className="px-4 py-2.5">Item</th>
                    <th className="px-4 py-2.5 text-center">Qty</th>
                    <th className="px-4 py-2.5 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {(order.items || []).map((it, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3">
                        <p className="font-bold text-stone-900">
                          {it.nameSnapshot}
                        </p>
                        {it.variantColor && (
                          <p className="text-[11px] text-stone-500">
                            Color: {it.variantColor}
                          </p>
                        )}
                      </td>
                      <td className="font-mono-num px-4 py-3 text-center font-semibold">
                        {it.qty}
                      </td>
                      <td className="font-mono-num px-4 py-3 text-right font-bold text-stone-900">
                        {currencySymbol}{" "}
                        {Number(it.priceSnapshot * it.qty).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-sm font-extrabold text-stone-900">
              <span>Grand Total</span>
              <span className="font-mono-num text-base text-[#06B6D4]">
                {currencySymbol} {Number(order.grandTotal).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
