import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Search, SlidersHorizontal } from "lucide-react";
import { setFilterCriteria, setSearchQuery } from "../features/catalogSlice";
import FrameFilters from "../components/FrameFilters";
import ProductCard from "../components/ProductCard";
import LensConfigurator from "../components/LensConfigurator";
import CustomSelect from "../components/CustomSelect";

export default function CatalogListing() {
  const dispatch = useDispatch();
  const { productsById, filteredIds, activeFilters, searchQuery, loading } =
    useSelector((state) => state.catalog);

  const [configProduct, setConfigProduct] = useState(null);
  const [configColor, setConfigColor] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const products = filteredIds.map((id) => productsById[id]).filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Top Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5 sm:mb-8 sm:pb-6">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#06B6D4] uppercase">
            Concept Eye Wear Collection
          </p>
          <h1 className="font-serif-display text-2xl font-bold text-[#1E3A8A] sm:text-3xl">
            Optical &amp; Eyewear Catalog ({products.length})
          </h1>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2.5 sm:gap-3 lg:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
              placeholder="Search frames, sunglasses, or SKU..."
              className="h-11 w-full rounded-full border border-stone-300 bg-white pr-4 pl-10 text-xs focus:border-stone-900 focus:outline-none"
            />
          </div>

          <CustomSelect
            value={activeFilters.domainType}
            onChange={(val) =>
              dispatch(setFilterCriteria({ domainType: val }))
            }
            ariaLabel="Filter by category"
            className="min-w-0 flex-1 sm:w-48 sm:flex-none"
            triggerClassName="h-11 rounded-full px-4 text-xs"
            options={[
              { value: "ALL", label: "All Categories" },
              { value: "OPTICAL", label: "Optical & Eyewear" },
              { value: "RMS", label: "Accessories" },
            ]}
          />

          <CustomSelect
            value={activeFilters.sortBy}
            onChange={(val) => dispatch(setFilterCriteria({ sortBy: val }))}
            ariaLabel="Sort products"
            align="right"
            className="min-w-0 flex-1 sm:w-48 sm:flex-none"
            triggerClassName="h-11 rounded-full px-4 text-xs"
            options={[
              { value: "FEATURED", label: "Sort: Featured" },
              { value: "PRICE_ASC", label: "Price: Low to High" },
              { value: "PRICE_DESC", label: "Price: High to Low" },
            ]}
          />

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="flex h-11 items-center gap-2 rounded-full border border-stone-300 bg-white px-4 text-xs font-bold text-stone-800 lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#06B6D4]" />
            {mobileFiltersOpen ? "Hide Filters" : "Filters"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        <div
          className={`${mobileFiltersOpen ? "block" : "hidden"} lg:col-span-1 lg:block`}
        >
          <FrameFilters />
        </div>

        <div className="lg:col-span-3">
          {loading && products.length === 0 ? (
            <div className="rounded-3xl border border-stone-200 bg-white p-16 text-center text-sm text-stone-500">
              Loading collection...
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-3xl border border-stone-200 bg-white p-16 text-center">
              <p className="font-serif-display text-xl text-[#1C1F26]">
                No items match your current filters
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Try clearing your silhouette or price filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((prod) => (
                <ProductCard
                  key={prod._id}
                  product={prod}
                  onConfigureLenses={(p, c) => {
                    setConfigProduct(p);
                    setConfigColor(c);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {configProduct && (
        <LensConfigurator
          product={configProduct}
          selectedColor={configColor}
          onClose={() => setConfigProduct(null)}
        />
      )}
    </div>
  );
}
