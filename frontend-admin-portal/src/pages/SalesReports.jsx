import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Wallet,
  ShoppingBag,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Printer,
  RefreshCw,
  CheckCircle2,
  Calendar,
  Plus,
  Trash2,
  Receipt,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../services/api";
import { setPrintModal } from "../features/posBillingSlice";
import ReceiptPrint from "../components/ReceiptPrint";

const EXPENSE_CATEGORIES = [
  { value: "RENT", label: "Shop Rent" },
  { value: "UTILITIES", label: "Utilities (Electricity/Internet)" },
  { value: "SALARIES", label: "Staff Salaries" },
  { value: "MARKETING", label: "Marketing & Ads" },
  { value: "SUPPLIES", label: "Lab & Packaging Supplies" },
  { value: "MAINTENANCE", label: "Equipment Maintenance" },
  { value: "STOCK_PURCHASE", label: "Stock Purchase" },
  { value: "OTHER", label: "Other Expense" },
];

export default function SalesReports() {
  const dispatch = useDispatch();
  const currencySymbol = useSelector(
    (state) => state.settings?.currencySymbol || "Rs.",
  );

  const todayStr = new Date().toISOString().slice(0, 10);
  const currentMonthStr = todayStr.slice(0, 7);
  const currentYearStr = todayStr.slice(0, 4);

  const [period, setPeriod] = useState("MONTH");
  const [dateFilter, setDateFilter] = useState(todayStr);
  const [monthFilter, setMonthFilter] = useState(currentMonthStr);
  const [yearFilter, setYearFilter] = useState(currentYearStr);

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const [expenseForm, setExpenseForm] = useState({
    title: "",
    category: "UTILITIES",
    amount: "",
    date: todayStr,
    note: "",
  });
  const [savingExpense, setSavingExpense] = useState(false);

  const loadReports = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/reports/sales", {
        params: {
          period,
          date: dateFilter,
          month: monthFilter,
          year: yearFilter,
        },
      });
      setReport(data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [period, dateFilter, monthFilter, yearFilter]);

  const handleMarkCompleted = async (orderId) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { orderStatus: "COMPLETED" });
      toast.success("Order marked COMPLETED — customer can now leave feedback");
      loadReports();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!expenseForm.title.trim() || expenseForm.amount === "") return;
    try {
      setSavingExpense(true);
      await api.post("/expenses", {
        ...expenseForm,
        amount: Number(expenseForm.amount),
      });
      toast.success("Expense recorded & Profit & Loss updated");
      setExpenseForm({
        title: "",
        category: "UTILITIES",
        amount: "",
        date: todayStr,
        note: "",
      });
      loadReports();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add expense");
    } finally {
      setSavingExpense(false);
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await api.delete(`/expenses/${id}`);
      toast.info("Expense removed");
      loadReports();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete expense");
    }
  };

  const summary = report?.summary || {};
  const recentOrders = report?.recentOrders || [];
  const lowStock = report?.lowStockProducts || [];
  const expenses = report?.expenses || [];
  const netProfit = Number(summary.netProfit || 0);
  const isProfit = netProfit >= 0;

  return (
    <div className="space-y-5">
      {/* Header + Period Filter Bar */}
      <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-white">
              Sales, Expenses &amp; Profit / Loss
            </h1>
            <p className="text-xs text-slate-400">
              Real-time P&amp;L across POS Terminal, Website Store, COGS, and Business Expenses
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

        {/* Period Filter Controls */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3">
          <Calendar className="h-4 w-4 text-cyan-400" />
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "DAY", label: "Day" },
              { id: "WEEK", label: "Week" },
              { id: "MONTH", label: "Month" },
              { id: "YEAR", label: "Year" },
              { id: "ALL", label: "All Time" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`h-9 rounded-xl px-3.5 text-xs font-bold transition ${
                  period === p.id
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {(period === "DAY" || period === "WEEK") && (
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="h-9 rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-white"
            />
          )}

          {period === "MONTH" && (
            <input
              type="month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="h-9 rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-white"
            />
          )}

          {period === "YEAR" && (
            <input
              type="number"
              min="2020"
              max="2099"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="font-mono-num h-9 w-24 rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-semibold text-white"
            />
          )}
        </div>
      </div>

      {/* KPI & Profit/Loss Grid (Uniform Card Heights) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex h-full min-h-[136px] flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">Gross Revenue</span>
            <Wallet className="h-5 w-5 text-emerald-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-white">
            {currencySymbol} {Number(summary.totalRevenue || 0).toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            POS: {currencySymbol} {Number(summary.posRevenue || 0).toLocaleString()} • Web:{" "}
            {currencySymbol} {Number(summary.webRevenue || 0).toLocaleString()}
          </p>
        </div>

        <div className="flex h-full min-h-[136px] flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">
              Gross Profit (After COGS)
            </span>
            <TrendingUp className="h-5 w-5 text-cyan-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-cyan-300">
            {currencySymbol} {Number(summary.grossProfit || 0).toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            COGS: {currencySymbol} {Number(summary.totalCogs || 0).toLocaleString()} •{" "}
            {summary.totalOrders || 0} orders
          </p>
        </div>

        <div className="flex h-full min-h-[136px] flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">
              Net Profit / Loss
            </span>
            {isProfit ? (
              <TrendingUp className="h-5 w-5 text-emerald-400" />
            ) : (
              <TrendingDown className="h-5 w-5 text-rose-400" />
            )}
          </div>
          <p
            className={`font-mono-num mt-2 text-2xl font-extrabold ${
              isProfit ? "text-emerald-400" : "text-rose-400"
            }`}
          >
            {isProfit ? "" : "-"}
            {currencySymbol} {Math.abs(netProfit).toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Op. Expenses: {currencySymbol}{" "}
            {Number(summary.operatingExpenses || 0).toLocaleString()}
          </p>
        </div>

        <div className="flex h-full min-h-[136px] flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">
              Stock Spend &amp; Alerts
            </span>
            <AlertTriangle className="h-5 w-5 text-amber-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-amber-300">
            {currencySymbol}{" "}
            {Number(summary.stockPurchaseExpenses || 0).toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {summary.lowStockCount || 0} low stock / {summary.totalProducts || 0} SKUs
          </p>
        </div>
      </div>

      {/* Add & Track Expenses Section */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <form
          onSubmit={handleAddExpense}
          className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-4"
        >
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Receipt className="h-4 w-4 text-cyan-400" />
            Record Business Expense
          </h2>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-400">
              Expense Title
            </label>
            <input
              required
              placeholder="e.g. F-7 Shop Rent, Electricity Bill"
              value={expenseForm.title}
              onChange={(e) =>
                setExpenseForm({ ...expenseForm, title: e.target.value })
              }
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                Category
              </label>
              <select
                value={expenseForm.category}
                onChange={(e) =>
                  setExpenseForm({ ...expenseForm, category: e.target.value })
                }
                className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 text-xs text-white"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                Amount ({currencySymbol})
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                placeholder="0"
                value={expenseForm.amount}
                onChange={(e) =>
                  setExpenseForm({ ...expenseForm, amount: e.target.value })
                }
                className="font-mono-num h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                Date
              </label>
              <input
                type="date"
                value={expenseForm.date}
                onChange={(e) =>
                  setExpenseForm({ ...expenseForm, date: e.target.value })
                }
                className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                Note (Optional)
              </label>
              <input
                placeholder="Details..."
                value={expenseForm.note}
                onChange={(e) =>
                  setExpenseForm({ ...expenseForm, note: e.target.value })
                }
                className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={savingExpense}
            className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {savingExpense ? "Saving..." : "Add Expense"}
          </button>
        </form>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-white">
              Expenses &amp; Stock Purchases ({expenses.length})
            </h2>
            <span className="font-mono-num text-xs font-bold text-rose-300">
              Total: {currencySymbol}{" "}
              {Number(summary.totalExpenses || 0).toLocaleString()}
            </span>
          </div>
          {expenses.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">
              No expenses recorded for this period.
            </p>
          ) : (
            <div className="max-h-72 overflow-x-auto overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-[11px] text-slate-400 uppercase">
                  <tr>
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Title</th>
                    <th className="py-2 pr-3">Category</th>
                    <th className="py-2 pr-3 text-right">Amount</th>
                    <th className="py-2 text-right">Del</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {expenses.map((exp) => (
                    <tr key={exp._id} className="hover:bg-slate-800/30">
                      <td className="py-2 pr-3 whitespace-nowrap text-slate-400">
                        {new Date(exp.date).toLocaleDateString()}
                      </td>
                      <td className="py-2 pr-3">
                        <p className="font-semibold text-slate-200">{exp.title}</p>
                        {exp.note && (
                          <p className="text-[10px] text-slate-500">{exp.note}</p>
                        )}
                      </td>
                      <td className="py-2 pr-3">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            exp.category === "STOCK_PURCHASE"
                              ? "bg-amber-500/15 text-amber-300"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          {exp.category}
                        </span>
                      </td>
                      <td className="font-mono-num py-2 pr-3 text-right font-bold text-rose-300">
                        {currencySymbol} {Number(exp.amount || 0).toLocaleString()}
                      </td>
                      <td className="py-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteExpense(exp._id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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
            Orders in Selected Period ({recentOrders.length})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-[11px] text-slate-400 uppercase">
                <tr>
                  <th className="py-2 pr-3">Order #</th>
                  <th className="py-2 pr-3">Source</th>
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3 text-right">Total</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {recentOrders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-800/30">
                    <td className="font-mono-num py-2.5 pr-3 font-bold text-white">
                      {ord.orderNumber}
                    </td>
                    <td className="py-2.5 pr-3">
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
                    <td className="py-2.5 pr-3 text-slate-300">
                      {ord.customerDetails?.name || "Walk-in"}
                    </td>
                    <td className="py-2.5 pr-3">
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
                    <td className="font-mono-num py-2.5 pr-3 text-right font-bold text-emerald-400">
                      {currencySymbol} {Number(ord.grandTotal).toLocaleString()}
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
