import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import {
  DollarSign,
  ShoppingBag,
  AlertTriangle,
  TrendingUp,
  Printer,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../services/api";
import { setPrintModal } from "../features/posBillingSlice";
import ReceiptPrint from "../components/ReceiptPrint";

export default function SalesReports() {
  const dispatch = useDispatch();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/reports/sales");
      setReport(data);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkCompleted = async (orderId) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { orderStatus: "COMPLETED" });
      toast.success("Order marked COMPLETED — customer can now leave feedback");
      loadReports();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const summary = report?.summary || {};
  const recentOrders = report?.recentOrders || [];
  const lowStock = report?.lowStockProducts || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div>
          <h1 className="text-xl font-extrabold text-white">
            Unified Sales & Inventory Intelligence
          </h1>
          <p className="text-xs text-slate-400">
            Real-time aggregation across POS Terminal & Customer Optical Storefront
          </p>
        </div>
        <button
          type="button"
          onClick={loadReports}
          className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 text-xs font-bold text-slate-200 hover:bg-slate-700"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Total Revenue</span>
            <DollarSign className="h-5 w-5 text-emerald-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-white">
            ${Number(summary.totalRevenue || 0).toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            POS: ${Number(summary.posRevenue || 0).toFixed(2)} • Web: $
            {Number(summary.webRevenue || 0).toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Total Orders</span>
            <ShoppingBag className="h-5 w-5 text-indigo-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-white">
            {summary.totalOrders || 0}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Avg Order Value: ${Number(summary.avgOrderValue || 0).toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">
              Domain Revenue Split
            </span>
            <TrendingUp className="h-5 w-5 text-sky-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-white">
            ${Number(summary.opticalRevenue || 0).toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Optical • Café/RMS: ${Number(summary.rmsRevenue || 0).toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">
              Low Stock Alerts
            </span>
            <AlertTriangle className="h-5 w-5 text-amber-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-amber-300">
            {summary.lowStockCount || 0}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Out of {summary.totalProducts || 0} active SKUs
          </p>
        </div>
      </div>

      {/* Low Stock + Recent Orders */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <h2 className="mb-3 text-sm font-bold text-white">
            Low Stock Watchlist
          </h2>
          {lowStock.length === 0 ? (
            <p className="text-xs text-slate-400">
              All items are above their reorder threshold.
            </p>
          ) : (
            <div className="space-y-2">
              {lowStock.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-slate-950 p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-200">{p.name}</p>
                    <p className="font-mono-num text-[11px] text-slate-400">
                      {p.sku}
                    </p>
                  </div>
                  <span className="font-mono-num rounded-lg bg-amber-500/15 px-2.5 py-1 font-bold text-amber-300">
                    {p.stockQuantity} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 lg:col-span-2">
          <h2 className="mb-3 text-sm font-bold text-white">
            Recent Unified Orders (POS & Web Store)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-[11px] text-slate-400 uppercase">
                <tr>
                  <th className="py-2">Order #</th>
                  <th className="py-2">Source</th>
                  <th className="py-2">Customer</th>
                  <th className="py-2">Status</th>
                  <th className="py-2 text-right">Total</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {recentOrders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-800/30">
                    <td className="font-mono-num py-2.5 font-bold text-white">
                      {ord.orderNumber}
                    </td>
                    <td className="py-2.5">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          ord.source === "POS_TERMINAL"
                            ? "bg-indigo-500/20 text-indigo-300"
                            : "bg-emerald-500/20 text-emerald-300"
                        }`}
                      >
                        {ord.source === "POS_TERMINAL" ? "POS" : "WEB"}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-300">
                      {ord.customerDetails?.name || "Walk-in"}
                    </td>
                    <td className="py-2.5">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          ord.orderStatus === "COMPLETED"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {ord.orderStatus}
                      </span>
                    </td>
                    <td className="font-mono-num py-2.5 text-right font-bold text-emerald-400">
                      {Number(ord.grandTotal).toLocaleString()}
                    </td>
                    <td className="py-2.5 text-right">
                      <div className="flex justify-end gap-1.5">
                        {ord.orderStatus !== "COMPLETED" && (
                          <button
                            type="button"
                            onClick={() => handleMarkCompleted(ord._id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-600 hover:text-white"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Complete
                          </button>
                        )}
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
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-indigo-500"
                        >
                          <Printer className="h-3 w-3" />
                          Invoice
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ReceiptPrint />
    </div>
  );
}
