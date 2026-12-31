import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  Sparkles,
  Eye,
  ShieldCheck,
  Award,
  Layers,
  Star,
} from "lucide-react";
import { setFilterCriteria } from "../features/catalogSlice";
import Hero from "../components/Hero";
import ProductCard from "../components/ProductCard";
import LensConfigurator from "../components/LensConfigurator";

// Automatically discovers every GIF/image placed in src/assets/hero/
// so new animations dropped into that folder are included in the carousel automatically.
const heroGifModules = import.meta.glob(
  "../assets/hero-images/*.{webp,WEBP,png,PNG,jpg,JPG,jpeg,JPEG}",
  { eager: true, import: "default" },
);

const formatGifTitle = (filePath) => {
  const fileName = filePath.split("/").pop() || "Frame";
  return fileName
    .replace(/\.[^/.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

const MARQUEE_ITEMS = [
  "JAPANESE BETA-TITANIUM",
  "ITALIAN MAZZUCCHELLI ACETATE",
  "ZEISS-GRADE BLUECUT LENSES",
  "SAME-DAY ISLAMABAD LAB FITTING",
  "COMPLIMENTARY DIGITAL PD SCAN",
  "12-MONTH FRAME WARRANTY",
];

export default function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { productsById, featuredReviews } = useSelector(
    (state) => state.catalog,
  );
  const [configProduct, setConfigProduct] = useState(null);
  const [configColor, setConfigColor] = useState("");
  const [activeTab, setActiveTab] = useState("ALL");

  const allProducts = useMemo(
    () => Object.values(productsById).filter((p) => p && p.isActive),
    [productsById],
  );

  const marqueeGifs = useMemo(() => {
    return Object.entries(heroGifModules)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([path, src]) => ({
        id: path,
        src,
        title: formatGifTitle(path),
      }));
  }, []);

  const showcasedProducts = useMemo(() => {
    const optical = allProducts.filter((p) => p.domainType === "OPTICAL");
    if (activeTab === "GLASSES") {
      return optical.filter((p) => p.categoryId?.slug === "eyeglasses");
    }
    if (activeTab === "SUNGLASSES") {
      return optical.filter((p) => p.categoryId?.slug === "sunglasses");
    }
    if (activeTab === "CONTACTS") {
      return optical.filter((p) => p.categoryId?.slug === "contact-lenses");
    }
    return optical.slice(0, 6);
  }, [allProducts, activeTab]);

  const jumpTo = (domainType, categorySlug = "ALL", extra = {}) => {
    dispatch(setFilterCriteria({ domainType, categorySlug, ...extra }));
    navigate("/catalog");
  };

  return (
    <div className="space-y-16 pb-16 sm:space-y-24 sm:pb-24">
      <Hero onJumpTo={jumpTo} />

      {/* 2. INFINITE EDITORIAL MARQUEE WITH ANIMATED GIFS */}
      <div className="!mt-0 overflow-hidden border-y border-slate-200 bg-white py-3">
        <div className="animate-marquee items-center gap-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, idx) => {
            const gif =
              marqueeGifs.length > 0
                ? marqueeGifs[idx % marqueeGifs.length]
                : null;
            return (
              <span
                key={idx}
                className="flex shrink-0 items-center gap-3 text-xs font-bold tracking-[0.22em] text-stone-700 uppercase"
              >
                {gif ? (
                  <img
                    src={gif.src}
                    alt={gif.title}
                    className="h-9 w-12 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[#06B6D4]" />
                )}
                {text}
              </span>
            );
          })}
        </div>
      </div>

      {/* 3. BENTO CATEGORY SHOWCASE */}
      <section id="catalog-preview" className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="bg-gradient-to-r from-[#00D4FF] to-[#A855F7] bg-clip-text text-xs font-bold tracking-widest text-transparent uppercase">
              Curated Departments
            </p>
            <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#1E3A8A] sm:text-4xl">
              Crafted for Every Perspective
            </h2>
          </div>
          <Link
            to="/catalog"
            className="text-xs font-bold tracking-widest text-slate-700 uppercase transition hover:text-[#06B6D4]"
          >
            Browse Full Catalog →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {[
            {
              title: "Glasses",
              subtitle: "Titanium & Italian Acetate",
              img: "https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=800&q=80",
              action: () => jumpTo("OPTICAL", "eyeglasses"),
            },
            {
              title: "Sun Glasses",
              subtitle: "Polarized UV400 Icons",
              img: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
              action: () => jumpTo("OPTICAL", "sunglasses"),
            },
            {
              title: "Contacts",
              subtitle: "Breathable Daily Hydrogel",
              img: "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80",
              action: () => jumpTo("OPTICAL", "contact-lenses"),
            },
            {
              title: "Accessories",
              subtitle: "Leather Cases & Care Kits",
              img: "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=800&q=80",
              action: () => jumpTo("OPTICAL", "accessories"),
            },
          ].map((cat) => (
            <button
              key={cat.title}
              type="button"
              onClick={cat.action}
              className="group relative h-64 overflow-hidden rounded-3xl border border-stone-200 text-left shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:shadow-2xl sm:h-80 sm:rounded-[2rem]"
            >
              <img
                src={cat.img}
                alt={cat.title}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute right-5 bottom-5 left-5 flex items-end justify-between text-white">
                <div>
                  <p className="text-[11px] font-semibold text-[#00D4FF]">
                    {cat.subtitle}
                  </p>
                  <h3 className="font-serif-display text-2xl font-bold text-white">
                    {cat.title}
                  </h3>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 backdrop-blur-md transition group-hover:bg-[#00D4FF] group-hover:text-slate-950">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. INTERACTIVE COLLECTION SHOWCASE WITH TABS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="bg-gradient-to-r from-[#00D4FF] to-[#A855F7] bg-clip-text text-xs font-bold tracking-widest text-transparent uppercase">
              Live Boutique Feed
            </p>
            <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#1E3A8A] sm:text-3xl">
              Signature Eyewear Selection
            </h2>
          </div>

          <div className="flex max-w-full flex-nowrap gap-1 overflow-x-auto rounded-full border border-slate-200 bg-white p-1.5 shadow-xs sm:gap-1.5">
            {[
              { id: "ALL", label: "Featured" },
              { id: "GLASSES", label: "Glasses" },
              { id: "SUNGLASSES", label: "Sun Glasses" },
              { id: "CONTACTS", label: "Contacts" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-bold transition sm:px-5 ${
                  activeTab === tab.id
                    ? "bg-[#090B10] text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {showcasedProducts.map((prod) => (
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
      </section>

      {/* 5. SHOP BY SILHOUETTE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:rounded-[2.5rem] sm:p-8 lg:p-12">
          <div className="mb-6 text-center sm:mb-8">
            <p className="bg-gradient-to-r from-[#00D4FF] to-[#A855F7] bg-clip-text text-xs font-bold tracking-widest text-transparent uppercase">
              Tailored Geometry
            </p>
            <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#1E3A8A] sm:text-3xl">
              Discover Your Ideal Frame Shape
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {[
              { shape: "Round", subtitle: "Scholarly & Balanced" },
              { shape: "Rectangle", subtitle: "Sharp & Tailored" },
              { shape: "Aviator", subtitle: "Double-Bridge Icon" },
              { shape: "Cat-Eye", subtitle: "Sculpted Lift" },
              { shape: "Geometric", subtitle: "Avant-Garde Rimless" },
            ].map((item, idx) => (
              <button
                key={item.shape}
                type="button"
                onClick={() =>
                  jumpTo("OPTICAL", "ALL", { frameShape: item.shape })
                }
                className={`group rounded-3xl border border-slate-200 bg-[#F8FAFC] p-4 text-left transition duration-300 hover:-translate-y-1.5 hover:border-[#00D4FF] hover:bg-white hover:shadow-xl sm:p-6 ${
                  idx === 4 ? "col-span-2 sm:col-span-1" : ""
                }`}
              >
                <Eye className="mb-4 h-6 w-6 text-[#06B6D4] transition duration-300 group-hover:scale-110" />
                <p className="font-serif-display text-lg font-bold text-[#1C1F26]">
                  {item.shape}
                </p>
                <p className="mt-1 text-xs text-stone-500">{item.subtitle}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. VERIFIED CLIENT FEEDBACK (CURATED BY ADMIN) */}
      {featuredReviews && featuredReviews.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="bg-gradient-to-r from-[#00D4FF] to-[#A855F7] bg-clip-text text-xs font-bold tracking-widest text-transparent uppercase">
                Verified Client Reflections
              </p>
              <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#1E3A8A] sm:text-4xl">
                Loved Across Pakistan
              </h2>
            </div>
            <Link
              to="/account"
              className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-xs font-bold tracking-wider text-stone-800 uppercase transition hover:border-stone-900"
            >
              Review a Completed Order →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {featuredReviews.map((rev) => (
              <div
                key={rev._id}
                className="group flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition duration-300 hover:-translate-y-1.5 hover:border-[#00D4FF]/60 hover:shadow-xl sm:rounded-[2rem] sm:p-7"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-4 w-4 ${
                            n <= rev.rating
                              ? "fill-[#00D4FF] text-[#00D4FF]"
                              : "text-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      Verified Order
                    </span>
                  </div>

                  {rev.title && (
                    <h4 className="font-serif-display text-lg font-bold text-[#1C1F26]">
                      {rev.title}
                    </h4>
                  )}
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-6 border-t border-stone-100 pt-4">
                  <p className="text-xs font-bold text-[#1C1F26]">
                    {rev.customerName}{" "}
                    <span className="font-normal text-stone-400">
                      • {rev.customerCity || "Pakistan"}
                    </span>
                  </p>
                  {rev.productNames?.length > 0 && (
                    <p className="mt-0.5 truncate text-[11px] font-medium text-[#06B6D4]">
                      {rev.productNames.join(", ")}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 7. TRUST & STUDIO PROMISE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-6 rounded-3xl bg-[#090B10] p-6 text-white shadow-2xl sm:rounded-[2.5rem] sm:p-8 md:grid-cols-3 lg:p-10">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#00D4FF]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold">12-Month Studio Warranty</h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Complimentary hinge tuning, nose pad swaps, and ultrasonic care
                at our F-7 Markaz studio.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#3B82F6]">
              <Layers className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold">Digital Rx Precision</h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Every SPH, CYL, AXIS, and PD measurement is verified by a
                licensed optometrist before edging.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#A855F7]">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-bold">Real-Time Stock Guarantee</h4>
              <p className="mt-1 text-xs leading-relaxed text-stone-400">
                Live WebSocket inventory &amp; PKR pricing synced directly with
                our Islamabad flagship POS.
              </p>
            </div>
          </div>
        </div>
      </section>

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
