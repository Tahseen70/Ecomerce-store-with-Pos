import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { SlidersHorizontal, RotateCcw } from "lucide-react";
import { setFilterCriteria, resetFilters } from "../features/catalogSlice";

const SHAPES = ["ALL", "Round", "Rectangle", "Aviator", "Cat-Eye", "Geometric"];
const MATERIALS = ["ALL", "Titanium", "Acetate", "Metal"];
const RIMS = ["ALL", "Full-Rim", "Rimless"];

export default function FrameFilters() {
  const dispatch = useDispatch();
  const { activeFilters, storeSettings } = useSelector((state) => state.catalog);
  const currencySymbol = storeSettings?.currencySymbol || "Rs.";

  return (
    <aside className="space-y-6 rounded-3xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
      <div className="flex items-center justify-between border-b border-stone-100 pb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#06B6D4]" />
          <h3 className="text-xs font-bold tracking-widest text-stone-900 uppercase">
            Refine Selection
          </h3>
        </div>
        <button
          type="button"
          onClick={() => dispatch(resetFilters())}
          className="flex items-center gap-1 text-xs font-semibold text-stone-500 transition hover:text-stone-900"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Frame Shape */}
      <div>
        <p className="mb-2.5 text-xs font-bold tracking-wider text-stone-500 uppercase">
          Frame Silhouette
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SHAPES.map((shape) => {
            const active = activeFilters.frameShape === shape;
            return (
              <button
                key={shape}
                type="button"
                onClick={() =>
                  dispatch(setFilterCriteria({ frameShape: shape }))
                }
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-[#090B10] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {shape === "ALL" ? "All Shapes" : shape}
              </button>
            );
          })}
        </div>
      </div>

      {/* Material */}
      <div>
        <p className="mb-2.5 text-xs font-bold tracking-wider text-stone-500 uppercase">
          Craft Material
        </p>
        <div className="space-y-1.5">
          {MATERIALS.map((mat) => {
            const active = activeFilters.material === mat;
            return (
              <label
                key={mat}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-stone-700"
              >
                <input
                  type="radio"
                  name="material"
                  checked={active}
                  onChange={() =>
                    dispatch(setFilterCriteria({ material: mat }))
                  }
                  className="accent-[#06B6D4]"
                />
                <span>{mat === "ALL" ? "All Materials" : mat}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Rim Type */}
      <div>
        <p className="mb-2.5 text-xs font-bold tracking-wider text-stone-500 uppercase">
          Rim Architecture
        </p>
        <div className="flex flex-wrap gap-1.5">
          {RIMS.map((rim) => {
            const active = activeFilters.rimType === rim;
            return (
              <button
                key={rim}
                type="button"
                onClick={() => dispatch(setFilterCriteria({ rimType: rim }))}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-gradient-to-r from-[#00D4FF] to-[#3B82F6] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {rim === "ALL" ? "Any Rim" : rim}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Slider */}
      <div>
        <div className="mb-2 flex items-center justify-between text-xs font-bold tracking-wider text-stone-500 uppercase">
          <span>Max Price</span>
          <span className="font-mono-num text-stone-900">
            {currencySymbol} {activeFilters.priceRange[1].toLocaleString()}
          </span>
        </div>
        <input
          type="range"
          min="500"
          max="30000"
          step="500"
          value={activeFilters.priceRange[1]}
          onChange={(e) =>
            dispatch(
              setFilterCriteria({
                priceRange: [0, Number(e.target.value)],
              }),
            )
          }
          className="w-full accent-[#06B6D4]"
        />
      </div>

      {/* Availability */}
      <label className="flex cursor-pointer items-center justify-between border-t border-stone-100 pt-4 text-xs font-semibold text-stone-800">
        <span>In-Stock Ready to Ship</span>
        <input
          type="checkbox"
          checked={activeFilters.inStockOnly}
          onChange={(e) =>
            dispatch(setFilterCriteria({ inStockOnly: e.target.checked }))
          }
          className="h-4 w-4 accent-[#3B82F6]"
        />
      </label>
    </aside>
  );
}
