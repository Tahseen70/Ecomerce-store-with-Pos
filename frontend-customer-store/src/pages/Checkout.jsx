import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  CheckCircle2,
  Truck,
  Store,
  ArrowRight,
  Landmark,
  Copy,
  Check,
  X,
  Clock,
  ShieldCheck,
  QrCode,
} from "lucide-react";
import {
  submitCustomerOrder,
  setDeliveryMode,
  resetCheckoutState,
} from "../features/checkoutSlice";

export default function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, subtotal } = useSelector((state) => state.cart);
  const storeSettings = useSelector((state) => state.catalog.storeSettings);
  const currencySymbol = storeSettings?.currencySymbol || "Rs.";
  const taxEnabled = Boolean(storeSettings?.taxEnabled);
  const taxPct = taxEnabled ? Number(storeSettings?.taxTransferPercent || 0) : 0;
  const taxTotal =
    taxEnabled && taxPct > 0
      ? Math.round(((subtotal * taxPct) / 100) * 100) / 100
      : 0;
  const grandTotal = Math.round((subtotal + taxTotal) * 100) / 100;
  const advancePercent =
    storeSettings?.advancePaymentPercent !== undefined
      ? Math.min(100, Math.max(0, Number(storeSettings.advancePaymentPercent)))
      : 50;
  const advanceAmount =
    Math.round(((grandTotal * advancePercent) / 100) * 100) / 100;
  const remainingAmount = Math.max(
    0,
    Math.round((grandTotal - advanceAmount) * 100) / 100,
  );
  const requiresAdvance = advancePercent > 0;

  const { customer, savedAddresses } = useSelector(
    (state) => state.customerAuth,
  );
  const { deliveryMode, orderStatus, confirmedOrderReceipt, error } =
    useSelector((state) => state.checkout);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [markedPaid, setMarkedPaid] = useState(false);
  const [paymentRef, setPaymentRef] = useState("");
  const [copiedField, setCopiedField] = useState("");

  const copyValue = (key, text) => {
    if (!text) return;
    navigator.clipboard?.writeText(String(text));
    setCopiedField(key);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedField(""), 1800);
  };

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
    const isPendingPayment =
      confirmedOrderReceipt.orderStatus === "PENDING_PAYMENT";
    const rawWhatsapp = storeSettings?.whatsappNumber || "+923366332221";
    const waDigits = String(rawWhatsapp).replace(/\D/g, "") || "923366332221";
    const itemLines = (confirmedOrderReceipt.items || [])
      .map(
        (it) =>
          `• ${it.qty}x ${it.nameSnapshot} (${currencySymbol} ${(it.priceSnapshot * it.qty).toLocaleString()})`,
      )
      .join("\n");
    const waLines = [
      `Hi ${storeSettings?.storeName || "Concept Eye Wear"},`,
      `I have placed an order and would like to share my payment receipt.`,
      ``,
      `*Order #:* ${confirmedOrderReceipt.orderNumber}`,
      `*Name:* ${confirmedOrderReceipt.customerDetails?.name || "—"}`,
      confirmedOrderReceipt.customerDetails?.phone
        ? `*Phone:* ${confirmedOrderReceipt.customerDetails.phone}`
        : null,
      ``,
      `*Items:*`,
      itemLines,
      ``,
      `*Order Total:* ${currencySymbol} ${Number(confirmedOrderReceipt.grandTotal).toLocaleString()}`,
      confirmedOrderReceipt.advancePaymentPercent > 0
        ? `*Advance Paid (${confirmedOrderReceipt.advancePaymentPercent}%):* ${currencySymbol} ${Number(confirmedOrderReceipt.advancePaymentAmount || 0).toLocaleString()}`
        : null,
      confirmedOrderReceipt.advancePaymentPercent > 0
        ? `*Remaining Balance:* ${currencySymbol} ${Number(confirmedOrderReceipt.remainingAmount || 0).toLocaleString()}`
        : null,
      confirmedOrderReceipt.paymentReference
        ? `*Transaction ID / Ref:* ${confirmedOrderReceipt.paymentReference}`
        : null,
      ``,
      `I am attaching my payment receipt screenshot below.`,
    ].filter((line) => line !== null);
    const whatsappReceiptUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(waLines.join("\n"))}`;

    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
        <div
          className={`rounded-3xl border bg-white p-6 text-center shadow-xl sm:rounded-[2rem] sm:p-10 ${
            isPendingPayment ? "border-amber-200" : "border-emerald-200"
          }`}
        >
          {isPendingPayment ? (
            <Clock className="mx-auto h-14 w-14 text-amber-500" />
          ) : (
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-700" />
          )}
          <p
            className={`mt-4 text-xs font-bold tracking-widest uppercase ${
              isPendingPayment ? "text-amber-600" : "text-[#06B6D4]"
            }`}
          >
            {isPendingPayment
              ? "Payment Submitted • Awaiting Verification"
              : "Order Confirmed"}
          </p>
          <h1 className="font-serif-display mt-1 text-3xl font-bold text-[#1E3A8A]">
            Thank You, {confirmedOrderReceipt.customerDetails?.name}
          </h1>
          <p className="font-mono-num mt-2 text-sm font-bold text-stone-700">
            Order #{confirmedOrderReceipt.orderNumber}
          </p>
          <p className="mt-2 text-xs text-stone-500">
            {isPendingPayment
              ? "Our team will verify your advance bank transfer in our account and accept your order shortly."
              : "Your order has been synced with our optical lab and inventory ledger."}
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
              <span>Order Total</span>
              <span className="font-mono-num">
                {currencySymbol}{" "}
                {Number(confirmedOrderReceipt.grandTotal).toLocaleString()}
              </span>
            </div>
            {confirmedOrderReceipt.advancePaymentPercent > 0 && (
              <div className="mt-2 space-y-1 border-t border-stone-200 pt-2 text-xs">
                <div className="flex justify-between font-semibold text-amber-700">
                  <span>
                    Advance Marked Paid (
                    {confirmedOrderReceipt.advancePaymentPercent}%)
                  </span>
                  <span className="font-mono-num">
                    {currencySymbol}{" "}
                    {Number(
                      confirmedOrderReceipt.advancePaymentAmount || 0,
                    ).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Remaining Balance</span>
                  <span className="font-mono-num font-bold">
                    {currencySymbol}{" "}
                    {Number(
                      confirmedOrderReceipt.remainingAmount || 0,
                    ).toLocaleString()}
                  </span>
                </div>
                {confirmedOrderReceipt.paymentReference && (
                  <p className="pt-1 text-[11px] text-stone-500">
                    Reference:{" "}
                    <span className="font-mono-num font-bold text-[#1C1F26]">
                      {confirmedOrderReceipt.paymentReference}
                    </span>
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mb-5">
            <a
              href={whatsappReceiptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-6 text-xs font-bold tracking-wider text-white uppercase shadow-md shadow-[#25D366]/25 transition hover:bg-[#20bd5a]"
            >
              <svg
                viewBox="0 0 32 32"
                className="h-5 w-5 shrink-0 fill-current"
                aria-hidden="true"
              >
                <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.352.615 4.645 1.784 6.668L2.56 29.333l6.827-1.856a13.28 13.28 0 0 0 6.617 1.756h.005c7.36 0 13.332-5.972 13.332-13.332 0-3.562-1.387-6.912-3.904-9.43a13.24 13.24 0 0 0-9.433-3.804Zm7.768 18.88c-.326.92-1.915 1.76-2.648 1.868-.677.1-1.533.142-2.473-.157-.57-.182-1.302-.424-2.24-.83-3.94-1.7-6.512-5.673-6.709-5.936-.197-.263-1.6-2.128-1.6-4.06 0-1.933 1.012-2.882 1.372-3.275.36-.393.785-.491 1.047-.491.262 0 .524.003.754.014.241.012.565-.092.884.674.326.787 1.11 2.712 1.208 2.909.098.197.163.427.033.688-.131.262-.197.427-.393.656-.197.23-.413.513-.59.688-.196.197-.401.41-.172.804.23.393 1.02 1.682 2.189 2.724 1.504 1.341 2.771 1.757 3.164 1.954.393.196.623.163.852-.098.23-.262.984-1.148 1.246-1.542.263-.393.525-.328.885-.197.361.131 2.295 1.082 2.688 1.279.393.197.656.295.754.459.098.163.098.95-.228 1.87Z" />
              </svg>
              Inform &amp; Send Receipt on WhatsApp
            </a>
            <p className="mt-2 text-[11px] text-stone-500">
              Opens WhatsApp with your order summary pre-filled so you can attach your payment screenshot.
            </p>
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

  const placeOrderRequest = async ({ advanceMarked = false } = {}) => {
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
        paymentMethod: requiresAdvance ? "BANK_TRANSFER" : "ONLINE",
        advancePaymentMarkedPaid: advanceMarked,
        paymentReference: paymentRef.trim(),
      }),
    );
    if (submitCustomerOrder.fulfilled.match(res)) {
      setPaymentModalOpen(false);
      toast.success(
        requiresAdvance
          ? "Order submitted! Awaiting bank payment verification."
          : "Order placed successfully!",
      );
    } else {
      toast.error(res.payload || "Checkout failed");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (requiresAdvance) {
      setMarkedPaid(false);
      setPaymentModalOpen(true);
      return;
    }
    await placeOrderRequest({ advanceMarked: false });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="font-serif-display mb-6 text-2xl font-bold text-[#1E3A8A] sm:mb-8 sm:text-3xl">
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
          <h2 className="font-serif-display mb-4 text-xl font-bold text-[#1E3A8A]">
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
            {taxEnabled && taxPct > 0 && (
              <div className="flex justify-between text-stone-500">
                <span>Tax ({taxPct}%)</span>
                <span className="font-mono-num">
                  {currencySymbol} {taxTotal.toLocaleString()}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-stone-100 pt-2 text-base font-bold text-[#1C1F26]">
              <span>Grand Total</span>
              <span className="font-mono-num">{currencySymbol} {grandTotal.toLocaleString()}</span>
            </div>
            {requiresAdvance && (
              <div className="mt-3 space-y-1.5 rounded-2xl border border-amber-200 bg-amber-50/70 p-3 text-xs">
                <div className="flex items-center justify-between font-bold text-amber-900">
                  <span className="flex items-center gap-1.5">
                    <Landmark className="h-3.5 w-3.5 text-amber-600" />
                    Advance Due Now ({advancePercent}%)
                  </span>
                  <span className="font-mono-num">
                    {currencySymbol} {advanceAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-stone-600">
                  <span>Remaining on {deliveryMode === "IN_STORE_PICKUP" ? "Pickup" : "Delivery"}</span>
                  <span className="font-mono-num font-semibold">
                    {currencySymbol} {remainingAmount.toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>

          {error && (
            <p className="mb-3 rounded-xl bg-rose-50 p-2.5 text-xs text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={orderStatus === "SUBMITTING" || items.length === 0}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1C1F26] text-xs font-bold tracking-wider text-white uppercase shadow-lg transition hover:bg-gradient-to-r hover:from-[#00D4FF] hover:to-[#3B82F6] disabled:opacity-50"
          >
            {orderStatus === "SUBMITTING" ? (
              "Confirming Order..."
            ) : requiresAdvance ? (
              <>
                Pay {advancePercent}% &amp; Order
                <ArrowRight className="h-4 w-4" />
              </>
            ) : (
              <>
                Place Order
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Bank Details Advance Payment Modal */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="animate-fade-up max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-[#F8FAFC] shadow-2xl sm:rounded-[2rem]">
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
              <div>
                <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-[#06B6D4] uppercase">
                  <Landmark className="h-3.5 w-3.5" />
                  Advance Bank Transfer ({advancePercent}%)
                </p>
                <h3 className="font-serif-display text-xl font-bold text-[#1E3A8A]">
                  Complete Advance Payment
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="cursor-pointer rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-[#1C1F26]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5 sm:p-6">
              {/* Amount Due Highlight */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-cyan-200 bg-gradient-to-r from-cyan-50 to-blue-50 p-4">
                <div>
                  <p className="text-[11px] font-bold tracking-wider text-slate-600 uppercase">
                    Amount to Transfer Now
                  </p>
                  <p className="font-mono-num text-2xl font-extrabold text-[#1E3A8A]">
                    {currencySymbol} {advanceAmount.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Remaining {currencySymbol}{" "}
                    {remainingAmount.toLocaleString()} due on{" "}
                    {deliveryMode === "IN_STORE_PICKUP" ? "pickup" : "delivery"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue("amount", advanceAmount)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#1C1F26] shadow-xs ring-1 ring-slate-200 hover:ring-[#06B6D4]"
                >
                  {copiedField === "amount" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copy Amount
                </button>
              </div>

              {/* Payment QR Code (only shown when uploaded/configured by Admin) */}
              {storeSettings?.bankQrImage && (
                <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-4 text-center">
                  <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    <QrCode className="h-3.5 w-3.5 text-[#06B6D4]" />
                    Scan QR to Pay Advance
                  </p>
                  <div className="rounded-2xl border border-slate-200 bg-white p-2.5 shadow-xs">
                    <img
                      src={storeSettings.bankQrImage}
                      alt="Bank Payment QR Code"
                      className="h-44 w-44 object-contain sm:h-48 sm:w-48"
                    />
                  </div>
                  <p className="mt-2.5 text-[11px] text-slate-500">
                    Scan with your banking app, Raast, JazzCash, or Easypaisa to
                    send{" "}
                    <strong className="font-mono-num text-[#1C1F26]">
                      {currencySymbol} {advanceAmount.toLocaleString()}
                    </strong>
                  </p>
                </div>
              )}

              {/* Bank Account Card */}
              <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 text-xs">
                <p className="font-bold tracking-wider text-slate-500 uppercase">
                  Bank Account Details
                </p>

                {storeSettings?.bankName ||
                storeSettings?.bankAccountNumber ||
                storeSettings?.bankIban ? (
                  <div className="space-y-2">
                    {storeSettings?.bankName && (
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                        <span className="text-slate-500">Bank Name</span>
                        <span className="font-bold text-[#1C1F26]">
                          {storeSettings.bankName}
                        </span>
                      </div>
                    )}
                    {storeSettings?.bankAccountTitle && (
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                        <span className="text-slate-500">Account Title</span>
                        <span className="font-bold text-[#1C1F26]">
                          {storeSettings.bankAccountTitle}
                        </span>
                      </div>
                    )}
                    {storeSettings?.bankAccountNumber && (
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                        <span className="text-slate-500">Account #</span>
                        <button
                          type="button"
                          onClick={() =>
                            copyValue("acct", storeSettings.bankAccountNumber)
                          }
                          className="inline-flex cursor-pointer items-center gap-1.5 font-mono-num font-bold text-[#1C1F26] hover:text-[#06B6D4]"
                        >
                          {storeSettings.bankAccountNumber}
                          {copiedField === "acct" ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5 text-slate-400" />
                          )}
                        </button>
                      </div>
                    )}
                    {storeSettings?.bankIban && (
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                        <span className="text-slate-500">IBAN</span>
                        <button
                          type="button"
                          onClick={() =>
                            copyValue("iban", storeSettings.bankIban)
                          }
                          className="inline-flex cursor-pointer items-center gap-1.5 break-all text-right font-mono-num font-bold text-[#1C1F26] hover:text-[#06B6D4]"
                        >
                          {storeSettings.bankIban}
                          {copiedField === "iban" ? (
                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          )}
                        </button>
                      </div>
                    )}
                    {storeSettings?.bankBranch && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500">Branch</span>
                        <span className="font-semibold text-[#1C1F26]">
                          {storeSettings.bankBranch}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="rounded-xl bg-amber-50 p-3 text-amber-800">
                    Bank account details have not been added in Admin Settings
                    yet. Please contact us on WhatsApp at{" "}
                    <strong>
                      {storeSettings?.whatsappNumber || "+92 336 6332221"}
                    </strong>{" "}
                    for transfer details.
                  </p>
                )}

                {storeSettings?.paymentInstructions && (
                  <p className="rounded-xl bg-slate-50 p-3 leading-relaxed text-slate-600">
                    {storeSettings.paymentInstructions}
                  </p>
                )}
              </div>

              {/* Optional Payment Reference */}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  Transaction ID / Sender Account Note{" "}
                  <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder="e.g. TXN-984312 or your bank account name"
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-[#1C1F26] focus:border-[#06B6D4] focus:outline-none"
                />
              </div>

              {/* Mark as Paid Confirmation */}
              <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={markedPaid}
                  onChange={(e) => setMarkedPaid(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#06B6D4]"
                />
                <span>
                  I have transferred{" "}
                  <strong className="font-mono-num text-[#1C1F26]">
                    {currencySymbol} {advanceAmount.toLocaleString()}
                  </strong>{" "}
                  to the bank account above. I understand my order will be
                  accepted once the admin verifies the payment.
                </span>
              </label>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPaymentModalOpen(false)}
                  className="h-12 cursor-pointer rounded-full border border-slate-300 px-5 text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!markedPaid || orderStatus === "SUBMITTING"}
                  onClick={() => placeOrderRequest({ advanceMarked: true })}
                  className="flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] text-xs font-bold tracking-wider text-white uppercase shadow-lg transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {orderStatus === "SUBMITTING"
                    ? "Submitting..."
                    : "I Have Paid — Submit Order"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
