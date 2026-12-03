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

export const MENU_BOTTOM_PRESETS = [
    "Prices effective today · Subject to change without prior notice",
    "All prices inclusive of VAT where applicable.",
    "Ask our staff for crates, bulk deals & bottle service!",
    "Freshly prepared to order — thank you for visiting us.",
];

export const PAPER_SIZES = [
    {
        id: "a4",
        label: "A4 Sheet",
        shortLabel: "A4",
        dimsText: "210 × 297 mm",
        widthMm: 210,
        heightMm: 297,
        widthPx: 794,
        heightPx: 1123,
        supportsLandscape: true,
        badge: "Standard",
    },
    {
        id: "a5",
        label: "A5 Menu / Flyer",
        shortLabel: "A5",
        dimsText: "148 × 210 mm",
        widthMm: 148,
        heightMm: 210,
        widthPx: 559,
        heightPx: 794,
        supportsLandscape: true,
        badge: "Compact",
    },
    {
        id: "a3",
        label: "A3 Wall Poster",
        shortLabel: "A3",
        dimsText: "297 × 420 mm",
        widthMm: 297,
        heightMm: 420,
        widthPx: 1123,
        heightPx: 1587,
        supportsLandscape: true,
        badge: "Poster",
    },
    {
        id: "letter",
        label: "US Letter",
        shortLabel: "Letter",
        dimsText: "216 × 279 mm",
        widthMm: 215.9,
        heightMm: 279.4,
        widthPx: 816,
        heightPx: 1056,
        supportsLandscape: true,
        badge: "US",
    },
    {
        id: "social_square",
        label: "1:1 Square Post",
        shortLabel: "1:1 Post",
        dimsText: "1080 × 1080 px",
        widthMm: 210,
        heightMm: 210,
        widthPx: 794,
        heightPx: 794,
        supportsLandscape: false,
        badge: "Social",
    },
    {
        id: "social_story",
        label: "9:16 Status / Story",
        shortLabel: "9:16 Story",
        dimsText: "1080 × 1920 px",
        widthMm: 168.75,
        heightMm: 300,
        widthPx: 638,
        heightPx: 1134,
        supportsLandscape: false,
        badge: "Advert",
    },
];

export function getPaperSize(id) {
    return PAPER_SIZES.find((p) => p.id === id) || PAPER_SIZES[0];
}

export const MENU_LAYOUTS = [
    {
        id: "corporate_table",
        name: "Header-Pegged Price List",
        desc: "Generic price table inheriting your chosen corporate Document Header style.",
        badge: "Header Pegged",
        usesHeaderDesign: true,
        isGenericPriceList: true,
        isAdvert: false,
        icon: "ri:table-2",
    },
    {
        id: "classic_dotted",
        name: "Classic Dotted Menu",
        desc: "Grouped by category with dotted price leaders and crate/tot sub-lines.",
        badge: "Menu",
        usesHeaderDesign: true,
        isGenericPriceList: false,
        isAdvert: false,
        icon: "ri:list-check-2",
    },
    {
        id: "two_column_menu",
        name: "Two-Column Editorial",
        desc: "Clean 2-column menu with category banners, descriptions & durations.",
        badge: "Menu",
        usesHeaderDesign: true,
        isGenericPriceList: false,
        isAdvert: false,
        icon: "ri:layout-column-line",
    },
    {
        id: "cafe_banner_grid",
        name: "Editorial Banner Menu",
        desc: "Full-bleed colour banner over a warm cream 2-column category menu.",
        badge: "Menu",
        usesHeaderDesign: false,
        isGenericPriceList: false,
        isAdvert: false,
        icon: "ri:restaurant-2-line",
    },
    {
        id: "bistro_split",
        name: "Classic Bistro Split",
        desc: "Parchment 2-column split menu with stacked ME/NU serif & hairline rules.",
        badge: "Menu",
        usesHeaderDesign: false,
        isGenericPriceList: false,
        isAdvert: false,
        icon: "ri:newspaper-line",
    },
    {
        id: "side_mosaic_framed",
        name: "Fresh Mosaic & Framed",
        desc: "Left full-height banner image with botanical line art & framed category boxes.",
        badge: "Menu",
        usesHeaderDesign: false,
        isGenericPriceList: false,
        isAdvert: false,
        icon: "ri:layout-left-2-line",
    },
    {
        id: "sidebar_timeline",
        name: "Botanical Sidebar",
        desc: "Vertical colour botanical band with rotated title & dotted timeline markers.",
        badge: "Menu",
        usesHeaderDesign: false,
        isGenericPriceList: false,
        isAdvert: false,
        icon: "ri:sidebar-fold-line",
    },
    {
        id: "botanical_cards",
        name: "Botanical Ticket Cards",
        desc: "Swappable botanical illustration corners, arched titles & crisp ivory menu cards.",
        badge: "Menu",
        usesHeaderDesign: false,
        isGenericPriceList: false,
        isAdvert: false,
        icon: "ri:leaf-line",
    },
    {
        id: "compact_board",
        name: "Compact Counter Board",
        desc: "High-density multi-column grid built for large catalogues & counter boards.",
        badge: "Menu",
        usesHeaderDesign: true,
        isGenericPriceList: false,
        isAdvert: false,
        icon: "ri:grid-fill",
    },
    {
        id: "diagonal_showcase",
        name: "Diagonal Photo Showcase",
        desc: "Full-bleed diagonal colour poster with alternating circular product photos.",
        badge: "Advert",
        usesHeaderDesign: false,
        isGenericPriceList: false,
        isAdvert: true,
        icon: "ri:contrast-drop-2-line",
    },
    {
        id: "promo_photo_grid",
        name: "Promo Photo Flyer",
        desc: "Visual photo cards in a bright advert poster grid for WhatsApp & counters.",
        badge: "Advert",
        usesHeaderDesign: false,
        isGenericPriceList: false,
        isAdvert: true,
        icon: "ri:gallery-view-2",
    },
];

export function getMenuLayout(id) {
    return MENU_LAYOUTS.find((l) => l.id === id) || MENU_LAYOUTS[0];
}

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
