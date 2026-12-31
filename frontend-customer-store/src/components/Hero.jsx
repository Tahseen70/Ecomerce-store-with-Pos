import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Radio,
  Star,
  Sun,
} from "lucide-react";

const CAROUSEL_SLIDES = [
  {
    id: "titanium",
    tag: "SIGNATURE OPTICAL",
    title: "Sculpted Beta-Titanium",
    subtitle: "Featherlight 11g frames paired with Zeiss-grade BlueCut lenses.",
    image:
      "https://images.unsplash.com/photo-1574258495973-f010dfbb5371?auto=format&fit=crop&w=1200&q=85",
    domainType: "OPTICAL",
    categorySlug: "eyeglasses",
    cta: "Shop Eyeglasses",
  },
  {
    id: "sunglasses",
    tag: "UV400 POLARIZED",
    title: "Sun-Ready Icons",
    subtitle: "Hand-finished Italian acetate with 100% UVA/UVB protection.",
    image:
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1200&q=85",
    domainType: "OPTICAL",
    categorySlug: "sunglasses",
    cta: "Explore Sunglasses",
  },
  {
    id: "precision",
    tag: "DIGITAL OPTOMETRY",
    title: "Computerized Eye Testing",
    subtitle: "Qualified opticians & same-day precision edging in Islamabad.",
    image:
      "https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=1200&q=85",
    domainType: "OPTICAL",
    categorySlug: "ALL",
    cta: "Browse Full Catalog",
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
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const current = CAROUSEL_SLIDES[activeSlide];

  const prevSlide = () =>
    setActiveSlide(
      (prev) => (prev - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length,
    );
  const nextSlide = () =>
    setActiveSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);

  return (
    <section className="relative overflow-hidden bg-[#090B10] text-white">
      {/* Subtle static ambient color glow matching the logo cyan & purple */}
      <div className="pointer-events-none absolute -top-40 -left-32 h-[420px] w-[420px] rounded-full bg-[#00D4FF]/12 blur-[120px]" />
      <div className="pointer-events-none absolute right-[-10%] bottom-[-25%] h-[420px] w-[420px] rounded-full bg-[#A855F7]/15 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-10 lg:py-16">
        {/* LEFT CONTENT */}
        <div className="space-y-6 lg:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-white/5 px-4 py-1.5 text-[11px] font-bold tracking-widest text-[#00D4FF] uppercase">
            <Radio
              className={`h-3.5 w-3.5 ${
                socketConnected ? "text-emerald-400" : "text-amber-400"
              }`}
            />
            Concept Eye Wear • Live Inventory
          </div>

          <h1 className="font-serif-display text-3xl leading-[1.1] font-semibold tracking-tight sm:text-5xl lg:text-[3.4rem]">
            Precision Optics.{" "}
            <span className="bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] bg-clip-text text-transparent">
              Signature Style.
            </span>
          </h1>

          <p className="max-w-lg text-sm leading-relaxed text-stone-300 sm:text-base">
            Computerized eye testing by qualified opticians, paired with
            titanium &amp; Italian acetate frames—priced transparently in{" "}
            <strong className="text-white">
              {storeSettings?.currencyCode || "PKR"} ({currencySymbol})
            </strong>
            .
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onJumpTo("OPTICAL", "eyeglasses")}
              className="flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-[#00D4FF] via-[#3B82F6] to-[#A855F7] px-7 text-xs font-bold tracking-widest text-white uppercase shadow-lg shadow-cyan-500/20 transition hover:opacity-95"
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
              Sun Glasses
            </button>
          </div>

          {/* STORE METRICS */}
          <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
            <div>
              <p className="font-mono-num text-xl font-bold text-white sm:text-2xl">
                11g
              </p>
              <p className="text-[10px] text-stone-400 sm:text-[11px]">
                Featherlight Titanium
              </p>
            </div>
            <div>
              <p className="font-mono-num text-xl font-bold text-[#00D4FF] sm:text-2xl">
                100%
              </p>
              <p className="text-[10px] text-stone-400 sm:text-[11px]">
                UV400 &amp; BlueCut Lab
              </p>
            </div>
            <div>
              <p className="font-mono-num text-xl font-bold text-[#C084FC] sm:text-2xl">
                24h
              </p>
              <p className="text-[10px] text-stone-400 sm:text-[11px]">
                Express Lens Fit
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: CLEAN INTERACTIVE CAROUSEL */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-stone-950 shadow-2xl">
            <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/9]">
              <img
                src={current.image}
                alt={current.title}
                className="h-full w-full object-cover transition-opacity duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-[#090B10]/35 to-transparent" />

              {/* Google Reviews Badge */}
              <a
                href={
                  storeSettings?.googleMapsUrl ||
                  "https://share.google/aN9InOIrQag2I2APf"
                }
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Concept Eye Wear on Google Reviews and Maps"
                className="absolute top-3 right-3 z-20 flex items-center gap-2 rounded-2xl border border-white/20 bg-white/95 px-3 py-1.5 text-stone-900 shadow-lg backdrop-blur-md transition hover:border-[#00D4FF] sm:top-4 sm:right-4 sm:px-3.5 sm:py-2"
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

              {/* Prev / Next Arrows */}
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="absolute top-1/2 left-3 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:border-[#00D4FF] hover:bg-black/75 sm:h-10 sm:w-10"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="absolute top-1/2 right-3 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:border-[#00D4FF] hover:bg-black/75 sm:h-10 sm:w-10"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              {/* Bottom Slide Overlay */}
              <div className="absolute right-4 bottom-4 left-4 z-10 flex flex-wrap items-end justify-between gap-3 sm:right-6 sm:bottom-6 sm:left-6">
                <div className="max-w-md">
                  <span className="inline-block rounded-full bg-gradient-to-r from-[#00D4FF]/20 to-[#A855F7]/20 px-3 py-1 text-[10px] font-bold tracking-widest text-[#00D4FF] uppercase backdrop-blur-md">
                    {current.tag}
                  </span>
                  <h2 className="font-serif-display mt-1.5 text-xl font-bold text-white sm:text-2xl">
                    {current.title}
                  </h2>
                  <p className="mt-0.5 hidden text-xs text-stone-300 sm:block">
                    {current.subtitle}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onJumpTo(current.domainType, current.categorySlug)
                  }
                  className="flex h-10 items-center gap-1.5 rounded-full bg-white px-5 text-[11px] font-bold tracking-wider text-stone-950 uppercase shadow-lg transition hover:bg-[#00D4FF] hover:text-white"
                >
                  {current.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Carousel Dots Footer */}
            <div className="flex items-center justify-between border-t border-white/10 bg-[#0D1017] px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2">
                {CAROUSEL_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Go to slide ${idx + 1}`}
                    onClick={() => setActiveSlide(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === activeSlide
                        ? "w-8 bg-gradient-to-r from-[#00D4FF] to-[#A855F7]"
                        : "w-2 bg-white/25 hover:bg-white/50"
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono-num text-[11px] font-semibold text-stone-400">
                0{activeSlide + 1} / 0{CAROUSEL_SLIDES.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
