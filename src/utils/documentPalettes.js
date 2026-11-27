/**
 * Centralized brand-derived colour palette & design registry for PaySol's Document Designer.
 *
 * All palettes are derived from the tenant's existing branding configuration (`primary_color`, `accent_color`).
 * Selecting a document palette NEVER mutates the tenant's underlying branding guide.
 */

import { readableOnWhite } from "./brandColors";

export const DOCUMENT_DESIGNS = [
    {
        id: "angled_ribbon",
        name: "Corporate Angled Ribbon",
        desc: "Centered letterhead with decorative top-right brand ribbon.",
        badge: "Design 1",
    },
    {
        id: "modern_bar",
        name: "Modern Slash Bar",
        desc: "Left brand identity paired with diagonal accent bar & two-tone footer.",
        badge: "Design 2",
    },
    {
        id: "left_ribbon",
        name: "Left Vertical Ribbon",
        desc: "Folded top-left geometric corner flowing down the left page margin.",
        badge: "Design 3",
    },
    {
        id: "dual_chevron",
        name: "Executive Dual Chevron",
        desc: "Bold dark & brand-color chevron bars framing top and bottom edges.",
        badge: "Design 4",
    },
    {
        id: "classic_centered",
        name: "Classic Centered",
        desc: "Clean institutional letterhead with bold brand divider.",
        badge: "Design 5",
    },
    {
        id: "left_executive",
        name: "Executive Split",
        desc: "Logo & company details on left, report title & period on right.",
        badge: "Design 6",
    },
    {
        id: "solid_banner",
        name: "Solid Brand Banner",
        desc: "Full-width brand-colored banner header with crisp white text.",
        badge: "Design 7",
    },
];

export const BOTTOM_MESSAGE_PRESETS = [
    "Confidential · Internal Management Report",
    "Thank you for your business!",
    "We appreciate your continued support.",
    "Thank you for shopping with us. Visit again!",
    "Official System-Generated Report",
];

export function normalizeHex(raw, fallback = "#1e56a0") {
    const str = String(raw || "").trim();
    if (/^#[0-9a-f]{6}$/i.test(str)) return str;
    if (/^#[0-9a-f]{3}$/i.test(str)) {
        return "#" + str.slice(1).split("").map((c) => c + c).join("");
    }
    return fallback;
}

export function hexToRgba(hex, alpha) {
    const clean = normalizeHex(hex).replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Generates 5 approved, high-contrast document colour palettes from a tenant's
 * existing primary & accent brand colours.
 */
export function buildBrandPalettes(rawPrimary, rawAccent) {
    // Banners and table headers put white text on these colours, so a brand colour
    // too light for that is darkened to the nearest readable shade of the same hue
    // (4.5:1, like the console's onboarding check). 27 Nov 2026.
    const brandPrimary = readableOnWhite(normalizeHex(rawPrimary, "#1e56a0"));
    const brandAccent = readableOnWhite(normalizeHex(rawAccent, "#0f172a"));
    const charcoal = "#1e293b";

    return [
        {
            id: "brand_primary",
            name: "Brand Signature",
            desc: "Your primary brand colour with charcoal contrast",
            primary: brandPrimary,
            accent: brandAccent,
            dark: charcoal,
            headerBg: hexToRgba(brandPrimary, 0.11),
            totalBg: hexToRgba(brandPrimary, 0.06),
            borderTint: hexToRgba(brandPrimary, 0.28),
            swatches: [brandPrimary, charcoal, hexToRgba(brandPrimary, 0.14)],
        },
        {
            id: "brand_soft",
            name: "Subtle Tint",
            desc: "Minimal light tint for crisp high-density tables",
            primary: brandPrimary,
            accent: brandPrimary,
            dark: "#334155",
            headerBg: hexToRgba(brandPrimary, 0.06),
            totalBg: "#f8fafc",
            borderTint: hexToRgba(brandPrimary, 0.2),
            swatches: [brandPrimary, "#64748b", "#f8fafc"],
        },
        {
            id: "brand_charcoal",
            name: "Boardroom Charcoal",
            desc: "Executive charcoal structure with brand accents",
            primary: charcoal,
            accent: brandPrimary,
            dark: "#0f172a",
            headerBg: "#f1f5f9",
            totalBg: hexToRgba(brandPrimary, 0.06),
            borderTint: "#cbd5e1",
            swatches: [charcoal, brandPrimary, "#f1f5f9"],
        },
        {
            id: "brand_accent",
            name: "Brand Accent Lead",
            desc: "Highlights your secondary brand accent colour",
            primary: brandAccent,
            accent: brandPrimary,
            dark: charcoal,
            headerBg: hexToRgba(brandAccent, 0.11),
            totalBg: hexToRgba(brandAccent, 0.06),
            borderTint: hexToRgba(brandAccent, 0.28),
            swatches: [brandAccent, brandPrimary, hexToRgba(brandAccent, 0.14)],
        },
        {
            id: "brand_mono",
            name: "Classic Monochrome",
            desc: "Ink-saving grayscale for laser & audit printing",
            primary: "#0f172a",
            accent: "#475569",
            dark: "#0f172a",
            headerBg: "#f1f5f9",
            totalBg: "#f8fafc",
            borderTint: "#cbd5e1",
            swatches: ["#0f172a", "#475569", "#f1f5f9"],
        },
    ];
}

export function resolveBrandPalette(paletteId, rawPrimary, rawAccent) {
    const list = buildBrandPalettes(rawPrimary, rawAccent);
    return list.find((p) => p.id === paletteId) || list[0];
}
