import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  ClipboardList,
  RefreshCw,
  Search,
  Printer,
  CheckCircle2,
  Clock,
  Globe,
  Monitor,
  Eye,
  X,
  Check,
  XCircle,
  Landmark,
} from "lucide-react";
import api from "../services/api";
import { getAdminSocket } from "../services/socketClient";
import { setPrintModal } from "../features/posBillingSlice";
import ReceiptPrint from "../components/ReceiptPrint";
import CustomSelect from "../components/CustomSelect";

const STATUS_BADGE = {
  PENDING_PAYMENT: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  CONFIRMED: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  PROCESSING: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  READY: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  COMPLETED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  CANCELLED: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export default function Orders() {
  const dispatch = useDispatch();
  const currencySymbol = useSelector(
    (state) => state.settings?.currencySymbol || "Rs.",
  );

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sourceFilter, setSourceFilter] = useState("WEB_STORE");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [verifyingId, setVerifyingId] = useState(null);

  const handleVerifyPayment = async (orderId, action) => {
    let reason = "";
    if (action === "REJECT") {
      const input = window.prompt(
        "Optional reason for rejecting this payment (shown to customer):",
        "Advance bank transfer was not received in our account.",
      );
      if (input === null) return;
      reason = input;
    }
    try {
      setVerifyingId(orderId);
      const { data } = await api.patch(`/orders/${orderId}/verify-payment`, {
        action,
        reason,
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? data.order : o)),
      );
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(data.order);
      }
      toast.success(
        action === "ACCEPT"
          ? "Payment verified — order confirmed!"
          : "Payment rejected — order cancelled & items restocked.",
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to verify payment");
    } finally {
      setVerifyingId(null);
    }
  };

  const loadOrders = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/orders", { params: { limit: 100 } });
      setOrders(data.orders || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const socket = getAdminSocket();
    if (!socket) return undefined;
    const handleNewOrder = (newOrder) => {
      if (!newOrder?._id) return;
      setOrders((prev) =>
        prev.some((o) => o._id === newOrder._id) ? prev : [newOrder, ...prev],
      );
    };
    socket.on("ORDER_CREATED", handleNewOrder);
    return () => {
      socket.off("ORDER_CREATED", handleNewOrder);
    };
  }, []);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/status`, {
        orderStatus: nextStatus,
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? data.order : o)),
      );
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(data.order);
      }
      toast.success(`Order updated to ${nextStatus}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (sourceFilter !== "ALL" && o.source !== sourceFilter) return false;
      if (statusFilter !== "ALL" && o.orderStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        (o.customerDetails?.name || "").toLowerCase().includes(q) ||
        (o.customerDetails?.email || "").toLowerCase().includes(q) ||
        (o.customerDetails?.phone || "").toLowerCase().includes(q)
      );
    });
  }, [orders, sourceFilter, statusFilter, search]);

  const webCount = orders.filter((o) => o.source === "WEB_STORE").length;
  const posCount = orders.filter((o) => o.source === "POS_TERMINAL").length;
  const pendingVerificationCount = orders.filter(
    (o) => o.paymentStatus === "PENDING_VERIFICATION",
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-white">
            <ClipboardList className="h-5 w-5 text-indigo-400" />
            Website &amp; POS Orders
          </h1>
          <p className="text-xs text-slate-400">
            Track online Concept Eyewear orders, inspect prescriptions, and update fulfillment status
          </p>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 text-xs font-bold text-slate-200 hover:bg-slate-700"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex w-full flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-slate-900 p-1 sm:w-auto">
          {[
            { id: "WEB_STORE", label: `Website Orders (${webCount})`, icon: Globe },
            { id: "POS_TERMINAL", label: `POS Orders (${posCount})`, icon: Monitor },
            { id: "ALL", label: `All (${orders.length})`, icon: ClipboardList },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSourceFilter(tab.id)}
                className={`flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition ${
                  sourceFilter === tab.id
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <CustomSelect
          value={statusFilter}
          onChange={(val) => setStatusFilter(val)}
          ariaLabel="Filter by order status"
          className="w-full sm:w-56"
          triggerClassName="h-11 rounded-xl border-slate-800 bg-slate-900 px-3.5 text-xs"
          options={[
            { value: "ALL", label: "All Statuses" },
            {
              value: "PENDING_PAYMENT",
              label: `Awaiting Payment (${pendingVerificationCount})`,
            },
            { value: "CONFIRMED", label: "Confirmed" },
            { value: "PROCESSING", label: "Processing" },
            { value: "READY", label: "Ready" },
            { value: "COMPLETED", label: "Completed" },
            { value: "CANCELLED", label: "Cancelled" },
          ]}
        />

        <div className="relative w-full flex-1 sm:min-w-[220px]">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer name, email, or phone..."
            className="h-11 w-full rounded-xl border border-slate-800 bg-slate-900 pr-4 pl-10 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Mobile Orders Card List */}
      <div className="space-y-3 md:hidden">
        {loading && filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-xs text-slate-400">
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-xs text-slate-400">
            No orders found for the selected filter.
          </div>
        ) : (
          filteredOrders.map((ord) => (
            <div
              key={ord._id}
              className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono-num text-sm font-bold text-white">
                    {ord.orderNumber}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {new Date(ord.createdAt).toLocaleString()}
                  </p>
                </div>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                    ord.source === "WEB_STORE"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-indigo-500/20 text-indigo-300"
                  }`}
                >
                  {ord.source === "WEB_STORE" ? "WEBSITE" : "POS"}
                </span>
              </div>

              <div className="flex items-center justify-between border-y border-slate-800/80 py-2">
                <div>
                  <p className="font-semibold text-slate-200">
                    {ord.customerDetails?.name || "Walk-in"}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {ord.customerDetails?.phone || ord.customerDetails?.email || "—"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {ord.items?.length || 0} item(s) • {ord.deliveryMode}
                  </p>
                </div>
                <p className="font-mono-num text-sm font-extrabold text-emerald-400">
                  {currencySymbol} {Number(ord.grandTotal).toLocaleString()}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                {ord.orderStatus === "PENDING_PAYMENT" &&
                ord.paymentStatus === "PENDING_VERIFICATION" ? (
                  <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5">
                    <div>
                      <span className="inline-block text-[10px] font-bold tracking-wider text-amber-300 uppercase">
                        Pending Verification
                      </span>
                      <p className="text-[11px] font-semibold text-amber-200">
                        Advance: {currencySymbol}{" "}
                        {Number(ord.advancePaymentAmount || 0).toLocaleString()}
                        {ord.paymentReference ? ` • TXN: ${ord.paymentReference}` : ""}
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={verifyingId === ord._id}
                        onClick={() => handleVerifyPayment(ord._id, "ACCEPT")}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        disabled={verifyingId === ord._id}
                        onClick={() => handleVerifyPayment(ord._id, "REJECT")}
                        className="rounded-lg bg-rose-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-rose-500 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <select
                      value={ord.orderStatus}
                      onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                      className={`admin-select rounded-lg border py-1.5 pl-2.5 text-[11px] font-bold ${
                        STATUS_BADGE[ord.orderStatus] ||
                        "border-slate-700 bg-slate-800 text-slate-200"
                      }`}
                    >
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="PROCESSING">PROCESSING</option>
                      <option value="READY">READY</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>

                    {ord.paymentReference && (
                      <p className="font-mono-num w-full rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-semibold text-cyan-300">
                        TXN: {ord.paymentReference}
                      </p>
                    )}
                  </>
                )}
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(ord)}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 text-[11px] font-semibold text-slate-200 hover:border-indigo-500"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        setPrintModal({
                          open: true,
                          mode: "A4_OPTICAL",
                          invoice: ord,
                        }),
                      )
                    }
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 text-[11px] font-semibold text-slate-200 hover:border-indigo-500"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Orders Table (Tablet/Desktop) */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/70 text-[11px] font-bold text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-3.5">Order #</th>
                <th className="px-4 py-3.5">Channel</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Items</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Total</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {loading && filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Loading orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    No orders found for the selected filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <p className="font-mono-num font-bold text-white">
                        {ord.orderNumber}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {new Date(ord.createdAt).toLocaleString()}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          ord.source === "WEB_STORE"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-indigo-500/20 text-indigo-300"
                        }`}
                      >
                        {ord.source === "WEB_STORE" ? "WEBSITE" : "POS"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-200">
                        {ord.customerDetails?.name || "Walk-in"}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {ord.customerDetails?.phone || ord.customerDetails?.email || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {ord.items?.length || 0} item(s) • {ord.deliveryMode}
                    </td>
                    <td className="px-4 py-3">
                      {ord.orderStatus === "PENDING_PAYMENT" &&
                      ord.paymentStatus === "PENDING_VERIFICATION" ? (
                        <div>
                          <span className="inline-block rounded-lg border border-amber-500/35 bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold tracking-wider text-amber-300 uppercase">
                            Pending Verification
                          </span>
                          {ord.paymentReference && (
                            <p
                              title={`Transaction ID / Ref: ${ord.paymentReference}`}
                              className="font-mono-num mt-1.5 max-w-[190px] truncate rounded-md border border-cyan-500/25 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-300"
                            >
                              TXN: {ord.paymentReference}
                            </p>
                          )}
                          <div className="mt-1.5 flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={verifyingId === ord._id}
                              onClick={() => handleVerifyPayment(ord._id, "ACCEPT")}
                              className="rounded-md bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              disabled={verifyingId === ord._id}
                              onClick={() => handleVerifyPayment(ord._id, "REJECT")}
                              className="rounded-md bg-rose-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-rose-500 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <select
                            value={ord.orderStatus}
                            onChange={(e) =>
                              handleStatusChange(ord._id, e.target.value)
                            }
                            className={`admin-select rounded-lg border py-1 pl-2.5 text-[11px] font-bold ${
                              STATUS_BADGE[ord.orderStatus] ||
                              "border-slate-700 bg-slate-800 text-slate-200"
                            }`}
                          >
                            <option value="CONFIRMED">CONFIRMED</option>
                            <option value="PROCESSING">PROCESSING</option>
                            <option value="READY">READY</option>
                            <option value="COMPLETED">COMPLETED</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </select>
                          {ord.paymentReference && (
                            <p
                              title={`Transaction ID / Ref: ${ord.paymentReference}`}
                              className="font-mono-num mt-1.5 max-w-[190px] truncate rounded-md border border-cyan-500/25 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold text-cyan-300"
                            >
                              TXN: {ord.paymentReference}
                            </p>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="font-mono-num px-4 py-3 text-right font-bold text-emerald-400">
                      {currencySymbol} {Number(ord.grandTotal).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(ord)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 text-[11px] font-semibold text-slate-200 hover:border-indigo-500"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(
                              setPrintModal({
                                open: true,
                                mode: "A4_OPTICAL",
                                invoice: ord,
                              }),
                            )
                          }
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 text-[11px] font-semibold text-slate-200 hover:border-indigo-500"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Print
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <p className="font-mono-num text-xs font-bold text-indigo-400">
                  {selectedOrder.orderNumber} • {selectedOrder.source}
                </p>
                <h3 className="text-lg font-extrabold text-white">
                  {selectedOrder.customerDetails?.name || "Walk-in Customer"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs sm:grid-cols-2">
              <div>
                <p className="font-bold text-slate-400 uppercase">Contact</p>
                <p className="mt-1 text-slate-200">
                  {selectedOrder.customerDetails?.email || "—"}
                </p>
                <p className="text-slate-300">
                  {selectedOrder.customerDetails?.phone || "—"}
                </p>
              </div>
              <div>
                <p className="font-bold text-slate-400 uppercase">
                  Delivery ({selectedOrder.deliveryMode})
                </p>
                <p className="mt-1 text-slate-200">
                  {selectedOrder.customerDetails?.address?.street
                    ? `${selectedOrder.customerDetails.address.street}, ${selectedOrder.customerDetails.address.city}`
                    : "In-Store Pickup / Counter"}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {(selectedOrder.items || []).map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-bold text-white">
                        {item.qty}x {item.nameSnapshot}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        SKU: {item.skuSnapshot}
                        {item.variantColor ? ` • ${item.variantColor}` : ""}
                      </p>
                      {item.lensOptions?.usage && (
                        <p className="mt-1 text-[11px] text-sky-300">
                          Lenses: {item.lensOptions.usage} •{" "}
                          {item.lensOptions.lensIndex}
                          {item.lensOptions.coatings?.length
                            ? ` (${item.lensOptions.coatings.join(", ")})`
                            : ""}
                        </p>
                      )}
                      {item.prescriptionSnapshot && (
                        <div className="mt-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-[11px]">
                          <p className="font-bold text-emerald-300">
                            {item.prescriptionSnapshot.visionType || "Prescription"} • PD{" "}
                            {item.prescriptionSnapshot.pd}mm
                            {item.prescriptionSnapshot.addPower
                              ? ` • ADD +${item.prescriptionSnapshot.addPower}`
                              : ""}
                          </p>
                          <p className="font-mono-num mt-1 text-slate-200">
                            Right (OD):{" "}
                            {item.prescriptionSnapshot.odSphere >= 0
                              ? `+${item.prescriptionSnapshot.odSphere}`
                              : item.prescriptionSnapshot.odSphere}{" "}
                            / CYL {item.prescriptionSnapshot.odCyl} ×{" "}
                            {item.prescriptionSnapshot.odAxis}°
                          </p>
                          <p className="font-mono-num text-slate-200">
                            Left (OS):{" "}
                            {item.prescriptionSnapshot.osSphere >= 0
                              ? `+${item.prescriptionSnapshot.osSphere}`
                              : item.prescriptionSnapshot.osSphere}{" "}
                            / CYL {item.prescriptionSnapshot.osCyl} ×{" "}
                            {item.prescriptionSnapshot.osAxis}°
                          </p>
                          {item.prescriptionSnapshot.rxNote && (
                            <p className="mt-1 text-amber-300">
                              Note: {item.prescriptionSnapshot.rxNote}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                    <span className="font-mono-num font-bold text-white">
                      {currencySymbol}{" "}
                      {(item.priceSnapshot * item.qty).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
              <div className="text-xs text-slate-400">
                Total:{" "}
                <span className="font-mono-num text-base font-extrabold text-emerald-400">
                  {currencySymbol}{" "}
                  {Number(selectedOrder.grandTotal).toLocaleString()}
                </span>
                {selectedOrder.advancePaymentPercent > 0 && (
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] text-amber-300">
                    <Landmark className="h-3.5 w-3.5" />
                    Advance ({selectedOrder.advancePaymentPercent}%):{" "}
                    <span className="font-mono-num font-bold">
                      {currencySymbol}{" "}
                      {Number(selectedOrder.advancePaymentAmount || 0).toLocaleString()}
                    </span>{" "}
                    • Remaining:{" "}
                    <span className="font-mono-num font-bold">
                      {currencySymbol}{" "}
                      {Number(selectedOrder.remainingAmount || 0).toLocaleString()}
                    </span>
                  </p>
                )}
                {selectedOrder.paymentReference && (
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    Ref / Sender Note:{" "}
                    <span className="font-mono-num font-bold text-white">
                      {selectedOrder.paymentReference}
                    </span>
                  </p>
                )}
                {selectedOrder.paymentRejectionReason && (
                  <p className="mt-0.5 text-[11px] text-rose-400">
                    Rejection Reason: {selectedOrder.paymentRejectionReason}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selectedOrder.paymentStatus === "PENDING_VERIFICATION" && (
                  <>
                    <button
                      type="button"
                      disabled={verifyingId === selectedOrder._id}
                      onClick={() =>
                        handleVerifyPayment(selectedOrder._id, "ACCEPT")
                      }
                      className="flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
                    >
                      <Check className="h-4 w-4" />
                      Accept Payment
                    </button>
                    <button
                      type="button"
                      disabled={verifyingId === selectedOrder._id}
                      onClick={() =>
                        handleVerifyPayment(selectedOrder._id, "REJECT")
                      }
                      className="flex h-10 items-center gap-1.5 rounded-xl bg-rose-600 px-4 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </button>
                  </>
                )}
                {selectedOrder.orderStatus !== "COMPLETED" &&
                  selectedOrder.orderStatus !== "CANCELLED" &&
                  selectedOrder.paymentStatus !== "PENDING_VERIFICATION" && (
                    <button
                      type="button"
                      onClick={() =>
                        handleStatusChange(selectedOrder._id, "COMPLETED")
                      }
                      className="flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Mark Completed
                    </button>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}

      <ReceiptPrint />
    </div>
  );
}
