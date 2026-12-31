import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Sparkles, ShoppingCart, Eye, Glasses, Ruler } from "lucide-react";
import { addToCart } from "../features/cartSlice";

export default function ProductCard({ product, onConfigureLenses }) {
  const dispatch = useDispatch();
  const currencySymbol = useSelector(
    (state) => state.catalog.storeSettings?.currencySymbol || "Rs.",
  );
  const [hovered, setHovered] = useState(false);
  const [activeVariantIdx, setActiveVariantIdx] = useState(0);

  const variants = product.colorVariants || [];
  const activeVariant = variants[activeVariantIdx];

  const frontImg =
    activeVariant?.imageFront ||
    product.images?.[0] ||
    "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=900&q=80";
  const sideImg =
    activeVariant?.imageSide || product.images?.[1] || frontImg;

  const variantPrice =
    activeVariant?.priceOverride !== null &&
    activeVariant?.priceOverride !== undefined
      ? Number(activeVariant.priceOverride)
      : null;
  const effectivePrice =
    variantPrice !== null
      ? variantPrice
      : product.salePrice !== null && product.salePrice !== undefined
        ? Number(product.salePrice)
        : Number(product.basePrice || 0);
  const isOnSale =
    variantPrice === null &&
    product.salePrice !== null &&
    product.salePrice !== undefined &&
    Number(product.salePrice) < Number(product.basePrice || 0);
  const discountPct = isOnSale
    ? Math.round(
        ((Number(product.basePrice) - effectivePrice) /
          Number(product.basePrice)) *
          100,
      )
    : 0;

  const activeStock =
    activeVariant?.stockQuantity !== null &&
    activeVariant?.stockQuantity !== undefined
      ? Number(activeVariant.stockQuantity)
      : Number(product.stockQuantity || 0);
  const isOut = activeStock <= 0;
  const isLow =
    activeStock > 0 && activeStock <= (product.lowStockThreshold || 5);

  const specs = product.opticalSpecs || {};
  const specTags = [specs.frameShape, specs.material, specs.rimType]
    .map((v) => String(v || "").trim())
    .filter((v) => v && v !== "N/A");

  const hasDimensions =
    product.domainType === "OPTICAL" &&
    specs.frameShape &&
    specs.frameShape !== "N/A" &&
    specs.lensWidth &&
    specs.bridgeWidth &&
    specs.templeLength;

  const categoryLabel = product.categoryId?.name || "";

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-900/8"
    >
      {/* 4:3 Studio Image Frame */}
      <Link
        to={`/product/${product._id}`}
        className="relative aspect-[4/3] overflow-hidden bg-slate-100"
      >
        <img
          src={hovered ? sideImg : frontImg}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Subtle bottom hover scrim */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 via-black/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Top Left Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {isOnSale && (
            <span className="rounded-full bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] px-2.5 py-1 text-[10px] font-bold tracking-wider text-white uppercase shadow-sm">
              {discountPct > 0 ? `-${discountPct}% Off` : "Special Offer"}
            </span>
          )}
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase shadow-xs backdrop-blur-md ${
              isOut
                ? "bg-rose-900/85 text-white"
                : isLow
                  ? "bg-amber-100/95 text-amber-900"
                  : "bg-white/92 text-emerald-900"
            }`}
          >
            {isOut
              ? "Sold Out"
              : isLow
                ? `Only ${activeStock} Left`
                : "In Stock"}
          </span>
        </div>

        {/* Top Right Category Pill */}
        {categoryLabel && (
          <span className="absolute top-3 right-3 rounded-full bg-[#1C1F26]/75 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white backdrop-blur-md">
            {categoryLabel}
          </span>
        )}

        {/* Quick View cue on hover */}
        <span className="pointer-events-none absolute right-3 bottom-3 inline-flex translate-y-2 items-center gap-1 rounded-full bg-white/92 px-3 py-1 text-[10px] font-bold text-[#1C1F26] opacity-0 shadow-sm backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <Eye className="h-3 w-3 text-[#06B6D4]" />
          View Details
        </span>
      </Link>

      {/* Card Content */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div className="space-y-2.5">
          {/* Brand + Rx Badge */}
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[10px] font-bold tracking-[0.16em] text-[#64748B] uppercase">
              {product.brand || "Concept Eye Wear"}
            </p>
            {product.requiresPrescription && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-cyan-50 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-cyan-800 uppercase ring-1 ring-cyan-200/70">
                <Glasses className="h-2.5 w-2.5 text-[#06B6D4]" />
                Rx Ready
              </span>
            )}
          </div>

          {/* Product Name */}
          <Link to={`/product/${product._id}`} className="block">
            <h3 className="font-serif-display line-clamp-1 text-lg font-bold text-[#1C1F26] transition group-hover:text-[#0284C7]">
              {product.name}
            </h3>
          </Link>

          {/* Short Description */}
          {product.description && (
            <p className="line-clamp-2 text-xs leading-relaxed text-slate-500">
              {product.description}
            </p>
          )}

          {/* Optical Spec Chips */}
          {(specTags.length > 0 || hasDimensions) && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {specTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                >
                  {tag}
                </span>
              ))}
              {hasDimensions && (
                <span
                  title="Lens Width - Bridge - Temple Length (mm)"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-50 px-2 py-0.5 font-mono-num text-[10px] font-medium text-slate-500"
                >
                  <Ruler className="h-2.5 w-2.5 text-slate-400" />
                  {specs.lensWidth}-{specs.bridgeWidth}-{specs.templeLength}
                </span>
              )}
            </div>
          )}

          {/* Color Swatches */}
          {variants.length > 0 && (
            <div className="flex items-center gap-2 pt-1">
              <div className="flex items-center gap-1.5">
                {variants.map((v, idx) => (
                  <button
                    key={v.colorName}
                    type="button"
                    onClick={() => setActiveVariantIdx(idx)}
                    title={v.colorName}
                    className={`h-4 w-4 cursor-pointer rounded-full border transition ${
                      idx === activeVariantIdx
                        ? "scale-115 border-[#1C1F26] ring-2 ring-[#00D4FF]/50"
                        : "border-slate-300 hover:scale-105"
                    }`}
                    style={{ backgroundColor: v.colorHex }}
                  />
                ))}
              </div>
              <span className="truncate text-[11px] font-medium text-slate-500">
                {activeVariant?.colorName}
                {variants.length > 1 ? ` · ${variants.length} finishes` : ""}
              </span>
            </div>
          )}
        </div>

        {/* Footer: Price + CTA */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3.5">
          <div className="whitespace-nowrap">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono-num text-base font-extrabold text-[#1C1F26]">
                {currencySymbol} {effectivePrice.toLocaleString()}
              </span>
              {isOnSale && (
                <span className="font-mono-num text-[11px] text-slate-400 line-through">
                  {currencySymbol} {Number(product.basePrice).toLocaleString()}
                </span>
              )}
            </div>
            {product.sku && (
              <p className="font-mono-num text-[9px] font-medium tracking-wider text-slate-400 uppercase">
                SKU {product.sku}
              </p>
            )}
          </div>

          {product.requiresPrescription ? (
            <button
              type="button"
              disabled={isOut}
              onClick={() =>
                onConfigureLenses(product, activeVariant?.colorName || "")
              }
              className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#1C1F26] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-gradient-to-r hover:from-[#00D4FF] hover:to-[#3B82F6] disabled:cursor-not-allowed disabled:opacity-40 sm:px-4"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#00D4FF]" />
              Select Lenses
            </button>
          ) : (
            <button
              type="button"
              disabled={isOut}
              onClick={() =>
                dispatch(
                  addToCart({
                    product,
                    variantColor: activeVariant?.colorName || "",
                    quantity: 1,
                  }),
                )
              }
              className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#1C1F26]/25 bg-white px-3.5 py-2 text-xs font-bold text-[#1C1F26] transition hover:border-[#1C1F26] hover:bg-[#1C1F26] hover:text-white disabled:cursor-not-allowed disabled:opacity-40 sm:px-4"
            >
              <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
