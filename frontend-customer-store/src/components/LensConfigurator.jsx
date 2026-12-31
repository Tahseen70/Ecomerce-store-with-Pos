import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { X, Check, Eye, Shield, Sparkles, ArrowRight } from "lucide-react";
import { addToCart } from "../features/cartSlice";

const USAGES = [
  {
    id: "Single Vision",
    desc: "Distance or reading correction",
    addon: 45,
  },
  {
    id: "Progressive",
    desc: "Seamless near, intermediate & distance",
    addon: 120,
  },
  {
    id: "Non-Prescription",
    desc: "Clear fashion or digital blue-light",
    addon: 0,
  },
];

const LENS_INDEXES = [
  { id: "1.56 Standard", desc: "Ideal for light Rx (-2.00 to +2.00)", addon: 0 },
  { id: "1.61 Thin & Light", desc: "25% thinner for everyday comfort", addon: 35 },
  { id: "1.67 Ultra-Thin", desc: "Sleekest profile for strong Rx", addon: 75 },
];

const COATINGS = [
  { id: "Blue-Light Block", addon: 25 },
  { id: "Anti-Reflective AR+", addon: 15 },
  { id: "Photochromic Transitions", addon: 85 },
];

export default function LensConfigurator({ product, selectedColor, onClose }) {
  const dispatch = useDispatch();
  const { savedPrescriptions } = useSelector((state) => state.customerAuth);
  const currencySymbol = useSelector(
    (state) => state.catalog.storeSettings?.currencySymbol || "Rs.",
  );

  const [step, setStep] = useState(1);
  const [usage, setUsage] = useState("Single Vision");
  const [lensIndex, setLensIndex] = useState("1.61 Thin & Light");
  const [coatings, setCoatings] = useState(["Anti-Reflective AR+"]);
  const [rxError, setRxError] = useState("");
  const [rx, setRx] = useState({
    odSphere: -1.5,
    odCyl: -0.5,
    odAxis: 90,
    osSphere: -1.25,
    osCyl: -0.25,
    osAxis: 85,
    pd: 63,
  });

  const framePrice =
    product.salePrice !== null && product.salePrice !== undefined
      ? Number(product.salePrice)
      : Number(product.basePrice);

  const usageAddon = USAGES.find((u) => u.id === usage)?.addon || 0;
  const indexAddon =
    usage === "Non-Prescription"
      ? 0
      : LENS_INDEXES.find((l) => l.id === lensIndex)?.addon || 0;
  const coatingAddon = coatings.reduce(
    (sum, c) => sum + (COATINGS.find((x) => x.id === c)?.addon || 0),
    0,
  );
  const totalAddon = usageAddon + indexAddon + coatingAddon;
  const totalItemPrice = framePrice + totalAddon;

  const validateRx = () => {
    if (usage === "Non-Prescription") return true;
    const inRange = (val, min, max) => val >= min && val <= max;
    if (
      !inRange(rx.odSphere, -20, 20) ||
      !inRange(rx.osSphere, -20, 20) ||
      !inRange(rx.odCyl, -6, 6) ||
      !inRange(rx.osCyl, -6, 6) ||
      !inRange(rx.odAxis, 1, 180) ||
      !inRange(rx.osAxis, 1, 180) ||
      !inRange(rx.pd, 50, 80)
    ) {
      setRxError(
        "Please verify ranges: SPH (-20 to +20), CYL (-6 to +6), AXIS (1 to 180), PD (50 to 80mm).",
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

  const handleConfirm = () => {
    if (!validateRx()) return;
    dispatch(
      addToCart({
        product,
        variantColor:
          selectedColor || product.colorVariants?.[0]?.colorName || "",
        quantity: 1,
        prescriptionData: usage === "Non-Prescription" ? null : rx,
        lensOptions: {
          usage,
          lensIndex: usage === "Non-Prescription" ? "Plano" : lensIndex,
          coatings,
          lensPriceAddon: totalAddon,
        },
      }),
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-xl flex-col bg-[#F8FAFC] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-6 py-4">
          <div>
            <p className="text-[11px] font-bold tracking-widest text-[#06B6D4] uppercase">
              Step {step} of 3 • Bespoke Lens Lab
            </p>
            <h3 className="font-serif-display text-xl font-bold text-stone-900">
              {product.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Stepper Bar */}
        <div className="grid grid-cols-3 border-b border-stone-200 bg-white text-center text-xs font-bold">
          {["1. Usage", "2. Prescription", "3. Coatings"].map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx + 1)}
              className={`border-b-2 py-3 transition ${
                step === idx + 1
                  ? "border-[#090B10] text-[#090B10]"
                  : "border-transparent text-stone-400"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {step === 1 && (
            <div className="space-y-3">
              <h4 className="flex items-center gap-2 text-sm font-bold text-stone-900">
                <Eye className="h-4 w-4 text-[#06B6D4]" />
                Select Optical Usage
              </h4>
              {USAGES.map((u) => {
                const active = usage === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setUsage(u.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-[#090B10] bg-white shadow-md"
                        : "border-stone-200 bg-white/60 hover:border-stone-400"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-stone-900">{u.id}</p>
                      <p className="text-xs text-stone-500">{u.desc}</p>
                    </div>
                    <span className="font-mono-num text-sm font-bold text-[#3B82F6]">
                      {u.addon === 0 ? "Included" : `+$${u.addon}`}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              {usage === "Non-Prescription" ? (
                <div className="rounded-2xl border border-stone-200 bg-white p-6 text-center">
                  <Sparkles className="mx-auto mb-2 h-8 w-8 text-[#06B6D4]" />
                  <p className="text-sm font-bold text-stone-900">
                    Plano Non-Prescription Lenses Selected
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    No prescription measurements needed. Proceed to select
                    protective coatings.
                  </p>
                </div>
              ) : (
                <>
                  {savedPrescriptions.length > 0 && (
                    <div className="rounded-2xl border border-[#06B6D4]/40 bg-amber-50/50 p-3.5">
                      <p className="mb-2 text-xs font-bold text-stone-800">
                        Load Saved Prescription Profile:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {savedPrescriptions.map((sp) => (
                          <button
                            key={sp._id}
                            type="button"
                            onClick={() =>
                              setRx({
                                odSphere: sp.odSphere,
                                odCyl: sp.odCyl,
                                odAxis: sp.odAxis,
                                osSphere: sp.osSphere,
                                osCyl: sp.osCyl,
                                osAxis: sp.osAxis,
                                pd: sp.pd,
                              })
                            }
                            className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-800 shadow-xs hover:bg-stone-900 hover:text-white"
                          >
                            {sp.profileName}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="rounded-2xl border border-stone-200 bg-white p-4">
                    <p className="mb-3 text-xs font-bold tracking-wider text-stone-500 uppercase">
                      Right Eye (OD) & Left Eye (OS)
                    </p>
                    <div className="grid grid-cols-3 gap-3 text-xs">
                      <div>
                        <label className="mb-1 block text-stone-500">
                          OD Sphere
                        </label>
                        <input
                          type="number"
                          step="0.25"
                          min="-20"
                          max="20"
                          value={rx.odSphere}
                          onChange={(e) =>
                            setRx({ ...rx, odSphere: Number(e.target.value) })
                          }
                          className="font-mono-num h-10 w-full rounded-xl border border-stone-300 px-3"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-stone-500">
                          OD Cylinder
                        </label>
                        <input
                          type="number"
                          step="0.25"
                          min="-6"
                          max="6"
                          value={rx.odCyl}
                          onChange={(e) =>
                            setRx({ ...rx, odCyl: Number(e.target.value) })
                          }
                          className="font-mono-num h-10 w-full rounded-xl border border-stone-300 px-3"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-stone-500">
                          OD Axis (1-180)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="180"
                          value={rx.odAxis}
                          onChange={(e) =>
                            setRx({ ...rx, odAxis: Number(e.target.value) })
                          }
                          className="font-mono-num h-10 w-full rounded-xl border border-stone-300 px-3"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-stone-500">
                          OS Sphere
                        </label>
                        <input
                          type="number"
                          step="0.25"
                          min="-20"
                          max="20"
                          value={rx.osSphere}
                          onChange={(e) =>
                            setRx({ ...rx, osSphere: Number(e.target.value) })
                          }
                          className="font-mono-num h-10 w-full rounded-xl border border-stone-300 px-3"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-stone-500">
                          OS Cylinder
                        </label>
                        <input
                          type="number"
                          step="0.25"
                          min="-6"
                          max="6"
                          value={rx.osCyl}
                          onChange={(e) =>
                            setRx({ ...rx, osCyl: Number(e.target.value) })
                          }
                          className="font-mono-num h-10 w-full rounded-xl border border-stone-300 px-3"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-stone-500">
                          OS Axis (1-180)
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="180"
                          value={rx.osAxis}
                          onChange={(e) =>
                            setRx({ ...rx, osAxis: Number(e.target.value) })
                          }
                          className="font-mono-num h-10 w-full rounded-xl border border-stone-300 px-3"
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <label className="mb-1 block text-xs text-stone-500">
                        Pupillary Distance (PD: 50 – 80 mm)
                      </label>
                      <input
                        type="number"
                        min="50"
                        max="80"
                        value={rx.pd}
                        onChange={(e) =>
                          setRx({ ...rx, pd: Number(e.target.value) })
                        }
                        className="font-mono-num h-10 w-32 rounded-xl border border-stone-300 px-3 text-xs"
                      />
                    </div>

                    {rxError && (
                      <p className="mt-3 text-xs font-semibold text-rose-600">
                        {rxError}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              {usage !== "Non-Prescription" && (
                <div>
                  <h4 className="mb-2.5 text-xs font-bold tracking-wider text-stone-500 uppercase">
                    Lens Index
                  </h4>
                  <div className="space-y-2">
                    {LENS_INDEXES.map((idx) => (
                      <button
                        key={idx.id}
                        type="button"
                        onClick={() => setLensIndex(idx.id)}
                        className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left ${
                          lensIndex === idx.id
                            ? "border-[#090B10] bg-white shadow-sm"
                            : "border-stone-200 bg-white/60"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-bold text-stone-900">
                            {idx.id}
                          </p>
                          <p className="text-xs text-stone-500">{idx.desc}</p>
                        </div>
                        <span className="font-mono-num text-xs font-bold text-[#3B82F6]">
                          {idx.addon === 0 ? "Included" : `+$${idx.addon}`}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold tracking-wider text-stone-500 uppercase">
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
                        className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left ${
                          active
                            ? "border-[#3B82F6] bg-emerald-50/40"
                            : "border-stone-200 bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-md border ${
                              active
                                ? "border-[#3B82F6] bg-[#3B82F6] text-white"
                                : "border-stone-300"
                            }`}
                          >
                            {active && <Check className="h-3 w-3" />}
                          </span>
                          <span className="text-sm font-semibold text-stone-900">
                            {c.id}
                          </span>
                        </div>
                        <span className="font-mono-num text-xs font-bold text-stone-700">
                          +${c.addon}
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
        <div className="border-t border-stone-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between text-sm">
            <span className="text-stone-500">
              Frame ({currencySymbol} {framePrice.toLocaleString()}) + Lenses ({currencySymbol} {totalAddon.toLocaleString()})
            </span>
            <span className="font-mono-num text-xl font-bold text-stone-900">
              {currencySymbol} {totalItemPrice.toLocaleString()}
            </span>
          </div>

          <div className="flex gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="h-12 rounded-full border border-stone-300 px-6 text-xs font-bold text-stone-700"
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
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#090B10] text-xs font-bold tracking-wider text-white uppercase hover:bg-stone-800"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleConfirm}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#3B82F6] text-xs font-bold tracking-wider text-white uppercase shadow-lg hover:bg-emerald-900"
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
