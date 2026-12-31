/** Crumbelle Bake House pack assets on S3: themes/{key}/assets/... */

const S3_THEMES =
  "https://lestow-uploads.s3.ap-south-1.amazonaws.com/themes";

const DEFAULT_THEME_KEY = "crumbelle-bakery-20261231120000";

/** Theme key of the active pack (window, URL, env). */
export function resolveThemeUploadAssetKey(): string {
  if (typeof window !== "undefined") {
    const w = window as Window & { __LESTOW_THEME_ASSET_KEY__?: string };
    if (w.__LESTOW_THEME_ASSET_KEY__?.trim()) {
      return w.__LESTOW_THEME_ASSET_KEY__.trim();
    }
    try {
      const pathKey = window.location.pathname.match(
        /\/theme\/([a-z0-9]+(?:-[a-z0-9]+)*)/i,
      );
      if (pathKey?.[1]) return pathKey[1];
      const q = new URLSearchParams(window.location.search).get("templateId");
      if (q && /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(q.trim())) return q.trim();
    } catch {
      /* ignore */
    }
  }
  return process.env.NEXT_PUBLIC_CRUMBELLE_THEME_KEY?.trim() || DEFAULT_THEME_KEY;
}

export function themeUploadAssetBase() {
  return `${S3_THEMES}/${resolveThemeUploadAssetKey()}/assets`;
}

/** Pack URLs sometimes keep `http://localhost:4000/uploads/themes/...` — map to S3. */
export function rewriteLocalThemeUploadUrl(url: string): string {
  const t = String(url || "").trim();
  if (!t) return t;
  if (/localhost(?::\d+)?\/uploads\/themes\//i.test(t)) {
    return t.replace(
      /https?:\/\/localhost(?::\d+)?\/uploads\/themes\//i,
      `${S3_THEMES}/`,
    );
  }
  if (/127\.0\.0\.1(?::\d+)?\/uploads\/themes\//i.test(t)) {
    return t.replace(
      /https?:\/\/127\.0\.0\.1(?::\d+)?\/uploads\/themes\//i,
      `${S3_THEMES}/`,
    );
  }
  return t;
}

/** Map package paths like `/banner/hero.webp` → public S3 URL for active theme key. */
export function themeUploadAsset(path: string | undefined | null) {
  const raw = String(path || "").trim();
  if (!raw) return "";
  if (/^(data:|blob:)/i.test(raw)) return raw;
  if (/^https?:/i.test(raw)) return rewriteLocalThemeUploadUrl(raw);
  const cleaned = raw.replace(/^\.\//, "").replace(/^\/+/, "");
  const segments = cleaned.split("/").map((part) => encodeURIComponent(part));
  return `${themeUploadAssetBase()}/${segments.join("/")}`;
}

/** Deep-rewrite relative media strings inside section `data` for Theme Upload. */
export function mapThemeUploadAssetsInData<T>(data: T): T {
  const encodeAbs = (url: string) => {
    try {
      const u = new URL(url);
      u.pathname = u.pathname
        .split("/")
        .map((seg) => {
          if (!seg) return seg;
          try {
            return encodeURIComponent(decodeURIComponent(seg));
          } catch {
            return encodeURIComponent(seg);
          }
        })
        .join("/");
      return u.toString();
    } catch {
      return url.replace(/ /g, "%20");
    }
  };

  const walk = (value: unknown): unknown => {
    if (typeof value === "string") {
      const t = value.trim();
      if (!t) return value;
      if (/^(data:|blob:|#|mailto:|tel:)/i.test(t)) return value;
      if (/^https?:/i.test(t)) {
        // Pack URLs often keep raw spaces (`main logo/…`) which S3 rejects
        let encoded =
          /\s/.test(t) || /\/themes\//i.test(t) ? encodeAbs(t) : t;
        // Theme packs often ship localhost:4000/uploads/themes/... — rewrite to S3.
        encoded = rewriteLocalThemeUploadUrl(encoded);
        // Teach asset base from pack S3 key (e.g. computer-repairing-2026… vs …-1).
        // Never hijack a different theme family (law-firm-1 must not become lexora-*).
        if (typeof window !== "undefined" && /\/themes\//i.test(encoded)) {
          const m = encoded.match(/\/themes\/([^/]+)\//i);
          const packKey = m?.[1] ? decodeURIComponent(m[1]) : "";
          if (packKey) {
            const w = window as Window & { __LESTOW_THEME_ASSET_KEY__?: string };
            const current = w.__LESTOW_THEME_ASSET_KEY__?.trim() || "";
            if (!current) {
              w.__LESTOW_THEME_ASSET_KEY__ = packKey;
            } else if (/-[0-9]{14}$/.test(packKey)) {
              const familyOf = (k: string) =>
                k
                  .toLowerCase()
                  .replace(/-[0-9]{14}$/, "")
                  .replace(/-\d+$/, "");
              const curFam = familyOf(current);
              const packFam = familyOf(packKey);
              if (curFam && packFam && curFam === packFam) {
                w.__LESTOW_THEME_ASSET_KEY__ = packKey;
              }
            }
          }
        }
        return encoded;
      }
      if (/\.(webp|png|jpe?g|jfif|gif|svg|mp4|webm|avif)(\?|$)/i.test(t)) {
        return themeUploadAsset(t);
      }
      return value;
    }
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        out[k] = walk(v);
      }
      return out;
    }
    return value;
  };
  return walk(data) as T;
}
