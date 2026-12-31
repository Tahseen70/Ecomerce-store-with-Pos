import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  User,
  LogOut,
  Eye,
  Package,
  Plus,
  Sparkles,
  Star,
  MessageSquarePlus,
  CheckCircle2,
  X,
  ArrowRight,
  Truck,
  Store,
  Clock,
} from "lucide-react";
import storefrontApi from "../services/storefrontApi";
import {
  loginWithEmail,
  registerCustomer,
  fetchCustomerProfile,
  savePrescriptionProfile,
  logoutCustomer,
  markOrderReviewed,
} from "../features/customerAuthSlice";
import GoogleLoginButton from "../components/GoogleLoginButton";

export default function CustomerAccount() {
  const dispatch = useDispatch();
  const {
    customer,
    savedPrescriptions,
    orderHistory,
    reviewedOrderIds,
    isAuthenticated,
    loading,
    error,
  } = useSelector((state) => state.customerAuth);
  const currencySymbol = useSelector(
    (state) => state.catalog.storeSettings?.currencySymbol || "Rs.",
  );

  const [reviewOrder, setReviewOrder] = useState(null);
  const [orderTab, setOrderTab] = useState("ALL");
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: "",
    comment: "",
    customerCity: "Islamabad",
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  const [mode, setMode] = useState("LOGIN");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phoneNumber: "",
  });

  const [newRx, setNewRx] = useState({
    profileName: "",
    odSphere: -1.5,
    odCyl: -0.5,
    odAxis: 90,
    osSphere: -1.5,
    osCyl: -0.5,
    osAxis: 90,
    pd: 63,
  });

  useEffect(() => {
    if (isAuthenticated || localStorage.getItem("customer_token")) {
      dispatch(fetchCustomerProfile());
    }
  }, [dispatch, isAuthenticated]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (mode === "LOGIN") {
      const res = await dispatch(
        loginWithEmail({ email: form.email, password: form.password }),
      );
      if (loginWithEmail.fulfilled.match(res)) {
        toast.success("Welcome back to Concept Eye Wear");
        dispatch(fetchCustomerProfile());
      }
    } else {
      const res = await dispatch(registerCustomer(form));
      if (registerCustomer.fulfilled.match(res)) {
        toast.success("Account created!");
        dispatch(fetchCustomerProfile());
      }
    }
  };

  const handleAddRx = async (e) => {
    e.preventDefault();
    if (!newRx.profileName.trim()) return;
    const res = await dispatch(
      savePrescriptionProfile({ savedPrescription: newRx }),
    );
    if (savePrescriptionProfile.fulfilled.match(res)) {
      toast.success("Prescription profile saved!");
      setNewRx({ ...newRx, profileName: "" });
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewOrder) return;
    try {
      setSubmittingReview(true);
      await storefrontApi.post("/reviews", {
        orderId: reviewOrder._id,
        ...reviewForm,
      });
      dispatch(markOrderReviewed(String(reviewOrder._id)));
      toast.success("Thank you! Your feedback has been sent to Concept Eyewear.");
      setReviewOrder(null);
      setReviewForm({
        rating: 5,
        title: "",
        comment: "",
        customerCity: "Islamabad",
      });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit feedback");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-6 py-16">
        <div className="rounded-[2rem] border border-stone-200 bg-white p-8 shadow-xl">
          <div className="mb-6 text-center">
            <p className="text-xs font-bold tracking-widest text-[#06B6D4] uppercase">
              Concept Eye Wear Member Circle
            </p>
            <h1 className="font-serif-display mt-1 text-3xl font-bold text-[#1E3A8A]">
              {mode === "LOGIN" ? "Sign In" : "Create Account"}
            </h1>
          </div>

          <GoogleLoginButton
            onSuccessRedirect={() => dispatch(fetchCustomerProfile())}
          />

          <div className="my-5 flex items-center gap-3 text-xs text-stone-400">
            <div className="h-px flex-1 bg-stone-200" />
            <span>or continue with email</span>
            <div className="h-px flex-1 bg-stone-200" />
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3.5">
            {mode === "REGISTER" && (
              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-11 w-full rounded-xl border border-stone-300 px-3.5 text-sm"
              />
            )}
            <input
              required
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-11 w-full rounded-xl border border-stone-300 px-3.5 text-sm"
            />
            <input
              required
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="h-11 w-full rounded-xl border border-stone-300 px-3.5 text-sm"
            />

            {error && (
              <p className="rounded-xl bg-rose-50 p-2.5 text-xs text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-12 w-full rounded-full bg-[#090B10] text-xs font-bold tracking-wider text-white uppercase hover:bg-stone-800"
            >
              {loading
                ? "Please wait..."
                : mode === "LOGIN"
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </form>

          <div className="mt-5 text-center text-xs">
            <button
              type="button"
              onClick={() =>
                setMode(mode === "LOGIN" ? "REGISTER" : "LOGIN")
              }
              className="cursor-pointer font-semibold text-stone-600 hover:text-stone-900"
            >
              {mode === "LOGIN"
                ? "Need an account? Register"
                : "Already a member? Sign In"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-stone-200 bg-white p-4 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#090B10] text-[#06B6D4]">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-serif-display text-2xl font-bold text-[#1E3A8A]">
              {customer?.name}
            </h1>
            <p className="text-xs text-stone-500">
              {customer?.email} • Auth: {customer?.authProvider}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => dispatch(logoutCustomer())}
          className="flex items-center gap-1.5 rounded-full border border-stone-300 px-5 py-2.5 text-xs font-bold text-stone-700 hover:border-rose-400 hover:text-rose-700"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>

      <div className="space-y-6 sm:space-y-8">
        {/* Order History Section */}
        <div className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-6">
          {(() => {
            const STATUS_META = {
              PENDING_PAYMENT: {
                label: "Awaiting Payment Check",
                badge: "bg-amber-50 text-amber-800 border-amber-200",
                step: 0,
              },
              CONFIRMED: {
                label: "Confirmed",
                badge: "bg-blue-50 text-blue-800 border-blue-200",
                step: 1,
              },
              PROCESSING: {
                label: "In Optical Lab",
                badge: "bg-amber-50 text-amber-800 border-amber-200",
                step: 2,
              },
              READY: {
                label: "Ready for Dispatch",
                badge: "bg-cyan-50 text-cyan-800 border-cyan-200",
                step: 3,
              },
              COMPLETED: {
                label: "Completed",
                badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
                step: 4,
              },
              CANCELLED: {
                label: "Cancelled",
                badge: "bg-rose-50 text-rose-700 border-rose-200",
                step: 0,
              },
            };

            const pendingOrders = orderHistory.filter(
              (o) => o.orderStatus === "PENDING_PAYMENT",
            );
            const activeOrders = orderHistory.filter((o) =>
              ["CONFIRMED", "PROCESSING", "READY"].includes(o.orderStatus),
            );
            const completedOrders = orderHistory.filter(
              (o) => o.orderStatus === "COMPLETED",
            );
            const cancelledOrders = orderHistory.filter(
              (o) => o.orderStatus === "CANCELLED",
            );
            const openCount = pendingOrders.length + activeOrders.length;

            const filteredOrders =
              orderTab === "PENDING"
                ? pendingOrders
                : orderTab === "ACTIVE"
                  ? activeOrders
                  : orderTab === "COMPLETED"
                    ? completedOrders
                    : orderTab === "CANCELLED"
                      ? cancelledOrders
                      : orderHistory;

            const ORDER_TABS = [
              { id: "ALL", label: "All", count: orderHistory.length },
              { id: "PENDING", label: "Pending", count: pendingOrders.length },
              { id: "ACTIVE", label: "Active", count: activeOrders.length },
              { id: "COMPLETED", label: "Completed", count: completedOrders.length },
              { id: "CANCELLED", label: "Cancelled", count: cancelledOrders.length },
            ];

            const buildTrackUrl = (ord) => {
              const contact =
                ord.customerDetails?.phone ||
                ord.customerDetails?.email ||
                customer?.phoneNumber ||
                customer?.email ||
                "";
              return `/track-order?orderNumber=${encodeURIComponent(
                ord.orderNumber,
              )}&contact=${encodeURIComponent(contact)}`;
            };

            return (
              <>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <h2 className="flex items-center gap-2 font-serif-display text-xl font-bold text-[#1E3A8A]">
                      <Package className="h-5 w-5 text-[#06B6D4]" />
                      Order History
                    </h2>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {orderHistory.length} total order
                      {orderHistory.length === 1 ? "" : "s"}
                      {openCount > 0 ? ` • ${openCount} open` : ""}
                    </p>
                  </div>

                  {openCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-[11px] font-bold text-cyan-800">
                      <Clock className="h-3.5 w-3.5 text-[#06B6D4]" />
                      {openCount} Active Order{openCount === 1 ? "" : "s"}
                    </span>
                  )}
                </div>

                {orderHistory.length > 0 && (
                  <div className="mb-5 flex flex-wrap gap-2">
                    {ORDER_TABS.map((tab) => {
                      const active = orderTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setOrderTab(tab.id)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                            active
                              ? "border-[#1C1F26] bg-[#1C1F26] text-white"
                              : "border-stone-200 bg-stone-50 text-stone-600 hover:border-[#06B6D4]"
                          }`}
                        >
                          {tab.label}
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                              active
                                ? "bg-white/20 text-white"
                                : "bg-stone-200/80 text-stone-700"
                            }`}
                          >
                            {tab.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {orderHistory.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-stone-200 bg-stone-50/60 px-6 py-10 text-center">
                    <Package className="mx-auto mb-2.5 h-8 w-8 text-stone-300" />
                    <p className="text-sm font-semibold text-[#1C1F26]">
                      No orders placed yet
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                      Once you place an order, you can track its lab progress and
                      delivery right here.
                    </p>
                    <Link
                      to="/catalog"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#1C1F26] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#2E3440]"
                    >
                      Explore Collection
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-stone-200 bg-stone-50/60 px-6 py-8 text-center text-xs text-stone-500">
                    No {orderTab.toLowerCase()} orders found.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {filteredOrders.map((ord) => {
                      const meta = STATUS_META[ord.orderStatus] || {
                        label: ord.orderStatus,
                        badge: "bg-slate-100 text-slate-700 border-slate-200",
                        step: 1,
                      };
                      const isOpen = !["COMPLETED", "CANCELLED"].includes(
                        ord.orderStatus,
                      );
                      const isPickup = ord.deliveryMode === "IN_STORE_PICKUP";
                      const firstItemName = ord.items?.[0]?.nameSnapshot;
                      const extraCount = Math.max((ord.items?.length || 0) - 1, 0);

                      return (
                        <div
                          key={ord._id}
                          className={`flex flex-col justify-between rounded-2xl border p-4 transition sm:p-5 ${
                            isOpen
                              ? "border-cyan-200/80 bg-gradient-to-br from-white via-white to-cyan-50/30 shadow-xs hover:border-[#06B6D4] hover:shadow-md"
                              : "border-stone-200 bg-white hover:border-stone-300"
                          }`}
                        >
                          <div>
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-mono-num text-sm font-bold text-[#1C1F26]">
                                  #{ord.orderNumber}
                                </p>
                                <p className="mt-0.5 text-[11px] text-stone-500">
                                  {new Date(ord.createdAt).toLocaleDateString(
                                    undefined,
                                    {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    },
                                  )}
                                </p>
                              </div>
                              <span
                                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${meta.badge}`}
                              >
                                {meta.label}
                              </span>
                            </div>

                            {/* Items & Delivery */}
                            <div className="mt-3 space-y-1 text-xs text-stone-600">
                              <p className="truncate font-medium text-[#1C1F26]">
                                {firstItemName
                                  ? `${firstItemName}${extraCount > 0 ? ` + ${extraCount} more` : ""}`
                                  : `${ord.items?.length || 0} item(s)`}
                              </p>
                              <p className="flex items-center gap-1.5 text-[11px] text-stone-500">
                                {isPickup ? (
                                  <Store className="h-3.5 w-3.5 text-[#3B82F6]" />
                                ) : (
                                  <Truck className="h-3.5 w-3.5 text-[#06B6D4]" />
                                )}
                                {isPickup
                                  ? "In-Store Studio Pickup"
                                  : "Courier Delivery"}
                              </p>
                            </div>

                            {/* Mini progress bar for open orders */}
                            {isOpen && ord.orderStatus !== "PENDING_PAYMENT" && (
                              <div className="mt-3.5">
                                <div className="mb-1 flex items-center justify-between text-[10px] font-semibold text-stone-500">
                                  <span>Progress</span>
                                  <span>Step {meta.step} of 4</span>
                                </div>
                                <div className="grid grid-cols-4 gap-1">
                                  {[1, 2, 3, 4].map((s) => (
                                    <span
                                      key={s}
                                      className={`h-1.5 rounded-full transition ${
                                        s <= meta.step
                                          ? "bg-gradient-to-r from-[#00D4FF] to-[#3B82F6]"
                                          : "bg-slate-200"
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>
                            )}
                            {ord.orderStatus === "PENDING_PAYMENT" && (
                              <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] font-medium text-amber-800">
                                Advance marked paid (
                                <span className="font-mono-num font-bold">
                                  {currencySymbol}{" "}
                                  {Number(
                                    ord.advancePaymentAmount || 0,
                                  ).toLocaleString()}
                                </span>
                                ). Admin is verifying your bank transfer.
                              </p>
                            )}
                            {ord.orderStatus === "CANCELLED" &&
                              ord.paymentRejectionReason && (
                                <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
                                  {ord.paymentRejectionReason}
                                </p>
                              )}
                          </div>

                          {/* Footer: Total + Action */}
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-stone-100 pt-3.5">
                            <div>
                              <span className="block text-[10px] font-semibold tracking-wider text-stone-400 uppercase">
                                Total
                              </span>
                              <span className="font-mono-num text-sm font-bold text-[#1C1F26]">
                                {currencySymbol}{" "}
                                {Number(ord.grandTotal).toLocaleString()}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {isOpen && (
                                <Link
                                  to={buildTrackUrl(ord)}
                                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1F26] px-4 py-2 text-xs font-bold text-white transition hover:bg-gradient-to-r hover:from-[#00D4FF] hover:to-[#3B82F6]"
                                >
                                  Track Order
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              )}

                              {ord.orderStatus === "COMPLETED" && (
                                <>
                                  <Link
                                    to={buildTrackUrl(ord)}
                                    className="rounded-full border border-stone-200 px-3 py-1.5 text-[11px] font-semibold text-stone-600 transition hover:border-stone-400 hover:text-[#1C1F26]"
                                  >
                                    Details
                                  </Link>
                                  {reviewedOrderIds.includes(String(ord._id)) ? (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                                      <CheckCircle2 className="h-3.5 w-3.5" />
                                      Reviewed
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setReviewOrder(ord)}
                                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#1C1F26] px-3.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#06B6D4]"
                                    >
                                      <MessageSquarePlus className="h-3 w-3" />
                                      Review
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            );
          })()}
        </div>

        {/* Saved Optical Prescriptions */}
        <div className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 font-serif-display text-xl font-bold text-[#1E3A8A]">
            <Eye className="h-5 w-5 text-[#06B6D4]" />
            Saved Optical Prescriptions
          </h2>

          <div className="space-y-3">
            {savedPrescriptions.map((rx) => (
              <div
                key={rx._id}
                className="rounded-2xl border border-stone-200 bg-stone-50 p-4 text-xs"
              >
                <p className="font-bold text-[#1C1F26]">{rx.profileName}</p>
                <p className="font-mono-num mt-1 text-stone-600">
                  OD: {rx.odSphere} / {rx.odCyl} × {rx.odAxis} • OS:{" "}
                  {rx.osSphere} / {rx.osCyl} × {rx.osAxis} • PD: {rx.pd}mm
                </p>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddRx}
            className="mt-5 space-y-3 border-t border-stone-100 pt-4"
          >
            <p className="text-xs font-bold text-stone-700">
              Save New Prescription Profile
            </p>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                Profile Name
              </label>
              <input
                required
                placeholder="e.g., Reading, Everyday Distance, Driving"
                value={newRx.profileName}
                onChange={(e) =>
                  setNewRx({ ...newRx, profileName: e.target.value })
                }
                className="h-10 w-full rounded-xl border border-stone-300 px-3 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                  Right Eye (OD SPH)
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="-20"
                  max="20"
                  value={newRx.odSphere}
                  onChange={(e) =>
                    setNewRx({ ...newRx, odSphere: Number(e.target.value) })
                  }
                  className="font-mono-num h-9 w-full rounded-lg border border-stone-300 px-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                  Right Eye (OD CYL)
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="-6"
                  max="6"
                  value={newRx.odCyl}
                  onChange={(e) =>
                    setNewRx({ ...newRx, odCyl: Number(e.target.value) })
                  }
                  className="font-mono-num h-9 w-full rounded-lg border border-stone-300 px-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                  Right Axis (1–180°)
                </label>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={newRx.odAxis}
                  onChange={(e) =>
                    setNewRx({ ...newRx, odAxis: Number(e.target.value) })
                  }
                  className="font-mono-num h-9 w-full rounded-lg border border-stone-300 px-2.5"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                  Left Eye (OS SPH)
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="-20"
                  max="20"
                  value={newRx.osSphere}
                  onChange={(e) =>
                    setNewRx({ ...newRx, osSphere: Number(e.target.value) })
                  }
                  className="font-mono-num h-9 w-full rounded-lg border border-stone-300 px-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                  Left Eye (OS CYL)
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="-6"
                  max="6"
                  value={newRx.osCyl}
                  onChange={(e) =>
                    setNewRx({ ...newRx, osCyl: Number(e.target.value) })
                  }
                  className="font-mono-num h-9 w-full rounded-lg border border-stone-300 px-2.5"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                  Left Axis (1–180°)
                </label>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={newRx.osAxis}
                  onChange={(e) =>
                    setNewRx({ ...newRx, osAxis: Number(e.target.value) })
                  }
                  className="font-mono-num h-9 w-full rounded-lg border border-stone-300 px-2.5"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-stone-600">
                  Pupillary Distance (PD mm)
                </label>
                <input
                  type="number"
                  min="50"
                  max="80"
                  value={newRx.pd}
                  onChange={(e) =>
                    setNewRx({ ...newRx, pd: Number(e.target.value) })
                  }
                  className="font-mono-num h-9 w-full rounded-lg border border-stone-300 px-2.5"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#090B10] font-bold text-white transition hover:bg-gradient-to-r hover:from-[#00D4FF] hover:to-[#A855F7]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Save Prescription
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Review Submission Modal */}
      {reviewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmitReview}
            className="animate-fade-up w-full max-w-md rounded-[2rem] border border-stone-200 bg-[#F8FAFC] p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold tracking-widest text-[#06B6D4] uppercase">
                  Order #{reviewOrder.orderNumber}
                </p>
                <h3 className="font-serif-display text-xl font-bold text-[#1E3A8A]">
                  Share Your Experience
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReviewOrder(null)}
                className="rounded-full p-1.5 text-stone-500 hover:bg-stone-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-700">
                  Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setReviewForm({ ...reviewForm, rating: n })}
                      className="p-1 transition hover:scale-110"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          n <= reviewForm.rating
                            ? "fill-[#06B6D4] text-[#06B6D4]"
                            : "text-stone-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Headline (optional)"
                  value={reviewForm.title}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, title: e.target.value })
                  }
                  className="h-10 rounded-xl border border-stone-300 bg-white px-3 text-xs"
                />
                <input
                  placeholder="City (e.g., Islamabad)"
                  value={reviewForm.customerCity}
                  onChange={(e) =>
                    setReviewForm({
                      ...reviewForm,
                      customerCity: e.target.value,
                    })
                  }
                  className="h-10 rounded-xl border border-stone-300 bg-white px-3 text-xs"
                />
              </div>

              <textarea
                required
                rows={4}
                placeholder="Tell us about your frame fit, lens clarity, and studio experience..."
                value={reviewForm.comment}
                onChange={(e) =>
                  setReviewForm({ ...reviewForm, comment: e.target.value })
                }
                className="w-full rounded-xl border border-stone-300 bg-white p-3 text-xs"
              />

              <button
                type="submit"
                disabled={submittingReview}
                className="h-11 w-full rounded-full bg-[#090B10] text-xs font-bold tracking-wider text-white uppercase hover:bg-[#3B82F6] disabled:opacity-50"
              >
                {submittingReview ? "Submitting..." : "Submit Feedback"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
