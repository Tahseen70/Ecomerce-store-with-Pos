import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  X,
  Save,
  Percent,
  DollarSign,
  Upload,
  Loader2,
  Trash2,
  ImagePlus,
  Plus,
} from "lucide-react";
import api from "../services/api";
import CustomSelect from "./CustomSelect";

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
            <p className="text-xs text-slate-400">Select Add-on Options</p>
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
            <CustomSelect
              value={categoryId}
              onChange={(val) => setCategoryId(val)}
              ariaLabel="Target Category"
              triggerClassName="h-11 rounded-xl px-3 text-sm"
              options={[
                { value: "ALL", label: "All Categories" },
                ...categories.map((c) => ({ value: c._id, label: c.name })),
              ]}
            />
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

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-400">
              Domain Type
            </label>
            <CustomSelect
              value={domainType}
              onChange={(val) => setDomainType(val)}
              ariaLabel="Domain Type"
              searchable={false}
              triggerClassName="h-10 rounded-xl px-3 text-sm"
              options={[
                { value: "OPTICAL", label: "Optical (Frames & Lenses)" },
                { value: "RMS", label: "Accessories" },
              ]}
            />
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
    rimType: initialProduct?.opticalSpecs?.rimType || "Full-Rim",
    images: Array.isArray(initialProduct?.images) && initialProduct.images.length > 0
      ? initialProduct.images.filter(Boolean)
      : [],
    imageUrl: "",
    colorVariants: Array.isArray(initialProduct?.colorVariants)
      ? initialProduct.colorVariants.map((v) => ({
          colorName: v.colorName || "",
          colorHex: v.colorHex || "#1A1A1A",
          imageFront: v.imageFront || "",
          imageSide: v.imageSide || "",
          skuSuffix: v.skuSuffix || "",
          stockQuantity:
            v.stockQuantity !== null && v.stockQuantity !== undefined
              ? String(v.stockQuantity)
              : "",
          priceOverride:
            v.priceOverride !== null && v.priceOverride !== undefined
              ? String(v.priceOverride)
              : "",
        }))
      : [],
  });
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [variantUploadingKey, setVariantUploadingKey] = useState(null);
  const [attrOptions, setAttrOptions] = useState({
    brand: ["Concept Eyewear"],
    frameShape: ["Round", "Rectangle", "Aviator", "Cat-Eye", "Geometric", "Square", "Oval", "N/A"],
    material: ["Titanium", "Acetate", "Metal", "Bio-Nylon", "Mixed", "N/A"],
  });
  const fileInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    api
      .get("/products/attributes")
      .then(({ data }) => {
        if (!active) return;
        const merge = (defaults, list) =>
          [...new Set([...defaults, ...(list || []).map((x) => x.value)])];
        setAttrOptions({
          brand: merge(["Concept Eyewear"], data.brand),
          frameShape: merge(
            ["Round", "Rectangle", "Aviator", "Cat-Eye", "Geometric", "Square", "Oval", "N/A"],
            data.frameShape,
          ),
          material: merge(
            ["Titanium", "Acetate", "Metal", "Bio-Nylon", "Mixed", "N/A"],
            data.material,
          ),
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) =>
      f.type?.startsWith("image/"),
    );
    if (!files.length) {
      toast.error("Please select or drop valid image files (PNG, JPG, WebP)");
      return;
    }

    const oversized = files.find((f) => f.size > 10 * 1024 * 1024);
    if (oversized) {
      toast.error(`"${oversized.name}" exceeds the 10 MB limit`);
      return;
    }

    try {
      setUploading(true);
      const uploadedUrls = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append("image", file);
        const { data } = await api.post("/products/upload-image", fd);
        if (data?.url) uploadedUrls.push(data.url);
      }
      if (uploadedUrls.length > 0) {
        setForm((prev) => ({
          ...prev,
          images: [...prev.images, ...uploadedUrls],
        }));
        toast.success(
          `${uploadedUrls.length} image${uploadedUrls.length > 1 ? "s" : ""} uploaded to Cloudinary!`,
        );
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Image upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    if (e.dataTransfer?.files?.length) {
      uploadFiles(e.dataTransfer.files);
    }
  };

  const handleAddUrl = () => {
    const url = form.imageUrl.trim();
    if (!url) return;
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, url],
      imageUrl: "",
    }));
  };

  const handleRemoveImage = (idx) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const handleAddVariant = () => {
    setForm((prev) => ({
      ...prev,
      colorVariants: [
        ...prev.colorVariants,
        {
          colorName: "",
          colorHex: "#1A1A1A",
          imageFront: "",
          imageSide: "",
          skuSuffix: "",
          stockQuantity: "",
          priceOverride: "",
        },
      ],
    }));
  };

  const handleUpdateVariant = (idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      colorVariants: prev.colorVariants.map((v, i) =>
        i === idx ? { ...v, [field]: value } : v,
      ),
    }));
  };

  const handleRemoveVariant = (idx) => {
    setForm((prev) => ({
      ...prev,
      colorVariants: prev.colorVariants.filter((_, i) => i !== idx),
    }));
  };

  const uploadVariantImage = async (idx, field, file) => {
    if (!file || !file.type?.startsWith("image/")) {
      toast.error("Please select a valid image file (PNG, JPG, WebP)");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error(`"${file.name}" exceeds the 10 MB limit`);
      return;
    }
    const key = `${idx}-${field}`;
    try {
      setVariantUploadingKey(key);
      const fd = new FormData();
      fd.append("image", file);
      const { data } = await api.post("/products/upload-image", fd);
      if (data?.url) {
        handleUpdateVariant(idx, field, data.url);
        toast.success("Variant image uploaded to Cloudinary!");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Variant image upload failed");
    } finally {
      setVariantUploadingKey(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const pendingUrl = form.imageUrl.trim();
    const finalImages = [
      ...form.images,
      ...(pendingUrl ? [pendingUrl] : []),
    ].filter(Boolean);

    const cleanedVariants = (form.colorVariants || [])
      .map((v) => ({
        colorName: String(v.colorName || "").trim(),
        colorHex: v.colorHex || "#1A1A1A",
        imageFront: String(v.imageFront || "").trim(),
        imageSide: String(v.imageSide || "").trim(),
        skuSuffix: String(v.skuSuffix || "").trim(),
        stockQuantity:
          v.stockQuantity !== "" && v.stockQuantity !== null && v.stockQuantity !== undefined
            ? Math.max(0, Number(v.stockQuantity))
            : null,
        priceOverride:
          v.priceOverride !== "" && v.priceOverride !== null && v.priceOverride !== undefined
            ? Math.max(0, Number(v.priceOverride))
            : null,
      }))
      .filter((v) => v.colorName);

    const hasPerVariantStock = cleanedVariants.some((v) => v.stockQuantity !== null);
    const totalStock = hasPerVariantStock
      ? cleanedVariants.reduce((sum, v) => sum + Number(v.stockQuantity || 0), 0)
      : Number(form.stockQuantity);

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
      stockQuantity: totalStock,
      lowStockThreshold: Number(form.lowStockThreshold),
      requiresPrescription: form.requiresPrescription,
      images: finalImages,
      colorVariants: cleanedVariants,
      opticalSpecs:
        form.domainType === "OPTICAL"
          ? {
              frameShape: form.frameShape,
              material: form.material,
              rimType: form.rimType,
              frameWidth: initialProduct?.opticalSpecs?.frameWidth || "Medium",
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
            <CustomSelect
              value={form.domainType}
              onChange={(val) => setForm({ ...form, domainType: val })}
              ariaLabel="Product Domain"
              searchable={false}
              triggerClassName="h-10 rounded-xl px-3 text-sm"
              options={[
                { value: "OPTICAL", label: "Optical (Frames & Lenses)" },
                { value: "RMS", label: "Accessories" },
              ]}
            />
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
            <CustomSelect
              value={form.categoryId}
              onChange={(val) => setForm({ ...form, categoryId: val })}
              ariaLabel="Product Category"
              triggerClassName="h-10 rounded-xl px-3 text-sm"
              options={categories.map((c) => ({ value: c._id, label: c.name }))}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Brand</label>
            <CustomSelect
              value={form.brand}
              onChange={(val) => setForm({ ...form, brand: val })}
              ariaLabel="Brand"
              allowCreate
              searchPlaceholder="Search or type a new brand..."
              triggerClassName="h-10 rounded-xl px-3 text-sm"
              options={attrOptions.brand.map((b) => ({ value: b, label: b }))}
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
                <CustomSelect
                  value={form.frameShape}
                  onChange={(val) => setForm({ ...form, frameShape: val })}
                  ariaLabel="Frame Shape"
                  allowCreate
                  searchPlaceholder="Search or type a new shape..."
                  triggerClassName="h-10 rounded-xl px-3 text-sm"
                  options={attrOptions.frameShape.map((s) => ({
                    value: s,
                    label: s,
                  }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Material
                </label>
                <CustomSelect
                  value={form.material}
                  onChange={(val) => setForm({ ...form, material: val })}
                  ariaLabel="Material"
                  allowCreate
                  searchPlaceholder="Search or type a new material..."
                  triggerClassName="h-10 rounded-xl px-3 text-sm"
                  options={attrOptions.material.map((m) => ({
                    value: m,
                    label: m,
                  }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Rim Type (Rim Architecture)
                </label>
                <CustomSelect
                  value={form.rimType}
                  onChange={(val) => setForm({ ...form, rimType: val })}
                  ariaLabel="Rim Type"
                  searchable={false}
                  triggerClassName="h-10 rounded-xl px-3 text-sm"
                  options={["Full-Rim", "Half-Rim", "Rimless", "N/A"].map(
                    (r) => ({ value: r, label: r }),
                  )}
                />
              </div>
            </>
          )}

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs text-slate-400">
              Product Images (Cloudinary Upload)
            </label>

            {/* Drag & Drop / Click Upload Zone */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => !uploading && fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && !uploading) {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!dragging) setDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setDragging(false);
              }}
              onDrop={handleDrop}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
                dragging
                  ? "border-indigo-400 bg-indigo-500/15"
                  : "border-slate-700 bg-slate-950/70 hover:border-indigo-500/70 hover:bg-slate-950"
              } ${uploading ? "pointer-events-none opacity-70" : ""}`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => uploadFiles(e.target.files)}
                className="hidden"
              />
              {uploading ? (
                <>
                  <Loader2 className="mb-2 h-7 w-7 animate-spin text-indigo-400" />
                  <p className="text-xs font-semibold text-indigo-300">
                    Uploading to Cloudinary...
                  </p>
                </>
              ) : (
                <>
                  <Upload className="mb-2 h-7 w-7 text-indigo-400" />
                  <p className="text-xs font-semibold text-slate-200">
                    Drag &amp; drop product images here, or{" "}
                    <span className="text-indigo-400 underline">browse files</span>
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    PNG, JPG, WebP up to 10 MB • Multiple images supported
                  </p>
                </>
              )}
            </div>

            {/* Uploaded Image Previews */}
            {form.images.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2.5">
                {form.images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="group relative h-20 w-20 overflow-hidden rounded-xl border border-slate-700 bg-slate-950"
                  >
                    <img
                      src={url}
                      alt={`Product ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute bottom-0 left-0 right-0 bg-indigo-600/90 py-0.5 text-center text-[9px] font-bold text-white uppercase">
                        Primary
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      title="Remove image"
                      className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-lg bg-black/75 text-rose-300 opacity-90 transition hover:bg-rose-600 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Optional URL paste input */}
            <div className="mt-3 flex gap-2">
              <input
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddUrl();
                  }
                }}
                placeholder="Or paste an image URL (https://...)"
                className="h-9 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={handleAddUrl}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 text-xs font-semibold text-slate-200 hover:border-indigo-500"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>

          {/* Color Variants Section */}
          <div className="col-span-2 border-t border-slate-800 pt-4">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Color Variants (Optional)
                </label>
                <p className="text-[11px] text-slate-500">
                  Add color swatches with front and side hover images for the customer store.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddVariant}
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-2.5 text-xs font-bold text-indigo-300 transition hover:bg-indigo-600 hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Color
              </button>
            </div>

            {form.colorVariants.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 px-4 py-3 text-center text-[11px] text-slate-500">
                No color variants added. Product cards will use the general images above.
              </div>
            ) : (
              <div className="space-y-3">
                {form.colorVariants.map((variant, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-700 bg-slate-950/70 p-3"
                  >
                    <div className="mb-2.5 flex flex-wrap items-center gap-2">
                      <input
                        type="color"
                        value={variant.colorHex || "#1A1A1A"}
                        onChange={(e) =>
                          handleUpdateVariant(idx, "colorHex", e.target.value)
                        }
                        title="Swatch color"
                        className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-slate-700 bg-slate-900 p-0.5"
                      />
                      <input
                        value={variant.colorName}
                        onChange={(e) =>
                          handleUpdateVariant(idx, "colorName", e.target.value)
                        }
                        placeholder="Color name (e.g. Champagne Gold)"
                        className="h-9 min-w-[140px] flex-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs text-white placeholder:text-slate-500"
                      />
                      <input
                        value={variant.skuSuffix}
                        onChange={(e) =>
                          handleUpdateVariant(idx, "skuSuffix", e.target.value)
                        }
                        placeholder="SKU suffix"
                        className="font-mono-num h-9 w-24 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs text-white placeholder:text-slate-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveVariant(idx)}
                        title="Remove variant"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-300 transition hover:bg-rose-600 hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mb-2.5 grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="mb-1 block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                          Variant Stock Qty
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={variant.stockQuantity}
                          onChange={(e) =>
                            handleUpdateVariant(idx, "stockQuantity", e.target.value)
                          }
                          placeholder="Leave blank to share stock"
                          className="font-mono-num h-8 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs text-white placeholder:text-slate-500"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                          Price Override (Optional)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={variant.priceOverride}
                          onChange={(e) =>
                            handleUpdateVariant(idx, "priceOverride", e.target.value)
                          }
                          placeholder="Uses base/sale price"
                          className="font-mono-num h-8 w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs text-white placeholder:text-slate-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {[
                        { field: "imageFront", label: "Front Image" },
                        { field: "imageSide", label: "Side / Hover Image" },
                      ].map(({ field, label }) => {
                        const uploadKey = `${idx}-${field}`;
                        const isUploadingThis = variantUploadingKey === uploadKey;
                        const imgVal = variant[field] || "";
                        return (
                          <div
                            key={field}
                            className="rounded-lg border border-slate-800 bg-slate-900/70 p-2"
                          >
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                              <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                {label}
                              </span>
                              <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-200 hover:border-indigo-500">
                                {isUploadingThis ? (
                                  <Loader2 className="h-3 w-3 animate-spin text-indigo-400" />
                                ) : (
                                  <Upload className="h-3 w-3 text-indigo-400" />
                                )}
                                {isUploadingThis ? "Uploading..." : "Upload"}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  disabled={isUploadingThis}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) uploadVariantImage(idx, field, file);
                                    e.target.value = "";
                                  }}
                                />
                              </label>
                            </div>
                            <div className="flex items-center gap-2">
                              {imgVal ? (
                                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border border-slate-700 bg-slate-950">
                                  <img
                                    src={imgVal}
                                    alt={`${variant.colorName || "Variant"} ${label}`}
                                    className="h-full w-full object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateVariant(idx, field, "")}
                                    className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-bl bg-black/75 text-white hover:bg-rose-600"
                                    title="Clear image"
                                  >
                                    <X className="h-2.5 w-2.5" />
                                  </button>
                                </div>
                              ) : (
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-dashed border-slate-700 text-slate-600">
                                  <ImagePlus className="h-4 w-4" />
                                </div>
                              )}
                              <input
                                value={imgVal}
                                onChange={(e) =>
                                  handleUpdateVariant(idx, field, e.target.value)
                                }
                                placeholder="Paste image URL or upload"
                                className="h-8 min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-950 px-2 text-[11px] text-white placeholder:text-slate-500"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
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
            disabled={uploading || Boolean(variantUploadingKey)}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {isEdit ? "Save & Broadcast" : "Create Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
