import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Percent,
  Check,
  Radio,
  FolderPlus,
  Tags,
  AlertTriangle,
} from "lucide-react";
import {
  fetchProducts,
  createProduct,
  createCategory,
  updateProductPriceAndStock,
  bulkUpdatePrices,
  deleteProduct,
} from "../features/productAdminSlice";
import {
  BulkPriceModal,
  CategoryFormModal,
  ProductFormModal,
} from "../components/Modals";
import CustomSelect from "../components/CustomSelect";
import ManageAttributesModal from "../components/ManageAttributesModal";

export default function InventoryCatalog() {
  const dispatch = useDispatch();
  const { entities, ids, categories, loading, syncStatus } = useSelector(
    (state) => state.productAdmin,
  );
  const { role } = useSelector((state) => state.auth);
  const currencySymbol = useSelector(
    (state) => state.settings?.currencySymbol || "Rs.",
  );

  const [search, setSearch] = useState("");
  const [domainFilter, setDomainFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [brandFilter, setBrandFilter] = useState("ALL");
  const [shapeFilter, setShapeFilter] = useState("ALL");
  const [materialFilter, setMaterialFilter] = useState("ALL");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [manageAttrsOpen, setManageAttrsOpen] = useState(false);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [inlineDraft, setInlineDraft] = useState({});

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const allProducts = useMemo(
    () => ids.map((id) => entities[id]).filter(Boolean),
    [ids, entities],
  );

  const brandOptions = useMemo(
    () =>
      [...new Set(allProducts.map((p) => p.brand).filter(Boolean))].sort(),
    [allProducts],
  );
  const shapeOptions = useMemo(
    () =>
      [
        ...new Set(
          allProducts
            .map((p) => p.opticalSpecs?.frameShape)
            .filter((s) => s && s !== "N/A"),
        ),
      ].sort(),
    [allProducts],
  );
  const materialOptions = useMemo(
    () =>
      [
        ...new Set(
          allProducts
            .map((p) => p.opticalSpecs?.material)
            .filter((m) => m && m !== "N/A"),
        ),
      ].sort(),
    [allProducts],
  );

  const lowStockProducts = useMemo(
    () =>
      allProducts
        .filter(
          (p) =>
            Number(p.stockQuantity || 0) <= Number(p.lowStockThreshold ?? 5),
        )
        .sort(
          (a, b) => Number(a.stockQuantity || 0) - Number(b.stockQuantity || 0),
        ),
    [allProducts],
  );

  const products = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (domainFilter !== "ALL" && p.domainType !== domainFilter) return false;
      const catId = p.categoryId?._id || p.categoryId;
      if (categoryFilter !== "ALL" && catId !== categoryFilter) return false;
      if (brandFilter !== "ALL" && p.brand !== brandFilter) return false;
      if (shapeFilter !== "ALL" && p.opticalSpecs?.frameShape !== shapeFilter)
        return false;
      if (materialFilter !== "ALL" && p.opticalSpecs?.material !== materialFilter)
        return false;
      if (
        lowStockOnly &&
        Number(p.stockQuantity || 0) > Number(p.lowStockThreshold ?? 5)
      )
        return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.brand && p.brand.toLowerCase().includes(q))
      );
    });
  }, [
    allProducts,
    search,
    domainFilter,
    categoryFilter,
    brandFilter,
    shapeFilter,
    materialFilter,
    lowStockOnly,
  ]);

  const handleQuickSave = async (prod) => {
    const draft = inlineDraft[prod._id];
    if (!draft) return;
    const nextCost = Number(draft.costPrice ?? prod.costPrice ?? 0);
    const res = await dispatch(
      updateProductPriceAndStock({
        id: prod._id,
        updates: {
          costPrice: nextCost,
          purchaseUnitCost: nextCost,
          basePrice: Number(draft.basePrice ?? prod.basePrice),
          stockQuantity: Number(draft.stockQuantity ?? prod.stockQuantity),
        },
      }),
    );
    if (updateProductPriceAndStock.fulfilled.match(res)) {
      toast.success(`Synced ${prod.name} to all storefronts!`);
      setInlineDraft((prev) => {
        const copy = { ...prev };
        delete copy[prod._id];
        return copy;
      });
    } else {
      toast.error(res.payload || "Update failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div>
          <h1 className="text-xl font-extrabold text-white">
            Inventory & Dynamic Pricing
          </h1>
          <p className="flex items-center gap-2 text-xs text-slate-400">
            <Radio className="h-3.5 w-3.5 text-emerald-400" />
            Changes broadcast via Socket.io to Customer Storefront in &lt;500ms
            (Status: {syncStatus})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {["SUPER_ADMIN", "MANAGER"].includes(role) && (
            <>
              <button
                type="button"
                onClick={() => setCategoryModalOpen(true)}
                className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 text-xs font-bold text-cyan-300 transition hover:border-cyan-500"
              >
                <FolderPlus className="h-4 w-4" />
                Add Category
              </button>
              <button
                type="button"
                onClick={() => setManageAttrsOpen(true)}
                className="flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 text-xs font-bold text-emerald-300 transition hover:border-emerald-500"
              >
                <Tags className="h-4 w-4" />
                Manage Attributes
              </button>
              <button
                type="button"
                onClick={() => setBulkModalOpen(true)}
                className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 text-xs font-bold text-indigo-300 hover:border-indigo-500"
              >
                <Percent className="h-4 w-4" />
                Bulk Price Update
              </button>
              <button
                type="button"
                onClick={() => setCreateModalOpen(true)}
                className="flex h-10 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-500"
              >
                <Plus className="h-4 w-4" />
                Add Product
              </button>
            </>
          )}
        </div>
      </div>

      {/* Low Stock Watchlist */}
      {lowStockProducts.length > 0 && (
        <div className="rounded-2xl border border-amber-500/25 bg-gradient-to-br from-slate-900 to-amber-950/20 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              Low Stock Watchlist
              <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-mono-num text-[10px] font-bold text-amber-300">
                {lowStockProducts.length}
              </span>
            </h2>
            <button
              type="button"
              onClick={() => setLowStockOnly((v) => !v)}
              className={`h-8 cursor-pointer rounded-lg border px-3 text-xs font-bold transition ${
                lowStockOnly
                  ? "border-amber-400 bg-amber-500 text-slate-950"
                  : "border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
              }`}
            >
              {lowStockOnly ? "Showing Low Stock Only" : "Show Low Stock Only"}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {lowStockProducts.slice(0, 8).map((p) => {
              const threshold = Math.max(1, Number(p.lowStockThreshold || 5));
              const qty = Math.max(0, Number(p.stockQuantity || 0));
              const pct = Math.min(100, Math.round((qty / threshold) * 100));
              const isOut = qty === 0;
              return (
                <div
                  key={p._id}
                  className={`rounded-xl border p-3 text-xs ${
                    isOut
                      ? "border-rose-500/30 bg-rose-950/25"
                      : "border-amber-500/20 bg-slate-950/80"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-100">
                        {p.name}
                      </p>
                      <p className="mt-0.5 font-mono-num text-[10px] text-slate-400">
                        {p.sku} •{" "}
                        {p.domainType === "RMS" ? "ACCESSORIES" : "OPTICAL"}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg px-2 py-0.5 font-mono-num text-[10px] font-bold ${
                        isOut
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {isOut ? "OUT" : `${qty} left`}
                    </span>
                  </div>
                  <div className="mt-2 space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>Reorder level</span>
                      <span className="font-mono-num text-slate-300">
                        {qty} / {threshold}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          isOut ? "bg-rose-500" : "bg-amber-400"
                        }`}
                        style={{ width: `${Math.max(pct, isOut ? 0 : 6)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full flex-1 sm:min-w-[220px]">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by SKU, name, or brand..."
              className="h-10 w-full rounded-xl border border-slate-800 bg-slate-950 pr-4 pl-10 text-xs text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["ALL", "OPTICAL", "RMS"].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDomainFilter(d)}
                className={`h-10 rounded-xl px-3.5 text-xs font-bold transition ${
                  domainFilter === d
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                }`}
              >
                {d === "ALL" ? "All Types" : d === "RMS" ? "Accessories" : "Optical"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <CustomSelect
            value={categoryFilter}
            onChange={(val) => setCategoryFilter(val)}
            ariaLabel="Filter by category"
            triggerClassName="h-10 rounded-xl border-slate-800 px-3 text-xs"
            options={[
              { value: "ALL", label: "All Categories" },
              ...categories.map((c) => ({ value: c._id, label: c.name })),
            ]}
          />

          <CustomSelect
            value={brandFilter}
            onChange={(val) => setBrandFilter(val)}
            ariaLabel="Filter by brand"
            triggerClassName="h-10 rounded-xl border-slate-800 px-3 text-xs"
            options={[
              { value: "ALL", label: "All Brands" },
              ...brandOptions.map((b) => ({ value: b, label: b })),
            ]}
          />

          <CustomSelect
            value={shapeFilter}
            onChange={(val) => setShapeFilter(val)}
            ariaLabel="Filter by frame shape"
            triggerClassName="h-10 rounded-xl border-slate-800 px-3 text-xs"
            options={[
              { value: "ALL", label: "All Frame Shapes" },
              ...shapeOptions.map((s) => ({ value: s, label: s })),
            ]}
          />

          <CustomSelect
            value={materialFilter}
            onChange={(val) => setMaterialFilter(val)}
            ariaLabel="Filter by material"
            align="right"
            triggerClassName="h-10 rounded-xl border-slate-800 px-3 text-xs"
            options={[
              { value: "ALL", label: "All Materials" },
              ...materialOptions.map((m) => ({ value: m, label: m })),
            ]}
          />
        </div>
      </div>

      {/* Mobile Inventory Cards */}
      <div className="space-y-3 md:hidden">
        {loading && products.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-xs text-slate-400">
            Loading inventory...
          </div>
        ) : (
          products.map((prod) => {
            const draft = inlineDraft[prod._id] || {};
            const hasDraft = Boolean(inlineDraft[prod._id]);
            return (
              <div
                key={prod._id}
                className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">
                      {prod.name}
                    </p>
                    <p className="font-mono-num text-[11px] text-slate-400">
                      {prod.sku} • {prod.brand}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-bold ${
                      prod.domainType === "RMS"
                        ? "bg-amber-500/15 text-amber-300"
                        : "bg-sky-500/15 text-sky-300"
                    }`}
                  >
                    {prod.domainType === "RMS" ? "ACCESSORIES" : "OPTICAL"}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-400">
                      Cost ({currencySymbol})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={
                        draft.costPrice !== undefined
                          ? draft.costPrice
                          : (prod.costPrice ?? 0)
                      }
                      onChange={(e) =>
                        setInlineDraft((prev) => ({
                          ...prev,
                          [prod._id]: {
                            ...prev[prod._id],
                            costPrice: e.target.value,
                          },
                        }))
                      }
                      className="font-mono-num h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 text-xs font-bold text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-400">
                      Price ({currencySymbol})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={
                        draft.basePrice !== undefined
                          ? draft.basePrice
                          : prod.basePrice
                      }
                      onChange={(e) =>
                        setInlineDraft((prev) => ({
                          ...prev,
                          [prod._id]: {
                            ...prev[prod._id],
                            basePrice: e.target.value,
                          },
                        }))
                      }
                      className="font-mono-num h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 text-xs font-bold text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] text-slate-400">
                      Stock
                    </label>
                    <input
                      type="number"
                      value={
                        draft.stockQuantity !== undefined
                          ? draft.stockQuantity
                          : prod.stockQuantity
                      }
                      onChange={(e) =>
                        setInlineDraft((prev) => ({
                          ...prev,
                          [prod._id]: {
                            ...prev[prod._id],
                            stockQuantity: e.target.value,
                          },
                        }))
                      }
                      className="font-mono-num h-9 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 text-xs font-bold text-emerald-300"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5">
                  {hasDraft && (
                    <button
                      type="button"
                      onClick={() => handleQuickSave(prod)}
                      className="flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Sync
                    </button>
                  )}
                  {["SUPER_ADMIN", "MANAGER"].includes(role) && (
                    <button
                      type="button"
                      onClick={() => setEditingProduct(prod)}
                      className="flex h-8 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 text-xs text-slate-200"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Catalog Table (Desktop/Tablet) */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/70 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-3.5">SKU / Product</th>
                <th className="px-4 py-3.5">Domain</th>
                <th className="px-4 py-3.5">Cost ({currencySymbol})</th>
                <th className="px-4 py-3.5">Base Price ({currencySymbol})</th>
                <th className="px-4 py-3.5">Sale Price</th>
                <th className="px-4 py-3.5">Stock Qty</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {loading && products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">
                    Loading inventory...
                  </td>
                </tr>
              ) : (
                products.map((prod) => {
                  const draft = inlineDraft[prod._id] || {};
                  const hasDraft = Boolean(inlineDraft[prod._id]);
                  const isLow =
                    prod.stockQuantity <= (prod.lowStockThreshold || 5);

                  return (
                    <tr
                      key={prod._id}
                      className="transition hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3">
                        <p className="text-sm font-bold text-white">
                          {prod.name}
                        </p>
                        <p className="font-mono-num text-[11px] text-slate-400">
                          {prod.sku} • {prod.brand}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                            prod.domainType === "RMS"
                              ? "bg-amber-500/15 text-amber-300"
                              : "bg-sky-500/15 text-sky-300"
                          }`}
                        >
                          {prod.domainType === "RMS" ? "ACCESSORIES" : "OPTICAL"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={
                            draft.costPrice !== undefined
                              ? draft.costPrice
                              : (prod.costPrice ?? 0)
                          }
                          onChange={(e) =>
                            setInlineDraft((prev) => ({
                              ...prev,
                              [prod._id]: {
                                ...prev[prod._id],
                                costPrice: e.target.value,
                              },
                            }))
                          }
                          className="font-mono-num h-9 w-24 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs font-bold text-slate-200"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          step="0.01"
                          value={
                            draft.basePrice !== undefined
                              ? draft.basePrice
                              : prod.basePrice
                          }
                          onChange={(e) =>
                            setInlineDraft((prev) => ({
                              ...prev,
                              [prod._id]: {
                                ...prev[prod._id],
                                basePrice: e.target.value,
                              },
                            }))
                          }
                          className="font-mono-num h-9 w-24 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs font-bold text-white"
                        />
                      </td>
                      <td className="px-4 py-3 font-mono-num text-slate-300">
                        {prod.salePrice !== null && prod.salePrice !== undefined
                          ? `${currencySymbol} ${Number(prod.salePrice).toLocaleString()}`
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={
                              draft.stockQuantity !== undefined
                                ? draft.stockQuantity
                                : prod.stockQuantity
                            }
                            onChange={(e) =>
                              setInlineDraft((prev) => ({
                                ...prev,
                                [prod._id]: {
                                  ...prev[prod._id],
                                  stockQuantity: e.target.value,
                                },
                              }))
                            }
                            className={`font-mono-num h-9 w-20 rounded-lg border bg-slate-950 px-2.5 text-xs font-bold ${
                              isLow
                                ? "border-amber-500/50 text-amber-300"
                                : "border-slate-700 text-emerald-300"
                            }`}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {hasDraft && (
                            <button
                              type="button"
                              onClick={() => handleQuickSave(prod)}
                              className="flex h-9 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-500"
                            >
                              <Check className="h-3.5 w-3.5" />
                              Sync
                            </button>
                          )}
                          {["SUPER_ADMIN", "MANAGER"].includes(role) && (
                            <button
                              type="button"
                              onClick={() => setEditingProduct(prod)}
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white"
                              title="Edit Full Details"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                          )}
                          {role === "SUPER_ADMIN" && (
                            <button
                              type="button"
                              onClick={() => setDeletingProduct(prod)}
                              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-rose-500/15 text-rose-400 transition hover:bg-rose-500/30"
                              title="Delete Product"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {categoryModalOpen && (
        <CategoryFormModal
          onClose={() => setCategoryModalOpen(false)}
          onSave={async (payload) => {
            const res = await dispatch(createCategory(payload));
            if (createCategory.fulfilled.match(res)) {
              toast.success(`Category "${res.payload.name}" created!`);
              setCategoryModalOpen(false);
            } else {
              toast.error(res.payload || "Failed to create category");
            }
          }}
        />
      )}

      {createModalOpen && (
        <ProductFormModal
          categories={categories}
          onClose={() => setCreateModalOpen(false)}
          onSave={async (payload) => {
            const res = await dispatch(createProduct(payload));
            if (createProduct.fulfilled.match(res)) {
              toast.success("Product created & broadcasted!");
              setCreateModalOpen(false);
            } else {
              toast.error(res.payload || "Failed to create");
            }
          }}
        />
      )}

      {editingProduct && (
        <ProductFormModal
          categories={categories}
          initialProduct={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSave={async (payload) => {
            const res = await dispatch(
              updateProductPriceAndStock({
                id: editingProduct._id,
                updates: payload,
              }),
            );
            if (updateProductPriceAndStock.fulfilled.match(res)) {
              toast.success("Product updated & broadcasted!");
              setEditingProduct(null);
            } else {
              toast.error(res.payload || "Failed to update");
            }
          }}
        />
      )}

      {bulkModalOpen && (
        <BulkPriceModal
          categories={categories}
          onClose={() => setBulkModalOpen(false)}
          onConfirm={async (payload) => {
            const res = await dispatch(bulkUpdatePrices(payload));
            if (bulkUpdatePrices.fulfilled.match(res)) {
              toast.success(
                `Updated & synced ${res.payload.length} products!`,
              );
              setBulkModalOpen(false);
            } else {
              toast.error(res.payload || "Bulk update failed");
            }
          }}
        />
      )}

      {manageAttrsOpen && (
        <ManageAttributesModal
          categories={categories}
          products={allProducts}
          onClose={() => setManageAttrsOpen(false)}
          onUpdated={() => dispatch(fetchProducts())}
        />
      )}

      {/* Delete Product Confirmation Modal */}
      {deletingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="animate-dropdown-in w-full max-w-md rounded-2xl border border-slate-700/90 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30">
                <Trash2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-white">
                  Delete Product?
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Are you sure you want to permanently remove{" "}
                  <strong className="text-white">{deletingProduct.name}</strong>{" "}
                  <span className="font-mono-num text-slate-500">
                    ({deletingProduct.sku})
                  </span>
                  ? This will also delete its uploaded images from Cloudinary
                  and sync the removal to the storefront.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingProduct(null)}
                className="h-10 cursor-pointer rounded-xl border border-slate-700 bg-slate-950 px-4 text-xs font-bold text-slate-300 transition hover:border-slate-500 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={async () => {
                  try {
                    setIsDeleting(true);
                    const res = await dispatch(
                      deleteProduct(deletingProduct._id),
                    );
                    if (deleteProduct.fulfilled.match(res)) {
                      toast.success("Product and its images removed");
                      setDeletingProduct(null);
                    } else {
                      toast.error(res.payload || "Failed to delete product");
                    }
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                className="h-10 cursor-pointer rounded-xl bg-rose-600 px-5 text-xs font-bold text-white shadow-lg shadow-rose-600/25 transition hover:bg-rose-500 disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
