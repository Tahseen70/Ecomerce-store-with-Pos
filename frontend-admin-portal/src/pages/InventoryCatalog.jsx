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
  const [editingProduct, setEditingProduct] = useState(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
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
                className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 text-xs font-bold text-cyan-300 hover:border-cyan-500"
              >
                <FolderPlus className="h-4 w-4" />
                Add Category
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
                {d === "ALL" ? "All Domains" : d === "RMS" ? "Café / RMS" : "Optical"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 rounded-xl border border-slate-800 bg-slate-950 px-3 text-xs font-semibold text-slate-200"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="h-10 rounded-xl border border-slate-800 bg-slate-950 px-3 text-xs font-semibold text-slate-200"
          >
            <option value="ALL">All Brands</option>
            {brandOptions.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={shapeFilter}
            onChange={(e) => setShapeFilter(e.target.value)}
            className="h-10 rounded-xl border border-slate-800 bg-slate-950 px-3 text-xs font-semibold text-slate-200"
          >
            <option value="ALL">All Frame Shapes</option>
            {shapeOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={materialFilter}
            onChange={(e) => setMaterialFilter(e.target.value)}
            className="h-10 rounded-xl border border-slate-800 bg-slate-950 px-3 text-xs font-semibold text-slate-200"
          >
            <option value="ALL">All Materials</option>
            {materialOptions.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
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
                    {prod.domainType}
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
                          {prod.domainType}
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
                              onClick={async () => {
                                await dispatch(deleteProduct(prod._id));
                                toast.info("Product removed");
                              }}
                              className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/30"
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
    </div>
  );
}
