import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Printer,
  RefreshCw,
  CheckCircle2,
  Calendar,
  Globe,
  Monitor,
  Receipt,
  Package,
  ArrowRight,
  BarChart3,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { toast } from "react-toastify";
import api from "../services/api";
import { setPrintModal } from "../features/posBillingSlice";
import ReceiptPrint from "../components/ReceiptPrint";

const formatCompact = (value) => {
  const abs = Math.abs(Number(value || 0));
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(1)}k`;
  return String(Math.round(value));
};

function DarkTooltip({ active, payload, label, currencySymbol }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const val = Number(item.value || 0);
  const name = label || item.name;
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/95 px-3.5 py-2.5 text-xs shadow-2xl backdrop-blur-md">
      <p className="font-semibold text-slate-300">{name}</p>
      <p className="font-mono-num mt-0.5 text-sm font-extrabold text-white">
        {val < 0 ? "-" : ""}
        {currencySymbol} {Math.abs(val).toLocaleString()}
      </p>
    </div>
  );
}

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
  const [orderChannel, setOrderChannel] = useState("ALL");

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

  const summary = report?.summary || {};
  const recentOrders = report?.recentOrders || [];
  const expenses = report?.expenses || [];

  const totalRevenue = Number(summary.totalRevenue || 0);
  const posRevenue = Number(summary.posRevenue || 0);
  const webRevenue = Number(summary.webRevenue || 0);
  const opticalRevenue = Number(summary.opticalRevenue || 0);
  const accessoriesRevenue = Number(summary.rmsRevenue || 0);
  const totalCogs = Number(summary.totalCogs || 0);
  const grossProfit = Number(summary.grossProfit || 0);
  const operatingExpenses = Number(summary.operatingExpenses || 0);
  const stockPurchaseExpenses = Number(summary.stockPurchaseExpenses || 0);
  const totalExpenses = Number(summary.totalExpenses || 0);
  const netProfit = Number(summary.netProfit || 0);
  const netCashFlow = Number(summary.netCashFlow || 0);
  const isProfit = netProfit >= 0;
  const isCashPositive = netCashFlow >= 0;

  const posShare = totalRevenue > 0 ? Math.round((posRevenue / totalRevenue) * 100) : 0;
  const webShare = totalRevenue > 0 ? Math.round((webRevenue / totalRevenue) * 100) : 0;
  const grossMargin =
    totalRevenue > 0 ? ((grossProfit / totalRevenue) * 100).toFixed(1) : "0.0";
  const netMargin =
    totalRevenue > 0 ? ((netProfit / totalRevenue) * 100).toFixed(1) : "0.0";

  const pnlChartData = useMemo(
    () => [
      { name: "Revenue", value: totalRevenue, color: "#10b981" },
      { name: "COGS", value: totalCogs, color: "#f59e0b" },
      { name: "Stock Spend", value: stockPurchaseExpenses, color: "#fb923c" },
      { name: "Op. Expenses", value: operatingExpenses, color: "#f43f5e" },
      {
        name: "Gross Profit",
        value: grossProfit,
        color: grossProfit >= 0 ? "#06b6d4" : "#f43f5e",
      },
      {
        name: "Net P&L",
        value: netProfit,
        color: netProfit >= 0 ? "#22c55e" : "#ef4444",
      },
    ],
    [
      totalRevenue,
      totalCogs,
      stockPurchaseExpenses,
      operatingExpenses,
      grossProfit,
      netProfit,
    ],
  );

  const channelData = useMemo(() => {
    const items = [
      { name: "POS Terminal", value: posRevenue, color: "#6366f1" },
      { name: "Website Store", value: webRevenue, color: "#06b6d4" },
    ].filter((d) => d.value > 0);
    return items;
  }, [posRevenue, webRevenue]);

  const categoryMixData = useMemo(
    () =>
      [
        { name: "Optical (Frames & Lenses)", value: opticalRevenue, color: "#3b82f6" },
        { name: "Accessories", value: accessoriesRevenue, color: "#a855f7" },
      ].filter((d) => d.value > 0),
    [opticalRevenue, accessoriesRevenue],
  );

  const expenseByCategory = useMemo(() => {
    const map = new Map();
    for (const exp of expenses) {
      const cat = exp.category || "OTHER";
      map.set(cat, (map.get(cat) || 0) + Number(exp.amount || 0));
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([category, amount]) => ({
        category,
        amount,
        pct: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0,
      }));
  }, [expenses, totalExpenses]);

  return (
    <div className="space-y-5">
      {/* Header + Period Filter Bar */}
      <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/90 p-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-extrabold text-white">
              <BarChart3 className="h-5 w-5 text-cyan-400" />
              Sales Reports &amp; Profit / Loss
            </h1>
            <p className="text-xs text-slate-400">
              Visual breakdown of Web vs POS revenue, stock cost, operating
              expenses, and net P&amp;L
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/expenses"
              className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 text-xs font-bold text-cyan-300 transition hover:border-cyan-500"
            >
              <Receipt className="h-4 w-4" />
              Manage Expenses
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={loadReports}
              className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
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
                className={`h-9 cursor-pointer rounded-xl px-3.5 text-xs font-bold transition ${
                  period === p.id
                    ? "bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-md shadow-indigo-600/20"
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

      {/* KPI Summary Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Total Revenue */}
        <div className="flex flex-col justify-between rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-slate-900 to-emerald-950/20 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-emerald-300 uppercase">
              Total Revenue
            </span>
            <Wallet className="h-5 w-5 text-emerald-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-white">
            {currencySymbol} {totalRevenue.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {summary.totalOrders || 0} orders • Avg{" "}
            <span className="font-mono-num text-slate-200">
              {currencySymbol} {Number(summary.avgOrderValue || 0).toLocaleString()}
            </span>
          </p>
        </div>

        {/* POS Sales */}
        <div className="flex flex-col justify-between rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-slate-900 to-indigo-950/20 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-indigo-300 uppercase">
              POS Counter Sales
            </span>
            <Monitor className="h-5 w-5 text-indigo-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-white">
            {currencySymbol} {posRevenue.toLocaleString()}
          </p>
          <div className="mt-2 space-y-1">
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>Share of revenue</span>
              <span className="font-mono-num font-bold text-indigo-300">
                {posShare}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                style={{ width: `${posShare}%` }}
              />
            </div>
          </div>
        </div>

        {/* Website Sales */}
        <div className="flex flex-col justify-between rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-slate-900 to-cyan-950/20 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-cyan-300 uppercase">
              Website Store Sales
            </span>
            <Globe className="h-5 w-5 text-cyan-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-white">
            {currencySymbol} {webRevenue.toLocaleString()}
          </p>
          <div className="mt-2 space-y-1">
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>Share of revenue</span>
              <span className="font-mono-num font-bold text-cyan-300">
                {webShare}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-cyan-500 transition-all duration-500"
                style={{ width: `${webShare}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stock Cost */}
        <div className="flex flex-col justify-between rounded-2xl border border-amber-500/20 bg-gradient-to-br from-slate-900 to-amber-950/20 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-amber-300 uppercase">
              Stock Cost (Spend)
            </span>
            <Package className="h-5 w-5 text-amber-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-amber-300">
            {currencySymbol} {stockPurchaseExpenses.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Sold Cost (COGS):{" "}
            <span className="font-mono-num font-semibold text-slate-200">
              {currencySymbol} {totalCogs.toLocaleString()}
            </span>
          </p>
        </div>

        {/* Operating Expenses */}
        <div className="flex flex-col justify-between rounded-2xl border border-rose-500/20 bg-gradient-to-br from-slate-900 to-rose-950/20 p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-rose-300 uppercase">
              Operating Expenses
            </span>
            <Receipt className="h-5 w-5 text-rose-400" />
          </div>
          <p className="font-mono-num mt-2 text-2xl font-extrabold text-rose-300">
            {currencySymbol} {operatingExpenses.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Total Outflow:{" "}
            <span className="font-mono-num font-semibold text-slate-200">
              {currencySymbol} {totalExpenses.toLocaleString()}
            </span>
          </p>
        </div>

        {/* Net P&L */}
        <div
          className={`flex flex-col justify-between rounded-2xl border p-5 ${
            isProfit
              ? "border-emerald-500/35 bg-gradient-to-br from-slate-900 to-emerald-950/35"
              : "border-rose-500/35 bg-gradient-to-br from-slate-900 to-rose-950/35"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-[11px] font-bold tracking-wider uppercase ${
                isProfit ? "text-emerald-300" : "text-rose-300"
              }`}
            >
              Net Profit / Loss (P&amp;L)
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
            Net Margin:{" "}
            <span
              className={`font-mono-num font-bold ${
                isProfit ? "text-emerald-300" : "text-rose-300"
              }`}
            >
              {netMargin}%
            </span>{" "}
            • Gross: {grossMargin}%
          </p>
        </div>
      </div>

      {/* Visual Charts Row */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* P&L Bar Chart */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white">
                Revenue, Costs &amp; P&amp;L Overview
              </h2>
              <p className="text-[11px] text-slate-400">
                Direct comparison of total sales against stock cost, expenses,
                and profit
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                isProfit
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "bg-rose-500/15 text-rose-300"
              }`}
            >
              {isProfit ? "Profitable Period" : "Net Loss Period"}
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={pnlChartData}
                margin={{ top: 10, right: 12, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={{ stroke: "#334155" }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatCompact}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                  content={<DarkTooltip currencySymbol={currencySymbol} />}
                />
                <Bar dataKey="value" radius={[8, 8, 4, 4]} maxBarSize={56}>
                  {pnlChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Web vs POS Sales Donut */}
        <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="mb-3">
            <h2 className="text-sm font-bold text-white">
              Sales by Channel (Web vs POS)
            </h2>
            <p className="text-[11px] text-slate-400">
              Revenue split across in-store and online orders
            </p>
          </div>

          {channelData.length === 0 ? (
            <div className="flex flex-1 items-center justify-center py-12 text-xs text-slate-500">
              No sales recorded for this period.
            </div>
          ) : (
            <div className="flex flex-1 flex-col justify-between">
              <div className="relative h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={channelData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={82}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {channelData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={<DarkTooltip currencySymbol={currencySymbol} />}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">
                    Total
                  </span>
                  <span className="font-mono-num text-sm font-extrabold text-white">
                    {currencySymbol} {formatCompact(totalRevenue)}
                  </span>
                </div>
              </div>

              <div className="mt-2 space-y-2">
                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs">
                  <span className="flex items-center gap-2 text-slate-300">
                    <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                    POS Terminal
                  </span>
                  <span className="font-mono-num font-bold text-white">
                    {currencySymbol} {posRevenue.toLocaleString()} ({posShare}%)
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs">
                  <span className="flex items-center gap-2 text-slate-300">
                    <span className="h-2.5 w-2.5 rounded-full bg-cyan-500" />
                    Website Store
                  </span>
                  <span className="font-mono-num font-bold text-white">
                    {currencySymbol} {webRevenue.toLocaleString()} ({webShare}%)
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* P&L Statement + Expense Breakdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Step-by-step P&L Statement */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="mb-3 text-sm font-bold text-white">
            Profit &amp; Loss Statement (P&amp;L)
          </h2>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-slate-950/70 px-3.5 py-2.5">
              <span className="font-semibold text-slate-300">
                Gross Sales Revenue (POS + Web)
              </span>
              <span className="font-mono-num font-bold text-emerald-400">
                {currencySymbol} {totalRevenue.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-950/50 px-3.5 py-2">
              <span className="text-slate-400">
                − Cost of Goods Sold (COGS)
              </span>
              <span className="font-mono-num font-semibold text-amber-300">
                −{currencySymbol} {totalCogs.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between border-y border-slate-800 px-3.5 py-2.5">
              <span className="font-bold text-cyan-300">
                = Gross Profit ({grossMargin}%)
              </span>
              <span className="font-mono-num text-sm font-extrabold text-cyan-300">
                {grossProfit < 0 ? "-" : ""}
                {currencySymbol} {Math.abs(grossProfit).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-950/50 px-3.5 py-2">
              <span className="text-slate-400">
                − Operating Expenses (Rent, Bills, Salaries)
              </span>
              <span className="font-mono-num font-semibold text-rose-300">
                −{currencySymbol} {operatingExpenses.toLocaleString()}
              </span>
            </div>
            <div
              className={`flex items-center justify-between rounded-xl border px-3.5 py-3 ${
                isProfit
                  ? "border-emerald-500/30 bg-emerald-500/10"
                  : "border-rose-500/30 bg-rose-500/10"
              }`}
            >
              <span className="text-sm font-extrabold text-white">
                = Net Profit / Loss ({netMargin}%)
              </span>
              <span
                className={`font-mono-num text-base font-extrabold ${
                  isProfit ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {isProfit ? "" : "-"}
                {currencySymbol} {Math.abs(netProfit).toLocaleString()}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5">
              <div>
                <p className="font-semibold text-slate-300">
                  Net Cash Flow (Revenue − All Expenses &amp; Stock)
                </p>
                <p className="text-[10px] text-slate-500">
                  Includes {currencySymbol}{" "}
                  {stockPurchaseExpenses.toLocaleString()} stock purchases +{" "}
                  {currencySymbol} {operatingExpenses.toLocaleString()} op.
                  expenses
                </p>
              </div>
              <span
                className={`font-mono-num text-sm font-extrabold ${
                  isCashPositive ? "text-emerald-300" : "text-rose-300"
                }`}
              >
                {isCashPositive ? "" : "-"}
                {currencySymbol} {Math.abs(netCashFlow).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Expense & Category Mix Breakdown */}
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">
                Expenses &amp; Stock Breakdown
              </h2>
              <Link
                to="/expenses"
                className="text-[11px] font-bold text-cyan-400 hover:underline"
              >
                View all →
              </Link>
            </div>

            {expenseByCategory.length === 0 ? (
              <p className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-6 text-center text-xs text-slate-500">
                No expenses recorded for this period.
              </p>
            ) : (
              <div className="space-y-2.5">
                {expenseByCategory.map((item) => {
                  const isStock = item.category === "STOCK_PURCHASE";
                  return (
                    <div key={item.category} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-300">
                          {item.category.replace(/_/g, " ")}
                        </span>
                        <span className="font-mono-num font-bold text-white">
                          {currencySymbol} {item.amount.toLocaleString()}{" "}
                          <span className="text-[10px] text-slate-500">
                            ({item.pct}%)
                          </span>
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isStock ? "bg-amber-500" : "bg-rose-500"
                          }`}
                          style={{ width: `${Math.max(item.pct, 2)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {categoryMixData.length > 0 && (
            <div className="border-t border-slate-800 pt-4">
              <h3 className="mb-2.5 text-xs font-bold tracking-wider text-slate-400 uppercase">
                Sales Mix (Optical vs Accessories)
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {categoryMixData.map((d) => (
                  <div
                    key={d.name}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs"
                  >
                    <span className="flex items-center gap-2 text-slate-300">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: d.color }}
                      />
                      <span className="truncate">{d.name}</span>
                    </span>
                    <span className="font-mono-num font-bold text-white">
                      {currencySymbol} {d.value.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Low Stock + Recent Orders */}
      {(() => {
        const filteredOrders = recentOrders.filter((o) =>
          orderChannel === "ALL" ? true : o.source === orderChannel,
        );
        const filteredRev = filteredOrders.reduce(
          (acc, o) => acc + Number(o.grandTotal || 0),
          0,
        );
        const filteredCogs = filteredOrders.reduce(
          (acc, o) =>
            acc +
            (o.items || []).reduce(
              (s, it) => s + Number(it.costPriceSnapshot || 0) * Number(it.qty || 1),
              0,
            ),
          0,
        );
        const filteredProfit = filteredRev - filteredCogs;

        const STATUS_STYLE = {
          PENDING_PAYMENT: "bg-amber-500/20 text-amber-300 border-amber-500/30",
          CONFIRMED: "bg-sky-500/15 text-sky-300 border-sky-500/30",
          PROCESSING: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
          READY: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
          COMPLETED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
          CANCELLED: "bg-rose-500/15 text-rose-300 border-rose-500/30",
        };

        return (
          <div className="space-y-4">
            {/* Detailed Orders Table */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 ">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Orders in Selected Period ({filteredOrders.length})
                  </h2>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Revenue:{" "}
                    <span className="font-mono-num font-bold text-emerald-400">
                      {currencySymbol} {filteredRev.toLocaleString()}
                    </span>{" "}
                    • Est. Gross Profit:{" "}
                    <span
                      className={`font-mono-num font-bold ${
                        filteredProfit >= 0 ? "text-cyan-300" : "text-rose-400"
                      }`}
                    >
                      {currencySymbol} {filteredProfit.toLocaleString()}
                    </span>
                  </p>
                </div>

                <div className="flex gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1">
                  {[
                    { id: "ALL", label: "All" },
                    { id: "POS_TERMINAL", label: "POS" },
                    { id: "WEB_STORE", label: "Web" },
                  ].map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setOrderChannel(ch.id)}
                      className={`h-7 cursor-pointer rounded-lg px-3 text-[11px] font-bold transition ${
                        orderChannel === ch.id
                          ? "bg-indigo-600 text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/50 py-12 text-center text-xs text-slate-500">
                  No orders found for this filter.
                </div>
              ) : (
                <>
                  {/* Mobile Cards */}
                  <div className="space-y-2.5 md:hidden">
                    {filteredOrders.map((ord) => {
                      const itemCount = (ord.items || []).reduce(
                        (s, it) => s + Number(it.qty || 1),
                        0,
                      );
                      const firstItem = ord.items?.[0]?.nameSnapshot;
                      const ordCogs = (ord.items || []).reduce(
                        (s, it) =>
                          s +
                          Number(it.costPriceSnapshot || 0) *
                            Number(it.qty || 1),
                        0,
                      );
                      const ordProfit = Number(ord.grandTotal || 0) - ordCogs;

                      return (
                        <div
                          key={ord._id}
                          className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-mono-num font-bold text-white">
                                {ord.orderNumber}
                              </p>
                              <p className="text-[10px] text-slate-500">
                                {new Date(ord.createdAt).toLocaleString()}
                              </p>
                            </div>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                                STATUS_STYLE[ord.orderStatus] ||
                                "border-slate-700 bg-slate-800 text-slate-300"
                              }`}
                            >
                              {ord.orderStatus}
                            </span>
                          </div>

                          <div className="flex items-center justify-between border-y border-slate-800/70 py-2">
                            <div className="min-w-0 pr-2">
                              <p className="truncate font-semibold text-slate-200">
                                {ord.customerDetails?.name || "Walk-in Customer"}
                              </p>
                              <p className="truncate text-[11px] text-slate-400">
                                {firstItem
                                  ? `${firstItem}${itemCount > 1 ? ` (+${itemCount - 1})` : ""}`
                                  : `${itemCount} item(s)`}
                              </p>
                            </div>
                            <div className="shrink-0 text-right">
                              <p className="font-mono-num font-bold text-emerald-400">
                                {currencySymbol}{" "}
                                {Number(ord.grandTotal).toLocaleString()}
                              </p>
                              <p className="font-mono-num text-[10px] text-slate-400">
                                Profit: {currencySymbol}{" "}
                                {ordProfit.toLocaleString()}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                              {ord.source === "POS_TERMINAL" ? "POS" : "WEB"} •{" "}
                              {ord.paymentMethod || "—"}
                            </span>
                            <div className="flex gap-1.5">
                              {ord.orderStatus !== "COMPLETED" &&
                                ord.orderStatus !== "CANCELLED" && (
                                  <button
                                    type="button"
                                    onClick={() => handleMarkCompleted(ord._id)}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-600 hover:text-white"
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
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-indigo-500"
                              >
                                <Printer className="h-3 w-3" />
                                Invoice
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-800 text-[11px] text-slate-400 uppercase">
                        <tr>
                          <th className="py-2.5 pr-3">Order &amp; Date</th>
                          <th className="py-2.5 pr-3">Customer</th>
                          <th className="py-2.5 pr-3">Items</th>
                          <th className="py-2.5 pr-3">Channel / Pay</th>
                          <th className="py-2.5 pr-3">Status</th>
                          <th className="py-2.5 pr-3 text-right">Total / Profit</th>
                          <th className="py-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {filteredOrders.map((ord) => {
                          const itemCount = (ord.items || []).reduce(
                            (s, it) => s + Number(it.qty || 1),
                            0,
                          );
                          const firstItem = ord.items?.[0]?.nameSnapshot;
                          const extraItems = Math.max(
                            (ord.items?.length || 0) - 1,
                            0,
                          );
                          const ordCogs = (ord.items || []).reduce(
                            (s, it) =>
                              s +
                              Number(it.costPriceSnapshot || 0) *
                                Number(it.qty || 1),
                            0,
                          );
                          const ordProfit = Number(ord.grandTotal || 0) - ordCogs;

                          return (
                            <tr key={ord._id} className="hover:bg-slate-800/35">
                              <td className="py-3 pr-3 whitespace-nowrap">
                                <p className="font-mono-num font-bold text-white">
                                  {ord.orderNumber}
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  {new Date(ord.createdAt).toLocaleString(
                                    undefined,
                                    {
                                      day: "numeric",
                                      month: "short",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    },
                                  )}
                                </p>
                              </td>

                              <td className="py-3 pr-3">
                                <p className="font-semibold text-slate-200">
                                  {ord.customerDetails?.name || "Walk-in Customer"}
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  {ord.customerDetails?.phone ||
                                    ord.customerDetails?.email ||
                                    ord.deliveryMode}
                                </p>
                              </td>

                              <td className="max-w-[180px] py-3 pr-3">
                                <p className="truncate text-slate-200">
                                  {firstItem || "—"}
                                  {extraItems > 0 && (
                                    <span className="ml-1 text-[10px] text-slate-400">
                                      +{extraItems} more
                                    </span>
                                  )}
                                </p>
                                <p className="font-mono-num text-[10px] text-slate-500">
                                  {itemCount} unit{itemCount === 1 ? "" : "s"} •
                                  Cost {currencySymbol}{" "}
                                  {ordCogs.toLocaleString()}
                                </p>
                              </td>

                              <td className="py-3 pr-3 whitespace-nowrap">
                                <span
                                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                                    ord.source === "POS_TERMINAL"
                                      ? "bg-indigo-500/20 text-indigo-300"
                                      : "bg-cyan-500/20 text-cyan-300"
                                  }`}
                                >
                                  {ord.source === "POS_TERMINAL" ? "POS" : "WEB"}
                                </span>
                                <p className="mt-1 text-[10px] font-semibold text-slate-400">
                                  {(ord.paymentMethod || "—").replace(/_/g, " ")}
                                </p>
                              </td>

                              <td className="py-3 pr-3 whitespace-nowrap">
                                <span
                                  className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                                    STATUS_STYLE[ord.orderStatus] ||
                                    "border-slate-700 bg-slate-800 text-slate-300"
                                  }`}
                                >
                                  {ord.orderStatus.replace(/_/g, " ")}
                                </span>
                              </td>

                              <td className="py-3 pr-3 text-right whitespace-nowrap">
                                <p className="font-mono-num font-bold text-emerald-400">
                                  {currencySymbol}{" "}
                                  {Number(ord.grandTotal).toLocaleString()}
                                </p>
                                <p
                                  className={`font-mono-num text-[10px] font-semibold ${
                                    ordProfit >= 0
                                      ? "text-cyan-300"
                                      : "text-rose-400"
                                  }`}
                                >
                                  {ordProfit >= 0 ? "+" : "-"}
                                  {currencySymbol}{" "}
                                  {Math.abs(ordProfit).toLocaleString()} profit
                                </p>
                              </td>

                              <td className="py-3 text-right whitespace-nowrap">
                                <div className="flex justify-end gap-1.5">
                                  {ord.orderStatus !== "COMPLETED" &&
                                    ord.orderStatus !== "CANCELLED" && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleMarkCompleted(ord._id)
                                        }
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-600 hover:text-white"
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
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-indigo-500"
                                  >
                                    <Printer className="h-3 w-3" />
                                    Invoice
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })()}

      <ReceiptPrint />
    </div>
  );
}
