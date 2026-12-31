import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  ExternalLink,
  Layers,
  Radio,
  Ruler,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
} from "lucide-react";

const STUDIO_LOOKS = [
  {
    id: "titanium",
    badge: "BETA-TITANIUM",
    title: "Aether Minimalist",
    specs: "51 □ 19 — 145 mm • 11g Featherlight",
    image:
      "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=1200&q=85",
    domainType: "OPTICAL",
    categorySlug: "eyeglasses",
    cta: "Shop Eyeglasses",
  },
  {
    id: "acetate",
    badge: "ITALIAN ACETATE",
    title: "Sculpted Tortoise & Noir",
    specs: "53 □ 18 — 142 mm • Hand-Polished",
    image:
      "https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=1200&q=85",
    domainType: "OPTICAL",
    categorySlug: "eyeglasses",
    cta: "Explore Acetate",
  },
  {
    id: "polarized",
    badge: "UV400 POLARIZED",
    title: "Solaris Aviator",
    specs: "55 □ 16 — 148 mm • Glare-Shield",
    image:
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1200&q=85",
    domainType: "OPTICAL",
    categorySlug: "sunglasses",
    cta: "Shop Sunglasses",
  },
];

const LENS_COATINGS = [
  {
    id: "clear",
    label: "Clear AR+",
    desc: "99.4% light transmission • Multi-layer anti-reflective",
    overlayClass: "bg-cyan-400/5",
    dotClass: "bg-white",
  },
  {
    id: "bluecut",
    label: "BlueCut Digital",
    desc: "Filters 420nm screen glare • Ideal for work & study",
    overlayClass: "bg-cyan-500/20 mix-blend-screen",
    dotClass: "bg-[#00D4FF]",
  },
  {
    id: "photochromic",
    label: "Transitions",
    desc: "Adapts indoors to sunlight in seconds • UV400",
    overlayClass: "bg-purple-600/25 mix-blend-multiply",
    dotClass: "bg-[#A855F7]",
  },
  {
    id: "polarized",
    label: "Sun Polarized",
    desc: "Blocks 100% UVA/UVB & harsh road reflections",
    overlayClass: "bg-slate-950/45",
    dotClass: "bg-[#3B82F6]",
  },
];

function GoogleIcon({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} xmlns="http://www.w3.org/2000/svg">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export default function Hero({ onJumpTo }) {
  const { socketConnected, storeSettings } = useSelector(
    (state) => state.catalog,
  );
  const currencySymbol = storeSettings?.currencySymbol || "Rs.";

  const [lookIdx, setLookIdx] = useState(0);
  const [coatingIdx, setCoatingIdx] = useState(1);

  const activeLook = STUDIO_LOOKS[lookIdx];
  const activeCoating = LENS_COATINGS[coatingIdx];

  return (
    <section className="relative overflow-hidden bg-[#07090F] text-white">
      {/* Subtle Optical Precision Grid + Logo Ambient Glows */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #00D4FF 1px, transparent 1px), linear-gradient(to bottom, #A855F7 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div className="pointer-events-none absolute -top-36 -left-36 h-[420px] w-[420px] rounded-full bg-[#00D4FF]/15 blur-[130px]" />
      <div className="pointer-events-none absolute right-[-10%] bottom-[-25%] h-[420px] w-[420px] rounded-full bg-[#A855F7]/20 blur-[130px]" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-10 lg:py-16">
        {/* LEFT COLUMN — Optician Authority & CTAs */}
        <div className="space-y-6 lg:col-span-5">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-cyan-400/30 bg-white/5 px-3.5 py-1.5 text-[10px] font-bold tracking-widest text-[#00D4FF] uppercase sm:text-[11px]">
            <Radio
              className={`h-3.5 w-3.5 ${
                socketConnected ? "text-emerald-400" : "text-amber-400"
              }`}
            />
            Computerized Eye Testing • Qualified Opticians
          </div>

          <h1 className="font-serif-display text-3xl leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-[3.35rem]">
            Tailored Vision.{" "}
            <span className="bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] bg-clip-text text-transparent">
              Engineered Clarity.
            </span>
          </h1>

          <p className="max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
            From digital autorefractor diagnostics to hand-finished beta-titanium
            frames and custom Zeiss-grade lenses—every pair is calibrated in{" "}
            <strong className="text-white">
              {storeSettings?.currencyCode || "PKR"} ({currencySymbol})
            </strong>
            .
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onJumpTo("OPTICAL", "eyeglasses")}
              className="flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] px-7 text-xs font-bold tracking-widest text-white uppercase shadow-lg shadow-cyan-500/25 transition hover:opacity-95"
            >
              Shop Eyeglasses
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onJumpTo("OPTICAL", "sunglasses")}
              className="flex h-12 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-xs font-bold tracking-widest text-white uppercase transition hover:border-[#00D4FF] hover:bg-white/10"
            >
              <Sun className="h-4 w-4 text-[#00D4FF]" />
              Sunglasses
            </button>

            <Link
              to="/track-order"
              className="px-2 py-2 text-xs font-bold tracking-wider text-slate-300 underline decoration-cyan-400/50 underline-offset-4 transition hover:text-[#00D4FF]"
            >
              Track Order
            </Link>
          </div>

          {/* Optical Studio Credentials */}
          <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-5 sm:gap-5">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <Eye className="mb-1.5 h-4 w-4 text-[#00D4FF]" />
              <p className="font-mono-num text-base font-bold text-white sm:text-lg">
                Digital Rx
              </p>
              <p className="text-[10px] text-slate-400">
                Computerized Exam
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <ShieldCheck className="mb-1.5 h-4 w-4 text-[#3B82F6]" />
              <p className="font-mono-num text-base font-bold text-white sm:text-lg">
                100% UV
              </p>
              <p className="text-[10px] text-slate-400">
                BlueCut &amp; AR+ Lab
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <Layers className="mb-1.5 h-4 w-4 text-[#A855F7]" />
              <p className="font-mono-num text-base font-bold text-white sm:text-lg">
                24 Hours
              </p>
              <p className="text-[10px] text-slate-400">
                Express Frame Fit
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — Interactive Optical Studio & Lens Coating Lab */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#0D1017] shadow-2xl">
            {/* Showcase Visual + Live Lens Coating Overlay */}
            <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/9]">
              <img
                src={activeLook.image}
                alt={activeLook.title}
                className="h-full w-full object-cover transition-all duration-500"
              />
              {/* Interactive Lens Coating Filter Simulation */}
              <div
                className={`pointer-events-none absolute inset-0 transition-all duration-500 ${activeCoating.overlayClass}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D1017] via-[#0D1017]/30 to-transparent" />

              {/* Top-Left Live Optical Spec Pill */}
              <div className="absolute top-3 left-3 z-20 hidden items-center gap-2 rounded-full border border-white/15 bg-[#07090F]/80 px-3.5 py-1.5 text-[10px] font-bold tracking-wider text-slate-200 backdrop-blur-md sm:inline-flex">
                <Ruler className="h-3.5 w-3.5 text-[#00D4FF]" />
                <span className="font-mono-num">{activeLook.specs}</span>
              </div>

              {/* Top-Right Google Reviews Badge */}
              <a
                href={
                  storeSettings?.googleMapsUrl ||
                  "https://share.google/aN9InOIrQag2I2APf"
                }
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Concept Eye Wear on Google Reviews and Maps"
                className="absolute top-3 right-3 z-20 flex items-center gap-2 rounded-2xl border border-white/20 bg-white/95 px-2.5 py-1.5 text-stone-900 shadow-lg backdrop-blur-md transition hover:border-[#00D4FF] sm:top-4 sm:right-4 sm:px-3.5 sm:py-2"
              >
                <GoogleIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                <div className="leading-tight">
                  <div className="flex items-center gap-1">
                    {storeSettings?.googleRating && (
                      <span className="font-mono-num text-xs font-extrabold">
                        {storeSettings.googleRating}
                      </span>
                    )}
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className="h-3 w-3 fill-[#FBBC05] text-[#FBBC05]"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="flex items-center gap-1 text-[10px] font-bold text-stone-600">
                    <span>
                      {storeSettings?.googleReviewCount
                        ? `${storeSettings.googleReviewCount} Reviews`
                        : "Google Reviews"}
                    </span>
                    <ExternalLink className="h-2.5 w-2.5 text-stone-400" />
                  </p>
                </div>
              </a>

              {/* Bottom Overlay: Active Look & Direct Shop CTA */}
              <div className="absolute right-4 bottom-4 left-4 z-10 flex flex-wrap items-end justify-between gap-3 sm:right-6 sm:bottom-5 sm:left-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#00D4FF]/20 to-[#A855F7]/20 px-3 py-1 text-[10px] font-bold tracking-widest text-[#00D4FF] uppercase backdrop-blur-md">
                    <Sparkles className="h-3 w-3" />
                    {activeLook.badge}
                  </span>
                  <h2 className="font-serif-display mt-1 text-xl font-bold text-white sm:text-2xl">
                    {activeLook.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onJumpTo(activeLook.domainType, activeLook.categorySlug)
                  }
                  className="flex h-10 items-center gap-1.5 rounded-full bg-white px-5 text-[11px] font-bold tracking-wider text-stone-950 uppercase shadow-lg transition hover:bg-[#00D4FF] hover:text-white"
                >
                  {activeLook.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Interactive Controls Panel: Lens Coating Previewer + Look Switcher */}
            <div className="space-y-4 border-t border-white/10 p-4 sm:p-5">
              {/* Lens Coating Simulator */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] font-bold tracking-widest text-[#00D4FF] uppercase">
                    Interactive Lens Lab Preview
                  </p>
                  <p className="text-xs text-slate-300">{activeCoating.desc}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {LENS_COATINGS.map((coat, idx) => (
                    <button
                      key={coat.id}
                      type="button"
                      onClick={() => setCoatingIdx(idx)}
                      className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                        idx === coatingIdx
                          ? "border-[#00D4FF] bg-[#00D4FF]/15 text-white"
                          : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${coat.dotClass}`}
                      />
                      {coat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Frame Look Switcher */}
              <div className="grid grid-cols-1 gap-2 border-t border-white/10 pt-3 sm:grid-cols-3">
                {STUDIO_LOOKS.map((look, idx) => (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => setLookIdx(idx)}
                    className={`flex items-center gap-3 rounded-2xl border p-2.5 text-left transition ${
                      idx === lookIdx
                        ? "border-[#A855F7] bg-gradient-to-r from-[#00D4FF]/10 to-[#A855F7]/15 text-white"
                        : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    <img
                      src={look.image}
                      alt={look.title}
                      className="h-10 w-12 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{look.title}</p>
                      <p className="truncate text-[10px] text-slate-400">
                        {look.badge}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
