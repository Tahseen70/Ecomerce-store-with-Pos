import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  ExternalLink,
  Glasses,
  Headphones,
  MessageCircle,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";

const heroAssetModules = import.meta.glob(
  "../assets/hero-images/*.{webp,WEBP,png,PNG,jpg,JPG,jpeg,JPEG}",
  { eager: true, import: "default" },
);

const formatTitle = (filePath) => {
  const fileName = filePath.split("/").pop() || "Frame";
  return fileName
    .replace(/\.[^/.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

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
  const { storeSettings } = useSelector((state) => state.catalog);

  const assets = useMemo(() => {
    return Object.entries(heroAssetModules)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([path, src]) => ({
        id: path,
        src,
        title: formatTitle(path),
      }));
  }, []);

  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (assets.length <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % assets.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [assets.length]);

  const count = Math.max(assets.length, 1);
  const activeAsset = assets[activeIdx % count];
  const satellites = [
    assets[(activeIdx + 1) % count],
    assets[(activeIdx + 2) % count],
    assets[(activeIdx + 3) % count],
    assets[(activeIdx + 4) % count],
  ].filter(Boolean);

  return (
    <section className="relative isolate overflow-hidden bg-[#07090F] text-white">
      <style>{`
        @keyframes heroFloatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(1deg); }
        }
        @keyframes heroDriftA {
          0%, 100% { transform: translate(0px, 0px) rotate(-6deg); }
          50% { transform: translate(10px, -14px) rotate(-2deg); }
        }
        @keyframes heroDriftB {
          0%, 100% { transform: translate(0px, 0px) rotate(5deg); }
          50% { transform: translate(-12px, 10px) rotate(8deg); }
        }
        @keyframes heroDriftC {
          0%, 100% { transform: translate(0px, 0px) rotate(-3deg); }
          50% { transform: translate(8px, 12px) rotate(2deg); }
        }
        .hero-center-float {
          animation: heroFloatSlow 5.5s ease-in-out infinite;
        }
        .hero-sat-a { animation: heroDriftA 7s ease-in-out infinite; }
        .hero-sat-b { animation: heroDriftB 8.2s ease-in-out infinite; }
        .hero-sat-c { animation: heroDriftC 6.8s ease-in-out infinite; }
      `}</style>

      {/* Deep Obsidian Studio Ambient Glows matching Logo */}
      <div className="pointer-events-none absolute -top-40 right-[-5%] h-[520px] w-[520px] rounded-full bg-[#00D4FF]/15 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-[-20%] right-[18%] h-[420px] w-[420px] rounded-full bg-[#A855F7]/20 blur-[140px]" />
      <div className="pointer-events-none absolute top-1/3 -left-28 h-[320px] w-[320px] rounded-full bg-[#3B82F6]/10 blur-[120px]" />

      {/* Sculptural Glowing Glass Ribbon / Arc SVG */}
      <svg
        viewBox="0 0 1440 760"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
      >
        <defs>
          <linearGradient id="ceArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00D4FF" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#A855F7" stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id="ceRibbonFill" x1="20%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stopColor="#00D4FF" stopOpacity="0.08" />
            <stop offset="55%" stopColor="#3B82F6" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#A855F7" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        <path
          d="M1120 -60 C820 120, 620 420, 1280 580 C1520 630, 880 780, 420 600 C240 530, 480 280, 980 210"
          stroke="url(#ceArcGrad)"
          strokeWidth="2.2"
          fill="url(#ceRibbonFill)"
        />
        <ellipse
          cx="980"
          cy="430"
          rx="420"
          ry="165"
          transform="rotate(-14 980 430)"
          stroke="url(#ceArcGrad)"
          strokeWidth="1.4"
          strokeOpacity="0.55"
        />
      </svg>

      {/* Main Content Grid */}
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-16 lg:min-h-[640px] lg:grid-cols-12 lg:gap-4 lg:py-14">
        {/* LEFT COLUMN — Editorial Copy & CTAs */}
        <div className="relative z-20 space-y-6 lg:col-span-6">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-gradient-to-r from-[#00D4FF] to-[#A855F7]" />
            <span className="text-[11px] font-bold tracking-[0.26em] text-slate-300 uppercase">
              Premium Eyewear &amp; Lenses
            </span>
          </div>

          <h1 className="font-serif-display text-4xl leading-[1.06] font-semibold tracking-tight text-white sm:text-6xl lg:text-[4rem]">
            See the World
            <span className="block bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] bg-clip-text italic text-transparent">
              Differently.
            </span>
          </h1>

          <p className="max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
            Stylish frames. Crystal clear vision.
            <br />
            Computerized eye testing &amp; custom lenses, all in one place.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onJumpTo("OPTICAL", "eyeglasses")}
              className="flex h-12 items-center gap-2.5 rounded-full bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] px-7 text-xs font-bold tracking-wider text-white uppercase shadow-lg shadow-cyan-500/25 transition hover:opacity-95"
            >
              Explore Collection
              <ArrowRight className="h-4 w-4" />
            </button>

            <a
              href="https://wa.me/923366332221?text=Hi%20Concept%20Eye%20Wear%2C%20I%20would%20like%20to%20book%20an%20eye%20test%20or%20ask%20about%20frames."
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-md transition hover:border-[#00D4FF] hover:bg-white/10"
            >
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              WhatsApp Optician
            </a>

            <Link
              to="/track-order"
              className="px-2 py-2 text-xs font-bold tracking-wider text-slate-300 underline decoration-[#00D4FF]/50 underline-offset-4 transition hover:text-[#00D4FF]"
            >
              Track Order
            </Link>
          </div>

          {/* Bottom Trust Strip matching Reference */}
          <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4 sm:gap-4">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Glasses className="h-4 w-4 shrink-0 text-[#00D4FF]" />
              <span>1000+ Styles</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300 sm:border-l sm:border-white/10 sm:pl-3">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#3B82F6]" />
              <span>UV Protection</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300 sm:border-l sm:border-white/10 sm:pl-3">
              <Truck className="h-4 w-4 shrink-0 text-[#A855F7]" />
              <span>Fast Delivery</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300 sm:border-l sm:border-white/10 sm:pl-3">
              <Headphones className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>24/7 Support</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — Dynamic Floating & Cycling Eyewear Stage */}
        <div className="relative z-10 flex h-[320px] items-center justify-center sm:h-[420px] lg:col-span-6 lg:h-[520px]">
          {/* Google Reviews Compact Pill */}
          <a
            href={
              storeSettings?.googleMapsUrl ||
              "https://share.google/aN9InOIrQag2I2APf"
            }
            target="_blank"
            rel="noopener noreferrer"
            className="absolute top-0 right-0 z-30 flex items-center gap-2 rounded-2xl border border-white/20 bg-white/95 px-3 py-1.5 text-slate-900 shadow-xl backdrop-blur-md transition hover:border-[#00D4FF]"
          >
            <GoogleIcon className="h-4 w-4" />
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
              <p className="flex items-center gap-1 text-[10px] font-bold text-slate-600">
                <span>
                  {storeSettings?.googleReviewCount
                    ? `${storeSettings.googleReviewCount} Reviews`
                    : "Google Reviews"}
                </span>
                <ExternalLink className="h-2.5 w-2.5 text-slate-400" />
              </p>
            </div>
          </a>

          {/* Satellite Floating Glasses (Background Depth) */}
          {satellites[0] && (
            <button
              type="button"
              onClick={() => setActiveIdx((activeIdx + 1) % count)}
              title={satellites[0].title}
              className="hero-sat-a absolute top-4 left-2 z-10 w-28 opacity-65 transition hover:opacity-100 sm:top-6 sm:left-6 sm:w-36"
            >
              <img
                src={satellites[0].src}
                alt={satellites[0].title}
                className="h-auto w-full rounded-2xl object-contain mix-blend-lighten drop-shadow-[0_14px_20px_rgba(0,0,0,0.65)]"
              />
            </button>
          )}

          {satellites[1] && (
            <button
              type="button"
              onClick={() => setActiveIdx((activeIdx + 2) % count)}
              title={satellites[1].title}
              className="hero-sat-b absolute top-14 right-2 z-10 hidden w-28 opacity-60 transition hover:opacity-100 sm:block sm:w-36"
            >
              <img
                src={satellites[1].src}
                alt={satellites[1].title}
                className="h-auto w-full rounded-2xl object-contain mix-blend-lighten drop-shadow-[0_14px_20px_rgba(0,0,0,0.65)]"
              />
            </button>
          )}

          {satellites[2] && (
            <button
              type="button"
              onClick={() => setActiveIdx((activeIdx + 3) % count)}
              title={satellites[2].title}
              className="hero-sat-c absolute bottom-6 left-4 z-20 w-28 opacity-75 transition hover:opacity-100 sm:bottom-8 sm:left-10 sm:w-40"
            >
              <img
                src={satellites[2].src}
                alt={satellites[2].title}
                className="h-auto w-full rounded-2xl object-contain mix-blend-lighten drop-shadow-[0_18px_24px_rgba(0,0,0,0.75)]"
              />
            </button>
          )}

          {satellites[3] && (
            <button
              type="button"
              onClick={() => setActiveIdx((activeIdx + 4) % count)}
              title={satellites[3].title}
              className="hero-sat-a absolute right-2 bottom-8 z-10 w-28 opacity-65 transition hover:opacity-100 sm:right-4 sm:bottom-10 sm:w-36"
            >
              <img
                src={satellites[3].src}
                alt={satellites[3].title}
                className="h-auto w-full rounded-2xl object-contain mix-blend-lighten drop-shadow-[0_14px_20px_rgba(0,0,0,0.65)]"
              />
            </button>
          )}

          {/* Centerpiece Highlighted Glasses */}
          {activeAsset && (
            <div className="hero-center-float relative z-20 flex w-[76%] max-w-[440px] flex-col items-center">
              <div className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-r from-[#00D4FF]/20 to-[#A855F7]/20 blur-3xl" />
              <img
                key={activeAsset.id}
                src={activeAsset.src}
                alt={activeAsset.title}
                className="relative h-auto w-full rounded-3xl object-contain mix-blend-lighten drop-shadow-[0_32px_36px_rgba(0,0,0,0.85)] transition-all duration-500"
              />
              <span className="mt-2 rounded-full border border-white/15 bg-[#07090F]/80 px-4 py-1 text-[10px] font-bold tracking-[0.22em] text-[#00D4FF] uppercase backdrop-blur-md">
                {activeAsset.title}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Scroll Cue & Tagline matching Reference */}
      <div className="relative mx-auto flex max-w-7xl items-center justify-between px-4 pb-6 sm:px-6">
        <div className="hidden w-40 sm:block" />
        <a
          href="#catalog-preview"
          aria-label="Scroll to collections"
          className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/5 text-slate-300 transition hover:border-[#00D4FF] hover:text-white"
        >
          <ChevronDown className="h-4 w-4" />
        </a>
        <div className="hidden items-center gap-3 sm:flex">
          <span className="h-px w-10 bg-white/20" />
          <span className="text-[11px] italic text-slate-400">
            Vision Care. Fashion Forward.
          </span>
        </div>
      </div>
    </section>
  );
}
