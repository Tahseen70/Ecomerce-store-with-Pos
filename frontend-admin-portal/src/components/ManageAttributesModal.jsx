import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { X, Tags, Check, Trash2, Pencil, Loader2, Plus } from "lucide-react";
import api from "../services/api";
import CustomSelect from "./CustomSelect";

const TABS = [
  { id: "categories", label: "Categories" },
  { id: "brand", label: "Brands", singular: "Brand", placeholder: "e.g. Ray-Ban, Tom Ford, Oakley..." },
  { id: "frameShape", label: "Frame Shapes", singular: "Frame Shape", placeholder: "e.g. Browline, Wayfarer, Shield..." },
  { id: "material", label: "Materials", singular: "Material", placeholder: "e.g. TR-90, Carbon Fiber, Wood..." },
];

export default function ManageAttributesModal({
  categories = [],
  onClose,
  onUpdated,
}) {
  const [activeTab, setActiveTab] = useState("categories");
  const [savingKey, setSavingKey] = useState(null);
  const [loadingAttrs, setLoadingAttrs] = useState(false);

  const [attributeLists, setAttributeLists] = useState({
    brand: [],
    frameShape: [],
    material: [],
  });

  // Category edit drafts keyed by categoryId
  const [catDrafts, setCatDrafts] = useState({});
  // Quick add new category form
  const [newCat, setNewCat] = useState({
    name: "",
    domainType: "OPTICAL",
  });
  // Attribute rename drafts keyed by `${attribute}:${oldValue}`
  const [attrDrafts, setAttrDrafts] = useState({});
  // Quick add new attribute value
  const [newAttrVal, setNewAttrVal] = useState("");

  const loadAttributes = useCallback(async () => {
    try {
      setLoadingAttrs(true);
      const { data } = await api.get("/products/attributes");
      setAttributeLists({
        brand: data.brand || [],
        frameShape: data.frameShape || [],
        material: data.material || [],
      });
    } catch {
      // keep previous list on transient error
    } finally {
      setLoadingAttrs(false);
    }
  }, []);

  useEffect(() => {
    loadAttributes();
  }, [loadAttributes]);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    const name = newCat.name.trim();
    if (!name) {
      toast.error("Please enter a category name");
      return;
    }
    try {
      setSavingKey("add:cat");
      await api.post("/categories", {
        name,
        domainType: newCat.domainType,
      });
      toast.success(`Category "${name}" added!`);
      setNewCat({ name: "", domainType: "OPTICAL" });
      onUpdated?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add category");
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveCategory = async (cat) => {
    const draft = catDrafts[cat._id];
    const name = (draft?.name ?? cat.name).trim();
    const domainType = draft?.domainType ?? cat.domainType;

    if (!name) {
      toast.error("Category name cannot be empty");
      return;
    }

    try {
      setSavingKey(`cat:${cat._id}`);
      await api.patch(`/categories/${cat._id}`, {
        name,
        domainType,
      });
      toast.success(`Category "${name}" updated!`);
      setCatDrafts((prev) => {
        const copy = { ...prev };
        delete copy[cat._id];
        return copy;
      });
      onUpdated?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update category");
    } finally {
      setSavingKey(null);
    }
  };

  const handleDeleteCategory = async (cat) => {
    try {
      setSavingKey(`delcat:${cat._id}`);
      await api.delete(`/categories/${cat._id}`);
      toast.success(`Category "${cat.name}" deleted`);
      onUpdated?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete category");
    } finally {
      setSavingKey(null);
    }
  };

  const handleAddAttribute = async (e) => {
    e.preventDefault();
    const value = newAttrVal.trim();
    if (!value) {
      toast.error("Please enter a value");
      return;
    }
    try {
      setSavingKey(`add:${activeTab}`);
      const { data } = await api.post("/products/attributes", {
        attribute: activeTab,
        value,
      });
      toast.success(
        data.alreadyExisted
          ? `"${value}" already exists`
          : `Added "${value}"!`,
      );
      setNewAttrVal("");
      await loadAttributes();
      onUpdated?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add value");
    } finally {
      setSavingKey(null);
    }
  };

  const handleRenameAttribute = async (attribute, oldValue) => {
    const key = `${attribute}:${oldValue}`;
    const newValue = String(attrDrafts[key] ?? "").trim();
    if (!newValue || newValue === oldValue) {
      toast.info("Enter a new name to rename");
      return;
    }

    try {
      setSavingKey(key);
      const { data } = await api.post("/products/attributes/rename", {
        attribute,
        oldValue,
        newValue,
      });
      toast.success(
        `Renamed "${oldValue}" → "${newValue}" (${data.updatedCount} product${data.updatedCount === 1 ? "" : "s"} updated)`,
      );
      setAttrDrafts((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
      await loadAttributes();
      onUpdated?.();
    } catch (err) {
      toast.error(err.response?.data?.message || "Rename failed");
    } finally {
      setSavingKey(null);
    }
  };

  const handleDeleteAttribute = async (attribute, value) => {
    const key = `del:${attribute}:${value}`;
    try {
      setSavingKey(key);
      await api.delete("/products/attributes", {
        data: { attribute, value },
      });
      toast.success(`Removed "${value}"`);
      await loadAttributes();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove value");
    } finally {
      setSavingKey(null);
    }
  };

  const activeTabMeta = TABS.find((t) => t.id === activeTab);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="animate-dropdown-in flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-700/90 bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400 ring-1 ring-cyan-500/30">
              <Tags className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white">
                Manage Categories &amp; Attributes
              </h3>
              <p className="text-[11px] text-slate-400">
                Add, rename, or remove categories, brands, frame shapes, and
                materials
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-slate-800 bg-slate-950/60 px-5 py-2.5 sm:px-6">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                setNewAttrVal("");
              }}
              className={`shrink-0 cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeTab === t.id
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-5 sm:p-6">
          {activeTab === "categories" && (
            <>
              {/* Quick Add New Category */}
              <form
                onSubmit={handleAddCategory}
                className="flex flex-col gap-2 rounded-2xl border border-dashed border-cyan-500/40 bg-cyan-500/5 p-3.5 sm:flex-row sm:items-center"
              >
                <input
                  value={newCat.name}
                  onChange={(e) =>
                    setNewCat({ ...newCat, name: e.target.value })
                  }
                  placeholder="New category name (e.g. Kids Eyewear)..."
                  className="h-9 min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-white placeholder:text-slate-500"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <CustomSelect
                    value={newCat.domainType}
                    onChange={(val) =>
                      setNewCat({ ...newCat, domainType: val })
                    }
                    searchable={false}
                    ariaLabel="New Category Domain"
                    className="w-32"
                    triggerClassName="h-9 rounded-xl px-2.5 text-xs"
                    options={[
                      { value: "OPTICAL", label: "Optical" },
                      { value: "RMS", label: "Accessories" },
                    ]}
                  />
                  <button
                    type="submit"
                    disabled={savingKey === "add:cat"}
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-cyan-600 px-3.5 text-xs font-bold text-white transition hover:bg-cyan-500 disabled:opacity-50"
                  >
                    {savingKey === "add:cat" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                    Add
                  </button>
                </div>
              </form>

              {categories.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-500">
                  No categories found.
                </p>
              ) : (
                categories.map((cat) => {
                  const draft = catDrafts[cat._id] || {};
                  const nameVal = draft.name ?? cat.name;
                  const domainVal = draft.domainType ?? cat.domainType;
                  const isDirty =
                    draft.name !== undefined || draft.domainType !== undefined;
                  const isSaving = savingKey === `cat:${cat._id}`;
                  const isDeleting = savingKey === `delcat:${cat._id}`;

                  return (
                    <div
                      key={cat._id}
                      className="flex flex-col gap-2.5 rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 sm:flex-row sm:items-center"
                    >
                      <input
                        value={nameVal}
                        onChange={(e) =>
                          setCatDrafts((prev) => ({
                            ...prev,
                            [cat._id]: { ...prev[cat._id], name: e.target.value },
                          }))
                        }
                        placeholder="Category name"
                        className="h-9 min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-white"
                      />

                      <div className="flex flex-wrap items-center gap-2">
                        <CustomSelect
                          value={domainVal}
                          onChange={(val) =>
                            setCatDrafts((prev) => ({
                              ...prev,
                              [cat._id]: { ...prev[cat._id], domainType: val },
                            }))
                          }
                          searchable={false}
                          ariaLabel="Category Domain"
                          className="w-32"
                          triggerClassName="h-9 rounded-xl px-2.5 text-xs"
                          options={[
                            { value: "OPTICAL", label: "Optical" },
                            { value: "RMS", label: "Accessories" },
                          ]}
                        />

                        <button
                          type="button"
                          disabled={!isDirty || isSaving}
                          onClick={() => handleSaveCategory(cat)}
                          title="Save category"
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-emerald-600 text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          {isSaving ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Check className="h-4 w-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDeleteCategory(cat)}
                          title="Delete unused category"
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-rose-500/15 text-rose-400 transition hover:bg-rose-500/30 disabled:opacity-40"
                        >
                          {isDeleting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
              <p className="pt-1 text-[11px] text-slate-500">
                Tax is configured globally by payment type under{" "}
                <strong className="text-slate-300">Store &amp; Currency</strong>{" "}
                settings. Deleting is only allowed for categories with no
                products.
              </p>
            </>
          )}

          {activeTab !== "categories" && (
            <>
              {/* Quick Add New Brand / Shape / Material */}
              <form
                onSubmit={handleAddAttribute}
                className="flex flex-col gap-2 rounded-2xl border border-dashed border-cyan-500/40 bg-cyan-500/5 p-3.5 sm:flex-row sm:items-center"
              >
                <input
                  value={newAttrVal}
                  onChange={(e) => setNewAttrVal(e.target.value)}
                  placeholder={`New ${activeTabMeta?.singular?.toLowerCase()} (${activeTabMeta?.placeholder})`}
                  className="h-9 min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-white placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  disabled={savingKey === `add:${activeTab}`}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl bg-cyan-600 px-4 text-xs font-bold text-white transition hover:bg-cyan-500 disabled:opacity-50"
                >
                  {savingKey === `add:${activeTab}` ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  Add {activeTabMeta?.singular}
                </button>
              </form>

              {loadingAttrs && (attributeLists[activeTab] || []).length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-500">
                  Loading...
                </p>
              ) : (attributeLists[activeTab] || []).length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-500">
                  No values yet. Add one above!
                </p>
              ) : (
                (attributeLists[activeTab] || []).map(({ value, count }) => {
                  const key = `${activeTab}:${value}`;
                  const delKey = `del:${activeTab}:${value}`;
                  const draftVal = attrDrafts[key] ?? value;
                  const isDirty =
                    attrDrafts[key] !== undefined &&
                    attrDrafts[key].trim() !== "" &&
                    attrDrafts[key].trim() !== value;
                  const isSaving = savingKey === key;
                  const isDeleting = savingKey === delKey;

                  return (
                    <div
                      key={value}
                      className="flex flex-col gap-2.5 rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 items-center gap-2 sm:w-44">
                        <Pencil className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                        <span className="truncate text-xs font-bold text-slate-200">
                          {value}
                        </span>
                        <span className="shrink-0 rounded-md bg-slate-800 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-slate-400">
                          {count}
                        </span>
                      </div>

                      <div className="flex flex-1 items-center gap-2">
                        <input
                          value={draftVal}
                          onChange={(e) =>
                            setAttrDrafts((prev) => ({
                              ...prev,
                              [key]: e.target.value,
                            }))
                          }
                          placeholder={`Rename "${value}"...`}
                          className="h-9 min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs text-white"
                        />
                        <button
                          type="button"
                          disabled={!isDirty || isSaving}
                          onClick={() => handleRenameAttribute(activeTab, value)}
                          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 text-xs font-bold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          {isSaving ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                          Rename
                        </button>
                        {count === 0 && (
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() =>
                              handleDeleteAttribute(activeTab, value)
                            }
                            title="Delete unused value"
                            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-rose-500/15 text-rose-400 transition hover:bg-rose-500/30 disabled:opacity-40"
                          >
                            {isDeleting ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <p className="pt-1 text-[11px] text-slate-500">
                Renaming updates every matching product and syncs live to the
                storefront. Unused values (count 0) can be deleted.
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-800 bg-slate-950/60 px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="h-10 cursor-pointer rounded-xl border border-slate-700 bg-slate-900 px-5 text-xs font-bold text-slate-200 hover:border-slate-500"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
