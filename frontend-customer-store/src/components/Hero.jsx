import React from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Eye,
  ExternalLink,
  MessageCircle,
  Radio,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
} from "lucide-react";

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

  return (
    <section className="relative overflow-hidden bg-[#07090F] text-white">
      {/* Subtle Logo-Matched Ambient Glows */}
      <div className="pointer-events-none absolute -top-44 left-1/4 h-[460px] w-[460px] rounded-full bg-[#00D4FF]/14 blur-[140px]" />
      <div className="pointer-events-none absolute right-0 bottom-[-20%] h-[420px] w-[420px] rounded-full bg-[#A855F7]/18 blur-[140px]" />

      <div className="relative mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-16">
        {/* 1. EDITORIAL TOP STATEMENT */}
        <div className="mb-8 flex flex-col justify-between gap-6 lg:mb-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-cyan-400/25 bg-white/[0.04] px-3.5 py-1.5 text-[10px] font-bold tracking-widest text-[#00D4FF] uppercase sm:text-[11px]">
              <Radio
                className={`h-3.5 w-3.5 ${
                  socketConnected ? "text-emerald-400" : "text-amber-400"
                }`}
              />
              Computerized Eye Testing • Qualified Opticians
            </div>

            <h1 className="font-serif-display text-4xl leading-[1.04] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Precision Optics.{" "}
              <span className="bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] bg-clip-text text-transparent">
                Crafted Around Your Vision.
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onJumpTo("OPTICAL", "eyeglasses")}
              className="flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] px-6 text-xs font-bold tracking-wider text-white uppercase shadow-lg shadow-cyan-500/20 transition hover:opacity-95"
            >
              Shop Eyeglasses
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onJumpTo("OPTICAL", "sunglasses")}
              className="flex h-11 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 text-xs font-bold tracking-wider text-white uppercase transition hover:border-[#00D4FF]"
            >
              <Sun className="h-4 w-4 text-[#00D4FF]" />
              Sunglasses
            </button>
            <Link
              to="/track-order"
              className="flex h-11 items-center rounded-full border border-white/15 px-5 text-xs font-bold tracking-wider text-slate-300 uppercase transition hover:border-white/40 hover:text-white"
            >
              Track Order
            </Link>
          </div>
        </div>

        {/* 2. ASYMMETRIC EDITORIAL BENTO GRID */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
          {/* MAIN FEATURE BENTO CARD (7 Cols) */}
          <div className="group relative overflow-hidden rounded-3xl border border-white/15 bg-[#0D1017] lg:col-span-7">
            <div className="relative h-[340px] w-full sm:h-[420px]">
              <img
                src="https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=1400&q=85"
                alt="Concept Eye Wear Flagship Collection"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07090F] via-[#07090F]/45 to-transparent" />

              {/* Top-left Optical Spec Tag */}
              <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#07090F]/75 px-3.5 py-1.5 text-[10px] font-bold tracking-widest text-slate-200 uppercase backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[#00D4FF]" />
                Custom Prescription Ready • Far, Near &amp; Bifocal
              </div>

              {/* Bottom Content inside Main Bento */}
              <div className="absolute right-5 bottom-5 left-5 space-y-4 sm:right-7 sm:bottom-7 sm:left-7">
                <div>
                  <h2 className="font-serif-display text-2xl font-bold text-white sm:text-3xl">
                    Configure Any Frame With Your Exact Eye Number
                  </h2>
                  <p className="mt-1 max-w-xl text-xs text-slate-300 sm:text-sm">
                    Select Far Vision, Near Reading, or Progressive lenses—enter
                    your Minus/Plus power for Left &amp; Right eyes at checkout.
                  </p>
                </div>

                {/* Quick Vision Shortcuts */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: "Far / Distance Frames", slug: "eyeglasses" },
                    { label: "Reading & Near", slug: "eyeglasses" },
                    { label: "Polarized Sun", slug: "sunglasses" },
                    { label: "Contact Lenses", slug: "contact-lenses" },
                  ].map((pill) => (
                    <button
                      key={pill.label}
                      type="button"
                      onClick={() => onJumpTo("OPTICAL", pill.slug)}
                      className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold text-white backdrop-blur-md transition hover:border-[#00D4FF] hover:bg-[#00D4FF] hover:text-slate-950"
                    >
                      {pill.label} →
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT STACKED BENTO (5 Cols) */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5 lg:gap-5">
            {/* Top Right Card: WhatsApp Optician & Computerized Eye Testing */}
            <div className="flex flex-1 flex-col justify-between rounded-3xl border border-white/15 bg-gradient-to-br from-[#0F172A] via-[#0D1017] to-[#1E1B4B]/60 p-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#00D4FF]/15 px-3 py-1 text-[10px] font-bold tracking-widest text-[#00D4FF] uppercase">
                    Direct Optician Desk
                  </span>
                  <Eye className="h-5 w-5 text-[#A855F7]" />
                </div>
                <h3 className="font-serif-display mt-3 text-xl font-bold text-white sm:text-2xl">
                  Need Help Reading Your Prescription?
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  Send a photo of your eye test slip to our qualified
                  opticians on WhatsApp for instant frame &amp; lens guidance.
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <div>
                  <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    WhatsApp Helpline
                  </p>
                  <p className="font-mono-num text-sm font-bold text-white">
                    0336-6332221
                  </p>
                </div>
                <a
                  href="https://wa.me/923366332221?text=Hi%20Concept%20Eye%20Wear%2C%20I%20need%20help%20with%20my%20eyewear%20prescription."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-emerald-500 px-4 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
              </div>
            </div>

            {/* Bottom Right Split: Google Reviews + Optical Guarantee */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5">
              <a
                href={
                  storeSettings?.googleMapsUrl ||
                  "https://share.google/aN9InOIrQag2I2APf"
                }
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-3xl border border-white/20 bg-white p-5 text-slate-900 shadow-xl transition hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <GoogleIcon className="h-6 w-6" />
                  <ExternalLink className="h-4 w-4 text-slate-400 transition group-hover:text-[#3B82F6]" />
                </div>
                <div className="mt-4">
                  <div className="flex items-center gap-1.5">
                    {storeSettings?.googleRating && (
                      <span className="font-mono-num text-lg font-extrabold text-slate-900">
                        {storeSettings.googleRating}
                      </span>
                    )}
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className="h-3.5 w-3.5 fill-[#FBBC05] text-[#FBBC05]"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-1 text-xs font-bold text-slate-600">
                    {storeSettings?.googleReviewCount
                      ? `${storeSettings.googleReviewCount} Google Reviews`
                      : "Verified Google Reviews"}
                  </p>
                </div>
              </a>

              <button
                type="button"
                onClick={() => onJumpTo("OPTICAL", "ALL")}
                className="group flex flex-col justify-between rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-[#00D4FF]/15 via-[#3B82F6]/15 to-[#A855F7]/20 p-5 text-left transition hover:border-[#00D4FF]"
              >
                <div className="flex items-center justify-between">
                  <ShieldCheck className="h-6 w-6 text-[#00D4FF]" />
                  <ArrowUpRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </div>
                <div className="mt-4">
                  <p className="font-mono-num text-lg font-extrabold text-white">
                    {currencySymbol} Transparent
                  </p>
                  <p className="mt-0.5 text-xs text-slate-300">
                    100% UV400 &amp; BlueCut Lab Pricing
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
