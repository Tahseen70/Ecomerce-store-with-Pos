import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  Receipt,
  Plus,
  Trash2,
  RefreshCw,
  Calendar,
  Wallet,
  Package,
  Search,
} from "lucide-react";
import api from "../services/api";
import CustomSelect from "../components/CustomSelect";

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

export default function Expenses() {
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
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    category: "UTILITIES",
    amount: "",
    date: todayStr,
    note: "",
  });

  const loadExpenses = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/expenses", {
        params: {
          period,
          date: dateFilter,
          month: monthFilter,
          year: yearFilter,
        },
      });
      setExpenses(data.expenses || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load expenses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, [period, dateFilter, monthFilter, yearFilter]);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || form.amount === "") return;
    try {
      setSaving(true);
      await api.post("/expenses", {
        ...form,
        amount: Number(form.amount),
      });
      toast.success("Expense recorded!");
      setForm({
        title: "",
        category: "UTILITIES",
        amount: "",
        date: todayStr,
        note: "",
      });
      loadExpenses();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add expense");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await api.delete(`/expenses/${id}`);
      toast.info("Expense removed");
      setExpenses((prev) => prev.filter((e) => e._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete expense");
    }
  };

  const filteredExpenses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return expenses.filter((exp) => {
      if (categoryFilter !== "ALL" && exp.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (exp.title || "").toLowerCase().includes(q) ||
        (exp.note || "").toLowerCase().includes(q) ||
        (exp.category || "").toLowerCase().includes(q)
      );
    });
  }, [expenses, categoryFilter, search]);

  const stats = useMemo(() => {
    let total = 0;
    let stockSpend = 0;
    let operating = 0;
    for (const exp of filteredExpenses) {
      const amt = Number(exp.amount || 0);
      total += amt;
      if (exp.category === "STOCK_PURCHASE") stockSpend += amt;
      else operating += amt;
    }
    return { total, stockSpend, operating };
  }, [filteredExpenses]);

  return (
    <div className="space-y-5">
      {/* Header + Period Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold text-white">
              <Receipt className="h-5 w-5 text-cyan-400" />
              Expenses &amp; Stock Purchases
            </h1>
            <p className="text-xs text-slate-400">
              Record operating expenses, rent, utilities, salaries, and stock
              purchases separately from sales reports
            </p>
          </div>
          <button
            type="button"
            onClick={loadExpenses}
            className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 text-xs font-bold text-slate-200 hover:bg-slate-700"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-800 pt-3">
          <div className="flex flex-wrap gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
            {[
              { id: "DAY", label: "Daily" },
              { id: "MONTH", label: "Monthly" },
              { id: "YEAR", label: "Yearly" },
              { id: "ALL", label: "All Time" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`h-8 cursor-pointer rounded-lg px-3 text-xs font-bold transition ${
                  period === p.id
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {period === "DAY" && (
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-3">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="h-9 bg-transparent text-xs font-semibold text-white focus:outline-none"
              />
            </div>
          )}

          {period === "MONTH" && (
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-3">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="month"
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                className="h-9 bg-transparent text-xs font-semibold text-white focus:outline-none"
              />
            </div>
          )}

          {period === "YEAR" && (
            <input
              type="number"
              min="2020"
              max="2035"
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="font-mono-num h-9 w-24 rounded-xl border border-slate-800 bg-slate-950 px-3 text-xs font-semibold text-white"
            />
          )}

          <CustomSelect
            value={categoryFilter}
            onChange={(val) => setCategoryFilter(val)}
            ariaLabel="Filter expenses by category"
            className="w-48"
            triggerClassName="h-9 rounded-xl border-slate-800 px-3 text-xs"
            options={[
              { value: "ALL", label: "All Categories" },
              ...EXPENSE_CATEGORIES,
            ]}
          />

          <div className="relative min-w-[180px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search expenses..."
              className="h-9 w-full rounded-xl border border-slate-800 bg-slate-950 pr-3 pl-8 text-xs text-white"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">
              Total Expenses
            </span>
            <Receipt className="h-5 w-5 text-rose-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-rose-300">
            {currencySymbol} {stats.total.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {filteredExpenses.length} recorded entr
            {filteredExpenses.length === 1 ? "y" : "ies"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">
              Operating Expenses
            </span>
            <Wallet className="h-5 w-5 text-cyan-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-white">
            {currencySymbol} {stats.operating.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Rent, utilities, salaries, supplies &amp; misc
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase">
              Stock Purchases
            </span>
            <Package className="h-5 w-5 text-amber-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-amber-300">
            {currencySymbol} {stats.stockSpend.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Inventory replenishment &amp; new stock
          </p>
        </div>
      </div>

      {/* Add Expense Form + Table */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <form
          onSubmit={handleAddExpense}
          className="h-fit space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-5"
        >
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Plus className="h-4 w-4 text-cyan-400" />
            Record Business Expense
          </h2>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-400">
              Expense Title
            </label>
            <input
              required
              placeholder="e.g. F-7 Shop Rent, Electricity Bill"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                Category
              </label>
              <CustomSelect
                value={form.category}
                onChange={(val) => setForm({ ...form, category: val })}
                ariaLabel="Expense Category"
                triggerClassName="h-10 rounded-xl px-3 text-xs"
                options={EXPENSE_CATEGORIES}
              />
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
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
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
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                Note (Optional)
              </label>
              <input
                placeholder="Details..."
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-indigo-600 text-xs font-bold text-white transition hover:bg-indigo-500 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            {saving ? "Saving..." : "Add Expense"}
          </button>
        </form>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-white">
              Recorded Expenses ({filteredExpenses.length})
            </h2>
            <span className="font-mono-num text-xs font-bold text-rose-300">
              Total: {currencySymbol} {stats.total.toLocaleString()}
            </span>
          </div>
          {loading && filteredExpenses.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">
              Loading expenses...
            </p>
          ) : filteredExpenses.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">
              No expenses recorded for this period.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-[11px] text-slate-400 uppercase">
                  <tr>
                    <th className="py-2.5 pr-3">Date</th>
                    <th className="py-2.5 pr-3">Title</th>
                    <th className="py-2.5 pr-3">Category</th>
                    <th className="py-2.5 pr-3 text-right">Amount</th>
                    <th className="py-2.5 text-right">Del</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredExpenses.map((exp) => (
                    <tr key={exp._id} className="hover:bg-slate-800/30">
                      <td className="py-2.5 pr-3 whitespace-nowrap text-slate-400">
                        {new Date(exp.date).toLocaleDateString()}
                      </td>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-slate-200">
                          {exp.title}
                        </p>
                        {exp.note && (
                          <p className="text-[10px] text-slate-500">
                            {exp.note}
                          </p>
                        )}
                      </td>
                      <td className="py-2.5 pr-3">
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
                      <td className="font-mono-num py-2.5 pr-3 text-right font-bold text-rose-300">
                        {currencySymbol}{" "}
                        {Number(exp.amount || 0).toLocaleString()}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteExpense(exp._id)}
                          title="Delete expense"
                          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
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
    </div>
  );
}
