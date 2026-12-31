import React from "react";
import { Phone, MapPin, Clock, Sparkles } from "lucide-react";

export function ConceptEyewearLogo({ size = 42, light = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <img
        src="/assets/logo.jpg"
        alt="Concept Eye Wear"
        className="rounded-xl border border-cyan-400/30 object-cover shadow-md transition-transform duration-300 group-hover:scale-105"
        style={{ width: size, height: size }}
      />
      <div>
        <span
          className={`font-serif-display block text-base font-bold tracking-tight sm:text-lg ${
            light ? "text-white" : "text-stone-900"
          }`}
        >
          CONCEPT EYE WEAR
        </span>
        <span className="block bg-gradient-to-r from-[#00D4FF] to-[#A855F7] bg-clip-text text-[9px] font-bold tracking-[0.18em] text-transparent uppercase">
          Computerized Eye Testing • Qualified Opticians
        </span>
      </div>
    </div>
  );
}

export default function Footer({ storeSettings }) {
  const storeName = storeSettings?.storeName || "Concept Eyewear";
  const address =
    storeSettings?.storeAddress ||
    "F-7 Markaz, Jinnah Super, Islamabad, Pakistan";
  const phone = storeSettings?.storePhone || "+92 51 111 234 567";
  const whatsapp = storeSettings?.whatsappNumber || "+92 336 6332221";

  return (
    <footer
      id="contact"
      className="relative overflow-hidden border-t border-white/10 bg-[#090B10] pt-16 pb-8 text-stone-300"
    >
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[600px] -translate-x-1/2 rounded-full bg-[#00D4FF]/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-10 pb-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand Info & Placeholder Logo */}
          <div className="space-y-4">
            <ConceptEyewearLogo size={46} light />
            <p className="max-w-xs text-sm leading-relaxed text-stone-400">
              Pakistan&apos;s premier bespoke optical boutique &amp; espresso
              studio. Handcrafted titanium frames, Zeiss-grade prescription
              lenses, and single-origin coffee.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-3 py-1 text-[11px] font-semibold text-[#06B6D4]">
              <Sparkles className="h-3 w-3" />
              Same-Day Lens Edging in Islamabad
            </div>
          </div>

          {/* Column 2: Order & Optician Hotline */}
          <div>
            <h4 className="mb-4 text-sm font-bold tracking-wider text-white uppercase">
              Optician Hotline
            </h4>
            <ul className="space-y-3 text-sm text-stone-400">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#06B6D4]" />
                <span>
                  UAN: <strong className="text-white">{phone}</strong>
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-emerald-400" />
                <a
                  href="https://wa.me/923366332221"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-300"
                >
                  WhatsApp: <strong className="text-white">{whatsapp}</strong>
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-[#06B6D4]" />
                <span>11:00 AM – 10:30 PM Daily</span>
              </li>
            </ul>
          </div>

          {/* Column 3: Branch Locations */}
          <div>
            <h4 className="mb-4 text-sm font-bold tracking-wider text-white uppercase">
              Flagship Studio
            </h4>
            <p className="text-sm leading-relaxed text-stone-400">
              <MapPin className="mr-1.5 inline h-4 w-4 text-[#06B6D4]" />
              <strong className="text-white">Islamabad Studio:</strong>{" "}
              {address}
            </p>
            <p className="mt-3 text-xs text-stone-500">
              Complimentary ultrasonic frame cleaning &amp; digital PD
              measurement for walk-in guests.
            </p>
          </div>

          {/* Column 4: Powered By (Matching Bun Appetite Footer Placement) */}
          <div className="flex flex-col items-start lg:items-end">
            <div className="mb-3 flex items-center gap-2">
              <span className="text-xs font-bold tracking-widest text-stone-400 uppercase">
                Powered By
              </span>
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#06B6D4]" />
            </div>
            <a
              href="https://planitsoftwaresolutions.tech/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-full max-w-[230px] flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-center transition duration-300 hover:-translate-y-1 hover:border-[#06B6D4]/60 hover:bg-white/10 hover:shadow-xl"
            >
              <img
                src="/assets/company.png"
                alt="PlanIT Software Solutions"
                className="h-14 w-auto object-contain brightness-110 transition duration-300 group-hover:scale-105"
              />
              <span className="rounded-full bg-[#06B6D4]/15 px-3 py-1 text-[10px] font-bold tracking-wider text-[#06B6D4] uppercase">
                Official Technology Partner
              </span>
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-stone-500">
          <p>
            &copy; {new Date().getFullYear()} {storeName}. All Rights Reserved.
          </p>
          <p className="font-mono-num text-[11px] text-stone-500">
            Currency: {storeSettings?.currencyCode || "PKR"} (
            {storeSettings?.currencySymbol || "Rs."}) • Pakistan
          </p>
        </div>
      </div>
    </footer>
  );
}
