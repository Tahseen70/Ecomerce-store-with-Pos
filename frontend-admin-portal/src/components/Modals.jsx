import React, { useState } from "react";
import { X, Save, Percent, DollarSign } from "lucide-react";

export function LineItemEditModal({ lineItem, onClose, onSave }) {
  const [unitPrice, setUnitPrice] = useState(lineItem.unitPrice);
  const [note, setNote] = useState(lineItem.note || "");
  const [attachRx, setAttachRx] = useState(Boolean(lineItem.prescriptionData));
  const [rx, setRx] = useState(
    lineItem.prescriptionData || {
      odSphere: 0,
      odCyl: 0,
      odAxis: 90,
      osSphere: 0,
      osCyl: 0,
      osAxis: 90,
      pd: 63,
    },
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      unitPrice: Number(unitPrice),
      note,
      prescriptionData: attachRx ? rx : null,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">
            Edit Line Item: {lineItem.name}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">
              Unit Price Override (Rs.)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              className="font-mono-num h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">
              Line Note (Prep instructions, frame fit, or lab note)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Extra hot oat milk / Nose pad adjustment"
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>

          {lineItem.domainType === "OPTICAL" && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <label className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                <input
                  type="checkbox"
                  checked={attachRx}
                  onChange={(e) => setAttachRx(e.target.checked)}
                />
                Attach Optical Prescription (OD / OS / PD)
              </label>

              {attachRx && (
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                  <div>
                    <span className="text-[10px] text-slate-400">OD SPH</span>
                    <input
                      type="number"
                      step="0.25"
                      min="-20"
                      max="20"
                      value={rx.odSphere}
                      onChange={(e) =>
                        setRx({ ...rx, odSphere: Number(e.target.value) })
                      }
                      className="h-9 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">OD CYL</span>
                    <input
                      type="number"
                      step="0.25"
                      min="-6"
                      max="6"
                      value={rx.odCyl}
                      onChange={(e) =>
                        setRx({ ...rx, odCyl: Number(e.target.value) })
                      }
                      className="h-9 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">OD AXIS</span>
                    <input
                      type="number"
                      min="1"
                      max="180"
                      value={rx.odAxis}
                      onChange={(e) =>
                        setRx({ ...rx, odAxis: Number(e.target.value) })
                      }
                      className="h-9 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">PD (mm)</span>
                    <input
                      type="number"
                      min="50"
                      max="80"
                      value={rx.pd}
                      onChange={(e) =>
                        setRx({ ...rx, pd: Number(e.target.value) })
                      }
                      className="h-9 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">OS SPH</span>
                    <input
                      type="number"
                      step="0.25"
                      min="-20"
                      max="20"
                      value={rx.osSphere}
                      onChange={(e) =>
                        setRx({ ...rx, osSphere: Number(e.target.value) })
                      }
                      className="h-9 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">OS CYL</span>
                    <input
                      type="number"
                      step="0.25"
                      min="-6"
                      max="6"
                      value={rx.osCyl}
                      onChange={(e) =>
                        setRx({ ...rx, osCyl: Number(e.target.value) })
                      }
                      className="h-9 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">OS AXIS</span>
                    <input
                      type="number"
                      min="1"
                      max="180"
                      value={rx.osAxis}
                      onChange={(e) =>
                        setRx({ ...rx, osAxis: Number(e.target.value) })
                      }
                      className="h-9 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 text-white"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
          >
            <Save className="h-4 w-4" />
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}

export function ModifierPickerModal({ product, onClose, onConfirm }) {
  const [selected, setSelected] = useState([]);
  const [note, setNote] = useState("");

  const toggleMod = (mod) => {
    setSelected((prev) =>
      prev.some((m) => m.name === mod.name)
        ? prev.filter((m) => m.name !== mod.name)
        : [...prev, mod],
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white">{product.name}</h3>
            <p className="text-xs text-slate-400">Select Café Modifiers</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-2">
          {(product.rmsSpecs?.modifiers || []).map((mod) => {
            const active = selected.some((m) => m.name === mod.name);
            return (
              <button
                key={mod.name}
                type="button"
                onClick={() => toggleMod(mod)}
                className={`flex h-12 w-full items-center justify-between rounded-xl border px-4 text-sm font-semibold transition ${
                  active
                    ? "border-amber-500 bg-amber-500/15 text-amber-200"
                    : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600"
                }`}
              >
                <span>{mod.name}</span>
                <span className="font-mono-num">
                  +Rs. {Number(mod.price || 0).toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Special prep note (optional)"
          className="mt-4 h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
        />

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-300"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(selected, note)}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
          >
            Add to Bill
          </button>
        </div>
      </div>
    </div>
  );
}

export function BulkPriceModal({ categories, onClose, onConfirm }) {
  const [categoryId, setCategoryId] = useState("ALL");
  const [adjustmentType, setAdjustmentType] = useState("PERCENTAGE");
  const [adjustmentValue, setAdjustmentValue] = useState("5");

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm({
      categoryId,
      adjustmentType,
      adjustmentValue: Number(adjustmentValue),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">
            Bulk Price Adjustment (Live Sync)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">
              Target Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAdjustmentType("PERCENTAGE")}
              className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold ${
                adjustmentType === "PERCENTAGE"
                  ? "border-indigo-500 bg-indigo-600/20 text-indigo-300"
                  : "border-slate-700 bg-slate-950 text-slate-400"
              }`}
            >
              <Percent className="h-4 w-4" />
              Percentage (%)
            </button>
            <button
              type="button"
              onClick={() => setAdjustmentType("FIXED")}
              className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold ${
                adjustmentType === "FIXED"
                  ? "border-indigo-500 bg-indigo-600/20 text-indigo-300"
                  : "border-slate-700 bg-slate-950 text-slate-400"
              }`}
            >
              <DollarSign className="h-4 w-4" />
              Fixed (Rs.)
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">
              Adjustment Value (use negative for discount)
            </label>
            <input
              type="number"
              step="0.01"
              value={adjustmentValue}
              onChange={(e) => setAdjustmentValue(e.target.value)}
              className="font-mono-num h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
          >
            Apply & Broadcast
          </button>
        </div>
      </form>
    </div>
  );
}

export function CategoryFormModal({ onClose, onSave }) {
  const [name, setName] = useState("");
  const [domainType, setDomainType] = useState("OPTICAL");
  const [taxPercentage, setTaxPercentage] = useState("10");
  const [description, setDescription] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      domainType,
      taxPercentage: Number(taxPercentage || 0),
      description: description.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">Create New Category</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">
              Category Name
            </label>
            <input
              required
              placeholder="e.g. Polarized Sunglasses, Reading Glasses"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">
                Domain Type
              </label>
              <select
                value={domainType}
                onChange={(e) => setDomainType(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
              >
                <option value="OPTICAL">OPTICAL</option>
                <option value="RMS">RMS (Café/Food)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">
                Tax (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={taxPercentage}
                onChange={(e) => setTaxPercentage(e.target.value)}
                className="font-mono-num h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">
              Description (Optional)
            </label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description..."
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
          >
            Create Category
          </button>
        </div>
      </form>
    </div>
  );
}

export function ProductFormModal({ categories, initialProduct, onClose, onSave }) {
  const isEdit = Boolean(initialProduct?._id);
  const [form, setForm] = useState({
    sku: initialProduct?.sku || "",
    name: initialProduct?.name || "",
    brand: initialProduct?.brand || "Concept Eyewear",
    domainType: initialProduct?.domainType || "OPTICAL",
    categoryId:
      initialProduct?.categoryId?._id ||
      initialProduct?.categoryId ||
      categories[0]?._id ||
      "",
    costPrice: initialProduct?.costPrice ?? 0,
    basePrice: initialProduct?.basePrice ?? 1500,
    salePrice: initialProduct?.salePrice ?? "",
    stockQuantity: initialProduct?.stockQuantity ?? 10,
    lowStockThreshold: initialProduct?.lowStockThreshold ?? 4,
    requiresPrescription: initialProduct?.requiresPrescription ?? true,
    frameShape: initialProduct?.opticalSpecs?.frameShape || "Round",
    material: initialProduct?.opticalSpecs?.material || "Titanium",
    imageUrl:
      initialProduct?.images?.[0] ||
      "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=900&q=80",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      sku: form.sku,
      name: form.name,
      brand: form.brand,
      domainType: form.domainType,
      categoryId: form.categoryId,
      costPrice: Number(form.costPrice || 0),
      purchaseUnitCost: Number(form.costPrice || 0),
      basePrice: Number(form.basePrice),
      salePrice: form.salePrice === "" ? null : Number(form.salePrice),
      stockQuantity: Number(form.stockQuantity),
      lowStockThreshold: Number(form.lowStockThreshold),
      requiresPrescription: form.requiresPrescription,
      images: [form.imageUrl],
      opticalSpecs:
        form.domainType === "OPTICAL"
          ? {
              frameShape: form.frameShape,
              material: form.material,
              rimType: "Full-Rim",
              frameWidth: "Medium",
            }
          : { frameShape: "N/A", material: "N/A", rimType: "N/A", frameWidth: "N/A" },
    };
    onSave(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">
            {isEdit ? "Edit Product & Sync" : "Create New Product"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-slate-400">SKU</label>
            <input
              required
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Domain</label>
            <select
              value={form.domainType}
              onChange={(e) => setForm({ ...form, domainType: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            >
              <option value="OPTICAL">OPTICAL</option>
              <option value="RMS">RMS (Café/Food)</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-slate-400">Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">Category</label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            >
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Brand</label>
            <input
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Cost Price (Rs.)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.costPrice}
              onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
              className="font-mono-num h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Base Price (Rs.)
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={form.basePrice}
              onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
              className="font-mono-num h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Sale Price (Rs. optional)
            </label>
            <input
              type="number"
              step="0.01"
              value={form.salePrice}
              onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
              className="font-mono-num h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Stock Quantity
            </label>
            <input
              type="number"
              required
              value={form.stockQuantity}
              onChange={(e) =>
                setForm({ ...form, stockQuantity: e.target.value })
              }
              className="font-mono-num h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">
              Low Stock Threshold
            </label>
            <input
              type="number"
              value={form.lowStockThreshold}
              onChange={(e) =>
                setForm({ ...form, lowStockThreshold: e.target.value })
              }
              className="font-mono-num h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>

          {form.domainType === "OPTICAL" && (
            <>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Frame Shape
                </label>
                <select
                  value={form.frameShape}
                  onChange={(e) =>
                    setForm({ ...form, frameShape: e.target.value })
                  }
                  className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                >
                  {["Round", "Rectangle", "Aviator", "Cat-Eye", "Geometric", "N/A"].map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ),
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Material
                </label>
                <select
                  value={form.material}
                  onChange={(e) =>
                    setForm({ ...form, material: e.target.value })
                  }
                  className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                >
                  {["Titanium", "Acetate", "Metal", "Bio-Nylon", "N/A"].map(
                    (m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </>
          )}

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-slate-400">
              Product Image URL
            </label>
            <input
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
          >
            {isEdit ? "Save & Broadcast" : "Create Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
