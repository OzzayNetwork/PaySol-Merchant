/**
 * Centralized typography registry for PaySol's unified Document Designer & Print Preview.
 * Curated from Figma's Font Pairings guide (https://www.figma.com/resource-library/font-pairings/).
 *
 * Ensures the exact same font pairing loads in both the browser preview and the print/PDF iframe.
 */

export const DOCUMENT_FONT_PAIRINGS = [
    {
        id: "modern_professional",
        name: "Modern Professional",
        headingFont: "Inter",
        bodyFont: "Krub",
        headingStack: "'Inter', 'Segoe UI', Arial, sans-serif",
        bodyStack: "'Krub', 'Segoe UI', Arial, sans-serif",
        character: "Clean, modern and readable",
        googleUrl: "https://fonts.googleapis.com/css2?family=Inter:wght@600;700;800&family=Krub:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap",
    },
    {
        id: "corporate",
        name: "Corporate",
        headingFont: "Montserrat",
        bodyFont: "Karla",
        headingStack: "'Montserrat', 'Segoe UI', Arial, sans-serif",
        bodyStack: "'Karla', 'Segoe UI', Arial, sans-serif",
        character: "Structured and confident",
        googleUrl: "https://fonts.googleapis.com/css2?family=Karla:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Montserrat:wght@600;700;800&display=swap",
    },
    {
        id: "elegant_business",
        name: "Elegant Business",
        headingFont: "Playfair Display",
        bodyFont: "Lato",
        headingStack: "'Playfair Display', Georgia, serif",
        bodyStack: "'Lato', 'Segoe UI', Arial, sans-serif",
        character: "Refined and sophisticated",
        googleUrl: "https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,400;0,700;1,400&family=Playfair+Display:wght@600;700;800&display=swap",
    },
    {
        id: "classic_professional",
        name: "Classic Professional",
        headingFont: "Roboto",
        bodyFont: "Lora",
        headingStack: "'Roboto', 'Segoe UI', Arial, sans-serif",
        bodyStack: "'Lora', Georgia, serif",
        character: "Balanced and trustworthy",
        googleUrl: "https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,600;0,700;1,400&family=Roboto:wght@500;700;900&display=swap",
    },
    {
        id: "friendly_business",
        name: "Friendly Business",
        headingFont: "Nunito",
        bodyFont: "PT Sans",
        headingStack: "'Nunito', 'Segoe UI', Arial, sans-serif",
        bodyStack: "'PT Sans', 'Segoe UI', Arial, sans-serif",
        character: "Approachable and clear",
        googleUrl: "https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800&family=PT+Sans:ital,wght@0,400;0,700;1,400&display=swap",
    },
    {
        id: "contemporary_editorial",
        name: "Contemporary Editorial",
        headingFont: "Raleway",
        bodyFont: "Merriweather",
        headingStack: "'Raleway', 'Segoe UI', Arial, sans-serif",
        bodyStack: "'Merriweather', Georgia, serif",
        character: "Distinctive and professional",
        googleUrl: "https://fonts.googleapis.com/css2?family=Merriweather:ital,wght@0,400;0,700;1,400&family=Raleway:wght@600;700;800&display=swap",
    },
    {
        id: "technical",
        name: "Technical",
        headingFont: "Space Mono",
        bodyFont: "Plus Jakarta Sans",
        headingStack: "'Space Mono', monospace",
        bodyStack: "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif",
        character: "Precise and contemporary",
        googleUrl: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Space+Mono:wght@400;700&display=swap",
    },
    {
        id: "signature_script",
        name: "Signature Script",
        headingFont: "Yellowtail",
        bodyFont: "Open Sans",
        headingStack: "'Yellowtail', 'Brush Script MT', cursive",
        bodyStack: "'Open Sans', 'Segoe UI', Arial, sans-serif",
        isScript: true,
        character: "Expressive brush script & crisp body",
        googleUrl: "https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Yellowtail&display=swap",
    },
];

export const DOCUMENT_FONT_SCALES = {
    compact: {
        id: "compact",
        label: "Compact",
        bodySize: "10px",
        tableSize: "9.5px",
        thSize: "8.5px",
        cellPadY: "6px",
        cellPadX: "8px",
        rowsPerPageFirst: 14,
        rowsPerPageNext: 26,
    },
    standard: {
        id: "standard",
        label: "Standard",
        bodySize: "11px",
        tableSize: "10.5px",
        thSize: "9px",
        cellPadY: "8px",
        cellPadX: "10px",
        rowsPerPageFirst: 11,
        rowsPerPageNext: 22,
    },
    comfortable: {
        id: "comfortable",
        label: "Comfortable",
        bodySize: "12px",
        tableSize: "11px",
        thSize: "9.5px",
        cellPadY: "10px",
        cellPadX: "11px",
        rowsPerPageFirst: 9,
        rowsPerPageNext: 18,
    },
};

export function getFontPairing(id) {
    return DOCUMENT_FONT_PAIRINGS.find((p) => p.id === id) || DOCUMENT_FONT_PAIRINGS[1]; // default: corporate
}

export function getFontScale(id) {
    return DOCUMENT_FONT_SCALES[id] || DOCUMENT_FONT_SCALES.standard;
}

const loadedPairingIds = new Set();

/**
 * Injects the Google Fonts stylesheet for a pairing into the main document once.
 */
export function ensureFontPairingLoaded(pairingId) {
    if (typeof document === "undefined") return;
    const pairing = getFontPairing(pairingId);
    if (!pairing || loadedPairingIds.has(pairing.id)) return;
    const linkId = `paysol-doc-font-${pairing.id}`;
    if (document.getElementById(linkId)) {
        loadedPairingIds.add(pairing.id);
        return;
    }
    const link = document.createElement("link");
    link.id = linkId;
    link.rel = "stylesheet";
    link.href = pairing.googleUrl;
    document.head.appendChild(link);
    loadedPairingIds.add(pairing.id);
}

/**
 * Loads all 7 curated pairings when the right-hand Typography preview picker is opened.
 */
export function ensureAllFontPairingsLoaded() {
    DOCUMENT_FONT_PAIRINGS.forEach((p) => ensureFontPairingLoaded(p.id));
}

export function getGoogleFontsLinkHtml(pairingId) {
    const pairing = getFontPairing(pairingId);
    return `
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${pairing.googleUrl}" rel="stylesheet" />`;
}
