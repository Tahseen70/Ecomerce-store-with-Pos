import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Search,
  Package,
  CheckCircle2,
  Clock,
  Truck,
  Sparkles,
  AlertCircle,
  User,
  ArrowRight,
} from "lucide-react";
import storefrontApi from "../services/storefrontApi";
import { fetchCustomerProfile } from "../features/customerAuthSlice";

const STEPS = [
  { id: "CONFIRMED", label: "Order Confirmed", icon: CheckCircle2 },
  { id: "PROCESSING", label: "Optical Lab / Prep", icon: Sparkles },
  { id: "READY", label: "Ready for Dispatch", icon: Package },
  { id: "COMPLETED", label: "Delivered / Completed", icon: Truck },
];

export default function TrackOrder() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const currencySymbol = useSelector(
    (state) => state.catalog.storeSettings?.currencySymbol || "Rs.",
  );
  const { isAuthenticated, customer, orderHistory } = useSelector(
    (state) => state.customerAuth,
  );

  const openOrders = isAuthenticated
    ? (orderHistory || []).filter(
        (ord) =>
          ord.orderStatus !== "COMPLETED" && ord.orderStatus !== "CANCELLED",
      )
    : [];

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
    if (isAuthenticated) {
      dispatch(fetchCustomerProfile());
    }
  }, [dispatch, isAuthenticated]);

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
        <h1 className="font-serif-display mt-1 text-3xl font-bold text-[#1E3A8A] sm:text-4xl">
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

      {/* Open Orders (Logged In) or Sign-In Prompt (Logged Out) */}
      <section className="mt-6">
        {isAuthenticated ? (
          <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif-display text-lg font-bold text-[#1E3A8A]">
                  Open &amp; Pending Approval Orders ({openOrders.length})
                </h2>
                <p className="text-xs text-stone-500">
                  Includes orders awaiting payment approval and orders in progress. Select one to view live tracking details.
                </p>
              </div>
              <Link
                to="/account"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#06B6D4] hover:underline"
              >
                All Orders
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {openOrders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-200 bg-stone-50 p-5 text-center text-xs text-stone-500">
                No open or pending approval orders right now. You can view completed or past orders in{" "}
                <Link to="/account" className="font-bold text-[#06B6D4] hover:underline">
                  your account
                </Link>
                .
              </div>
            ) : (
              <div className="space-y-2.5">
                {openOrders.map((ord) => {
                  const isActive = order?.orderNumber === ord.orderNumber;
                  const ordContact =
                    ord.customerDetails?.phone ||
                    ord.customerDetails?.email ||
                    customer?.phone ||
                    customer?.email ||
                    "";
                  return (
                    <button
                      key={ord._id || ord.orderNumber}
                      type="button"
                      onClick={() => {
                        setOrderNumber(ord.orderNumber);
                        setContact(ordContact);
                        lookupOrder(ord.orderNumber, ordContact);
                      }}
                      className={`flex w-full cursor-pointer flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                        isActive
                          ? "border-[#06B6D4] bg-cyan-50/60"
                          : "border-stone-200 bg-stone-50 hover:border-[#06B6D4]/60"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-num text-sm font-extrabold text-[#1C1F26]">
                            #{ord.orderNumber}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              ord.orderStatus === "PENDING_PAYMENT"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-cyan-100 text-cyan-900"
                            }`}
                          >
                            {ord.orderStatus === "PENDING_PAYMENT"
                              ? "Pending Approval"
                              : ord.orderStatus}
                          </span>
                          {ord.paymentReference && (
                            <span className="font-mono-num rounded-full bg-cyan-50 px-2 py-0.5 text-[10px] font-semibold text-cyan-800">
                              TXN: {ord.paymentReference}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-stone-500">
                          {new Date(ord.createdAt).toLocaleDateString()} •{" "}
                          {ord.items?.length || 0} item
                          {(ord.items?.length || 0) === 1 ? "" : "s"}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono-num text-sm font-bold text-[#1C1F26]">
                          {currencySymbol} {Number(ord.grandTotal).toLocaleString()}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#06B6D4]">
                          Track
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-stone-200 bg-white p-5 text-center shadow-sm sm:flex-row sm:p-6 sm:text-left">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cyan-50 text-[#06B6D4]">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1C1F26]">
                  Have an account?
                </h2>
                <p className="text-xs text-stone-500">
                  Log in to continue and automatically see all your open orders here.
                </p>
              </div>
            </div>
            <Link
              to="/account"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#1C1F26] px-5 text-xs font-bold tracking-wider text-white uppercase transition hover:bg-gradient-to-r hover:from-[#00D4FF] hover:to-[#3B82F6]"
            >
              Log In to Continue
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </section>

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
                  : order.orderStatus === "PENDING_PAYMENT"
                    ? "bg-amber-100 text-amber-800"
                    : order.orderStatus === "COMPLETED"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-cyan-100 text-cyan-900"
              }`}
            >
              {order.orderStatus === "PENDING_PAYMENT"
                ? "Awaiting Payment Check"
                : order.orderStatus}
            </span>
          </div>

          {order.orderStatus === "PENDING_PAYMENT" && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <p className="font-bold">Advance Bank Payment Under Review</p>
              <p className="mt-1">
                We received your confirmation for{" "}
                <strong className="font-mono-num">
                  {currencySymbol}{" "}
                  {Number(order.advancePaymentAmount || 0).toLocaleString()}
                </strong>{" "}
                ({order.advancePaymentPercent}%). Our team will check our bank
                account and accept your order shortly.
              </p>
              {order.paymentReference && (
                <p className="mt-1 text-[11px] text-amber-800">
                  Reference:{" "}
                  <span className="font-mono-num font-bold">
                    {order.paymentReference}
                  </span>
                </p>
              )}
            </div>
          )}

          {order.orderStatus === "CANCELLED" && order.paymentRejectionReason && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
              <p className="font-bold">Payment Verification Failed</p>
              <p className="mt-1">{order.paymentRejectionReason}</p>
            </div>
          )}

          {order.orderStatus !== "CANCELLED" &&
            order.orderStatus !== "PENDING_PAYMENT" && (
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
                        <p className="font-bold text-[#1C1F26]">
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

            <div className="mt-4 space-y-1.5 border-t border-stone-100 pt-3">
              <div className="flex items-center justify-between text-sm font-extrabold text-stone-900">
                <span>Grand Total</span>
                <span className="font-mono-num text-base text-[#06B6D4]">
                  {currencySymbol} {Number(order.grandTotal).toLocaleString()}
                </span>
              </div>
              {order.advancePaymentPercent > 0 && (
                <>
                  <div className="flex items-center justify-between text-xs text-stone-600">
                    <span>Advance ({order.advancePaymentPercent}%)</span>
                    <span className="font-mono-num font-bold">
                      {currencySymbol}{" "}
                      {Number(order.advancePaymentAmount || 0).toLocaleString()}{" "}
                      ({order.paymentStatus})
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-stone-600">
                    <span>Remaining Balance</span>
                    <span className="font-mono-num font-bold">
                      {currencySymbol}{" "}
                      {Number(order.remainingAmount || 0).toLocaleString()}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
