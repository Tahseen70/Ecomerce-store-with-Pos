import React, { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { SlidersHorizontal, RotateCcw } from "lucide-react";
import { setFilterCriteria, resetFilters } from "../features/catalogSlice";
import CustomSelect from "./CustomSelect";

export default function FrameFilters() {
  const dispatch = useDispatch();
  const {
    productsById,
    categories,
    activeFilters,
    maxProductPrice,
    storeSettings,
  } = useSelector((state) => state.catalog);
  const currencySymbol = storeSettings?.currencySymbol || "Rs.";

  const { brands, shapes, materials, rims } = useMemo(() => {
    const activeProducts = Object.values(productsById).filter(
      (p) => p && p.isActive,
    );

    const uniqueSorted = (values) =>
      [
        ...new Set(
          values
            .map((v) => String(v || "").trim())
            .filter((v) => v && v !== "N/A"),
        ),
      ].sort((a, b) => a.localeCompare(b));

    return {
      brands: uniqueSorted([
        ...activeProducts.map((p) => p.brand),
        ...(storeSettings?.customBrands || []),
      ]),
      shapes: uniqueSorted([
        ...activeProducts.map((p) => p.opticalSpecs?.frameShape),
        ...(storeSettings?.customFrameShapes || []),
      ]),
      materials: uniqueSorted([
        ...activeProducts.map((p) => p.opticalSpecs?.material),
        ...(storeSettings?.customMaterials || []),
      ]),
      rims: uniqueSorted(activeProducts.map((p) => p.opticalSpecs?.rimType)),
    };
  }, [productsById, storeSettings]);

  const sliderMax = maxProductPrice > 0 ? maxProductPrice : 0;
  const currentMax =
    activeFilters.priceRange[1] > 0 && activeFilters.priceRange[1] <= sliderMax
      ? activeFilters.priceRange[1]
      : sliderMax;

  return (
    <aside className="space-y-6 rounded-3xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
      <div className="flex items-center justify-between border-b border-stone-100 pb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#06B6D4]" />
          <h3 className="text-xs font-bold tracking-widest text-[#1C1F26] uppercase">
            Refine Selection
          </h3>
        </div>
        <button
          type="button"
          onClick={() => dispatch(resetFilters())}
          className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-stone-500 transition hover:text-[#1C1F26]"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Category */}
      {categories.length > 0 && (
        <div>
          <p className="mb-2.5 text-xs font-bold tracking-wider text-stone-500 uppercase">
            Category
          </p>
          <CustomSelect
            value={activeFilters.categorySlug}
            onChange={(val) =>
              dispatch(setFilterCriteria({ categorySlug: val }))
            }
            ariaLabel="Filter by category"
            triggerClassName="h-10 rounded-xl border-slate-200 px-3 text-xs"
            options={[
              { value: "ALL", label: "All Categories" },
              ...categories.map((c) => ({ value: c.slug, label: c.name })),
            ]}
          />
        </div>
      )}

      {/* Brand */}
      {brands.length > 0 && (
        <div>
          <p className="mb-2.5 text-xs font-bold tracking-wider text-stone-500 uppercase">
            Brand
          </p>
          <CustomSelect
            value={activeFilters.brand}
            onChange={(val) => dispatch(setFilterCriteria({ brand: val }))}
            ariaLabel="Filter by brand"
            triggerClassName="h-10 rounded-xl border-slate-200 px-3 text-xs"
            options={[
              { value: "ALL", label: "All Brands" },
              ...brands.map((b) => ({ value: b, label: b })),
            ]}
          />
        </div>
      )}

      {/* Frame Shape */}
      {shapes.length > 0 && (
        <div>
          <p className="mb-2.5 text-xs font-bold tracking-wider text-stone-500 uppercase">
            Frame Silhouette
          </p>
          <div className="flex flex-wrap gap-1.5">
            {["ALL", ...shapes].map((shape) => {
              const active = activeFilters.frameShape === shape;
              return (
                <button
                  key={shape}
                  type="button"
                  onClick={() =>
                    dispatch(setFilterCriteria({ frameShape: shape }))
                  }
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-[#1C1F26] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {shape === "ALL" ? "All Shapes" : shape}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Material */}
      {materials.length > 0 && (
        <div>
          <p className="mb-2.5 text-xs font-bold tracking-wider text-stone-500 uppercase">
            Craft Material
          </p>
          <div className="space-y-1.5">
            {["ALL", ...materials].map((mat) => {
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
      )}

      {/* Rim Type */}
      {rims.length > 0 && (
        <div>
          <p className="mb-2.5 text-xs font-bold tracking-wider text-stone-500 uppercase">
            Rim Architecture
          </p>
          <div className="flex flex-wrap gap-1.5">
            {["ALL", ...rims].map((rim) => {
              const active = activeFilters.rimType === rim;
              return (
                <button
                  key={rim}
                  type="button"
                  onClick={() => dispatch(setFilterCriteria({ rimType: rim }))}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition ${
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
      )}

      {/* Price Slider */}
      {sliderMax > 0 && (
        <div>
          <div className="mb-2 flex items-center justify-between text-xs font-bold tracking-wider text-stone-500 uppercase">
            <span>Max Price</span>
            <span className="font-mono-num text-[#1C1F26]">
              {currencySymbol} {Number(currentMax).toLocaleString()}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max={sliderMax}
            step="1"
            value={currentMax}
            onChange={(e) =>
              dispatch(
                setFilterCriteria({
                  priceRange: [0, Number(e.target.value)],
                }),
              )
            }
            className="w-full cursor-pointer accent-[#06B6D4]"
          />
          <div className="mt-1 flex justify-between font-mono-num text-[10px] text-stone-400">
            <span>{currencySymbol} 0</span>
            <span>
              {currencySymbol} {sliderMax.toLocaleString()}
            </span>
          </div>
        </div>
      )}

      {/* Availability */}
      <label className="flex cursor-pointer items-center justify-between border-t border-stone-100 pt-4 text-xs font-semibold text-[#1C1F26]">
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
