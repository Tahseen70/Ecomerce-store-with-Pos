import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Check, Eye, Shield, Sparkles, ArrowRight, Copy } from "lucide-react";
import { addToCart } from "../features/cartSlice";
import CustomSelect from "./CustomSelect";

const USAGES = [
  {
    id: "Far Vision (Distance)",
    short: "Distance / Driving / Everyday",
    desc: "Single-vision lenses for clear distant sight (minus or plus power)",
    addon: 1200,
  },
  {
    id: "Near Vision (Reading)",
    short: "Reading / Close-up Work",
    desc: "Single-vision lenses calibrated for books, phone & close tasks",
    addon: 1200,
  },
  {
    id: "Progressive / Bifocal (Near + Far)",
    short: "Multi-Focal All Distances",
    desc: "Seamless near, intermediate & far vision without switching glasses",
    addon: 4500,
  },
  {
    id: "Zero Power (BlueCut / Fashion)",
    short: "Non-Prescription (0.00)",
    desc: "Clear digital screen protection without eyesight power",
    addon: 0,
  },
];

const LENS_INDEXES = [
  { id: "1.56 Standard", desc: "Ideal for light power (0.00 to ±2.00)", addon: 0 },
  { id: "1.61 Thin & Light", desc: "25% thinner for everyday comfort", addon: 1500 },
  { id: "1.67 Ultra-Thin", desc: "Sleekest profile for strong Rx (±4.00+)", addon: 3500 },
];

const COATINGS = [
  { id: "Blue-Light Block (BlueCut)", addon: 800 },
  { id: "Anti-Reflective AR+", addon: 500 },
  { id: "Photochromic Transitions", addon: 3000 },
];

const POWER_STEPS = Array.from({ length: 49 }, (_, i) => (i * 0.25).toFixed(2));
const CYL_STEPS = Array.from({ length: 25 }, (_, i) => ((i - 12) * 0.5).toFixed(2));
const ADD_STEPS = ["0.75", "1.00", "1.25", "1.50", "1.75", "2.00", "2.25", "2.50", "2.75", "3.00", "3.25", "3.50"];

export default function LensConfigurator({ product, selectedColor, onClose }) {
  const dispatch = useDispatch();
  const { savedPrescriptions } = useSelector((state) => state.customerAuth);
  const currencySymbol = useSelector(
    (state) => state.catalog.storeSettings?.currencySymbol || "Rs.",
  );

  const [step, setStep] = useState(1);
  const [usage, setUsage] = useState("Far Vision (Distance)");
  const [lensIndex, setLensIndex] = useState("1.61 Thin & Light");
  const [coatings, setCoatings] = useState(["Anti-Reflective AR+"]);
  const [rxError, setRxError] = useState("");

  const [rx, setRx] = useState({
    odSign: "-",
    odNumber: "1.50",
    odCyl: "0.00",
    odAxis: 90,
    osSign: "-",
    osNumber: "1.25",
    osCyl: "0.00",
    osAxis: 90,
    addPower: "1.50",
    pd: 63,
    rxNote: "",
  });

  const isPlano = usage === "Zero Power (BlueCut / Fashion)";
  const needsAdd =
    usage === "Near Vision (Reading)" ||
    usage === "Progressive / Bifocal (Near + Far)";

  const computeSignedSph = (sign, numStr) => {
    const val = Number(numStr || 0);
    if (sign === "0" || val === 0) return 0;
    return sign === "-" ? -Math.abs(val) : Math.abs(val);
  };

  const framePrice =
    product.salePrice !== null && product.salePrice !== undefined
      ? Number(product.salePrice)
      : Number(product.basePrice);

  const usageAddon = USAGES.find((u) => u.id === usage)?.addon || 0;
  const indexAddon = isPlano
    ? 0
    : LENS_INDEXES.find((l) => l.id === lensIndex)?.addon || 0;
  const coatingAddon = coatings.reduce(
    (sum, c) => sum + (COATINGS.find((x) => x.id === c)?.addon || 0),
    0,
  );
  const totalAddon = usageAddon + indexAddon + coatingAddon;
  const totalItemPrice = framePrice + totalAddon;

  const validateRx = () => {
    if (isPlano) return true;
    const odSph = computeSignedSph(rx.odSign, rx.odNumber);
    const osSph = computeSignedSph(rx.osSign, rx.osNumber);
    const inRange = (val, min, max) => val >= min && val <= max;
    if (
      !inRange(odSph, -20, 20) ||
      !inRange(osSph, -20, 20) ||
      !inRange(Number(rx.odCyl), -6, 6) ||
      !inRange(Number(rx.osCyl), -6, 6) ||
      !inRange(Number(rx.odAxis), 1, 180) ||
      !inRange(Number(rx.osAxis), 1, 180) ||
      !inRange(Number(rx.pd), 50, 80)
    ) {
      setRxError(
        "Please verify ranges: Eye Number (0.00 to 12.00), CYL (-6 to +6), AXIS (1 to 180), PD (50 to 80mm).",
      );
      return false;
    }
    setRxError("");
    return true;
  };

  const toggleCoating = (id) => {
    setCoatings((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  const copyRightToLeft = () => {
    setRx((prev) => ({
      ...prev,
      osSign: prev.odSign,
      osNumber: prev.odNumber,
      osCyl: prev.odCyl,
      osAxis: prev.odAxis,
    }));
  };

  const handleConfirm = () => {
    if (!validateRx()) return;
    const odSphere = computeSignedSph(rx.odSign, rx.odNumber);
    const osSphere = computeSignedSph(rx.osSign, rx.osNumber);

    dispatch(
      addToCart({
        product,
        variantColor:
          selectedColor || product.colorVariants?.[0]?.colorName || "",
        quantity: 1,
        prescriptionData: isPlano
          ? null
          : {
              visionType: usage,
              odSign: rx.odSign,
              odNumber: Number(rx.odNumber),
              odSphere,
              odCyl: Number(rx.odCyl),
              odAxis: Number(rx.odAxis),
              osSign: rx.osSign,
              osNumber: Number(rx.osNumber),
              osSphere,
              osCyl: Number(rx.osCyl),
              osAxis: Number(rx.osAxis),
              addPower: needsAdd ? Number(rx.addPower) : null,
              pd: Number(rx.pd),
              rxNote: rx.rxNote.trim(),
            },
        lensOptions: {
          usage,
          lensIndex: isPlano ? "Plano (0.00)" : lensIndex,
          coatings,
          lensPriceAddon: totalAddon,
        },
      }),
    );
    onClose();
  };

  const renderEyeBlock = (sideLabel, signKey, numKey, cylKey, axisKey) => {
    const currentSign = rx[signKey];
    return (
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-extrabold tracking-wider text-slate-900 uppercase">
            {sideLabel}
          </p>
          {sideLabel.includes("Right") && (
            <button
              type="button"
              onClick={copyRightToLeft}
              className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-2.5 py-1 text-[10px] font-bold text-[#06B6D4] hover:bg-cyan-100"
            >
              <Copy className="h-3 w-3" />
              Same for Left Eye
            </button>
          )}
        </div>

        {/* Minus / Plus / Zero Toggle */}
        <div>
          <label className="mb-1.5 block text-[11px] font-bold text-slate-600">
            Power Type (Minus or Plus)
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { val: "-", label: "- Minus (Far)" },
              { val: "+", label: "+ Plus (Near)" },
              { val: "0", label: "0.00 (None)" },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() =>
                  setRx((prev) => ({
                    ...prev,
                    [signKey]: opt.val,
                    ...(opt.val === "0" ? { [numKey]: "0.00" } : {}),
                  }))
                }
                className={`h-9 rounded-xl border text-[11px] font-bold transition ${
                  currentSign === opt.val
                    ? "border-[#06B6D4] bg-[#090B10] text-white"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-400"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Eye Number (SPH)
            </label>
            <CustomSelect
              disabled={currentSign === "0"}
              value={rx[numKey]}
              onChange={(val) => setRx({ ...rx, [numKey]: val })}
              ariaLabel="Eye Number (SPH)"
              mono
              triggerClassName="h-10 rounded-xl border-slate-300 px-3 text-xs font-bold"
              menuClassName="max-h-52"
              options={POWER_STEPS.map((val) => ({
                value: val,
                label: currentSign === "0" ? "0.00" : `${currentSign}${val}`,
              }))}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Cylinder (CYL)
            </label>
            <CustomSelect
              value={rx[cylKey]}
              onChange={(val) => setRx({ ...rx, [cylKey]: val })}
              ariaLabel="Cylinder (CYL)"
              mono
              triggerClassName="h-10 rounded-xl border-slate-300 px-3 text-xs font-bold"
              menuClassName="max-h-52"
              options={CYL_STEPS.map((val) => ({
                value: val,
                label: Number(val) > 0 ? `+${val}` : val,
              }))}
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Axis (1° – 180°)
            </label>
            <input
              type="number"
              min="1"
              max="180"
              value={rx[axisKey]}
              onChange={(e) => setRx({ ...rx, [axisKey]: Number(e.target.value) })}
              className="font-mono-num h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs"
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-xl flex-col bg-[#F8FAFC] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#090B10] px-5 py-4 text-white sm:px-6">
          <div>
            <p className="text-[11px] font-bold tracking-widest text-[#00D4FF] uppercase">
              Step {step} of 3 • Prescription &amp; Lens Lab
            </p>
            <h3 className="font-serif-display text-lg font-bold sm:text-xl">
              {product.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Stepper Bar */}
        <div className="grid grid-cols-3 border-b border-slate-200 bg-white text-center text-[11px] font-bold sm:text-xs">
          {[
            { full: "1. Vision Type", short: "1. Vision" },
            { full: "2. Eye Sight (Rx)", short: "2. Rx" },
            { full: "3. Coatings", short: "3. Coatings" },
          ].map((item, idx) => (
            <button
              key={item.full}
              type="button"
              onClick={() => setStep(idx + 1)}
              className={`border-b-2 px-1 py-3 transition ${
                step === idx + 1
                  ? "border-[#06B6D4] text-[#090B10]"
                  : "border-transparent text-slate-400"
              }`}
            >
              <span className="hidden sm:inline">{item.full}</span>
              <span className="sm:hidden">{item.short}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          {step === 1 && (
            <div className="space-y-3">
              <h4 className="flex items-center gap-2 text-sm font-bold text-[#1C1F26]">
                <Eye className="h-4 w-4 text-[#06B6D4]" />
                What do you need these glasses for?
              </h4>
              {USAGES.map((u) => {
                const active = usage === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setUsage(u.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-[#06B6D4] bg-white shadow-md ring-2 ring-[#00D4FF]/20"
                        : "border-slate-200 bg-white/70 hover:border-slate-400"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{u.id}</p>
                      <p className="text-[11px] font-semibold text-[#3B82F6]">
                        {u.short}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">{u.desc}</p>
                    </div>
                    <span className="font-mono-num shrink-0 text-xs font-bold text-[#090B10] sm:text-sm">
                      {u.addon === 0
                        ? "Included"
                        : `+${currencySymbol} ${u.addon.toLocaleString()}`}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              {isPlano ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
                  <Sparkles className="mx-auto mb-2 h-8 w-8 text-[#06B6D4]" />
                  <p className="text-sm font-bold text-slate-900">
                    Zero Power (0.00) Selected
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    No eyesight numbers needed. Proceed to select BlueCut or
                    Anti-Reflective coatings.
                  </p>
                </div>
              ) : (
                <>
                  {savedPrescriptions.length > 0 && (
                    <div className="rounded-2xl border border-[#06B6D4]/40 bg-cyan-50/60 p-3.5">
                      <p className="mb-2 text-xs font-bold text-slate-800">
                        Load Saved Prescription Profile:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {savedPrescriptions.map((sp) => (
                          <button
                            key={sp._id}
                            type="button"
                            onClick={() =>
                              setRx((prev) => ({
                                ...prev,
                                odSign: sp.odSphere < 0 ? "-" : sp.odSphere > 0 ? "+" : "0",
                                odNumber: Math.abs(sp.odSphere || 0).toFixed(2),
                                odCyl: Number(sp.odCyl || 0).toFixed(2),
                                odAxis: sp.odAxis || 90,
                                osSign: sp.osSphere < 0 ? "-" : sp.osSphere > 0 ? "+" : "0",
                                osNumber: Math.abs(sp.osSphere || 0).toFixed(2),
                                osCyl: Number(sp.osCyl || 0).toFixed(2),
                                osAxis: sp.osAxis || 90,
                                pd: sp.pd || 63,
                              }))
                            }
                            className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-800 shadow-xs hover:bg-[#090B10] hover:text-white"
                          >
                            {sp.profileName}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {renderEyeBlock(
                    "Right Eye (OD)",
                    "odSign",
                    "odNumber",
                    "odCyl",
                    "odAxis",
                  )}
                  {renderEyeBlock(
                    "Left Eye (OS)",
                    "osSign",
                    "osNumber",
                    "osCyl",
                    "osAxis",
                  )}

                  <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
                    {needsAdd && (
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          ADD Power (Reading Addition)
                        </label>
                        <CustomSelect
                          value={rx.addPower}
                          onChange={(val) =>
                            setRx({ ...rx, addPower: val })
                          }
                          ariaLabel="ADD Power"
                          mono
                          triggerClassName="h-10 rounded-xl border-slate-300 px-3 text-xs font-bold"
                          menuClassName="max-h-52"
                          options={ADD_STEPS.map((val) => ({
                            value: val,
                            label: `+${val}`,
                          }))}
                        />
                      </div>
                    )}

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Pupillary Distance (PD mm)
                      </label>
                      <input
                        type="number"
                        min="50"
                        max="80"
                        value={rx.pd}
                        onChange={(e) =>
                          setRx({ ...rx, pd: Number(e.target.value) })
                        }
                        className="font-mono-num h-10 w-full rounded-xl border border-slate-300 px-3 text-xs font-bold"
                      />
                      <p className="mt-1 text-[10px] text-slate-400">
                        Average adult PD is 60–65 mm
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Notes for Optician (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Confirm my Rx on WhatsApp, or doctor's prescription note..."
                      value={rx.rxNote}
                      onChange={(e) =>
                        setRx({ ...rx, rxNote: e.target.value })
                      }
                      className="h-10 w-full rounded-xl border border-slate-300 px-3 text-xs"
                    />
                  </div>

                  {rxError && (
                    <p className="text-xs font-semibold text-rose-600">
                      {rxError}
                    </p>
                  )}
                </>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              {!isPlano && (
                <div>
                  <h4 className="mb-2.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
                    Lens Thickness Index
                  </h4>
                  <div className="space-y-2">
                    {LENS_INDEXES.map((idx) => (
                      <button
                        key={idx.id}
                        type="button"
                        onClick={() => setLensIndex(idx.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left ${
                          lensIndex === idx.id
                            ? "border-[#06B6D4] bg-white shadow-sm"
                            : "border-slate-200 bg-white/60"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#1C1F26]">
                            {idx.id}
                          </p>
                          <p className="text-xs text-slate-500">{idx.desc}</p>
                        </div>
                        <span className="font-mono-num shrink-0 text-xs font-bold text-[#3B82F6]">
                          {idx.addon === 0
                            ? "Included"
                            : `+${currencySymbol} ${idx.addon.toLocaleString()}`}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
                  <Shield className="h-3.5 w-3.5 text-[#06B6D4]" />
                  Protective Coatings
                </h4>
                <div className="space-y-2">
                  {COATINGS.map((c) => {
                    const active = coatings.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleCoating(c.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left ${
                          active
                            ? "border-[#06B6D4] bg-cyan-50/40"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                              active
                                ? "border-[#06B6D4] bg-[#06B6D4] text-white"
                                : "border-slate-300"
                            }`}
                          >
                            {active && <Check className="h-3 w-3" />}
                          </span>
                          <span className="text-sm font-semibold text-slate-900">
                            {c.id}
                          </span>
                        </div>
                        <span className="font-mono-num shrink-0 text-xs font-bold text-slate-700">
                          +{currencySymbol} {c.addon.toLocaleString()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 bg-white p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-xs text-slate-500 sm:text-sm">
              Frame ({currencySymbol} {framePrice.toLocaleString()}) + Lenses ({currencySymbol}{" "}
              {totalAddon.toLocaleString()})
            </span>
            <span className="font-mono-num text-lg font-bold text-slate-900 sm:text-xl">
              {currencySymbol} {totalItemPrice.toLocaleString()}
            </span>
          </div>

          <div className="flex gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="h-12 rounded-full border border-slate-300 px-6 text-xs font-bold text-slate-700"
              >
                Back
              </button>
            )}
            {step < 3 ? (
              <button
                type="button"
                onClick={() => {
                  if (step === 2 && !validateRx()) return;
                  setStep(step + 1);
                }}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#090B10] text-xs font-bold tracking-wider text-white uppercase hover:bg-slate-800"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleConfirm}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] text-xs font-bold tracking-wider text-white uppercase shadow-lg hover:opacity-95"
              >
                Add Configured Eyewear to Cart
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
