import React, { useEffect, useState } from "react";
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
            <h1 className="font-serif-display mt-1 text-3xl font-bold text-stone-900">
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

          <div className="mt-5 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() =>
                setMode(mode === "LOGIN" ? "REGISTER" : "LOGIN")
              }
              className="font-semibold text-stone-600 hover:text-stone-900"
            >
              {mode === "LOGIN"
                ? "Need an account? Register"
                : "Already a member? Sign In"}
            </button>

            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  email: "julian@example.com",
                  password: "customer123",
                })
              }
              className="flex items-center gap-1 font-bold text-[#06B6D4]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Fill Demo
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-stone-200 bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#090B10] text-[#06B6D4]">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-serif-display text-2xl font-bold text-stone-900">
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

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Saved Optical Prescriptions */}
        <div className="rounded-3xl border border-stone-200 bg-white p-6">
          <h2 className="mb-4 flex items-center gap-2 font-serif-display text-xl font-bold">
            <Eye className="h-5 w-5 text-[#06B6D4]" />
            Saved Optical Prescriptions
          </h2>

          <div className="space-y-3">
            {savedPrescriptions.map((rx) => (
              <div
                key={rx._id}
                className="rounded-2xl border border-stone-200 bg-stone-50 p-4 text-xs"
              >
                <p className="font-bold text-stone-900">{rx.profileName}</p>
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

        {/* Order History Table */}
        <div className="rounded-3xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 font-serif-display text-xl font-bold">
            <Package className="h-5 w-5 text-[#06B6D4]" />
            Order History
          </h2>

          {orderHistory.length === 0 ? (
            <p className="text-xs text-stone-500">
              No orders placed yet.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-stone-200">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-stone-200 bg-stone-50 text-[11px] font-bold text-stone-500 uppercase">
                  <tr>
                    <th className="px-3.5 py-2.5">Order #</th>
                    <th className="px-3.5 py-2.5">Date</th>
                    <th className="px-3.5 py-2.5">Items</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5 text-right">Total</th>
                    <th className="px-3.5 py-2.5 text-right">Feedback</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {orderHistory.map((ord) => (
                    <tr key={ord._id} className="hover:bg-stone-50/70">
                      <td className="font-mono-num px-3.5 py-3 font-bold text-stone-900">
                        {ord.orderNumber}
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap text-stone-500">
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-3.5 py-3 text-stone-700">
                        {ord.items?.length || 0} item(s) • {ord.deliveryMode}
                      </td>
                      <td className="px-3.5 py-3">
                        <span className="rounded-full bg-cyan-50 px-2.5 py-0.5 text-[10px] font-bold text-cyan-900">
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="font-mono-num px-3.5 py-3 text-right font-bold text-stone-900">
                        {currencySymbol} {Number(ord.grandTotal).toLocaleString()}
                      </td>
                      <td className="px-3.5 py-3 text-right">
                        {ord.orderStatus === "COMPLETED" ? (
                          reviewedOrderIds.includes(String(ord._id)) ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Submitted
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setReviewOrder(ord)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#090B10] px-3 py-1 text-[11px] font-bold text-white transition hover:bg-[#06B6D4]"
                            >
                              <MessageSquarePlus className="h-3 w-3" />
                              Review
                            </button>
                          )
                        ) : (
                          <span className="text-[11px] text-stone-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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
                <h3 className="font-serif-display text-xl font-bold text-stone-900">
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
