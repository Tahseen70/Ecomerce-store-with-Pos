import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Sparkles, ShoppingCart } from "lucide-react";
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

  const effectivePrice =
    product.salePrice !== null && product.salePrice !== undefined
      ? product.salePrice
      : product.basePrice;
  const isOnSale =
    product.salePrice !== null &&
    product.salePrice !== undefined &&
    product.salePrice < product.basePrice;

  const isOut = product.stockQuantity <= 0;
  const isLow =
    product.stockQuantity > 0 &&
    product.stockQuantity <= (product.lowStockThreshold || 5);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-stone-900/5"
    >
      {/* 4:3 Studio Image Frame */}
      <Link
        to={`/product/${product._id}`}
        className="relative aspect-[4/3] overflow-hidden bg-stone-100"
      >
        <img
          src={hovered ? sideImg : frontImg}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex gap-1.5">
          {isOnSale && (
            <span className="rounded-full bg-gradient-to-r from-[#00D4FF] to-[#A855F7] px-3 py-1 text-[10px] font-bold tracking-wider text-white uppercase">
              Special Offer
            </span>
          )}
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase backdrop-blur-md ${
              isOut
                ? "bg-rose-900/80 text-white"
                : isLow
                  ? "bg-amber-100/90 text-amber-900"
                  : "bg-white/90 text-emerald-900"
            }`}
          >
            {isOut
              ? "Sold Out"
              : isLow
                ? `Only ${product.stockQuantity} Left`
                : "In Stock"}
          </span>
        </div>
      </Link>

      {/* Card Content */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {/* Color Swatches */}
          {variants.length > 0 && (
            <div className="mb-2.5 flex items-center gap-2">
              {variants.map((v, idx) => (
                <button
                  key={v.colorName}
                  type="button"
                  onClick={() => setActiveVariantIdx(idx)}
                  title={v.colorName}
                  className={`h-4 w-4 rounded-full border transition ${
                    idx === activeVariantIdx
                      ? "scale-125 border-slate-900 ring-2 ring-[#00D4FF]/50"
                      : "border-slate-300"
                  }`}
                  style={{ backgroundColor: v.colorHex }}
                />
              ))}
              <span className="text-[11px] text-stone-400">
                {activeVariant?.colorName}
              </span>
            </div>
          )}

          <p className="text-[11px] font-bold tracking-widest text-stone-400 uppercase">
            {product.brand}
          </p>
          <Link to={`/product/${product._id}`}>
            <h3 className="font-serif-display mt-0.5 text-lg font-bold text-slate-900 transition group-hover:text-[#06B6D4]">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3.5">
          <div className="flex items-baseline gap-2">
            <span className="font-mono-num text-base font-bold text-stone-900">
              {currencySymbol} {Number(effectivePrice).toLocaleString()}
            </span>
            {isOnSale && (
              <span className="font-mono-num text-xs text-stone-400 line-through">
                {currencySymbol} {Number(product.basePrice).toLocaleString()}
              </span>
            )}
          </div>

          {product.requiresPrescription ? (
            <button
              type="button"
              disabled={isOut}
              onClick={() =>
                onConfigureLenses(product, activeVariant?.colorName || "")
              }
              className="flex items-center gap-1.5 rounded-full bg-[#090B10] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#3B82F6] disabled:opacity-40"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#06B6D4]" />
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
              className="flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-stone-900 transition hover:border-stone-900 hover:bg-stone-900 hover:text-white disabled:opacity-40"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
