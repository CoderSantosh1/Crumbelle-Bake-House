'use client';
const live: any = {};
const CRUMBELLE_FONTS = {"stylesheet": "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Nunito+Sans:wght@300;400;500;600;700&display=swap", "classes": {"heading": "font-['Fraunces',Georgia,serif]", "accent": "font-['Lora',Georgia,serif]", "body": "font-['Nunito_Sans',system-ui,sans-serif]"}};
const PAGE_SECTION_ORDER = ["home","about","fresh-bakes","specialties","collections","celebration","menu","contact"];
type SocialIconKey = "instagram" | "facebook" | "youtube" | "twitter";
type AboutStatItem = { id?: string; target: number; suffix?: string; line1: string; line2: string };
function getImageSrc(key: any) {
  if (typeof key !== "string" || !key) return "";
  if (/^(https?:|blob:|data:)/i.test(key) || key.startsWith("assets/")) return key;
  if (key.startsWith("/images/") || key.startsWith("/videos/")) return "assets" + key;
  return (live.images && live.images[key]) || (live.videos && live.videos[key]) || key;
}
function getVideoSrc(key: any) { return getImageSrc(key); }
function ensureCrumbelleTheme() {
  if (typeof document === "undefined") return;
  if (!document.getElementById("crumbelle-fonts")) {
    const link = document.createElement("link");
    link.id = "crumbelle-fonts";
    link.rel = "stylesheet";
    link.href = CRUMBELLE_FONTS.stylesheet;
    document.head.appendChild(link);
  }
  if (document.getElementById("crumbelle-theme")) return;
  const style = document.createElement("style");
  style.id = "crumbelle-theme";
  style.textContent = "[data-site-theme-root]{font-family:var(--font-body,'Nunito Sans',system-ui,sans-serif);color:var(--foreground,#FBF1E4);background:var(--hero-bg,#1C100A)}[data-site-theme-root] h1,[data-site-theme-root] h2,[data-site-theme-root] h3,[data-site-theme-root] h4,[data-site-theme-root] h5,[data-site-theme-root] h6{font-family:var(--font-heading,'Fraunces',Georgia,serif)}";
  document.head.appendChild(style);
}
import { mapThemeUploadAssetsInData } from "../../../lib/crumbelleAssets";
function normalizePackMedia(value: any): any {
  if (typeof value === "string") {
    const t = value.trim();
    if (/^assets\//i.test(t) && /\.(webp|png|jpe?g|gif|svg|avif|mp4|webm)(\?|$)/i.test(t)) return t.replace(/^assets\//i, "");
    return value;
  }
  if (Array.isArray(value)) return value.map(normalizePackMedia);
  if (value && typeof value === "object") {
    const out: any = {};
    for (const [k, v] of Object.entries(value)) out[k] = normalizePackMedia(v);
    return out;
  }
  return value;
}
function mergePackContent(incoming: any, defaults: any) {
  const base = { ...defaults };
  const srcIn = incoming && typeof incoming === "object" ? incoming : {};
  for (const [k, v] of Object.entries(srcIn)) {
    if (v == null || v === "") continue;
    if (Array.isArray(v) && v.length === 0) continue;
    if (v && typeof v === "object" && !Array.isArray(v) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) {
      base[k] = { ...base[k], ...v };
    } else {
      base[k] = v;
    }
  }
  return mapThemeUploadAssetsInData(normalizePackMedia(base));
}
function boot(content: any, defaults: any) {
  ensureCrumbelleTheme();
  live.images = mapThemeUploadAssetsInData({"logo": "assets/images/crumbelle-logo.svg", "bakeryLoaf": "assets/images/bakery-loaf.webp"});
  live.videos = mapThemeUploadAssetsInData({"heroBakery":"assets/videos/hero-bakery.mp4"});
  return mergePackContent(content, defaults);
}


import React, { useState, useEffect, useCallback, useRef } from "react";
import { LayoutGroup, MotionConfig } from "framer-motion";

interface MotionProviderProps {
  children: React.ReactNode;
}

function MotionProvider({ children }: MotionProviderProps) {
  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>{children}</LayoutGroup>
    </MotionConfig>
  );
}


import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

function FreshBakesSection() {
  const [perView, setPerView] = useState(4);
  const [paused, setPaused] = useState(false);
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  const handleCardClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    cardKey: string
  ) => {
    e.preventDefault();
    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    if (!canHover || lastPointerTypeRef.current !== "mouse") {
      setRevealedKey((prev) => (prev === cardKey ? null : cardKey));
      return;
    }

    document
      .getElementById(live.contact.sectionId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${live.contact.sectionId}`);
  };

  const items = live.freshBakes.items;

  const total = items.length;
  const canSlide = total > perView;

  const [slideIndex, setSlideIndex] = useState(() => (canSlide ? total : 0));
  const [instantReset, setInstantReset] = useState(false);

  // Sync visible cards with viewport width
  useEffect(() => {
    const updatePerView = () => {
      if (window.innerWidth >= 1024) setPerView(4);
      else if (window.innerWidth >= 640) setPerView(2);
      else setPerView(1);
    };
    updatePerView();
    window.addEventListener("resize", updatePerView);
    return () => window.removeEventListener("resize", updatePerView);
  }, []);

  useEffect(() => {
    setInstantReset(true);
    setSlideIndex(canSlide ? total : 0);
  }, [canSlide, total]);

  useEffect(() => {
    if (!instantReset) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setInstantReset(false));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [instantReset]);

  const handleNext = useCallback(() => {
    if (!canSlide) return;
    setRevealedKey(null);
    setInstantReset(false);
    setSlideIndex((prev) => {
      const maxSafe = total * 3 - perView;
      return prev < maxSafe ? prev + 1 : prev;
    });
  }, [canSlide, total, perView]);

  const handlePrev = useCallback(() => {
    if (!canSlide) return;
    setRevealedKey(null);
    setInstantReset(false);
    setSlideIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }, [canSlide]);

  // Auto-advance carousel when idle
  useEffect(() => {
    if (paused || revealedKey !== null || !canSlide) return;
    const timer = setInterval(handleNext, live.freshBakes.autoPlayMs);
    return () => clearInterval(timer);
  }, [paused, revealedKey, canSlide, handleNext]);

  const trackItems = canSlide ? [...items, ...items, ...items] : items;
  const stepPercent = 100 / perView;

  return (
    <section
      id={live.freshBakes.sectionId}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full scroll-mt-[74px] sm:scroll-mt-[84px] xl:scroll-mt-[88px] bg-[#5E2A1B] border-t border-[var(--primary-bg,#D9893F)]/40 overflow-hidden"
    >
      <div className="w-full max-w-[1600px] mx-auto px-4 xl:px-6 pt-8 sm:pt-10 lg:pt-12 pb-10 sm:pb-12 lg:pb-14">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col items-center text-center mb-7 sm:mb-9"
        >
          <p className="mb-2 text-sm uppercase tracking-[0.18em] text-[var(--primary-bg,#F2B880)] font-medium">
            {live.freshBakes.eyebrow}
          </p>
          <h2
            className={`${CRUMBELLE_FONTS.classes.heading} text-[1.75rem] sm:text-[2.25rem] lg:text-[2.65rem] xl:text-[2.75rem] font-normal uppercase tracking-[0.1em] text-[#FFFFFF] leading-tight`}
          >
            {live.freshBakes.title}
          </h2>

          <div
            className="mt-3 flex flex-col items-center gap-1.5"
            aria-hidden="true"
          >
            <span className="w-20 h-[1.5px] bg-[var(--primary-bg,#F2B880)]" />
            <span className="w-10 h-px bg-[var(--hero-bg,#1C100A)]/45" />
          </div>

          {canSlide && (
            <div className="mt-6 sm:mt-0 sm:absolute sm:right-0 sm:bottom-0 flex items-center gap-2.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={live.freshBakes.controls.prevAriaLabel}
                className="w-9 h-9 flex items-center justify-center border border-[var(--primary-bg,#D9893F)]/65 bg-[var(--hero-bg,#1C100A)] text-[var(--primary-bg,#F2B880)] hover:bg-[var(--primary-bg,#D9893F)] hover:border-[var(--primary-bg,#D9893F)] hover:text-[var(--hero-bg,#1C100A)] transition-all duration-300 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label={live.freshBakes.controls.nextAriaLabel}
                className="w-9 h-9 flex items-center justify-center border border-[var(--primary-bg,#D9893F)]/65 bg-[var(--hero-bg,#1C100A)] text-[var(--primary-bg,#F2B880)] hover:bg-[var(--primary-bg,#D9893F)] hover:border-[var(--primary-bg,#D9893F)] hover:text-[var(--hero-bg,#1C100A)] transition-all duration-300 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </motion.div>

        {/* Infinite carousel track */}
        <div className="w-full overflow-hidden">
          <div className="-mx-2.5 lg:-mx-3">
            <motion.div
              className="flex"
              initial={false}
              animate={{ x: `-${slideIndex * stepPercent}%` }}
              transition={
                instantReset
                  ? { duration: 0 }
                  : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
              }
              onAnimationComplete={() => {
                if (!canSlide) return;
                if (slideIndex >= total * 2) {
                  setInstantReset(true);
                  setSlideIndex((prev) => prev - total);
                } else if (slideIndex < total) {
                  setInstantReset(true);
                  setSlideIndex((prev) => prev + total);
                }
              }}
            >
              {trackItems.map((piece, idx) => {
                const cardKey = `${piece.id}-${idx}`;
                const isRevealed = revealedKey === cardKey;
                return (
                  <div
                    key={cardKey}
                    className="shrink-0 w-full sm:w-1/2 lg:w-1/4 px-2.5 lg:px-3 min-w-0"
                  >
                    <article
                      onPointerEnter={(e) => {
                        if (e.pointerType === "mouse") {
                          setRevealedKey(cardKey);
                        }
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType === "mouse") {
                          setRevealedKey((prev) =>
                            prev === cardKey ? null : prev
                          );
                        }
                      }}
                      onPointerDown={(e) => {
                        lastPointerTypeRef.current = e.pointerType;
                      }}
                      className="select-none"
                    >
                      <a
                        href={`#${live.contact.sectionId}`}
                        onClick={(e) => handleCardClick(e, cardKey)}
                        aria-label={`Contact us about ${piece.name}`}
                        className="w-full flex flex-col items-center cursor-pointer"
                      >
                        <div
                          className={`relative w-full aspect-[4/4.1] sm:aspect-[4/4.3] lg:aspect-[4/4.5] overflow-hidden bg-[var(--hero-bg,#1C100A)] border shadow-[0_18px_42px_rgba(28,16,10,0.45)] transition-all duration-500 ${
                            isRevealed
                              ? "border-[var(--primary-bg,#F2B880)]"
                              : "border-[var(--primary-bg,#D9893F)]/40 hover:border-[var(--primary-bg,#F2B880)]/80"
                          }`}
                        >
                          <img data-editor-media data-editor-media-type="image" data-editor-media-overlay="show"
                            src={getImageSrc(piece.image)}
                            alt={`${piece.name} — ${piece.subtitle}`}
                            className={`w-full h-full object-cover object-center transition-transform duration-700 ease-out ${
                              isRevealed
                                ? "-translate-x-8 scale-105"
                                : "translate-x-0 scale-100"
                            }`}
                          />
                          <img data-editor-media data-editor-media-type="image" data-editor-media-overlay="show"
                            src={getImageSrc(piece.hoverImage)}
                            alt={`${piece.name} ${live.freshBakes.hoverAltSuffix}`}
                            className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              isRevealed ? "translate-x-0" : "translate-x-full"
                            }`}
                          />
                        </div>

                        <div className="mt-3 sm:mt-4 w-full text-center px-1">
                          <h3
                            className={`${CRUMBELLE_FONTS.classes.accent} text-[20px] sm:text-[22px] font-medium tracking-[0.02em] transition-colors line-clamp-1 ${
                              isRevealed ? "text-[var(--primary-bg,#F2B880)]" : "text-[#FFFFFF]"
                            }`}
                          >
                            {piece.name}
                          </h3>
                          <p className="mt-0.5 text-sm uppercase tracking-[0.08em] text-[var(--primary-bg,#F2B880)]/90 font-normal line-clamp-1">
                            {piece.tag}
                          </p>
                        </div>
                      </a>
                    </article>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

const DEFAULTS = {
  "sectionId": "fresh-bakes",
  "eyebrow": "STRAIGHT FROM THE OVEN",
  "title": "FRESH BAKES",
  "autoPlayMs": 2800,
  "controls": {
    "prevAriaLabel": "Previous bake",
    "nextAriaLabel": "Next bake"
  },
  "hoverAltSuffix": "close up",
  "items": [
    {
      "id": "country-sourdough",
      "name": "Country Sourdough",
      "subtitle": "48-Hour Slow Fermented Loaf",
      "tag": "Artisan Bread",
      "image": "assets/images/sourdough.webp",
      "hoverImage": "assets/images/sourdough-hover.webp"
    },
    {
      "id": "butter-croissant",
      "name": "Butter Croissant",
      "subtitle": "Flaky Layers Folded With Pure Butter",
      "tag": "Viennoiserie",
      "image": "assets/images/croissant.webp",
      "hoverImage": "assets/images/croissant-hover.webp"
    },
    {
      "id": "cinnamon-roll",
      "name": "Cinnamon Swirl Roll",
      "subtitle": "Soft Dough With Vanilla Glaze",
      "tag": "Sweet Buns",
      "image": "assets/images/cinnamon-roll.webp",
      "hoverImage": "assets/images/cinnamon-roll-hover.webp"
    },
    {
      "id": "chocolate-truffle-cake",
      "name": "Chocolate Truffle Cake",
      "subtitle": "Dark Cocoa Sponge & Silky Ganache",
      "tag": "Cakes",
      "image": "assets/images/chocolate-cake.webp",
      "hoverImage": "assets/images/chocolate-cake-hover.webp"
    },
    {
      "id": "red-velvet-cupcake",
      "name": "Red Velvet Cupcake",
      "subtitle": "Cream Cheese Frosted Favourite",
      "tag": "Cupcakes",
      "image": "assets/images/cupcake.webp",
      "hoverImage": "assets/images/cupcake-hover.webp"
    },
    {
      "id": "berry-cream-tart",
      "name": "Berry Cream Tart",
      "subtitle": "Crisp Shell, Custard & Fresh Berries",
      "tag": "Tarts",
      "image": "assets/images/berry-tart.webp",
      "hoverImage": "assets/images/berry-tart-hover.webp"
    },
    {
      "id": "choco-chip-cookie",
      "name": "Choco Chip Cookie",
      "subtitle": "Crisp Edges With A Chewy Centre",
      "tag": "Cookies",
      "image": "assets/images/cookie.webp",
      "hoverImage": "assets/images/cookie-hover.webp"
    }
  ]
};
export default function CrumbelleFreshBakes1({ data: incomingData, content }: { data?: any; content?: any }) {
  const data = boot(incomingData ?? content, DEFAULTS);
  live.freshBakes = data; if (!live.contact) live.contact = { sectionId: "contact" }; const view = <FreshBakesSection />;
  return <MotionProvider>{view}</MotionProvider>;
}
(CrumbelleFreshBakes1 as any).editorFields = ["sectionId","eyebrow","title","autoPlayMs","controls","hoverAltSuffix","items"];
(CrumbelleFreshBakes1 as any).defaults = DEFAULTS;
(CrumbelleFreshBakes1 as any).defaultContent = DEFAULTS;
