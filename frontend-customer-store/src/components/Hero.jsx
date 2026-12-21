import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, Sun } from "lucide-react";
import "./Hero.css";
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


const heroAssetModules = import.meta.glob(
  "../assets/hero/studio/*.{gif,GIF,webp,WEBP,png,PNG,jpg,JPG,jpeg,JPEG}",
  { eager: true, import: "default" },
);

const frameNames = [
  [/browline/i, "Browline"],
  [/aviator/i, "Aviator"],
  [/black sunglasses/i, "Black Sun"],
  [/cat.?eye/i, "Cat Eye"],
  [/vintage/i, "Vintage"],
  [/specs\.gif/i, "Classic"],
];

const frames = Object.entries(heroAssetModules)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, src]) => ({
    src,
    name: frameNames.find(([pattern]) => pattern.test(path))?.[1] ||
      path.split("/").pop().replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "),
  }));

const number = (value) => String(value).padStart(2, "0");

function FrameStudio() {
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const frame = frames[selected];

  useEffect(() => {
    if (!playing || frames.length < 2) return undefined;
    const timer = window.setInterval(() => setSelected((i) => (i + 1) % frames.length), 5000);
    return () => window.clearInterval(timer);
  }, [playing]);

  const select = (index) => {
    setSelected((index + frames.length) % frames.length);
    setPlaying(false);
  };

  return (
    <div className="frame-studio" aria-label="Eyewear frame showcase">
      <div className="studio-top">
        <span className="studio-kicker"><span className="studio-dot" /> Concept / Optics</span>
        <span className="studio-edition">Visual archive</span>
      </div>
      <div className="studio-art"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--pointer-x", ((event.clientX - bounds.left) / bounds.width - .5) * 18 + "px");
          event.currentTarget.style.setProperty("--pointer-y", ((event.clientY - bounds.top) / bounds.height - .5) * 14 + "px");
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty("--pointer-x");
          event.currentTarget.style.removeProperty("--pointer-y");
        }}>
        <div className="studio-grid" aria-hidden="true" />
        <div className="studio-light" aria-hidden="true" />
        <div className="studio-orbit studio-orbit-one" aria-hidden="true" />
        <div className="studio-orbit studio-orbit-two" aria-hidden="true" />
        <div className="studio-disc" aria-hidden="true" />
        <div className="studio-cross studio-cross-left" aria-hidden="true">+</div>
        <div className="studio-cross studio-cross-right" aria-hidden="true">+</div>
        <div className="studio-word" aria-hidden="true">FORM</div>
        {frame ? (
          <div key={frame.src} className="studio-frame-motion"><img className="studio-frame" src={frame.src} alt={frame.name + " eyewear frame"} /></div>
        ) : (
          <p className="studio-empty">Concept Eyewear</p>
        )}
      </div>
      {frame && (
        <>
          <div className="studio-caption">
            <div>
              <span className="studio-small">Frame study</span>
              <div className="studio-name" aria-live={playing ? "off" : "polite"}>{frame.name}</div>
            </div>
            <div className="studio-controls">
              {frames.length > 1 && (
                <>
                  <button type="button" onClick={() => select(selected - 1)} aria-label="Previous frame"><ChevronLeft size={18} /></button>
                  <button type="button" onClick={() => select(selected + 1)} aria-label="Next frame"><ChevronRight size={18} /></button>
                  <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause slideshow" : "Play slideshow"}>
                    {playing ? <Pause size={15} /> : <Play size={15} />}
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="studio-options" aria-label="Choose a frame style">
            {frames.map((item, index) => (
              <button key={item.src} type="button" className={selected === index ? "studio-option active" : "studio-option"}
                aria-pressed={selected === index} onClick={() => select(index)} title={item.name}>
                <span>{number(index + 1)}</span>
                <span className="studio-option-name">{item.name}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function Hero({ onJumpTo }) {
  const { storeSettings } = useSelector((state) => state.catalog);

  return (
    <section className="concept-hero">
      <div className="concept-hero-inner">
        <div className="hero-copy">
          <div className="hero-eyebrow"><span className="hero-line" /> Concept Eyewear / Pakistan</div>
          <h1>Find your<br />focus<em>.</em></h1>
          <p className="hero-description">
            A new perspective starts with a great pair. Explore optical frames and sunglasses curated for your everyday look.
          </p>
          <div className="hero-actions">
            <button type="button" className="hero-primary" onClick={() => onJumpTo("OPTICAL", "eyeglasses")}>
              Shop eyeglasses <ArrowRight size={18} />
            </button>
            <button type="button" className="hero-secondary" onClick={() => onJumpTo("OPTICAL", "sunglasses")}>
              <Sun size={18} /> Sunglasses
            </button>
          </div>
          <div className="hero-details">
  
  
            <a className="hero-reviews" href={storeSettings?.googleMapsUrl || "https://share.google/aN9InOIrQag2I2APf"}
              target="_blank" rel="noopener noreferrer" aria-label="Open Concept Eyewear Google reviews">
              <GoogleIcon className="hero-google" />
              <span>{storeSettings?.googleRating ? storeSettings.googleRating + " · " : ""}Google reviews</span>
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
        <FrameStudio />
      </div>
    </section>
  );
}