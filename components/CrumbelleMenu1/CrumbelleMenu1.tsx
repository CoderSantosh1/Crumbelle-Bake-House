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


import React, { useState, useRef } from "react";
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
import { ArrowRight } from "lucide-react";

function MenuSection() {
  const [activePanel, setActivePanel] = useState<string | null>(null);
  const lastPointerTypeRef = useRef<string>("mouse");

  return (
    <section
      id={live.menu.sectionId}
      className="w-full scroll-mt-[74px] sm:scroll-mt-[84px] xl:scroll-mt-[88px] bg-[#5E2A1B] border-t border-[var(--primary-bg,#D9893F)]/40 overflow-hidden"
    >
      {/* Section header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[1600px] mx-auto pt-8 sm:pt-11 pb-6 sm:pb-8 px-6 text-center flex flex-col items-center"
      >
        <p className="mb-2.5 text-sm uppercase tracking-[0.18em] text-[var(--primary-bg,#F2B880)] font-medium">
          {live.menu.eyebrow}
        </p>
        <h2
          className={`${CRUMBELLE_FONTS.classes.heading} text-[1.75rem] sm:text-[2.25rem] lg:text-[2.65rem] xl:text-[2.75rem] font-normal uppercase tracking-[0.12em] text-[#FFFFFF] leading-tight`}
        >
          {live.menu.title}
        </h2>
        <div
          className="mt-3.5 flex flex-col items-center gap-1.5"
          aria-hidden="true"
        >
          <span className="w-20 h-[1.5px] bg-[var(--primary-bg,#F2B880)]" />
          <span className="w-10 h-px bg-[var(--hero-bg,#1C100A)]/45" />
        </div>
      </motion.div>

      {/* Category gallery */}
      <div className="w-full max-w-[1600px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--primary-bg,#D9893F)]/25 border-t border-[var(--primary-bg,#D9893F)]/30">
        {live.menu.panels.map((panel, idx) => {
          const isRevealed = activePanel === panel.id;
          return (
            <motion.div
              key={panel.id}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.65,
                delay: idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") {
                  setActivePanel(panel.id);
                }
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") {
                  setActivePanel((prev) => (prev === panel.id ? null : prev));
                }
              }}
              onPointerDown={(e) => {
                lastPointerTypeRef.current = e.pointerType;
              }}
              onClick={() => {
                const canHover = window.matchMedia(
                  "(hover: hover) and (pointer: fine)"
                ).matches;
                if (!canHover || lastPointerTypeRef.current !== "mouse") {
                  setActivePanel((prev) =>
                    prev === panel.id ? null : panel.id
                  );
                }
              }}
              className="relative min-w-0 h-[250px] sm:h-[310px] md:h-[350px] lg:h-[390px] xl:h-[430px] overflow-hidden bg-[var(--hero-bg,#1C100A)] cursor-pointer select-none"
            >
              <img data-editor-media data-editor-media-type="image" data-editor-media-overlay="show"
                src={getImageSrc(panel.image)}
                alt={panel.alt}
                className={`w-full h-full object-cover object-center transition-transform duration-700 ease-out ${
                  isRevealed
                    ? "-translate-y-6 scale-105"
                    : "translate-y-0 scale-100"
                }`}
              />

              <img data-editor-media data-editor-media-type="image" data-editor-media-overlay="show"
                src={getImageSrc(panel.hoverImage)}
                alt={panel.hoverAlt}
                className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isRevealed ? "translate-y-0" : "translate-y-full"
                }`}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[var(--hero-bg,#1C100A)]/92 via-[var(--hero-bg,#1C100A)]/22 to-transparent pointer-events-none z-10" />

              <div className="absolute bottom-2.5 sm:bottom-3.5 left-4 right-4 xl:left-6 xl:right-6 z-20">
                <div className="flex items-center gap-3">
                  <h3
                    className={`${CRUMBELLE_FONTS.classes.heading} text-2xl sm:text-[1.8rem] font-normal tracking-[0.02em] transition-colors duration-300 ${
                      isRevealed ? "text-[var(--primary-bg,#F2B880)]" : "text-[#FFFFFF]"
                    }`}
                  >
                    {panel.title}
                  </h3>
                  <a
                    href={`#${live.contact.sectionId}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      document
                        .getElementById(live.contact.sectionId)
                        ?.scrollIntoView({
                          behavior: "smooth",
                          block: "start",
                        });
                      window.history.replaceState(
                        null,
                        "",
                        `#${live.contact.sectionId}`
                      );
                    }}
                    aria-label={`Contact us about ${panel.title}`}
                    className={`w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-full border flex items-center justify-center transition-all duration-300 cursor-pointer ${
                      isRevealed
                        ? "border-[var(--primary-bg,#F2B880)] bg-[var(--primary-bg,#D9893F)] text-[var(--hero-bg,#1C100A)] hover:bg-[var(--primary-bg,#F2B880)] translate-x-0.5"
                        : "border-[var(--primary-bg,#D9893F)]/70 bg-[var(--hero-bg,#1C100A)]/45 text-[var(--primary-bg,#F2B880)] hover:bg-[var(--primary-bg,#D9893F)] hover:border-[var(--primary-bg,#D9893F)] hover:text-[var(--hero-bg,#1C100A)]"
                    }`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
                {isRevealed ? (
                  <motion.div
                    layoutId="menu-active-bar"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="mt-1 h-[1.5px] w-14 bg-[var(--primary-bg,#F2B880)]"
                  />
                ) : (
                  <div className="mt-1 h-[1.5px] w-0 bg-[var(--primary-bg,#F2B880)]" />
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

const DEFAULTS = {
  "sectionId": "menu",
  "eyebrow": "BAKERY CATEGORIES",
  "title": "OUR MENU",
  "panels": [
    {
      "id": "breads",
      "title": "Breads",
      "image": "assets/images/menu-breads.webp",
      "hoverImage": "assets/images/menu-breads-hover.webp",
      "alt": "Rows of artisan breads",
      "hoverAlt": "Loaves cooling on a bakery rack"
    },
    {
      "id": "cakes",
      "title": "Cakes",
      "image": "assets/images/menu-cakes.webp",
      "hoverImage": "assets/images/menu-cakes-hover.webp",
      "alt": "White cake with chocolate drip",
      "hoverAlt": "Chocolate frosted cake on a glass stand"
    },
    {
      "id": "pastries",
      "title": "Pastries",
      "image": "assets/images/menu-pastries.webp",
      "hoverImage": "assets/images/menu-pastries-hover.webp",
      "alt": "Trays of swirled pastries",
      "hoverAlt": "Berry topped danish pastries"
    },
    {
      "id": "cookies",
      "title": "Cookies",
      "image": "assets/images/menu-cookies.webp",
      "hoverImage": "assets/images/menu-cookies-hover.webp",
      "alt": "Chocolate cookies on a wire rack",
      "hoverAlt": "Freshly baked chocolate chip cookies"
    }
  ]
};
export default function CrumbelleMenu1({ data: incomingData, content }: { data?: any; content?: any }) {
  const data = boot(incomingData ?? content, DEFAULTS);
  live.menu = data; if (!live.contact) live.contact = { sectionId: "contact" }; const view = <MenuSection />;
  return <MotionProvider>{view}</MotionProvider>;
}
(CrumbelleMenu1 as any).editorFields = ["sectionId","eyebrow","title","panels"];
(CrumbelleMenu1 as any).defaults = DEFAULTS;
(CrumbelleMenu1 as any).defaultContent = DEFAULTS;
