import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowLeft,
  Sparkles,
  ShoppingBag,
  Ruler,
  CheckCircle2,
} from "lucide-react";
import { addToCart } from "../features/cartSlice";
import LensConfigurator from "../components/LensConfigurator";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const product = useSelector((state) => state.catalog.productsById[id]);
  const currencySymbol = useSelector(
    (state) => state.catalog.storeSettings?.currencySymbol || "Rs.",
  );

  const [variantIdx, setVariantIdx] = useState(0);
  const [configOpen, setConfigOpen] = useState(false);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-20 text-center">
        <p className="font-serif-display text-2xl">Product not found</p>
        <button
          type="button"
          onClick={() => navigate("/catalog")}
          className="mt-4 rounded-full bg-stone-900 px-6 py-2.5 text-xs font-bold text-white"
        >
          Back to Catalog
        </button>
      </div>
    );
  }

  const variants = product.colorVariants || [];
  const activeVariant = variants[variantIdx];
  const heroImg =
    activeVariant?.imageFront ||
    product.images?.[0] ||
    "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=1000&q=80";

  const variantPrice =
    activeVariant?.priceOverride !== null &&
    activeVariant?.priceOverride !== undefined
      ? Number(activeVariant.priceOverride)
      : null;
  const effectivePrice =
    variantPrice !== null
      ? variantPrice
      : product.salePrice !== null && product.salePrice !== undefined
        ? product.salePrice
        : product.basePrice;
  const activeStock =
    activeVariant?.stockQuantity !== null &&
    activeVariant?.stockQuantity !== undefined
      ? Number(activeVariant.stockQuantity)
      : Number(product.stockQuantity || 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 text-xs font-bold tracking-wider text-stone-500 uppercase hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Studio Image */}
        <div className="overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-sm">
          <img
            src={heroImg}
            alt={product.name}
            className="aspect-[4/3] w-full object-cover"
          />
        </div>

        {/* Details */}
        <div className="flex flex-col justify-between space-y-6">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#06B6D4] uppercase">
              {product.brand} • SKU {product.sku}
            </p>
            <h1 className="font-serif-display mt-2 text-2xl font-bold text-[#1E3A8A] sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="font-mono-num text-2xl font-bold text-stone-900 sm:text-3xl">
                {currencySymbol} {Number(effectivePrice).toLocaleString()}
              </span>
              {product.salePrice !== null &&
                product.salePrice !== undefined &&
                product.salePrice < product.basePrice && (
                  <span className="font-mono-num text-base text-stone-400 line-through">
                    {currencySymbol} {Number(product.basePrice).toLocaleString()}
                  </span>
                )}
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                {activeStock > 0
                  ? `${activeStock} In Stock`
                  : "Out of Stock"}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-stone-600">
              {product.description}
            </p>

            {/* Color Variants */}
            {variants.length > 0 && (
              <div className="mt-6">
                <p className="mb-2 text-xs font-bold tracking-wider text-stone-500 uppercase">
                  Finish: {activeVariant?.colorName}
                </p>
                <div className="flex gap-3">
                  {variants.map((v, i) => (
                    <button
                      key={v.colorName}
                      type="button"
                      onClick={() => setVariantIdx(i)}
                      className={`h-8 w-8 rounded-full border-2 transition ${
                        i === variantIdx
                          ? "scale-110 border-stone-900 ring-2 ring-[#06B6D4]/40"
                          : "border-stone-200"
                      }`}
                      style={{ backgroundColor: v.colorHex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Optical Specs */}
            {product.domainType === "OPTICAL" &&
              product.opticalSpecs?.frameShape !== "N/A" && (
                <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-4">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wider text-stone-500 uppercase">
                    <Ruler className="h-4 w-4 text-[#06B6D4]" />
                    Optical Dimensions
                  </p>
                  <div className="grid grid-cols-3 gap-3 font-mono-num text-xs">
                    <div>
                      <span className="text-stone-400">Lens Width</span>
                      <p className="font-bold">
                        {product.opticalSpecs.lensWidth} mm
                      </p>
                    </div>
                    <div>
                      <span className="text-stone-400">Bridge</span>
                      <p className="font-bold">
                        {product.opticalSpecs.bridgeWidth} mm
                      </p>
                    </div>
                    <div>
                      <span className="text-stone-400">Temple</span>
                      <p className="font-bold">
                        {product.opticalSpecs.templeLength} mm
                      </p>
                    </div>
                  </div>
                </div>
              )}
          </div>

          <div className="space-y-3 pt-4">
            {activeStock <= 0 && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-center text-xs font-bold text-rose-700">
                {activeVariant?.colorName
                  ? `${activeVariant.colorName} is currently out of stock`
                  : "Currently out of stock"}
              </p>
            )}
            {product.requiresPrescription ? (
              <button
                type="button"
                disabled={activeStock <= 0}
                onClick={() => setConfigOpen(true)}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#090B10] px-4 text-xs font-bold tracking-widest text-white uppercase shadow-xl transition hover:bg-[#3B82F6] disabled:opacity-40 sm:h-14"
              >
                <Sparkles className="h-4 w-4 text-[#06B6D4]" />
                {activeStock <= 0
                  ? "Out of Stock"
                  : "Configure Prescription & Lenses"}
              </button>
            ) : (
              <button
                type="button"
                disabled={activeStock <= 0}
                onClick={() =>
                  dispatch(
                    addToCart({
                      product,
                      variantColor: activeVariant?.colorName || "",
                      quantity: 1,
                    }),
                  )
                }
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#090B10] px-4 text-xs font-bold tracking-widest text-white uppercase shadow-xl transition hover:bg-[#3B82F6] disabled:opacity-40 sm:h-14"
              >
                <ShoppingBag className="h-4 w-4" />
                {activeStock <= 0 ? "Out of Stock" : "Add to Cart"}
              </button>
            )}
            <p className="flex items-center justify-center gap-1.5 text-xs text-stone-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
              Complimentary insured courier delivery & 30-day studio adjustment
            </p>
          </div>
        </div>
      </div>

      {configOpen && (
        <LensConfigurator
          product={product}
          selectedColor={activeVariant?.colorName || ""}
          onClose={() => setConfigOpen(false)}
        />
      )}
    </div>
  );
}
