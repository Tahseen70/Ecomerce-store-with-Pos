import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  Settings as SettingsIcon,
  Globe,
  Save,
  Radio,
  Landmark,
  QrCode,
  Upload,
  Trash2,
} from "lucide-react";
import { fetchSettings, updateSettings } from "../features/settingsSlice";
import CustomSelect from "../components/CustomSelect";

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
    advancePaymentPercent: settings.advancePaymentPercent ?? 50,
    bankName: settings.bankName || "",
    bankAccountTitle: settings.bankAccountTitle || "",
    bankAccountNumber: settings.bankAccountNumber || "",
    bankIban: settings.bankIban || "",
    bankBranch: settings.bankBranch || "",
    bankQrImage: settings.bankQrImage || "",
    paymentInstructions: settings.paymentInstructions || "",
    taxEnabled: Boolean(settings.taxEnabled),
    taxCashPercent: settings.taxCashPercent ?? 0,
    taxCardPercent: settings.taxCardPercent ?? 0,
    taxTransferPercent: settings.taxTransferPercent ?? 0,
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
      advancePaymentPercent: settings.advancePaymentPercent ?? 50,
      bankName: settings.bankName || "",
      bankAccountTitle: settings.bankAccountTitle || "",
      bankAccountNumber: settings.bankAccountNumber || "",
      bankIban: settings.bankIban || "",
      bankBranch: settings.bankBranch || "",
      bankQrImage: settings.bankQrImage || "",
      paymentInstructions: settings.paymentInstructions || "",
      taxEnabled: Boolean(settings.taxEnabled),
      taxCashPercent: settings.taxCashPercent ?? 0,
      taxCardPercent: settings.taxCardPercent ?? 0,
      taxTransferPercent: settings.taxTransferPercent ?? 0,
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
    settings.advancePaymentPercent,
    settings.bankName,
    settings.bankAccountTitle,
    settings.bankAccountNumber,
    settings.bankIban,
    settings.bankBranch,
    settings.bankQrImage,
    settings.paymentInstructions,
    settings.taxEnabled,
    settings.taxCashPercent,
    settings.taxCardPercent,
    settings.taxTransferPercent,
  ]);

  const handleQrUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (PNG, JPG, WebP)");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("QR image must be smaller than 2 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, bankQrImage: String(reader.result || "") }));
      toast.success("QR image loaded — click Save to apply!");
    };
    reader.readAsDataURL(file);
  };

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
              <CustomSelect
                value={form.currencyCode}
                onChange={(val) => handleCurrencyChange(val)}
                ariaLabel="Store Currency"
                triggerClassName="h-11 rounded-xl px-3 text-sm"
                options={settings.supportedCurrencies.map((c) => ({
                  value: c.currencyCode,
                  label: `${c.currencyCode} (${c.currencySymbol}) — ${c.countryName}`,
                }))}
              />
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

        {/* Advance Payment & Bank Transfer Details */}
        <div className="rounded-2xl border border-amber-500/30 bg-slate-950/70 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-amber-300">
                <Landmark className="h-4 w-4" />
                Advance Payment &amp; Bank Details
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Shown in the customer checkout modal before they can submit an
                order. Set to 0% to disable upfront payment.
              </p>
            </div>
            <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono-num text-xs font-bold text-amber-300">
              {form.advancePaymentPercent}% Upfront
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Advance Payment Percentage (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="1"
                value={form.advancePaymentPercent}
                onChange={(e) =>
                  setForm({
                    ...form,
                    advancePaymentPercent: Math.min(
                      100,
                      Math.max(0, Number(e.target.value || 0)),
                    ),
                  })
                }
                className="font-mono-num h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm font-bold text-white focus:border-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Bank Name
              </label>
              <input
                placeholder="e.g. Meezan Bank / HBL / JazzCash"
                value={form.bankName}
                onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Account Title
              </label>
              <input
                placeholder="e.g. Concept Eye Wear"
                value={form.bankAccountTitle}
                onChange={(e) =>
                  setForm({ ...form, bankAccountTitle: e.target.value })
                }
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Account Number
              </label>
              <input
                placeholder="e.g. 01010101234567"
                value={form.bankAccountNumber}
                onChange={(e) =>
                  setForm({ ...form, bankAccountNumber: e.target.value })
                }
                className="font-mono-num h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                IBAN (Optional)
              </label>
              <input
                placeholder="e.g. PK00MEZN0001010101234567"
                value={form.bankIban}
                onChange={(e) => setForm({ ...form, bankIban: e.target.value })}
                className="font-mono-num h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Branch (Optional)
              </label>
              <input
                placeholder="e.g. F-7 Markaz, Islamabad"
                value={form.bankBranch}
                onChange={(e) =>
                  setForm({ ...form, bankBranch: e.target.value })
                }
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                Payment Instructions for Customers
              </label>
              <textarea
                rows={2}
                value={form.paymentInstructions}
                onChange={(e) =>
                  setForm({ ...form, paymentInstructions: e.target.value })
                }
                placeholder="e.g. Transfer the advance amount and mention your phone number as reference."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white"
              />
            </div>

            {/* Payment QR Code (Upload or URL) */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                <QrCode className="h-3.5 w-3.5 text-amber-400" />
                Payment QR Code (Raast / JazzCash / Easypaisa / Bank App)
              </label>
              <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4 sm:flex-row sm:items-center">
                {form.bankQrImage ? (
                  <div className="relative shrink-0">
                    <img
                      src={form.bankQrImage}
                      alt="Payment QR Preview"
                      className="h-28 w-28 rounded-xl border border-slate-700 bg-white object-contain p-1.5"
                    />
                  </div>
                ) : (
                  <div className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-950/60 text-center text-[10px] text-slate-500">
                    <QrCode className="mb-1 h-7 w-7 opacity-40" />
                    No QR Uploaded
                  </div>
                )}

                <div className="flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500/20 px-3.5 text-xs font-bold text-amber-300 ring-1 ring-amber-500/30 transition hover:bg-amber-500/30">
                      <Upload className="h-3.5 w-3.5" />
                      Upload QR Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleQrUpload}
                        className="hidden"
                      />
                    </label>
                    {form.bankQrImage && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, bankQrImage: "" })}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Or paste QR image URL (https://...)"
                    value={
                      form.bankQrImage.startsWith("data:")
                        ? ""
                        : form.bankQrImage
                    }
                    onChange={(e) =>
                      setForm({ ...form, bankQrImage: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-xs text-white placeholder:text-slate-500"
                  />
                  <p className="text-[11px] text-slate-500">
                    PNG, JPG, or WebP up to 2 MB. Customers will see this QR in
                    the checkout payment modal to scan &amp; pay instantly.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tax by Payment Type */}
        <div className="rounded-2xl border border-emerald-500/30 bg-slate-950/70 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-emerald-300">
                Tax Configuration (By Payment Type)
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Applied to the order total based on payment method. When
                disabled, no tax is charged or displayed anywhere.
              </p>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
              <span className="text-xs font-bold text-slate-300">
                {form.taxEnabled ? "Tax Enabled" : "Tax Disabled"}
              </span>
              <input
                type="checkbox"
                checked={form.taxEnabled}
                onChange={(e) =>
                  setForm({ ...form, taxEnabled: e.target.checked })
                }
                className="h-4 w-4 accent-emerald-500"
              />
            </label>
          </div>

          {form.taxEnabled && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                  Cash Tax (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={form.taxCashPercent}
                  onChange={(e) =>
                    setForm({ ...form, taxCashPercent: e.target.value })
                  }
                  className="font-mono-num h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm font-bold text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                  Card Tax (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={form.taxCardPercent}
                  onChange={(e) =>
                    setForm({ ...form, taxCardPercent: e.target.value })
                  }
                  className="font-mono-num h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm font-bold text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                  Bank Transfer / Online Tax (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={form.taxTransferPercent}
                  onChange={(e) =>
                    setForm({ ...form, taxTransferPercent: e.target.value })
                  }
                  className="font-mono-num h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm font-bold text-white"
                />
              </div>
            </div>
          )}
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
