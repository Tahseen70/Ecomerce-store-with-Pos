import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Settings as SettingsIcon, Globe, Save, Radio } from "lucide-react";
import { fetchSettings, updateSettings } from "../features/settingsSlice";

export default function Settings() {
  const dispatch = useDispatch();
  const settings = useSelector((state) => state.settings);
  const { role } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    storeName: settings.storeName,
    tagline: settings.tagline,
    storeAddress: settings.storeAddress,
    storePhone: settings.storePhone,
    whatsappNumber: settings.whatsappNumber,
    taxId: settings.taxId,
    currencyCode: settings.currencyCode,
    currencySymbol: settings.currencySymbol,
    googleMapsUrl: settings.googleMapsUrl || "https://share.google/aN9InOIrQag2I2APf",
    googleRating: settings.googleRating || "",
    googleReviewCount: settings.googleReviewCount || "",
  });

  useEffect(() => {
    dispatch(fetchSettings());
  }, [dispatch]);

  useEffect(() => {
    setForm({
      storeName: settings.storeName || "Concept Eyewear",
      tagline: settings.tagline || "",
      storeAddress: settings.storeAddress || "",
      storePhone: settings.storePhone || "",
      whatsappNumber: settings.whatsappNumber || "",
      taxId: settings.taxId || "",
      currencyCode: settings.currencyCode || "PKR",
      currencySymbol: settings.currencySymbol || "Rs.",
      googleMapsUrl: settings.googleMapsUrl || "https://share.google/aN9InOIrQag2I2APf",
      googleRating: settings.googleRating || "",
      googleReviewCount: settings.googleReviewCount || "",
    });
  }, [
    settings.storeName,
    settings.tagline,
    settings.storeAddress,
    settings.storePhone,
    settings.whatsappNumber,
    settings.taxId,
    settings.currencyCode,
    settings.currencySymbol,
    settings.googleMapsUrl,
    settings.googleRating,
    settings.googleReviewCount,
  ]);

  const handleCurrencyChange = (code) => {
    const match = settings.supportedCurrencies.find(
      (c) => c.currencyCode === code,
    );
    setForm((prev) => ({
      ...prev,
      currencyCode: code,
      currencySymbol: match ? match.currencySymbol : prev.currencySymbol,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(updateSettings(form));
    if (updateSettings.fulfilled.match(res)) {
      toast.success(
        `Store settings saved & synced (${res.payload.currencyCode} / ${res.payload.currencySymbol})`,
      );
    } else {
      toast.error(res.payload || "Failed to save settings");
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-white">
            <SettingsIcon className="h-5 w-5 text-indigo-400" />
            Store & Currency Settings
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
            <Radio className="h-3.5 w-3.5 text-emerald-400" />
            Changes sync live to POS receipts and the Concept Eyewear storefront
          </p>
        </div>
        <span className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-300">
          Active: {settings.currencyCode} ({settings.currencySymbol})
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900 p-6"
      >
        {/* Currency & Region Selector */}
        <div className="rounded-2xl border border-indigo-500/30 bg-slate-950/70 p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-indigo-300">
            <Globe className="h-4 w-4" />
            Currency & Localization
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Store Currency
              </label>
              <select
                value={form.currencyCode}
                onChange={(e) => handleCurrencyChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm font-semibold text-white focus:border-indigo-500 focus:outline-none"
              >
                {settings.supportedCurrencies.map((c) => (
                  <option key={c.currencyCode} value={c.currencyCode}>
                    {c.currencyCode} ({c.currencySymbol}) — {c.countryName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Display Symbol
              </label>
              <input
                type="text"
                value={form.currencySymbol}
                onChange={(e) =>
                  setForm({ ...form, currencySymbol: e.target.value })
                }
                className="font-mono-num h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm font-bold text-white"
              />
            </div>
          </div>
        </div>

        {/* Store Identity */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
              Store Name
            </label>
            <input
              required
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
              Tagline
            </label>
            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
              Branch Address
            </label>
            <input
              value={form.storeAddress}
              onChange={(e) =>
                setForm({ ...form, storeAddress: e.target.value })
              }
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
              UAN / Phone
            </label>
            <input
              value={form.storePhone}
              onChange={(e) => setForm({ ...form, storePhone: e.target.value })}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
              WhatsApp Number
            </label>
            <input
              value={form.whatsappNumber}
              onChange={(e) =>
                setForm({ ...form, whatsappNumber: e.target.value })
              }
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
              Tax / NTN Registration
            </label>
            <input
              value={form.taxId}
              onChange={(e) => setForm({ ...form, taxId: e.target.value })}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
              Google Maps / Reviews URL
            </label>
            <input
              value={form.googleMapsUrl}
              onChange={(e) =>
                setForm({ ...form, googleMapsUrl: e.target.value })
              }
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
              Google Rating (e.g. 4.9)
            </label>
            <input
              placeholder="e.g. 4.9"
              value={form.googleRating}
              onChange={(e) =>
                setForm({ ...form, googleRating: e.target.value })
              }
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
              Google Review Count (e.g. 128)
            </label>
            <input
              placeholder="e.g. 128"
              value={form.googleReviewCount}
              onChange={(e) =>
                setForm({ ...form, googleReviewCount: e.target.value })
              }
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-800 pt-4">
          <button
            type="submit"
            disabled={
              settings.saving || !["SUPER_ADMIN", "MANAGER"].includes(role)
            }
            className="flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-6 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {settings.saving ? "Saving..." : "Save & Sync Currency"}
          </button>
        </div>
      </form>
    </div>
  );
}
