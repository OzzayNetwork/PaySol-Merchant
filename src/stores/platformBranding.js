import { defineStore } from "pinia";
import BrandingAPI from "@/api/branding";

import fallbackLogo from "@/assets/images/paysol-logo.png";
import fallbackLogoInverse from "@/assets/images/paysol-logo-inverse.png";
import fallbackMark from "@/assets/images/paysol-mark.png";
import fallbackFavicon from "@/assets/images/favicon.svg";

const STORAGE_KEY = "psPlatformBranding";

function readCachedBranding() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCachedBranding(data) {
  try {
    if (data) localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    else localStorage.removeItem(STORAGE_KEY);
  } catch { /* ignore storage quota errors */ }
}

function applyFavicon(url) {
  if (typeof document === "undefined") return;
  const href = url || fallbackFavicon;
  let link = document.querySelector("link[rel*='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "shortcut icon";
    document.head.appendChild(link);
  }
  if (link.getAttribute("href") !== href) {
    link.setAttribute("href", href);
  }
}

function pickUrl(candidates, brokenUrls, fallback) {
  for (const url of candidates) {
    if (url && !brokenUrls?.[url]) return url;
  }
  return fallback;
}

export const usePlatformBrandingStore = defineStore("platformBranding", {
  state: () => ({
    data: readCachedBranding(),
    loaded: false,
    loading: false,
    brokenUrls: {},
  }),

  getters: {
    appName: (state) => state.data?.app_name || "PaySol",

    logoLight: (state) => {
      const r = state.data?.resolved || {};
      const l = state.data?.logos || {};
      return pickUrl([r.light_logo_url, l.logo_url, l.logo_mono_url], state.brokenUrls, fallbackLogo);
    },

    logoDark: (state) => {
      const r = state.data?.resolved || {};
      const l = state.data?.logos || {};
      return pickUrl([r.dark_logo_url, l.logo_inverse_url, r.light_logo_url, l.logo_url], state.brokenUrls, fallbackLogoInverse);
    },

    markLight: (state) => {
      const r = state.data?.resolved || {};
      const l = state.data?.logos || {};
      return pickUrl([r.sidebar_collapsed_light_url, l.mark_url, l.favicon_url, r.light_logo_url], state.brokenUrls, fallbackMark);
    },

    markDark: (state) => {
      const r = state.data?.resolved || {};
      const l = state.data?.logos || {};
      return pickUrl([r.sidebar_collapsed_url, l.mark_inverse_url, l.mark_url, l.favicon_url], state.brokenUrls, fallbackMark);
    },

    mobileLogo: (state) => {
      const r = state.data?.resolved || {};
      const l = state.data?.logos || {};
      return pickUrl([r.sidebar_collapsed_light_url, l.mark_url, l.favicon_url, r.light_logo_url, l.logo_url], state.brokenUrls, fallbackMark);
    },

    documentsLogo: (state) => {
      const r = state.data?.resolved || {};
      const l = state.data?.logos || {};
      return pickUrl([r.documents_logo_url, l.logo_url, l.logo_mono_url], state.brokenUrls, fallbackLogo);
    },

    faviconUrl: (state) => {
      const r = state.data?.resolved || {};
      const l = state.data?.logos || {};
      return pickUrl([r.favicon_url, l.favicon_url, l.mark_url], state.brokenUrls, fallbackFavicon);
    },
  },

  actions: {
    init() {
      applyFavicon(this.faviconUrl);
      this.refresh();
    },

    async refresh(force = false) {
      if (this.loading && !force) return;
      this.loading = true;
      try {
        const { data } = await BrandingAPI.get();
        const payload = data?.data || null;
        if (payload) {
          this.data = payload;
          this.loaded = true;
          this.brokenUrls = {};
          writeCachedBranding(payload);
          applyFavicon(this.faviconUrl);
        }
      } catch {
        // Keep cached or bundled fallback logos silently if offline
      } finally {
        this.loading = false;
      }
    },

    markBroken(url) {
      if (!url) return;
      this.brokenUrls = { ...this.brokenUrls, [url]: true };
    },
  },
});
