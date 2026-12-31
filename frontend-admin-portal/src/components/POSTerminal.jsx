import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  Search,
  PauseCircle,
  PlayCircle,
  Trash2,
  Plus,
  Minus,
  Printer,
  CreditCard,
  Banknote,
  Building2,
  Tag,
  Edit3,
  Coffee,
  Glasses,
  Sparkles,
  User,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  addItemToBill,
  updateItemQty,
  updateItemPriceOrNote,
  removeItemFromBill,
  setCustomerInfo,
  setOrderMeta,
  applyBillDiscount,
  clearCurrentBill,
  holdCurrentBill,
  recallHeldBill,
  deleteHeldBill,
  finalizeAndGenerateBill,
} from "../features/posBillingSlice";
import { LineItemEditModal, ModifierPickerModal } from "./Modals";

const round2 = (n) => Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;

export default function POSTerminal() {
  const dispatch = useDispatch();
  const searchInputRef = useRef(null);

  const { entities, ids, categories, syncStatus } = useSelector(
    (state) => state.productAdmin,
  );
  const {
    currencySymbol,
    taxEnabled,
    taxCashPercent,
    taxCardPercent,
    taxTransferPercent,
  } = useSelector((state) => state.settings);
  const { activeCart, heldBills, submitting, error } = useSelector(
    (state) => state.posBilling,
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [heldDrawerOpen, setHeldDrawerOpen] = useState(false);
  const [editingLine, setEditingLine] = useState(null);
  const [modifierProduct, setModifierProduct] = useState(null);
  const [discountInput, setDiscountInput] = useState("");
  const [discountMode, setDiscountMode] = useState("PERCENTAGE");

  const products = useMemo(
    () => ids.map((id) => entities[id]).filter((p) => p && p.isActive),
    [ids, entities],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catId = p.categoryId?._id || p.categoryId;
      if (selectedCategory !== "ALL" && catId !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q))
      );
    });
  }, [products, selectedCategory, searchQuery]);

  // Totals calculation (tax applied globally on net total by payment method)
  const totals = useMemo(() => {
    let subtotal = 0;

    for (const item of activeCart.items) {
      const modTotal = (item.modifiers || []).reduce(
        (s, m) => s + Number(m.price || 0),
        0,
      );
      const lineSub = round2((item.unitPrice + modTotal) * item.qty);
      subtotal = round2(subtotal + lineSub);
    }

    let discountAmount = 0;
    if (activeCart.discountType === "PERCENTAGE") {
      discountAmount = round2((subtotal * activeCart.discountValue) / 100);
    } else if (activeCart.discountType === "FIXED") {
      discountAmount = Math.min(subtotal, round2(activeCart.discountValue));
    }

    const netSubtotal = Math.max(0, round2(subtotal - discountAmount));
    let taxPct = 0;
    if (taxEnabled) {
      if (activeCart.paymentMethod === "CASH") {
        taxPct = Number(taxCashPercent || 0);
      } else if (activeCart.paymentMethod === "CARD") {
        taxPct = Number(taxCardPercent || 0);
      } else if (activeCart.paymentMethod === "BANK_TRANSFER") {
        taxPct = Number(taxTransferPercent || 0);
      }
    }

    const taxTotal =
      taxEnabled && taxPct > 0 ? round2((netSubtotal * taxPct) / 100) : 0;
    const grandTotal = round2(netSubtotal + taxTotal);

    return { subtotal, discountAmount, taxTotal, taxPct, grandTotal };
  }, [activeCart, taxEnabled, taxCashPercent, taxCardPercent, taxTransferPercent]);

  // Keyboard shortcuts: F1 Search, F2 Hold Bill, F12 Pay & Print
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "F1") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "F2") {
        e.preventDefault();
        if (activeCart.items.length > 0) {
          dispatch(holdCurrentBill());
          toast.info("Bill placed on hold (F2)");
        }
      } else if (e.key === "F12") {
        e.preventDefault();
        if (activeCart.items.length > 0 && !submitting) {
          handlePayAndPrint();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  const handleTileClick = (product) => {
    if (product.stockQuantity <= 0) {
      toast.error(`${product.name} is out of stock`);
      return;
    }
    if (
      product.domainType === "RMS" &&
      product.rmsSpecs?.modifiers?.length > 0
    ) {
      setModifierProduct(product);
      return;
    }
    const defaultColor = product.colorVariants?.[0]?.colorName || "";
    dispatch(addItemToBill({ product, variantColor: defaultColor }));
  };

  const handleBarcodeEnter = (e) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      const exact = products.find(
        (p) =>
          p.sku.toLowerCase() === searchQuery.trim().toLowerCase() ||
          (p.barcode && p.barcode === searchQuery.trim()),
      );
      if (exact) {
        handleTileClick(exact);
        setSearchQuery("");
        toast.success(`Added ${exact.name}`);
      }
    }
  };

  const handlePayAndPrint = async () => {
    if (!activeCart.items.length) {
      toast.warning("Add items to the bill first");
      return;
    }
    const res = await dispatch(finalizeAndGenerateBill());
    if (finalizeAndGenerateBill.fulfilled.match(res)) {
      toast.success(`Order ${res.payload.order.orderNumber} finalized!`);
    } else {
      toast.error(res.payload || "Checkout failed");
    }
  };

  const handleApplyDiscount = () => {
    const val = Number(discountInput || 0);
    dispatch(
      applyBillDiscount({
        discountType: val > 0 ? discountMode : "NONE",
        discountValue: val,
      }),
    );
  };

  return (
    <div className="flex flex-col gap-4 lg:h-[calc(100vh-2.5rem)] lg:flex-row lg:overflow-hidden">
      {/* LEFT 65% PANE — Catalog & Touch Tiles */}
      <div className="flex w-full flex-col gap-3 lg:w-[65%] lg:overflow-hidden">
        {/* Top Search + Live Sync Bar */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 p-3 shadow-lg sm:gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleBarcodeEnter}
              placeholder="Scan barcode, enter SKU, or search frames, lenses & accessories... (F1)"
              className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 pr-4 pl-11 text-sm text-white placeholder-slate-500 transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none"
            />
          </div>

          <div
            className={`flex h-12 items-center gap-2 rounded-xl border px-4 text-xs font-semibold tracking-wide ${
              syncStatus === "LIVE"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                : "border-amber-500/30 bg-amber-500/10 text-amber-400"
            }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                syncStatus === "LIVE"
                  ? "animate-pulse bg-emerald-400"
                  : "bg-amber-400"
              }`}
            />
            SYNC: {syncStatus}
          </div>

          <button
            type="button"
            onClick={() => setHeldDrawerOpen((v) => !v)}
            className="relative flex h-12 min-w-[48px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 text-xs font-semibold text-slate-200 transition hover:border-indigo-500 hover:bg-slate-700"
          >
            <PauseCircle className="h-4 w-4 text-amber-400" />
            Held ({heldBills.length})
          </button>
        </div>

        {/* Category Pill Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("ALL")}
            className={`h-12 shrink-0 rounded-xl px-5 text-sm font-semibold transition ${
              selectedCategory === "ALL"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800"
            }`}
          >
            All Items ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => setSelectedCategory(cat._id)}
              className={`flex h-12 shrink-0 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition ${
                selectedCategory === cat._id
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {cat.domainType === "RMS" ? (
                <Coffee className="h-4 w-4 text-amber-400" />
              ) : (
                <Glasses className="h-4 w-4 text-sky-400" />
              )}
              {cat.name}
            </button>
          ))}
        </div>

        {/* Held Bills Drawer (conditional) */}
        {heldDrawerOpen && (
          <div className="rounded-2xl border border-amber-500/30 bg-slate-900/95 p-3 shadow-xl">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-amber-400 uppercase">
                Held Bills Queue
              </span>
              <button
                type="button"
                onClick={() => setHeldDrawerOpen(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close
              </button>
            </div>
            {heldBills.length === 0 ? (
              <p className="text-xs text-slate-400">
                No bills currently on hold. Press F2 to hold the active bill.
              </p>
            ) : (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {heldBills.map((hb) => (
                  <div
                    key={hb.holdId}
                    className="flex min-w-[210px] items-center justify-between rounded-xl border border-slate-700 bg-slate-950 p-2.5"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{hb.label}</p>
                      <p className="text-[11px] text-slate-400">
                        {hb.cart.items.length} items • {hb.holdId}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(recallHeldBill(hb.holdId));
                          setHeldDrawerOpen(false);
                        }}
                        className="rounded-lg bg-emerald-600 p-2 text-white hover:bg-emerald-500"
                        title="Recall Bill"
                      >
                        <PlayCircle className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => dispatch(deleteHeldBill(hb.holdId))}
                        className="rounded-lg bg-rose-600/20 p-2 text-rose-400 hover:bg-rose-600/40"
                        title="Discard"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Touch-Optimized Product Grid */}
        <div className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((product) => {
            const effectivePrice =
              product.salePrice !== null && product.salePrice !== undefined
                ? product.salePrice
                : product.basePrice;
            const isOut = product.stockQuantity <= 0;
            const isLow =
              product.stockQuantity > 0 &&
              product.stockQuantity <= (product.lowStockThreshold || 5);

            return (
              <button
                key={product._id}
                type="button"
                disabled={isOut}
                onClick={() => handleTileClick(product)}
                className={`group relative flex h-[168px] flex-col justify-between rounded-2xl border p-3.5 text-left transition-all active:scale-[0.98] ${
                  isOut
                    ? "cursor-not-allowed border-slate-800/60 bg-slate-900/40 opacity-50"
                    : "border-slate-800 bg-slate-900 hover:border-indigo-500/70 hover:bg-slate-800/80 hover:shadow-lg hover:shadow-indigo-950/40"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-lg px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
                        product.domainType === "RMS"
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-sky-500/15 text-sky-300"
                      }`}
                    >
                      {product.domainType === "RMS" ? "ACCESSORIES" : "OPTICAL"}
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-400">
                      {product.sku}
                    </span>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      isOut
                        ? "bg-rose-500/20 text-rose-400"
                        : isLow
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {isOut
                      ? "Out"
                      : isLow
                        ? `Low: ${product.stockQuantity}`
                        : `Stock: ${product.stockQuantity}`}
                  </span>
                </div>

                <div className="my-2 min-w-0">
                  <h3 className="line-clamp-2 text-sm font-bold text-slate-100 group-hover:text-white">
                    {product.name}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-slate-400">
                    {product.brand}
                    {product.opticalSpecs?.frameShape &&
                    product.opticalSpecs.frameShape !== "N/A"
                      ? ` • ${product.opticalSpecs.frameShape}`
                      : ""}
                  </p>
                </div>

                <div className="flex items-end justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-num text-lg font-extrabold text-white">
                      {currencySymbol} {Number(effectivePrice).toLocaleString()}
                    </span>
                    {product.salePrice !== null &&
                      product.salePrice !== undefined &&
                      product.salePrice < product.basePrice && (
                        <span className="font-mono-num text-xs text-slate-500 line-through">
                          {currencySymbol} {Number(product.basePrice).toLocaleString()}
                        </span>
                      )}
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600/20 text-indigo-400 transition group-hover:bg-indigo-600 group-hover:text-white">
                    <Plus className="h-4 w-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* RIGHT 35% PANE — Sticky Current Bill & Checkout */}
      <div className="flex w-full flex-col rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl lg:w-[35%]">
        {/* Bill Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-white">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              CURRENT BILL
            </h2>
            <p className="text-[11px] text-slate-400">
              {activeCart.items.reduce((s, i) => s + i.qty, 0)} units • F12 to Pay & Print
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(clearCurrentBill())}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300"
          >
            Clear
          </button>
        </div>

        {/* Customer & Order Mode Strip */}
        <div className="grid grid-cols-1 gap-2 border-b border-slate-800 bg-slate-950/50 px-4 py-2.5 sm:grid-cols-2">
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={activeCart.customerInfo.name}
              onChange={(e) =>
                dispatch(setCustomerInfo({ name: e.target.value }))
              }
              placeholder="Customer Name"
              className="h-9 w-full rounded-lg border border-slate-700 bg-slate-900 pr-2 pl-8 text-xs text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <select
            value={activeCart.deliveryMode}
            onChange={(e) =>
              dispatch(setOrderMeta({ deliveryMode: e.target.value }))
            }
            className="admin-select h-9 rounded-lg border border-slate-700 bg-slate-900 pl-2.5 text-xs text-white"
          >
            <option value="TAKE_AWAY">Optical Counter Sale</option>
            <option value="IN_STORE_PICKUP">Lab Pickup</option>
            <option value="DELIVERY">Home Delivery</option>
          </select>
        </div>

        {/* Cart Line Items */}
        <div className="flex-1 space-y-2 overflow-y-auto p-3">
          {activeCart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-slate-500">
              <Glasses className="mb-2 h-10 w-10 opacity-30" />
              <p className="text-sm font-semibold">Bill is empty</p>
              <p className="text-xs">Tap any frame, lens, or accessory tile on the left</p>
            </div>
          ) : (
            activeCart.items.map((item) => {
              const modSum = (item.modifiers || []).reduce(
                (s, m) => s + Number(m.price || 0),
                0,
              );
              const lineTotal = round2((item.unitPrice + modSum) * item.qty);
              return (
                <div
                  key={item.lineId}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-100">
                        {item.name}
                      </p>
                      <p className="font-mono-num text-[11px] text-slate-400">
                        {currencySymbol} {Number(item.unitPrice).toLocaleString()} each
                        {item.variantColor ? ` • ${item.variantColor}` : ""}
                      </p>
                      {item.modifiers?.length > 0 && (
                        <p className="mt-0.5 text-[11px] text-amber-300">
                          + {item.modifiers.map((m) => m.name).join(", ")}
                        </p>
                      )}
                      {item.note && (
                        <p className="mt-0.5 text-[11px] text-sky-300">
                          Note: {item.note}
                        </p>
                      )}
                      {item.prescriptionData && (
                        <p className="mt-0.5 text-[11px] text-emerald-400">
                          Rx Attached (PD {item.prescriptionData.pd}mm)
                        </p>
                      )}
                    </div>
                    <span className="font-mono-num text-sm font-extrabold text-white">
                      {currencySymbol} {lineTotal.toLocaleString()}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            updateItemQty({ lineId: item.lineId, delta: -1 }),
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-mono-num w-8 text-center text-sm font-bold text-white">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            updateItemQty({ lineId: item.lineId, delta: 1 }),
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingLine(item)}
                        className="flex h-9 items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs font-medium text-slate-300 hover:border-indigo-500 hover:text-white"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit / Rx
                      </button>
                      <button
                        type="button"
                        onClick={() => dispatch(removeItemFromBill(item.lineId))}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/30"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Discount + Totals + Payment Footer */}
        <div className="border-t border-slate-800 bg-slate-950/90 p-3.5">
          {/* Quick Discount */}
          <div className="mb-3 flex items-center gap-2">
            <Tag className="h-4 w-4 text-slate-400" />
            <select
              value={discountMode}
              onChange={(e) => setDiscountMode(e.target.value)}
              className="admin-select h-9 rounded-lg border border-slate-700 bg-slate-900 pl-2.5 text-xs text-slate-200"
            >
              <option value="PERCENTAGE">Disc %</option>
              <option value="FIXED">Disc {currencySymbol}</option>
            </select>
            <input
              type="number"
              min="0"
              value={discountInput}
              onChange={(e) => setDiscountInput(e.target.value)}
              placeholder="0"
              className="font-mono-num h-9 w-20 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs text-white"
            />
            <button
              type="button"
              onClick={handleApplyDiscount}
              className="h-9 rounded-lg bg-slate-800 px-3 text-xs font-semibold text-indigo-300 hover:bg-slate-700"
            >
              Apply
            </button>
          </div>

          {/* Totals Summary */}
          <div className="space-y-1 border-y border-slate-800 py-2.5 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal</span>
              <span className="font-mono-num">{currencySymbol} {totals.subtotal.toLocaleString()}</span>
            </div>
            {taxEnabled && totals.taxPct > 0 && (
              <div className="flex justify-between text-slate-400">
                <span>
                  Tax ({totals.taxPct}%{" "}
                  {activeCart.paymentMethod === "CASH"
                    ? "Cash"
                    : activeCart.paymentMethod === "CARD"
                      ? "Card"
                      : "Transfer"}
                  )
                </span>
                <span className="font-mono-num">
                  {currencySymbol} {totals.taxTotal.toLocaleString()}
                </span>
              </div>
            )}
            {totals.discountAmount > 0 && (
              <div className="flex justify-between text-rose-400">
                <span>Discount</span>
                <span className="font-mono-num">
                  -{currencySymbol} {totals.discountAmount.toLocaleString()}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-1 text-base font-extrabold text-white">
              <span>TOTAL</span>
              <span className="font-mono-num text-emerald-400">
                {currencySymbol} {totals.grandTotal.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Payment Method Toggles */}
          <div className="my-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {[
              { id: "CASH", label: "Cash", icon: Banknote },
              { id: "CARD", label: "Card", icon: CreditCard },
              { id: "BANK_TRANSFER", label: "Transfer", icon: Building2 },
            ].map((pm) => {
              const Icon = pm.icon;
              const active = activeCart.paymentMethod === pm.id;
              return (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() =>
                    dispatch(setOrderMeta({ paymentMethod: pm.id }))
                  }
                  className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition ${
                    active
                      ? "border-indigo-500 bg-indigo-600/20 text-indigo-300"
                      : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {pm.label}
                </button>
              );
            })}
          </div>

          {error && (
            <div className="mb-2 flex items-center gap-1.5 rounded-lg bg-rose-500/15 px-3 py-2 text-xs text-rose-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => {
                if (activeCart.items.length > 0) {
                  dispatch(holdCurrentBill());
                  toast.info("Bill held");
                }
              }}
              className="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 text-xs font-bold text-slate-200 hover:bg-slate-700"
            >
              <PauseCircle className="h-4 w-4 text-amber-400" />
              Hold (F2)
            </button>
            <button
              type="button"
              disabled={submitting || !activeCart.items.length}
              onClick={handlePayAndPrint}
              className="flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-extrabold text-white shadow-lg shadow-emerald-900/40 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2"
            >
              {submitting ? (
                "Processing..."
              ) : (
                <>
                  <Printer className="h-4 w-4" />
                  PAY & PRINT (F12)
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Line Item Edit / Prescription Modal */}
      {editingLine && (
        <LineItemEditModal
          lineItem={editingLine}
          onClose={() => setEditingLine(null)}
          onSave={(updates) => {
            dispatch(
              updateItemPriceOrNote({ lineId: editingLine.lineId, ...updates }),
            );
            setEditingLine(null);
            toast.success("Line item updated");
          }}
        />
      )}

      {/* Add-on Options Picker Modal */}
      {modifierProduct && (
        <ModifierPickerModal
          product={modifierProduct}
          onClose={() => setModifierProduct(null)}
          onConfirm={(selectedModifiers, note) => {
            dispatch(
              addItemToBill({
                product: modifierProduct,
                modifiers: selectedModifiers,
                note,
              }),
            );
            setModifierProduct(null);
          }}
        />
      )}
    </div>
  );
}
