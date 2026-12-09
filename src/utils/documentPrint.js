/**
 * Shared A4 Print / Export PDF engine for PaySol's unified Document Designer.
 *
 * Renders the exact same 7 designs, curated Figma font pairings, brand-derived palettes,
 * spacing tokens, multi-page running headers, and corporate sign-off footer as the
 * interactive browser preview (`ReportDocumentPreview.vue`).
 */
import { formatKES } from "@/utils/currency";
import { getFontPairing, getFontScale, getGoogleFontsLinkHtml } from "@/utils/documentFonts";
import { getMenuLayout, getPaperSize, resolveBrandPalette } from "@/utils/documentPalettes";
import { usePlatformBrandingStore } from "@/stores/platformBranding";

function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function safeMoney(val) {
    if (val === null || val === undefined || val === "") return "—";
    if (typeof val === "number") return Number.isFinite(val) ? formatKES(val) : "—";
    const s = String(val).trim();
    if (/^(kes|ksh)\b/i.test(s)) return s;
    const n = Number(s.replace(/,/g, ""));
    return Number.isFinite(n) && s !== "" ? formatKES(n) : s;
}

function formatCellValue(row, col) {
    const val = row?.[col.key];
    if (col.format === "currency") {
        return val !== null && val !== undefined && val !== "" ? safeMoney(val) : "—";
    }
    if (col.format === "percent") {
        return val !== null && val !== undefined && val !== "" ? `${val}%` : "—";
    }
    return val ?? "";
}

function formatPriceRangeText(pr) {
    const minQ = pr.from ?? pr.min_quantity ?? pr.min_qty ?? 1;
    const maxQ = pr.to ?? pr.max_quantity ?? pr.max_qty;
    const price = pr.price ?? pr.selling_price;
    const label = maxQ ? `${minQ}–${maxQ}` : `${minQ}+`;
    return `${label}: ${safeMoney(price)}`;
}

function slugify(str) {
    return (
        String(str || "paysol-document")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "") || "paysol-document"
    );
}

/**
 * Opens an isolated print/PDF iframe rendered with the active design, font pairing,
 * brand-derived colour palette, and multi-page pagination rules.
 */
export function printReportDocument(cfg = {}) {
    const fontPairing = getFontPairing(cfg.fontPairing || "corporate");
    const fontScale = getFontScale(cfg.fontScale || "standard");
    const palette = resolveBrandPalette(cfg.paletteId || "brand_primary", cfg.primaryColor, cfg.accentColor);

    const rawTitle = String(cfg.reportTitle || "POS Report");
    const title = fontPairing.isScript ? rawTitle : rawTitle.toUpperCase();
    const subtitle = cfg.reportSubtitle || "";
    const businessName = cfg.businessName || "PaySol Business";
    const branchName = cfg.branchName || "";
    const logoUrl = cfg.logoUrl || "";
    const address = cfg.address || "";
    const phone = cfg.phone || "";
    const email = cfg.email || "";
    const kraPin = cfg.kraPin || "";
    const tagline = cfg.tagline || "";

    const headerStyle = cfg.headerStyle || "angled_ribbon";
    const menuMode = Boolean(cfg.menuMode);
    const menuLayout = cfg.menuLayout || "corporate_table";
    const activeMenuLayoutObj = getMenuLayout(menuLayout);
    const usesHeaderChrome = !menuMode || activeMenuLayoutObj.usesHeaderDesign !== false;
    const isEdgeSidebar = menuMode && (menuLayout === "side_mosaic_framed" || menuLayout === "sidebar_timeline" || menuLayout === "botanical_cards");
    const menuOptions = {
        isCustomerMenu: cfg.menuOptions?.isCustomerMenu !== false,
        showPrices: cfg.menuOptions?.showPrices !== false,
        showDescriptions: cfg.menuOptions?.showDescriptions !== false,
        showPackPrices: cfg.menuOptions?.showPackPrices !== false,
        showPriceRanges: cfg.menuOptions?.showPriceRanges !== false,
        showImages: cfg.menuOptions?.showImages !== false,
        showVatNote: cfg.menuOptions?.showVatNote !== false,
        sidebarImage: cfg.menuOptions?.sidebarImage || "",
        groupBy: cfg.menuOptions?.groupBy || "category",
    };

    const activePaper = getPaperSize(cfg.paperSize || "a4");
    // Read the column count from cfg: `detailColumns` is declared further down, and touching it
    // here threw "Cannot access before initialization" on every portrait print (fixed 9 Dec 2026)
    const isLandscape = (cfg.orientation === "landscape" || (Array.isArray(cfg.detailColumns) ? cfg.detailColumns.length : 0) >= 7) && activePaper.supportsLandscape;
    const pageSizeCss = ["a4", "a5", "a3", "letter"].includes(activePaper.id)
        ? `${activePaper.id === "letter" ? "letter" : activePaper.id.toUpperCase()} ${isLandscape ? "landscape" : "portrait"}`
        : `${isLandscape ? activePaper.heightMm : activePaper.widthMm}mm ${isLandscape ? activePaper.widthMm : activePaper.heightMm}mm`;

    const logoPosition = cfg.logoPosition || "left";
    const showBranch = cfg.showBranch !== false;
    const showKraPin = cfg.showKraPin !== false;
    const showTagline = cfg.showTagline !== false;
    // Signature lines (9 Dec 2026): one tick in the document design ("Show signature lines"), the
    // same boxes on every printed document. The business names them (the signer isn't always who
    // prepared it); default "Authorised by" / "Received by".
    const showSignature = cfg.showSignature === true && !menuMode;
    const namedLabels = (Array.isArray(cfg.signatureLabels) ? cfg.signatureLabels : [])
        .map((l) => String(l || "").trim())
        .filter(Boolean)
        .slice(0, 3);
    const signatureLabels = namedLabels.length ? namedLabels : ["Authorised by", "Received by"];
    const footerLabel = cfg.footerLabel || "Confidential · Internal Management Report";
    const disclaimer =
        cfg.disclaimer ||
        "The amounts shown on this report reflect recorded POS transactions as at this report generation date.";
    const preparedBy = cfg.preparedBy || "Staff";
    const preparedOn = cfg.preparedOn || new Date().toLocaleString("en-GB");

    const summaryRows = Array.isArray(cfg.summaryRows) ? cfg.summaryRows : [];
    const detailColumns = Array.isArray(cfg.detailColumns) ? cfg.detailColumns : [];
    const detailRows = Array.isArray(cfg.detailRows) ? cfg.detailRows : [];
    const detailTotalLabel = cfg.detailTotalLabel || (detailRows.length === 1 ? "RECORD" : "RECORDS");
    // Customer documents (9 Dec 2026: quotations, later receipts/invoices/credit notes) reuse the
    // same header and sign-off, with their own pieces around the lines table:
    //  detailHeading   – heading over the table ("ITEMS"); "" hides it; default "DETAILED REPORT"
    //  beforeDetailHtml / afterDetailHtml – trusted HTML the caller has already escaped
    //                    (who it's for, totals, notes and terms)
    //  detailTotalRow  – false hides the "N RECORDS · total" row (the document prints its own totals)
    //  column.html     – the cell value is trusted HTML (e.g. name + a small detail line)
    const detailHeading = cfg.detailHeading === undefined ? "DETAILED REPORT" : String(cfg.detailHeading || "");
    const beforeDetailHtml = cfg.beforeDetailHtml || "";
    const afterDetailHtml = cfg.afterDetailHtml || "";
    const showDetailTotalRow = cfg.detailTotalRow !== false;
    const totalSummaryCount = summaryRows.reduce((acc, r) => acc + Number(r.count || 0), 0);
    const totalSummaryAmount = summaryRows.reduce((acc, r) => acc + Number(r.amount || 0), 0);
    const detailTotalAmount =
        cfg.detailTotalAmount !== null && cfg.detailTotalAmount !== undefined
            ? Number(cfg.detailTotalAmount)
            : totalSummaryAmount;

    const isLandscapeRaw = isLandscape;
    void isLandscapeRaw;
    const rawPaysolLogo = usePlatformBrandingStore().documentsLogo;
    const absolutePaysolLogo = new URL(rawPaysolLogo, window.location.origin).href;
    const initials = String(businessName)
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    const logoHtml = logoUrl
        ? `<img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(businessName)}" class="lh-logo" />`
        : `<div class="lh-monogram">${escapeHtml(initials)}</div>`;

    const contactParts = [
        address ? escapeHtml(address) : "",
        [phone, email].filter(Boolean).map(escapeHtml).join(" · "),
        showKraPin && kraPin ? `KRA PIN: ${escapeHtml(kraPin)}` : "",
    ].filter(Boolean);
    const contactHtml = contactParts.join("<br/>");

    let headerSectionHtml = "";
    let leftRibbonDecorHtml = "";
    let bottomBarHtml = "";

    if (headerStyle === "modern_bar") {
        headerSectionHtml = `
            <div class="mbar-top">
                <div class="mbar-left">
                    ${logoPosition !== "none" ? logoHtml : ""}
                    <div>
                        <div class="lh-org" style="color:#0f172a;font-size:18px;">${escapeHtml(businessName)}</div>
                        ${showBranch && branchName ? `<div class="lh-branch" style="color:#64748b;font-size:10px;">${escapeHtml(branchName)}</div>` : ""}
                    </div>
                </div>
                <div class="mbar-slash"></div>
            </div>
            <div class="mbar-meta">
                <div>
                    <div class="report-title" style="font-size:14px;">${escapeHtml(title)}</div>
                    ${subtitle ? `<div class="report-period">${escapeHtml(subtitle)}</div>` : ""}
                </div>
                <div class="mbar-contact">${contactHtml}</div>
            </div>`;
        bottomBarHtml = `
            <svg viewBox="0 0 720 14" preserveAspectRatio="none" class="bottom-accent-bar" style="height:11px;">
                <polygon points="0,0 440,0 426,14 0,14" fill="${palette.primary}" />
                <polygon points="452,0 720,0 720,14 438,14" fill="${palette.dark}" />
            </svg>`;
    } else if (headerStyle === "dual_chevron") {
        headerSectionHtml = `
            <svg viewBox="0 0 720 44" preserveAspectRatio="none" class="top-chevron-bar">
                <polygon points="0,0 336,0 302,44 0,44" fill="${palette.dark}" />
                <polygon points="354,0 384,0 364,26 334,26" fill="${palette.primary}" />
                <polygon points="402,0 720,0 720,26 382,26" fill="${palette.primary}" />
            </svg>
            <div class="exec-header" style="margin-top:12px;border-bottom:1.5px solid #e2e8f0;">
                <div class="exec-left">
                    ${logoPosition !== "none" ? logoHtml : ""}
                    <div>
                        <div class="lh-org" style="color:#0f172a;font-size:18px;">${escapeHtml(businessName)}</div>
                        ${showBranch && branchName ? `<div class="lh-branch" style="color:#64748b;font-size:10px;">${escapeHtml(branchName)}</div>` : ""}
                        ${contactHtml ? `<div class="lh-contact">${contactHtml}</div>` : ""}
                    </div>
                </div>
                <div class="exec-right">
                    <div class="report-title" style="font-size:14px;">${escapeHtml(title)}</div>
                    ${subtitle ? `<div class="report-period">${escapeHtml(subtitle)}</div>` : ""}
                </div>
            </div>`;
        bottomBarHtml = `
            <svg viewBox="0 0 720 32" preserveAspectRatio="none" class="bottom-accent-bar" style="height:22px;">
                <polygon points="0,12 316,12 300,32 0,32" fill="${palette.primary}" />
                <polygon points="334,12 364,12 348,32 318,32" fill="${palette.primary}" />
                <polygon points="402,0 720,0 720,32 376,32" fill="${palette.dark}" />
            </svg>`;
    } else if (headerStyle === "solid_banner") {
        headerSectionHtml = `
            <div class="banner-header">
                <div class="banner-left">
                    ${logoPosition !== "none" ? `<div class="banner-logo-wrap">${logoHtml}</div>` : ""}
                    <div>
                        <div class="banner-org">${escapeHtml(businessName)}</div>
                        ${showBranch && branchName ? `<div class="banner-branch">(${escapeHtml(branchName)})</div>` : ""}
                        ${contactHtml ? `<div class="banner-contact">${contactHtml}</div>` : ""}
                    </div>
                </div>
                <div class="banner-right">
                    <div class="banner-title">${escapeHtml(title)}</div>
                    ${subtitle ? `<div class="banner-sub">${escapeHtml(subtitle)}</div>` : ""}
                </div>
            </div>`;
    } else if (headerStyle === "left_executive") {
        headerSectionHtml = `
            <div class="exec-header">
                <div class="exec-left">
                    ${logoPosition !== "none" ? logoHtml : ""}
                    <div>
                        <div class="lh-org" style="font-size:18px;">${escapeHtml(businessName)}</div>
                        ${showBranch && branchName ? `<div class="lh-branch">(${escapeHtml(branchName)})</div>` : ""}
                        ${contactHtml ? `<div class="lh-contact">${contactHtml}</div>` : ""}
                        ${showTagline && tagline ? `<div class="lh-tagline">${escapeHtml(tagline)}</div>` : ""}
                    </div>
                </div>
                <div class="exec-right">
                    <div class="report-title" style="font-size:14px;">${escapeHtml(title)}</div>
                    ${subtitle ? `<div class="report-period">${escapeHtml(subtitle)}</div>` : ""}
                </div>
            </div>`;
    } else {
        if (headerStyle === "left_ribbon") {
            leftRibbonDecorHtml = `
                <div class="left-edge-bar"></div>
                <svg class="left-corner-fold" viewBox="0 0 92 108" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                    <polygon points="0,0 92,0 0,72" fill="${palette.dark}" />
                    <polygon points="10,18 68,18 68,66 10,108" fill="${palette.primary}" />
                    <polygon points="10,18 68,18 68,66" fill="${palette.accent}" opacity="0.22" />
                </svg>`;
        }
        const ribbonSvg =
            headerStyle === "angled_ribbon"
                ? `<svg class="top-ribbon" viewBox="0 0 240 92" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                    <polygon points="62,0 240,0 240,56 116,56" fill="${palette.primary}" />
                    <polygon points="104,0 240,0 240,36 140,36" fill="${palette.accent}" opacity="0.28" />
                    <polygon points="146,56 240,56 240,86 174,86" fill="${palette.primary}" opacity="0.18" />
                </svg>`
                : "";
        headerSectionHtml = `
            ${ribbonSvg}
            <div class="letterhead ${logoPosition === "center" ? "lh-stacked" : ""}">
                ${logoPosition === "left" ? `<div class="lh-side">${logoHtml}</div>` : logoPosition === "right" ? `<div class="lh-side"></div>` : ""}
                <div class="lh-center">
                    ${logoPosition === "center" ? `<div style="margin-bottom:8px;display:flex;justify-content:center;">${logoHtml}</div>` : ""}
                    <div class="lh-org">${escapeHtml(businessName)}</div>
                    ${showBranch && branchName ? `<div class="lh-branch">(${escapeHtml(branchName)})</div>` : ""}
                    ${contactHtml ? `<div class="lh-contact">${contactHtml}</div>` : ""}
                    ${showTagline && tagline ? `<div class="lh-tagline">${escapeHtml(tagline)}</div>` : ""}
                </div>
                ${logoPosition === "right" ? `<div class="lh-side" style="justify-content:flex-end;">${logoHtml}</div>` : logoPosition === "left" ? `<div class="lh-side"></div>` : ""}
            </div>
            <div class="report-title-block">
                <div class="report-title">${escapeHtml(title)}</div>
                ${subtitle ? `<div class="report-period">${escapeHtml(subtitle)}</div>` : ""}
            </div>`;
    }

    const summarySectionHtml =
        summaryRows.length > 0
            ? `
        <div class="section-heading">SUMMARY REPORT</div>
        <table>
            <thead>
                <tr>
                    <th style="width:36px;">#</th>
                    <th>PAYMENT CATEGORY</th>
                    <th class="center">TRANSACTIONS</th>
                    <th class="right">COLLECTED REVENUE</th>
                </tr>
            </thead>
            <tbody>
                ${summaryRows
                    .map(
                        (item, idx) => `
                    <tr class="${idx % 2 === 1 ? "alt" : ""}">
                        <td class="idx">${idx + 1}.</td>
                        <td>${escapeHtml(item.category)}</td>
                        <td class="num center">${Number(item.count || 0).toLocaleString()}</td>
                        <td class="num right bold">${escapeHtml(formatKES(item.amount || 0))}</td>
                    </tr>`
                    )
                    .join("")}
                <tr class="total-row">
                    <td colspan="2">REPORT TOTAL</td>
                    <td class="num center">${totalSummaryCount.toLocaleString()}</td>
                    <td class="num right">${escapeHtml(formatKES(totalSummaryAmount))}</td>
                </tr>
            </tbody>
        </table>`
            : "";

    const detailHeaderCells =
        `<th style="width:36px;">#</th>` +
        detailColumns
            .map((c) => `<th style="text-align:${c.align === "right" ? "right" : "left"};">${escapeHtml(String(c.label || "").toUpperCase())}</th>`)
            .join("");

    const detailBodyRows = detailRows
        .map((row, idx) => {
            const tds =
                `<td class="idx">${idx + 1}.</td>` +
                detailColumns
                    .map((c) => {
                        const cls = c.align === "right" ? "num right bold" : c.mono ? "mono" : "";
                        return `<td class="${cls}">${c.html ? String(row?.[c.key] ?? "") : escapeHtml(formatCellValue(row, c))}</td>`;
                    })
                    .join("");
            return `<tr class="${idx % 2 === 1 ? "alt" : ""}">${tds}</tr>`;
        })
        .join("");

    const safeCssTitle = title.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    const sourceLabel = branchName ? `PaySol POS — ${branchName}` : "PaySol POS";
    const headingTransform = fontPairing.isScript ? "none" : "uppercase";
    const headingWeight = fontPairing.isScript ? 400 : 800;
    const thFontStack = fontPairing.isScript ? fontPairing.bodyStack : fontPairing.headingStack;

    const itemSummaryText = (item) => {
        if (item.description) return item.description;
        if (Array.isArray(item.components) && item.components.length > 0) {
            return item.components.map((c) => `${c.name} ${c.quantity} ${c.unit || ""}`.trim()).join(" · ");
        }
        return "";
    };
    const itemInitials = (name) =>
        String(name || "PS").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

    const buildMenuSections = () => {
        const byKey = new Map();
        const gb = menuOptions.groupBy;
        let seq = 0;
        for (const item of detailRows) {
            let key = "all";
            let label = "Price List";
            if (gb === "family") {
                key = String(item.family_id || "individual");
                label = item.family_name || "Individual Items";
            } else if (gb === "type") {
                key = String(item.type || "goods");
                label = item.type_label || "Items";
            } else if (gb !== "none") {
                key = String(item.tenant_category_id || item.category_id || item.category_name || "uncategorised");
                label = item.category_name || "Uncategorised";
            }
            if (!byKey.has(key)) byKey.set(key, { key, label, items: [] });
            byKey.get(key).items.push({ ...item, _menuNum: ++seq });
        }
        return Array.from(byKey.values());
    };

    let printHeaderHtml = usesHeaderChrome ? headerSectionHtml : "";
    let printDecorHtml = usesHeaderChrome ? leftRibbonDecorHtml : "";
    let printBottomBarHtml = usesHeaderChrome ? bottomBarHtml : "";

    if (menuMode && !usesHeaderChrome) {
        const advertLogoHtml =
            logoPosition !== "none"
                ? `<div class="adv-logo">${
                      logoUrl
                          ? `<img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(businessName)}" />`
                          : `<span style="color:${palette.primary};font-weight:800;font-family:${fontPairing.headingStack};">${escapeHtml(initials)}</span>`
                  }</div>`
                : "";
        if (menuLayout === "diagonal_showcase") {
            printDecorHtml = `
                <svg viewBox="0 0 800 1130" preserveAspectRatio="none" class="diag-bg-svg">
                    <polygon points="0,0 640,0 0,340" fill="${palette.primary}" />
                    <polygon points="580,0 640,0 0,340 0,312" fill="${palette.accent}" opacity="0.35" />
                    <polygon points="800,740 800,1130 120,1130" fill="${palette.primary}" />
                    <polygon points="800,740 800,774 178,1130 120,1130" fill="${palette.dark}" opacity="0.22" />
                </svg>`;
            printHeaderHtml = `
                <div class="diag-header">
                    <div class="diag-header-top">
                        ${advertLogoHtml}
                        <div>
                            <div class="diag-biz">${escapeHtml(businessName)}${showBranch && branchName ? ` · ${escapeHtml(branchName)}` : ""}</div>
                            <div class="diag-title">${escapeHtml(rawTitle)}</div>
                        </div>
                    </div>
                    ${subtitle ? `<div class="diag-sub">${escapeHtml(subtitle)}</div>` : ""}
                </div>`;
        } else if (menuLayout === "cafe_banner_grid") {
            const heroLogo =
                logoPosition !== "none" && logoUrl
                    ? `<div class="cafe-logo-pill"><img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(businessName)}" /></div>`
                    : "";
            printHeaderHtml = `
                <div class="cafe-hero">
                    <svg viewBox="0 0 180 140" fill="none" class="cafe-doodle-left">
                        <path d="M8 92 C28 74, 48 64, 68 68 C78 70, 82 82, 72 88 C62 94, 42 86, 36 96 C30 106, 48 118, 62 114" stroke="#f7f4e4" stroke-width="2.4" stroke-linecap="round" />
                        <path d="M22 44 C30 22, 46 20, 48 44 C56 30, 68 38, 56 58" stroke="#f7f4e4" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
                        <path d="M64 46 C76 28, 108 32, 126 52 C140 68, 134 90, 112 96 C92 100, 74 88, 64 72 Z" stroke="#f7f4e4" stroke-width="2.4" stroke-linejoin="round" />
                        <path d="M78 44 C82 60, 80 78, 76 86 M94 42 C100 60, 98 80, 94 94 M110 46 C116 62, 114 78, 108 92" stroke="#f7f4e4" stroke-width="2" stroke-linecap="round" />
                        <rect x="4" y="102" width="38" height="28" rx="4" transform="rotate(-18 4 102)" stroke="#f7f4e4" stroke-width="2" />
                    </svg>
                    <svg viewBox="0 0 180 140" fill="none" class="cafe-doodle-right">
                        <path d="M36 46 C44 28, 68 28, 86 44 C78 56, 62 60, 46 52 Z" fill="#f7f4e4" opacity="0.9" />
                        <circle cx="24" cy="36" r="4" fill="#f7f4e4" />
                        <path d="M12 48 C16 44, 22 46, 20 52 C16 54, 10 52, 12 48 Z" fill="#f7f4e4" />
                        <path d="M46 66 C48 94, 72 108, 96 106 C118 104, 136 88, 136 66 Z" stroke="#f7f4e4" stroke-width="2.4" stroke-linejoin="round" />
                        <path d="M46 66 C74 58, 108 58, 136 66 C110 74, 74 74, 46 66 Z" stroke="#f7f4e4" stroke-width="2" />
                        <path d="M134 72 C148 70, 152 86, 136 90" stroke="#f7f4e4" stroke-width="2.4" stroke-linecap="round" />
                        <path d="M148 64 C162 62, 174 70, 176 82 C164 82, 154 78, 148 86" stroke="#f7f4e4" stroke-width="2.2" stroke-linecap="round" />
                    </svg>
                    <div class="cafe-hero-inner">
                        ${heroLogo}
                        <div class="cafe-biz">${escapeHtml(businessName)}${showBranch && branchName ? ` · ${escapeHtml(branchName)}` : ""}</div>
                        <div class="cafe-title">${escapeHtml(title)}</div>
                        ${subtitle ? `<div class="cafe-sub">${escapeHtml(subtitle)}</div>` : ""}
                    </div>
                </div>`;
        } else if (menuLayout === "bistro_split" || isEdgeSidebar) {
            printHeaderHtml = "";
        } else {
            printHeaderHtml = `
                <div class="promo-header">
                    <div class="promo-header-left">
                        ${advertLogoHtml}
                        <div>
                            <div class="promo-biz">${escapeHtml(businessName)}${showBranch && branchName ? ` · ${escapeHtml(branchName)}` : ""}</div>
                            <div class="promo-title">${escapeHtml(rawTitle)}</div>
                            ${subtitle ? `<div class="promo-sub">${escapeHtml(subtitle)}</div>` : ""}
                        </div>
                    </div>
                    <div class="promo-contact">${phone ? `<div><strong>${escapeHtml(phone)}</strong></div>` : ""}${address ? `<div>${escapeHtml(address)}</div>` : ""}</div>
                </div>`;
        }
    }

    const menuColsCount = isLandscape || activePaper.id === "a3" ? 3 : 2;
    let bodySectionHtml = "";
    if (menuMode && menuLayout !== "corporate_table") {
        const sections = buildMenuSections();
        if (menuLayout === "classic_dotted") {
            bodySectionHtml = sections
                .map(
                    (sec) => `
                    <div class="menu-section">
                        <div class="menu-sec-hdr">${escapeHtml(sec.label)} <span>${sec.items.length}</span></div>
                        ${sec.items
                            .map((item) => {
                                const desc = menuOptions.showDescriptions ? itemSummaryText(item) : "";
                                const packSpans =
                                    menuOptions.showPrices && menuOptions.showPackPrices && Array.isArray(item.packs)
                                        ? item.packs.map((pk) => `<span>${escapeHtml(pk.name)}: ${escapeHtml(safeMoney(pk.selling_price))}</span>`)
                                        : [];
                                const rangeSpans =
                                    menuOptions.showPrices && menuOptions.showPriceRanges && Array.isArray(item.price_ranges)
                                        ? item.price_ranges.map((pr) => `<span>${escapeHtml(formatPriceRangeText(pr))}</span>`)
                                        : [];
                                const subPrices =
                                    packSpans.length || rangeSpans.length
                                        ? `<div class="menu-packs">${[...packSpans, ...rangeSpans].join("")}</div>`
                                        : "";
                                const thumb =
                                    menuOptions.showImages && item.image_url
                                        ? `<img src="${escapeHtml(item.image_url)}" class="menu-mini-thumb" alt="" />`
                                        : "";
                                return `
                                <div class="menu-dotted-item">
                                    <div class="menu-dotted-line">
                                        ${thumb}
                                        <span class="menu-item-num">${item._menuNum}.</span>
                                        <span class="menu-item-name">${escapeHtml(item.name)}</span>
                                        ${item.size_label ? `<span class="menu-item-meta">(${escapeHtml(item.size_label)})</span>` : ""}
                                        ${item.service_duration_min ? `<span class="menu-item-meta">· ${Number(item.service_duration_min)} min</span>` : ""}
                                        <span class="menu-dots"></span>
                                        ${menuOptions.showPrices ? `<span class="menu-item-price">${escapeHtml(safeMoney(item.selling_price))}</span>` : ""}
                                    </div>
                                    ${desc ? `<div class="menu-item-desc">${escapeHtml(desc)}</div>` : ""}
                                    ${subPrices}
                                </div>`;
                            })
                            .join("")}
                    </div>`
                )
                .join("");
        } else if (menuLayout === "two_column_menu") {
            bodySectionHtml = `<div class="menu-grid-2">${sections
                .map(
                    (sec) => `
                    <div class="menu-card-sec">
                        <div class="menu-card-sec-hdr"><span>${escapeHtml(sec.label)}</span><span>${sec.items.length}</span></div>
                        ${sec.items
                            .map((item) => {
                                const desc = menuOptions.showDescriptions ? itemSummaryText(item) : "";
                                const packTxt =
                                    menuOptions.showPrices && menuOptions.showPackPrices && Array.isArray(item.packs) && item.packs.length
                                        ? item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`)
                                        : [];
                                const rangeTxt =
                                    menuOptions.showPrices && menuOptions.showPriceRanges && Array.isArray(item.price_ranges) && item.price_ranges.length
                                        ? item.price_ranges.map(formatPriceRangeText)
                                        : [];
                                const packs =
                                    packTxt.length || rangeTxt.length
                                        ? `<div class="menu-item-packs-txt">${escapeHtml([...packTxt, ...rangeTxt].join(" · "))}</div>`
                                        : "";
                                const thumb =
                                    menuOptions.showImages && item.image_url
                                        ? `<img src="${escapeHtml(item.image_url)}" class="menu-round-thumb" alt="" />`
                                        : "";
                                return `
                                <div class="menu-col-row">
                                    ${thumb}
                                    <div style="flex:1;min-width:0;">
                                        <div class="menu-col-row-top">
                                            <span class="menu-item-name"><span class="menu-item-num">${item._menuNum}.</span>${escapeHtml(item.name)}</span>
                                            ${menuOptions.showPrices ? `<span class="menu-item-price">${escapeHtml(safeMoney(item.selling_price))}</span>` : ""}
                                        </div>
                                        ${item.size_label || item.service_duration_min ? `<div class="menu-item-meta">${escapeHtml([item.size_label, item.service_duration_min ? `${item.service_duration_min} min` : null].filter(Boolean).join(" · "))}</div>` : ""}
                                        ${desc ? `<div class="menu-item-desc">${escapeHtml(desc)}</div>` : ""}
                                        ${packs}
                                    </div>
                                </div>`;
                            })
                            .join("")}
                    </div>`
                )
                .join("")}</div>`;
        } else if (menuLayout === "cafe_banner_grid") {
            bodySectionHtml = `<div class="cafe-grid menu-grid-${menuColsCount}">${sections
                .map(
                    (sec) => `
                    <div class="cafe-sec">
                        <div class="cafe-sec-title">${escapeHtml(sec.label)}</div>
                        ${sec.items
                            .map((item) => {
                                const metaNotes = [
                                    item.service_duration_min ? `${Number(item.service_duration_min)} min` : null,
                                    menuOptions.showDescriptions ? itemSummaryText(item) : null,
                                ].filter(Boolean).join(" · ");
                                const packTxt =
                                    menuOptions.showPrices && menuOptions.showPackPrices && Array.isArray(item.packs) && item.packs.length
                                        ? item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`)
                                        : [];
                                const rangeTxt =
                                    menuOptions.showPrices && menuOptions.showPriceRanges && Array.isArray(item.price_ranges) && item.price_ranges.length
                                        ? item.price_ranges.map(formatPriceRangeText)
                                        : [];
                                return `
                                <div class="cafe-item">
                                    <div class="cafe-item-top">
                                        <span class="cafe-item-name"><span class="cafe-item-num">${item._menuNum}.</span>${escapeHtml(item.name)}${item.size_label ? ` <span class="cafe-item-size">(${escapeHtml(item.size_label)})</span>` : ""}</span>
                                        ${menuOptions.showPrices ? `<span class="cafe-item-price">${escapeHtml(safeMoney(item.selling_price))}</span>` : ""}
                                    </div>
                                    ${metaNotes ? `<div class="cafe-item-desc">${escapeHtml(metaNotes)}</div>` : ""}
                                    ${packTxt.length ? `<div class="cafe-item-packs">${escapeHtml(packTxt.join(" · "))}</div>` : ""}
                                    ${rangeTxt.length ? `<div class="cafe-item-ranges">${escapeHtml(rangeTxt.join(" · "))}</div>` : ""}
                                </div>`;
                            })
                            .join("")}
                    </div>`
                )
                .join("")}</div>`;
        } else if (menuLayout === "bistro_split") {
            const buildBistroTitle = () => {
                const raw = String(rawTitle || "MENU").trim().toUpperCase();
                if (raw === "MENU") return { lines: ["ME", "NU"], fontSize: "76px", lh: "0.86", ls: "-2px" };
                const words = raw.split(/\s+/).filter(Boolean);
                if (words.length === 1) {
                    if (raw.length <= 6) {
                        const mid = Math.ceil(raw.length / 2);
                        return { lines: [raw.slice(0, mid), raw.slice(mid)], fontSize: "68px", lh: "0.88", ls: "-1.5px" };
                    }
                    return { lines: [raw], fontSize: "38px", lh: "0.95", ls: "-0.5px" };
                }
                if (words.length === 2) {
                    const longest = Math.max(words[0].length, words[1].length);
                    return { lines: words, fontSize: longest <= 6 ? "48px" : "36px", lh: "0.92", ls: "-1px" };
                }
                const half = Math.ceil(words.length / 2);
                return { lines: [words.slice(0, half).join(" "), words.slice(half).join(" ")], fontSize: "28px", lh: "0.98", ls: "-0.5px" };
            };
            const tMeta = buildBistroTitle();
            const titleHtml = `<div class="bistro-title-wrap"><div class="bistro-title" style="font-size:${tMeta.fontSize};line-height:${tMeta.lh};letter-spacing:${tMeta.ls};">${tMeta.lines.map((l) => `<div>${escapeHtml(l)}</div>`).join("")}</div>${subtitle ? `<div class="bistro-sub">${escapeHtml(subtitle)}</div>` : ""}</div>`;

            let leftSecs = [];
            let rightSecs = [];
            if (sections.length === 1) {
                const only = sections[0];
                if (only.items.length <= 5) {
                    rightSecs = [{ ...only, isInverted: false, isCompactSplit: false }];
                } else {
                    const half = Math.ceil(only.items.length / 2);
                    rightSecs = [{ ...only, items: only.items.slice(0, half), isInverted: false, isCompactSplit: false }];
                    leftSecs = [{ key: `${only.key}-more`, label: `${only.label} (Cont.)`, items: only.items.slice(half) }];
                }
            } else {
                sections.forEach((sec, idx) => {
                    if (idx % 2 === 0) rightSecs.push({ ...sec, isInverted: false, isCompactSplit: false });
                    else leftSecs.push({ ...sec });
                });
                if (rightSecs.length >= 2) rightSecs[1].isInverted = true;
                if (rightSecs.length >= 3 && rightSecs[rightSecs.length - 1].items.length >= 4) {
                    rightSecs[rightSecs.length - 1].isCompactSplit = true;
                }
            }

            const renderBistroItem = (item) => {
                const metaNotes = [
                    item.service_duration_min ? `${Number(item.service_duration_min)} min` : null,
                    menuOptions.showDescriptions ? itemSummaryText(item) : null,
                ].filter(Boolean).join(" · ");
                const packTxt =
                    menuOptions.showPrices && menuOptions.showPackPrices && Array.isArray(item.packs) && item.packs.length
                        ? item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`)
                        : [];
                const rangeTxt =
                    menuOptions.showPrices && menuOptions.showPriceRanges && Array.isArray(item.price_ranges) && item.price_ranges.length
                        ? item.price_ranges.map(formatPriceRangeText)
                        : [];
                return `
                <div class="bistro-item">
                    <div class="bistro-item-top">
                        <span class="bistro-item-name"><span class="bistro-item-num">${item._menuNum}.</span>${escapeHtml(item.name)}${item.size_label ? ` <span class="bistro-item-size">(${escapeHtml(item.size_label)})</span>` : ""}</span>
                        ${menuOptions.showPrices ? `<span class="bistro-item-price">${escapeHtml(safeMoney(item.selling_price))}</span>` : ""}
                    </div>
                    ${metaNotes ? `<div class="bistro-item-desc">${escapeHtml(metaNotes)}</div>` : ""}
                    ${packTxt.length ? `<div class="bistro-item-packs">${escapeHtml(packTxt.join(" · "))}</div>` : ""}
                    ${rangeTxt.length ? `<div class="bistro-item-ranges">${escapeHtml(rangeTxt.join(" · "))}</div>` : ""}
                </div>`;
            };

            const renderBistroSec = (sec) => {
                const hdr = sec.isInverted
                    ? `<div class="bistro-hdr-inv">${escapeHtml(sec.label)}.</div><div class="bistro-hdr-inv-rule"></div>`
                    : `<div class="bistro-hdr">${escapeHtml(sec.label)}.</div>`;
                let body = "";
                if (sec.isCompactSplit) {
                    const mid = Math.ceil(sec.items.length / 2);
                    const row = (item) => `<div class="bistro-drink-row"><span class="bistro-drink-name"><span class="bistro-item-num">${item._menuNum}.</span>${escapeHtml(item.name)}${item.size_label ? ` (${escapeHtml(item.size_label)})` : ""}</span>${menuOptions.showPrices ? `<span class="bistro-drink-price">${escapeHtml(safeMoney(item.selling_price))}</span>` : ""}</div>`;
                    body = `<div class="bistro-drinks"><div class="bistro-drinks-col">${sec.items.slice(0, mid).map(row).join("")}</div><div class="bistro-drinks-col">${sec.items.slice(mid).map(row).join("")}</div></div>`;
                } else {
                    body = sec.items.map(renderBistroItem).join("");
                }
                return `<div class="bistro-sec">${hdr}${body}</div>`;
            };

            bodySectionHtml = `
                <div class="bistro-split">
                    <div class="bistro-left">${titleHtml}${leftSecs.map(renderBistroSec).join("")}</div>
                    <div class="bistro-right">${rightSecs.map(renderBistroSec).join("")}</div>
                </div>`;
        } else if (menuLayout === "side_mosaic_framed") {
            const bgImgUrl = menuOptions.sidebarImage || detailRows.find((i) => Boolean(i.image_url))?.image_url || "";
            const sidebarMediaHtml = bgImgUrl
                ? `<img src="${escapeHtml(bgImgUrl)}" alt="${escapeHtml(businessName)}" class="mosaic-bg-img" />`
                : `<div style="position:absolute;inset:0;background:linear-gradient(180deg, ${palette.primary} 0%, ${palette.dark} 100%);"></div>`;

            const topSecs = sections.length <= 2 ? sections : sections.length === 3 ? sections.slice(0, 1) : sections.slice(0, sections.length - 2);
            const bottomSecs = sections.length <= 2 ? [] : sections.slice(-2);

            const renderMosaicItem = (item) => {
                const desc = menuOptions.showDescriptions ? itemSummaryText(item) : "";
                const packs =
                    menuOptions.showPrices && menuOptions.showPackPrices && Array.isArray(item.packs) && item.packs.length
                        ? `<div class="mosaic-packs">${escapeHtml(item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`).join(" · "))}</div>`
                        : "";
                return `
                <div class="mosaic-item">
                    <div class="mosaic-item-top">
                        <span class="mosaic-item-name"><span class="mosaic-item-num">${item._menuNum}.</span>${escapeHtml(item.name)}${item.size_label ? ` <span class="mosaic-item-size">(${escapeHtml(item.size_label)})</span>` : ""}</span>
                        ${menuOptions.showPrices ? `<span class="mosaic-item-price">${escapeHtml(safeMoney(item.selling_price))}</span>` : ""}
                    </div>
                    ${desc ? `<div class="mosaic-item-desc">${escapeHtml(desc)}</div>` : ""}
                    ${packs}
                </div>`;
            };

            const topHtml = topSecs
                .map(
                    (sec, sIdx) => `
                    <div class="mosaic-box">
                        <div class="mosaic-box-hdr">
                            <span class="mosaic-box-title">${escapeHtml(sec.label)}</span>
                            <span class="mosaic-box-line"></span>
                            ${sIdx === 1 ? '<span class="mosaic-stars">★ ★ ★ ★ ★</span>' : ""}
                        </div>
                        <div class="mosaic-grid-2">${sec.items.map(renderMosaicItem).join("")}</div>
                    </div>`
                )
                .join("");

            const bottomHtml = bottomSecs.length
                ? `<div class="mosaic-bottom-pair">${bottomSecs
                      .map(
                          (sec) => `
                          <div class="mosaic-box">
                              <div class="mosaic-box-hdr">
                                  <span class="mosaic-box-title">${escapeHtml(sec.label)}</span>
                                  <span class="mosaic-box-line"></span>
                              </div>
                              ${sec.items.map(renderMosaicItem).join("")}
                          </div>`
                      )
                      .join("")}</div>`
                : "";

            const hoursLabel = [showBranch && branchName ? branchName : null, phone || "OPEN DAILY"].filter(Boolean).join(" | ");
            bodySectionHtml = `
                <div class="mosaic-shell">
                    <div class="mosaic-strip" style="background:${palette.primary};">
                        ${sidebarMediaHtml}
                        <div class="mosaic-scrim"></div>
                        <div class="mosaic-vert-text">${escapeHtml((subtitle || tagline || "FRESH & DELICIOUS").toUpperCase())}</div>
                    </div>
                    <div class="mosaic-main">
                        <svg viewBox="0 0 120 60" fill="none" class="mosaic-sprig-top">
                            <path d="M4 12 C28 18, 52 24, 96 14" stroke="#a39d62" stroke-width="1.2" />
                            <path d="M22 16 C28 6, 36 8, 30 18 M42 18 C48 6, 56 10, 48 20 M64 17 C70 7, 78 12, 70 20" stroke="#a39d62" stroke-width="1.1" />
                        </svg>
                        <div class="mosaic-top-meta">${escapeHtml(hoursLabel.toUpperCase())}</div>
                        <div class="mosaic-title">${escapeHtml(title)}</div>
                        <div class="mosaic-biz">${escapeHtml(businessName)}</div>
                        <div class="mosaic-sections">${topHtml}${bottomHtml}</div>
                        <div class="mosaic-footer">
                            <span>${escapeHtml(footerLabel)}${menuOptions.showVatNote ? " · Prices in KSh" : ""}</span>
                            <span class="mosaic-pw"><span>Powered by</span><img src="${escapeHtml(absolutePaysolLogo)}" alt="PaySol" /></span>
                        </div>
                    </div>
                </div>`;
        } else if (menuLayout === "sidebar_timeline") {
            const tlHtml = sections
                .map(
                    (sec) => `
                    <div class="tl-sec">
                        <div class="tl-cat-row">
                            <span class="tl-bar" style="background:${palette.headerBg};"></span>
                            <span class="tl-dot"></span>
                            <span class="tl-cat-name">${escapeHtml(sec.label)}</span>
                        </div>
                        <div class="tl-cat-dots"></div>
                        <div class="tl-items">
                            ${sec.items
                                .map((item) => {
                                    const desc = menuOptions.showDescriptions ? itemSummaryText(item) : "";
                                    const packs =
                                        menuOptions.showPrices && menuOptions.showPackPrices && Array.isArray(item.packs) && item.packs.length
                                            ? `<div class="tl-packs">${escapeHtml(item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`).join(" · "))}</div>`
                                            : "";
                                    const ranges =
                                        menuOptions.showPrices && menuOptions.showPriceRanges && Array.isArray(item.price_ranges) && item.price_ranges.length
                                            ? `<div class="tl-ranges">${escapeHtml(item.price_ranges.map(formatPriceRangeText).join(" · "))}</div>`
                                            : "";
                                    return `
                                    <div class="tl-item">
                                        <div class="tl-item-top">
                                            <span class="tl-item-name"><span class="tl-item-num">${item._menuNum}.</span>${escapeHtml(item.name)}${item.size_label ? ` <span class="tl-item-size">(${escapeHtml(item.size_label)})</span>` : ""}</span>
                                            ${menuOptions.showPrices ? `<span class="tl-item-price">${escapeHtml(safeMoney(item.selling_price))}</span>` : ""}
                                        </div>
                                        ${desc ? `<div class="tl-item-desc">${escapeHtml(desc)}</div>` : ""}
                                        ${packs}
                                        ${ranges}
                                    </div>`;
                                })
                                .join("")}
                        </div>
                    </div>`
                )
                .join("");

            bodySectionHtml = `
                <div class="tl-shell">
                    <div class="tl-sidebar" style="background:${palette.primary};">
                        <svg viewBox="0 0 240 900" preserveAspectRatio="xMidYMid slice" fill="none" class="tl-botanical-svg">
                            <g stroke="${palette.dark}" stroke-width="2">
                                <ellipse cx="95" cy="110" rx="48" ry="26" transform="rotate(-24 95 110)" />
                                <ellipse cx="95" cy="110" rx="30" ry="15" transform="rotate(-24 95 110)" />
                                <path d="M170 240 C130 280, 140 340, 190 360 C230 340, 220 270, 170 240 Z" />
                                <path d="M40 420 C90 380, 160 410, 180 470 C130 510, 60 490, 40 420 Z" />
                                <circle cx="75" cy="610" r="56" />
                                <circle cx="75" cy="610" r="36" />
                                <ellipse cx="60" cy="830" rx="52" ry="28" transform="rotate(18 60 830)" />
                            </g>
                        </svg>
                        <div class="tl-vert-title">${escapeHtml(title)}</div>
                    </div>
                    <div class="tl-main">
                        <div class="tl-biz-bar">
                            <strong>${escapeHtml(businessName)}${showBranch && branchName ? ` · ${escapeHtml(branchName)}` : ""}</strong>
                            <span>${escapeHtml([phone, address].filter(Boolean).join(" · "))}</span>
                        </div>
                        <div class="tl-track">${tlHtml}</div>
                        <div class="tl-footer">
                            <span>${escapeHtml(footerLabel)}${menuOptions.showVatNote ? " · Prices in KSh" : ""}</span>
                            <span class="mosaic-pw"><span>Powered by</span><img src="${escapeHtml(absolutePaysolLogo)}" alt="PaySol" /></span>
                        </div>
                    </div>
                </div>`;
        } else if (menuLayout === "botanical_cards") {
            let leftSecs = [];
            let topRightSec = null;
            let bottomRightSecs = [];
            if (sections.length === 1) {
                const only = sections[0];
                if (only.items.length <= 5) {
                    leftSecs = [only];
                } else {
                    const mid = Math.ceil(only.items.length / 2);
                    leftSecs = [{ ...only, items: only.items.slice(0, mid) }];
                    topRightSec = { ...only, key: `${only.key}-r`, label: `${only.label} (Cont.)`, items: only.items.slice(mid) };
                }
            } else if (sections.length === 2) {
                leftSecs = [sections[0]];
                topRightSec = sections[1];
            } else if (sections.length >= 3) {
                leftSecs = [sections[0]];
                topRightSec = sections[1];
                bottomRightSecs = [sections[2]];
                sections.slice(3).forEach((sec, sIdx) => {
                    if (sIdx % 2 === 0) leftSecs.push(sec);
                    else bottomRightSecs.push(sec);
                });
            }

            const prices = detailRows.map((r) => Number(r.selling_price)).filter((n) => Number.isFinite(n) && n > 0);
            const minPrice = prices.length ? Math.min(...prices) : null;

            const renderBotItem = (item, compact = false) => {
                const desc = !compact && menuOptions.showDescriptions ? itemSummaryText(item) : "";
                const packTxt =
                    menuOptions.showPrices && menuOptions.showPackPrices && Array.isArray(item.packs) && item.packs.length
                        ? `<div class="bot-item-packs">${escapeHtml(item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`).join(" · "))}</div>`
                        : "";
                const rangeTxt =
                    !compact && menuOptions.showPrices && menuOptions.showPriceRanges && Array.isArray(item.price_ranges) && item.price_ranges.length
                        ? `<div class="bot-item-ranges">${escapeHtml(item.price_ranges.map(formatPriceRangeText).join(" · "))}</div>`
                        : "";
                return `
                <div class="bot-item">
                    <div class="bot-item-top">
                        <span class="bot-item-name"><span class="menu-item-num">${item._menuNum}.</span>${escapeHtml(item.name)}${item.size_label ? ` <span class="bot-item-size">(${escapeHtml(item.size_label)})</span>` : ""}</span>
                        ${menuOptions.showPrices ? `<span class="bot-item-price">${escapeHtml(safeMoney(item.selling_price))}</span>` : ""}
                    </div>
                    ${desc ? `<div class="bot-item-desc">${escapeHtml(desc)}</div>` : ""}
                    ${packTxt}
                    ${rangeTxt}
                </div>`;
            };

            const waveDividerHtml = `<div class="bot-wave"><svg viewBox="0 0 120 12" fill="none"><path d="M2 6 L12 2 L22 10 L32 2 L42 10 L52 2 L62 10 L72 2 L82 10 L92 2 L102 10 L112 2 L118 6" stroke="#c59e6d" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" /></svg></div>`;

            const renderArchSec = (sec, idPrefix, sIdx, compact = false) => {
                const pid = `${idPrefix}-${sIdx}`;
                return `
                    ${sIdx > 0 ? waveDividerHtml : ""}
                    <div class="bot-arch-wrap">
                        <svg viewBox="0 0 240 30" style="width:196px;height:24px;overflow:visible;">
                            <path id="${pid}" d="M 24,26 Q 120,6 216,26" fill="none" />
                            <text fill="${palette.primary}" font-size="13.5" font-weight="900" letter-spacing="1.2" text-anchor="middle" style="font-family:${fontPairing.headingStack};">
                                <textPath href="#${pid}" startOffset="50%">${escapeHtml(String(sec.label || "").toUpperCase())}</textPath>
                            </text>
                        </svg>
                    </div>
                    ${sec.items.map((item) => renderBotItem(item, compact)).join("")}`;
            };

            const topLeavesHtml = menuOptions.sidebarImage
                ? `<img src="${escapeHtml(menuOptions.sidebarImage)}" alt="Illustration" class="bot-custom-top-l" /><img src="${escapeHtml(menuOptions.sidebarImage)}" alt="Illustration" class="bot-custom-top-r" />`
                : `
                    <svg viewBox="0 0 180 150" fill="none" class="bot-leaf-tl">
                        <g stroke="${palette.primary}" stroke-width="1.35" stroke-linecap="round">
                            <path d="M-8 10 C32 22, 68 48, 102 82" />
                            <path d="M12 14 C16 42, 12 70, 2 92 M28 19 C34 46, 28 74, 18 98 M44 26 C52 50, 48 76, 36 100 M62 35 C72 56, 70 80, 58 102 M80 46 C94 64, 92 84, 80 102" />
                            <path d="M4 72 C24 62, 56 76, 62 104 C66 124, 42 142, 16 138 C-4 134, -8 96, 4 72 Z" fill="#dfe5d7" />
                            <path d="M12 104 L46 92 M18 118 L52 108 M10 88 L42 78" />
                        </g>
                    </svg>
                    <svg viewBox="0 0 180 150" fill="none" class="bot-leaf-tr">
                        <g stroke="${palette.primary}" stroke-width="1.35" stroke-linecap="round">
                            <path d="M188 10 C148 22, 112 48, 78 82" />
                            <path d="M168 14 C164 42, 168 70, 178 92 M152 19 C146 46, 152 74, 162 98 M136 26 C128 50, 132 76, 144 100 M118 35 C108 56, 110 80, 122 102 M100 46 C86 64, 88 84, 100 102" />
                            <path d="M176 72 C156 62, 124 76, 118 104 C114 124, 138 142, 164 138 C184 134, 188 96, 176 72 Z" fill="#dfe5d7" />
                            <path d="M168 104 L134 92 M162 118 L128 108 M170 88 L138 78" />
                        </g>
                    </svg>`;

            const bottomArtHtml = menuOptions.sidebarImage
                ? `<img src="${escapeHtml(menuOptions.sidebarImage)}" alt="Illustration" class="bot-custom-bottom" />`
                : `
                    <svg viewBox="0 0 800 92" preserveAspectRatio="xMidYMax slice" fill="none" style="width:100%;height:74px;display:block;">
                        <g stroke="${palette.primary}" stroke-width="1.35" stroke-linecap="round">
                            <path d="M-10 92 C40 60, 100 34, 156 18" />
                            <path d="M24 72 C14 48, 22 26, 36 16 M48 58 C42 36, 52 16, 68 10 M74 44 C72 24, 84 10, 102 8 M100 32 C102 16, 116 8, 134 10" />
                            <path d="M180 92 C164 62, 182 32, 222 28 C258 24, 276 54, 256 92 Z" fill="#dfe5d7" />
                            <path d="M218 92 L222 36 M218 68 L194 56 M220 56 L244 46" />
                            <path d="M400 92 L310 26 M400 92 L334 16 M400 92 L362 8 M400 92 L386 4 M400 92 L414 4 M400 92 L438 8 M400 92 L466 16 M400 92 L490 26" />
                            <path d="M544 92 C524 54, 542 24, 578 28 C618 32, 636 62, 620 92 Z" fill="#dfe5d7" />
                            <path d="M582 92 L578 36 M582 68 L606 56 M580 56 L556 46" />
                            <path d="M810 92 C760 60, 700 34, 644 18" />
                            <path d="M776 72 C786 48, 778 26, 764 16 M752 58 C758 36, 748 16, 732 10 M726 44 C728 24, 716 10, 698 8 M700 32 C698 16, 684 8, 666 10" />
                        </g>
                    </svg>`;

            const topAddr = [address, showBranch && branchName ? branchName : null, phone].filter(Boolean).join(" · ") || businessName;
            const branchOrTag = showBranch && branchName ? branchName : tagline;

            const topRightFramedHtml = topRightSec
                ? `
                    <div class="bot-framed">
                        <div class="bot-framed-hdr">
                            <span class="bot-framed-rule"></span>
                            <span class="bot-framed-title">${escapeHtml(topRightSec.label)}</span>
                            <span class="bot-framed-rule"></span>
                        </div>
                        ${topRightSec.items.map((item) => renderBotItem(item, true)).join("")}
                    </div>`
                : "";

            const bottomRightCardHtml = bottomRightSecs.length
                ? `<div class="bot-card" style="flex:1;">${bottomRightSecs.map((sec, sIdx) => renderArchSec(sec, "botp-r", sIdx, false)).join("")}</div>`
                : "";

            bodySectionHtml = `
                <div class="bot-shell">
                    <div class="bot-bar"><span>${escapeHtml(topAddr)}</span></div>
                    <div class="bot-hero">
                        ${topLeavesHtml}
                        <div class="bot-hero-inner">
                            <svg viewBox="0 0 260 32" style="width:220px;height:26px;overflow:visible;">
                                <path id="botp-arch-biz" d="M 26,28 Q 130,6 234,28" fill="none" />
                                <text fill="${palette.primary}" font-size="11.5" font-weight="800" letter-spacing="1.6" text-anchor="middle" style="font-family:${fontPairing.headingStack};">
                                    <textPath href="#botp-arch-biz" startOffset="50%">${escapeHtml(String(businessName || "RESTAURANT").toUpperCase())}</textPath>
                                </text>
                            </svg>
                            ${branchOrTag ? `<div class="bot-hero-sub">${escapeHtml(String(branchOrTag).toUpperCase())}</div>` : ""}
                            <div class="bot-hero-title">${escapeHtml(rawTitle)}</div>
                            ${subtitle ? `<div class="bot-hero-tag">${escapeHtml(String(subtitle).toUpperCase())}</div>` : ""}
                        </div>
                    </div>
                    <div class="bot-grid-wrap">
                        <div class="bot-grid">
                            <div class="bot-card">${leftSecs.map((sec, sIdx) => renderArchSec(sec, "botp-l", sIdx, false)).join("")}</div>
                            <div class="bot-right-stack">
                                <div class="bot-card">
                                    <div class="bot-ticket">
                                        <div class="bot-ticket-hdr">MENU AT A GLANCE</div>
                                        <div class="bot-ticket-meta">
                                            <span>${detailRows.length} items listed</span>
                                            <span>${sections.length} ${sections.length === 1 ? "section" : "sections"}</span>
                                            ${menuOptions.showPrices && minPrice !== null ? `<strong>From ${escapeHtml(safeMoney(minPrice))}</strong>` : ""}
                                        </div>
                                    </div>
                                    ${topRightFramedHtml}
                                </div>
                                ${bottomRightCardHtml}
                            </div>
                        </div>
                        <div class="bot-note">${escapeHtml(footerLabel)}${menuOptions.showVatNote ? " · All prices in KSh" : ""}</div>
                    </div>
                    <div class="bot-bottom-art">${bottomArtHtml}</div>
                    <div class="bot-bar bot-bar-footer">
                        <span>${escapeHtml(email || phone || businessName)}</span>
                        <span class="bot-pw"><span>Powered by</span><img src="${escapeHtml(absolutePaysolLogo)}" alt="PaySol" /></span>
                    </div>
                </div>`;
        } else if (menuLayout === "compact_board") {
            bodySectionHtml = `<div class="menu-grid-${menuColsCount}">${sections
                .map(
                    (sec) => `
                    <div class="menu-board-sec">
                        <div class="menu-board-hdr">${escapeHtml(sec.label)}</div>
                        ${sec.items
                            .map(
                                (item) => `
                            <div class="menu-board-row">
                                <span class="menu-board-name"><span class="menu-board-num">${item._menuNum}.</span>${escapeHtml(item.name)}${item.size_label ? ` (${escapeHtml(item.size_label)})` : ""}</span>
                                ${menuOptions.showPrices ? `<span class="menu-board-price">${escapeHtml(safeMoney(item.selling_price))}</span>` : ""}
                            </div>`
                            )
                            .join("")}
                    </div>`
                )
                .join("")}</div>`;
        } else if (menuLayout === "diagonal_showcase") {
            bodySectionHtml = `<div class="diag-list">${detailRows
                .map((item, idx) => {
                    const desc = menuOptions.showDescriptions ? itemSummaryText(item) : "";
                    const packSpans =
                        menuOptions.showPrices && menuOptions.showPackPrices && Array.isArray(item.packs)
                            ? item.packs.map((pk) => `<span>${escapeHtml(pk.name)}: ${escapeHtml(safeMoney(pk.selling_price))}</span>`)
                            : [];
                    const rangeSpans =
                        menuOptions.showPrices && menuOptions.showPriceRanges && Array.isArray(item.price_ranges)
                            ? item.price_ranges.map((pr) => `<span>${escapeHtml(formatPriceRangeText(pr))}</span>`)
                            : [];
                    const packs =
                        packSpans.length || rangeSpans.length
                            ? `<div class="menu-packs" style="justify-content:${idx % 2 === 1 ? "flex-end" : "flex-start"};">${[...packSpans, ...rangeSpans].join("")}</div>`
                            : "";
                    const photo = menuOptions.showImages
                        ? `<div class="diag-photo">${
                              item.image_url
                                  ? `<img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)}" />`
                                  : `<span>${escapeHtml(itemInitials(item.name))}</span>`
                          }</div>`
                        : "";
                    return `
                    <div class="diag-row ${idx % 2 === 1 ? "is-rev" : ""}">
                        ${photo}
                        <div class="diag-info">
                            <div class="diag-cat">#${idx + 1}${item.category_name || item.type_label ? ` · ${escapeHtml(item.category_name || item.type_label)}` : ""}${item.size_label ? ` · ${escapeHtml(item.size_label)}` : ""}</div>
                            <div class="diag-name">${escapeHtml(item.name)}</div>
                            ${desc ? `<div class="diag-desc">${escapeHtml(desc)}</div>` : ""}
                            ${menuOptions.showPrices ? `<div class="diag-price">${escapeHtml(safeMoney(item.selling_price))}</div>` : ""}
                            ${packs}
                        </div>
                    </div>`;
                })
                .join("")}</div>`;
        } else if (menuLayout === "promo_photo_grid") {
            bodySectionHtml = `<div class="menu-grid-${menuColsCount}">${detailRows
                .map((item, idx) => {
                    const desc = menuOptions.showDescriptions ? itemSummaryText(item) : "";
                    const packSpans =
                        menuOptions.showPrices && menuOptions.showPackPrices && Array.isArray(item.packs)
                            ? item.packs.map((pk) => `<span>${escapeHtml(pk.name)}: ${escapeHtml(safeMoney(pk.selling_price))}</span>`)
                            : [];
                    const rangeSpans =
                        menuOptions.showPrices && menuOptions.showPriceRanges && Array.isArray(item.price_ranges)
                            ? item.price_ranges.map((pr) => `<span>${escapeHtml(formatPriceRangeText(pr))}</span>`)
                            : [];
                    const packs =
                        packSpans.length || rangeSpans.length
                            ? `<div class="menu-packs">${[...packSpans, ...rangeSpans].join("")}</div>`
                            : "";
                    const photo = menuOptions.showImages
                        ? `<div class="promo-img-wrap">
                               ${
                                   item.image_url
                                       ? `<img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.name)}" />`
                                       : `<span class="promo-initials">${escapeHtml(itemInitials(item.name))}</span>`
                               }
                               ${menuOptions.showPrices ? `<span class="promo-price-tag">${escapeHtml(safeMoney(item.selling_price))}</span>` : ""}
                           </div>`
                        : "";
                    return `
                    <div class="promo-card">
                        ${photo}
                        <div class="promo-body">
                            <div class="promo-card-top">
                                <div class="promo-name"><span class="menu-item-num">${idx + 1}.</span>${escapeHtml(item.name)}</div>
                                ${menuOptions.showPrices ? `<div class="menu-item-price">${escapeHtml(safeMoney(item.selling_price))}</div>` : ""}
                            </div>
                            <div class="menu-item-meta">${escapeHtml([item.category_name, item.size_label, item.service_duration_min ? `${item.service_duration_min} min` : null].filter(Boolean).join(" · "))}</div>
                            ${desc ? `<div class="menu-item-desc">${escapeHtml(desc)}</div>` : ""}
                            ${packs}
                        </div>
                    </div>`;
                })
                .join("")}</div>`;
        }
    } else {
        const footerTotalCell =
            menuMode && (cfg.detailTotalAmount === null || cfg.detailTotalAmount === undefined)
                ? menuOptions.showVatNote
                    ? "All prices in KSh"
                    : ""
                : formatKES(detailTotalAmount);

        bodySectionHtml = `
            ${beforeDetailHtml}
            ${menuMode || !detailHeading ? "" : `<div class="section-heading">${escapeHtml(detailHeading)}</div>`}
            <table>
                <thead><tr>${detailHeaderCells}</tr></thead>
                <tbody>
                    ${detailBodyRows || `<tr><td colspan="${detailColumns.length + 1}" style="text-align:center;padding:18px;color:#64748b;">No records found for the selected filters.</td></tr>`}
                    ${showDetailTotalRow ? `<tr class="total-row">
                        <td colspan="${Math.max(1, detailColumns.length)}">${detailRows.length.toLocaleString()} ${escapeHtml(detailTotalLabel)}</td>
                        <td class="num right">${escapeHtml(footerTotalCell)}</td>
                    </tr>` : ""}
                </tbody>
            </table>
            ${afterDetailHtml}`;
    }

    const signatureHtml = showSignature
        ? `<div class="sig-row">${signatureLabels
              .map(
                  (label) => `
            <div class="sig-box">
                <div class="sig-label">${escapeHtml(label)}</div>
                <div class="sig-line"><span>Name</span></div>
                <div class="sig-line"><span>Signature</span></div>
                <div class="sig-line"><span>Date</span></div>
            </div>`
              )
              .join("")}</div>`
        : "";

    const signoffSectionHtml = isEdgeSidebar
        ? ""
        : menuMode && menuLayout === "bistro_split"
            ? `
        <div class="bistro-footer">
            <span class="bistro-footer-biz">${escapeHtml(businessName)}${showBranch && branchName ? ` · ${escapeHtml(branchName)}` : ""}</span>
            <span class="bistro-footer-mid">${escapeHtml([address, phone].filter(Boolean).join(" · ") || "Thank you for visiting us")}${menuOptions.showVatNote ? " · All prices in KSh" : ""}</span>
            <span class="bistro-footer-right"><span>${escapeHtml(email || footerLabel)}</span><img src="${escapeHtml(absolutePaysolLogo)}" alt="PaySol" /></span>
        </div>`
            : menuMode && menuOptions.isCustomerMenu
            ? `
        <div class="signoff-panel" style="${menuLayout === "diagonal_showcase" ? "background:rgba(255,255,255,0.94);" : menuLayout === "cafe_banner_grid" ? "background:#efebd6;" : ""}">
            ${menuOptions.showVatNote ? `<div class="signoff-disclaimer" style="margin:0 0 10px 0;font-style:normal;">All prices in Kenyan Shillings (KSh) · Inclusive of VAT where applicable.</div>` : ""}
            <hr class="signoff-rule" />
            <div class="signoff-bottom">
                <div class="footer-classification">${escapeHtml(footerLabel)}</div>
                <div class="powered-by">
                    <span>Powered By</span>
                    <img src="${escapeHtml(absolutePaysolLogo)}" alt="PaySol" />
                </div>
            </div>
        </div>`
            : `
        <div class="signoff-panel">
            <div class="signoff-meta">
                <div>Prepared By <strong>${escapeHtml(preparedBy)}</strong></div>
                <div>Prepared On <strong>${escapeHtml(preparedOn)}</strong></div>
                <div>Source <strong>${escapeHtml(sourceLabel)}</strong></div>
            </div>
            <div class="signoff-disclaimer">
                *** ${escapeHtml(disclaimer)} ***
            </div>
            <hr class="signoff-rule" />
            <div class="signoff-bottom">
                <div class="footer-classification">${escapeHtml(footerLabel)}</div>
                <div class="powered-by">
                    <span>Powered By</span>
                    <img src="${escapeHtml(absolutePaysolLogo)}" alt="PaySol" />
                </div>
            </div>
        </div>`;

    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
${getGoogleFontsLinkHtml(fontPairing.id)}
${menuMode && menuLayout === "bistro_split" && fontPairing.id !== "elegant_business" ? getGoogleFontsLinkHtml("elegant_business") : ""}
${menuMode && menuLayout === "sidebar_timeline" && fontPairing.id !== "technical" ? getGoogleFontsLinkHtml("technical") : ""}
<style>
@page {
    size: ${pageSizeCss};
    margin: ${isEdgeSidebar ? "0mm" : menuMode && !usesHeaderChrome ? "8mm 10mm 10mm 10mm" : "22mm 14mm 16mm 14mm"};
    @top-left {
        content: "${safeCssTitle}";
        font-family: ${fontPairing.headingStack};
        font-size: 9.5px;
        font-weight: 700;
        color: ${palette.primary};
        border-bottom: 2px solid ${palette.primary};
        padding-bottom: 5px;
        margin-bottom: 6px;
        vertical-align: bottom;
    }
    @top-right {
        content: "PAGE | " counter(page, decimal-leading-zero);
        font-family: ${fontPairing.headingStack};
        font-size: 9.5px;
        font-weight: 700;
        color: ${palette.primary};
        border-bottom: 2px solid ${palette.primary};
        padding-bottom: 5px;
        margin-bottom: 6px;
        vertical-align: bottom;
    }
    @bottom-right {
        content: "Page " counter(page) " of " counter(pages);
        font-family: ${fontPairing.bodyStack};
        font-size: 8.5px;
        color: #64748b;
    }
}
@page :first {
    margin-top: 0mm;
    margin-left: ${isEdgeSidebar ? "0mm" : "14mm"};
    margin-right: ${isEdgeSidebar ? "0mm" : "14mm"};
    @top-left { content: none; border-bottom: none; }
    @top-right { content: none; border-bottom: none; }
}
* { box-sizing: border-box; }
body {
    margin: 0;
    font-family: ${fontPairing.bodyStack};
    font-size: ${fontScale.bodySize};
    color: #1e293b;
    background: ${menuMode && menuLayout === "cafe_banner_grid" ? "#f7f4e4" : menuMode && menuLayout === "bistro_split" ? "#eae7df" : menuMode && menuLayout === "sidebar_timeline" ? "#fbfaf7" : menuMode && menuLayout === "botanical_cards" ? "#efeadd" : "#ffffff"};
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
}
.page1-wrap { position: relative; padding-top: 14mm; }
.top-ribbon { position: absolute; top: 0; right: -14mm; width: 240px; height: 92px; pointer-events: none; overflow: hidden; }
.letterhead { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-bottom: 12px; border-bottom: 2.5px solid ${palette.primary}; }
.letterhead.lh-stacked { flex-direction: column; text-align: center; }
.lh-side { width: 88px; flex-shrink: 0; display: flex; align-items: center; justify-content: flex-start; }
.lh-logo { max-height: 64px; max-width: 88px; object-fit: contain; }
.lh-monogram { width: 58px; height: 58px; border-radius: 12px; background: ${palette.headerBg}; border: 2px solid ${palette.primary}; color: ${palette.primary}; font-family: ${fontPairing.headingStack}; font-weight: 800; font-size: 21px; display: flex; align-items: center; justify-content: center; }
.lh-center { flex: 1; text-align: center; padding: 0 8px; }
.lh-org { font-family: ${fontPairing.headingStack}; font-size: ${fontPairing.isScript ? "24px" : "20px"}; font-weight: ${headingWeight}; color: ${palette.primary}; text-transform: ${headingTransform}; letter-spacing: ${fontPairing.isScript ? "0.2px" : "0.45px"}; line-height: 1.15; }
.lh-branch { font-family: ${thFontStack}; font-size: 11px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.35px; margin-top: 3px; }
.lh-contact { font-size: 10.5px; color: #334155; margin-top: 4px; line-height: 1.45; }
.lh-tagline { font-size: 10px; font-style: italic; color: #475569; margin-top: 3px; }
.report-title-block { text-align: center; margin: 16px 0 18px 0; }
.report-title { font-family: ${fontPairing.headingStack}; font-size: ${fontPairing.isScript ? "19px" : "15px"}; font-weight: ${headingWeight}; color: ${palette.primary}; text-transform: ${headingTransform}; letter-spacing: ${fontPairing.isScript ? "0.2px" : "0.5px"}; }
.report-period { font-size: 11px; font-style: italic; font-weight: 600; color: #0f172a; margin-top: 4px; }
.section-heading { font-family: ${fontPairing.headingStack}; text-align: center; font-size: ${fontPairing.isScript ? "15px" : "11.5px"}; font-weight: ${headingWeight}; color: ${palette.primary}; text-transform: ${headingTransform}; letter-spacing: ${fontPairing.isScript ? "0.2px" : "0.6px"}; margin: 18px 0 8px 0; }
table { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
thead { display: table-header-group; }
tr { page-break-inside: avoid; break-inside: avoid; }
th { font-family: ${thFontStack}; background: ${palette.headerBg}; color: #0f172a; font-size: ${fontScale.thSize}; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; padding: ${fontScale.cellPadY} ${fontScale.cellPadX}; text-align: left; border-bottom: 1.5px solid ${palette.borderTint}; }
td { padding: ${fontScale.cellPadY} ${fontScale.cellPadX}; font-size: ${fontScale.tableSize}; color: #1e293b; border-bottom: 1px solid #eef2f7; vertical-align: top; line-height: 1.4; }
tr.alt td { background: #f8fafc; }
.idx { color: #64748b; width: 34px; white-space: nowrap; }
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 9.5px; }
.num { font-variant-numeric: tabular-nums; white-space: nowrap; }
.right { text-align: right; }
.center { text-align: center; }
.bold { font-weight: 700; color: #0f172a; }
tr.total-row td { font-family: ${thFontStack}; background: ${palette.totalBg}; font-weight: 700; color: #0f172a; border-top: 1.5px solid ${palette.borderTint}; border-bottom: 2.5px solid ${palette.primary}; padding: 9px ${fontScale.cellPadX}; }
.exec-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; padding-bottom: 14px; border-bottom: 3px solid ${palette.primary}; margin-bottom: 14px; }
.exec-left { display: flex; align-items: center; gap: 14px; }
.exec-right { text-align: right; flex-shrink: 0; max-width: 44%; }
.banner-header { background: ${palette.primary}; color: #ffffff; margin: -14mm -14mm 16px -14mm; padding: 14mm 14mm 16px 14mm; display: flex; align-items: center; justify-content: space-between; gap: 18px; }
.banner-left { display: flex; align-items: center; gap: 14px; }
.banner-logo-wrap { background: #ffffff; border-radius: 8px; padding: 5px; display: flex; align-items: center; justify-content: center; }
.banner-org { font-family: ${fontPairing.headingStack}; font-size: ${fontPairing.isScript ? "23px" : "19px"}; font-weight: ${headingWeight}; text-transform: ${headingTransform}; letter-spacing: ${fontPairing.isScript ? "0.2px" : "0.4px"}; }
.banner-branch { font-family: ${thFontStack}; font-size: 10.5px; font-weight: 700; opacity: 0.88; text-transform: uppercase; margin-top: 2px; }
.banner-contact { font-size: 10px; opacity: 0.9; margin-top: 4px; line-height: 1.4; }
.banner-right { text-align: right; flex-shrink: 0; max-width: 44%; }
.banner-title { font-family: ${fontPairing.headingStack}; font-size: ${fontPairing.isScript ? "18px" : "14px"}; font-weight: ${headingWeight}; text-transform: ${headingTransform}; }
.banner-sub { font-size: 10.5px; font-style: italic; opacity: 0.9; margin-top: 4px; }
.mbar-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.mbar-left { display: flex; align-items: center; gap: 12px; }
.mbar-slash { flex: 1; height: 22px; max-width: 48%; margin-right: -14mm; background: ${palette.primary}; clip-path: polygon(16px 0, 100% 0, 100% 100%, 0 100%); }
.mbar-meta { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin: 14px 0 16px 0; padding-bottom: 10px; border-bottom: 1.5px solid #e2e8f0; }
.mbar-contact { text-align: right; font-size: 10px; color: #475569; line-height: 1.45; }
.top-chevron-bar { display: block; width: calc(100% + 28mm); height: 36px; margin: -14mm -14mm 0 -14mm; }
.left-edge-bar { position: fixed; top: 0; bottom: 0; left: 0; width: 10px; background: ${palette.primary}; }
.left-corner-fold { position: absolute; top: 0; left: -14mm; width: 76px; height: 90px; pointer-events: none; }
.bottom-accent-bar { display: block; width: calc(100% + 28mm); margin: 14px -14mm 0 -14mm; }
.sig-row { display: flex; gap: 28px; margin-top: 26px; page-break-inside: avoid; break-inside: avoid; }
.sig-box { flex: 1; }
.sig-label { font-family: ${fontPairing.headingStack}; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; color: ${palette.primary}; margin-bottom: 4px; }
.sig-line { border-bottom: 1px solid #94a3b8; height: 26px; display: flex; align-items: flex-end; }
.sig-line span { font-size: 9px; color: #64748b; padding-bottom: 2px; }
.signoff-panel { margin-top: 22px; background: ${palette.totalBg}; padding: 16px 20px 14px 20px; border-radius: 4px; page-break-inside: avoid; break-inside: avoid; }
.signoff-meta { font-size: 10.5px; color: #1e293b; line-height: 1.75; }
.signoff-meta strong { color: #0f172a; }
.signoff-disclaimer { text-align: center; font-size: 10px; font-style: italic; font-weight: 700; color: #1e293b; margin: 14px 0 10px 0; }
.signoff-rule { border: 0; border-top: 2px solid ${palette.primary}; margin: 0 0 10px 0; }
.signoff-bottom { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.footer-classification { font-family: ${fontPairing.headingStack}; font-size: 10.5px; font-weight: 700; color: ${palette.primary}; letter-spacing: 0.25px; }
.powered-by { display: inline-flex; align-items: center; gap: 8px; font-size: 10.5px; font-style: italic; color: #334155; flex-shrink: 0; }
.powered-by img { height: 22px; width: auto; }
.menu-section { margin-bottom: 16px; page-break-inside: avoid; break-inside: avoid; }
.menu-sec-hdr { display: flex; justify-content: space-between; align-items: center; padding: 5px 10px; background: ${palette.headerBg}; border-left: 4px solid ${palette.primary}; font-family: ${fontPairing.headingStack}; font-weight: 700; font-size: 12px; text-transform: uppercase; color: ${palette.primary}; margin-bottom: 8px; }
.menu-sec-hdr span { font-size: 10px; color: #64748b; }
.menu-dotted-item { padding: 4px 0; border-bottom: 1px solid #f1f5f9; }
.menu-dotted-line { display: flex; align-items: baseline; gap: 6px; }
.menu-mini-thumb { width: 24px; height: 24px; object-fit: cover; border-radius: 4px; align-self: center; }
.menu-round-thumb { width: 32px; height: 32px; object-fit: cover; border-radius: 50%; border: 1px solid #e2e8f0; flex-shrink: 0; }
.menu-item-name { font-weight: 700; color: #0f172a; font-size: 11.5px; }
.menu-item-meta { font-size: 9.5px; color: #64748b; }
.menu-dots { flex: 1; border-bottom: 1.5px dotted #cbd5e1; min-width: 18px; }
.menu-item-price { font-weight: 700; color: ${palette.primary}; font-variant-numeric: tabular-nums; white-space: nowrap; font-size: 11.5px; }
.menu-item-desc { font-size: 10px; color: #475569; margin-top: 2px; line-height: 1.35; }
.menu-packs { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px; }
.menu-packs span { background: ${palette.headerBg}; color: ${palette.primary}; font-size: 9.5px; font-weight: 600; padding: 2px 7px; border-radius: 999px; }
.menu-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; align-items: start; }
.menu-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; align-items: start; }
.menu-card-sec { border: 1px solid #e2e8f0; border-top: 3px solid ${palette.primary}; border-radius: 6px; padding: 10px; background: #fff; page-break-inside: avoid; break-inside: avoid; }
.menu-card-sec-hdr { display: flex; justify-content: space-between; font-family: ${fontPairing.headingStack}; font-weight: 700; font-size: 11px; text-transform: uppercase; color: ${palette.primary}; padding-bottom: 5px; margin-bottom: 6px; border-bottom: 1px solid #e2e8f0; }
.menu-col-row { display: flex; gap: 8px; padding: 5px 0; border-bottom: 1px solid #f1f5f9; }
.menu-col-row-top { display: flex; justify-content: space-between; gap: 8px; }
.menu-item-packs-txt { font-size: 9.5px; color: #334155; margin-top: 2px; }
.menu-board-sec { border: 1px solid #e2e8f0; border-radius: 4px; padding: 8px; background: #fff; page-break-inside: avoid; break-inside: avoid; }
.menu-board-hdr { font-family: ${fontPairing.headingStack}; font-weight: 700; font-size: 10.5px; text-transform: uppercase; color: ${palette.primary}; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; margin-bottom: 4px; }
.menu-board-row { display: flex; justify-content: space-between; gap: 6px; font-size: 10px; padding: 2px 0; border-bottom: 1px solid #f8fafc; }
.menu-board-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.menu-board-price { font-weight: 700; color: ${palette.primary}; white-space: nowrap; }
.diag-bg-svg { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none; }
.diag-header { position: relative; z-index: 2; padding: 10mm 4mm 12px 4mm; color: #ffffff; margin-bottom: 12px; }
.diag-header-top { display: flex; align-items: center; gap: 12px; }
.adv-logo { width: 48px; height: 48px; border-radius: 50%; background: #ffffff; display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; padding: 4px; }
.adv-logo img { max-width: 38px; max-height: 38px; object-fit: contain; }
.diag-biz { font-family: ${fontPairing.headingStack}; font-size: 13px; font-weight: 600; opacity: 0.95; }
.diag-title { font-family: ${fontPairing.headingStack}; font-size: 30px; font-weight: 800; line-height: 1.05; margin-top: 3px; }
.diag-sub { font-size: 11px; opacity: 0.92; font-style: italic; margin-top: 6px; max-width: 60%; }
.diag-list { position: relative; z-index: 2; display: flex; flex-direction: column; gap: 16px; }
.diag-row { display: flex; align-items: center; gap: 20px; padding: 10px 12px; border-radius: 12px; background: rgba(255,255,255,0.92); page-break-inside: avoid; break-inside: avoid; }
.diag-row.is-rev { flex-direction: row-reverse; text-align: right; }
.diag-photo { width: 126px; height: 126px; border-radius: 50%; border: 4px solid ${palette.primary}; background: ${palette.headerBg}; overflow: hidden; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-family: ${fontPairing.headingStack}; font-weight: 800; font-size: 24px; color: ${palette.primary}; }
.diag-photo img { width: 100%; height: 100%; object-fit: cover; }
.diag-info { flex: 1; min-width: 0; }
.diag-cat { font-size: 9.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: ${palette.primary}; }
.diag-name { font-family: ${fontPairing.headingStack}; font-size: 16px; font-weight: 800; color: #0f172a; margin-top: 2px; }
.diag-desc { font-size: 10.5px; color: #475569; margin: 4px 0 6px 0; line-height: 1.35; }
.diag-price { font-family: ${fontPairing.headingStack}; font-size: 18px; font-weight: 800; color: ${palette.primary}; }
.promo-header { position: relative; z-index: 2; background: linear-gradient(125deg, ${palette.primary}, ${palette.dark}); color: #fff; padding: 16px 20px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; gap: 14px; margin-bottom: 14px; }
.promo-header-left { display: flex; align-items: center; gap: 12px; }
.promo-biz { font-size: 11px; font-weight: 700; text-transform: uppercase; opacity: 0.9; }
.promo-title { font-family: ${fontPairing.headingStack}; font-size: 22px; font-weight: 800; line-height: 1.1; }
.promo-sub { font-size: 10.5px; opacity: 0.88; margin-top: 3px; }
.promo-contact { text-align: right; font-size: 10px; opacity: 0.92; }
.promo-card { border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; background: #fff; page-break-inside: avoid; break-inside: avoid; }
.promo-img-wrap { position: relative; height: 122px; background: ${palette.headerBg}; display: flex; align-items: center; justify-content: center; }
.promo-img-wrap img { width: 100%; height: 100%; object-fit: cover; }
.promo-initials { font-family: ${fontPairing.headingStack}; font-size: 24px; font-weight: 800; color: ${palette.primary}; }
.promo-price-tag { position: absolute; right: 8px; bottom: 8px; background: ${palette.primary}; color: #fff; padding: 3px 9px; border-radius: 6px; font-weight: 800; font-size: 12px; }
.promo-body { padding: 10px; }
.promo-card-top { display: flex; justify-content: space-between; gap: 6px; }
.promo-name { font-family: ${fontPairing.headingStack}; font-weight: 700; font-size: 12.5px; color: #0f172a; }
.cafe-hero { position: relative; z-index: 2; background: ${palette.primary}; color: #f7f4e4; margin: -4mm -14mm 18px -14mm; padding: 26px 40px 24px 40px; text-align: center; overflow: hidden; min-height: 152px; display: flex; align-items: center; justify-content: center; }
.cafe-doodle-left { position: absolute; left: -6px; top: 8px; width: 164px; height: 126px; pointer-events: none; opacity: 0.92; }
.cafe-doodle-right { position: absolute; right: -4px; top: 12px; width: 164px; height: 126px; pointer-events: none; opacity: 0.92; }
.cafe-hero-inner { position: relative; z-index: 2; }
.cafe-logo-pill { display: inline-flex; align-items: center; justify-content: center; background: #fff; border-radius: 999px; padding: 4px 10px; margin-bottom: 6px; }
.cafe-logo-pill img { max-height: 24px; max-width: 72px; object-fit: contain; }
.cafe-biz { font-family: ${fontPairing.headingStack}; font-size: 14px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; color: #f7f4e4; }
.cafe-title { font-family: ${fontPairing.headingStack}; font-size: 42px; font-weight: 900; line-height: 1; letter-spacing: 2px; text-transform: ${headingTransform}; color: #f7f4e4; margin-top: 4px; }
.cafe-sub { font-size: 10.5px; color: #f7f4e4; opacity: 0.9; margin-top: 6px; }
.cafe-grid { row-gap: 24px; column-gap: 32px; }
.cafe-sec { page-break-inside: avoid; break-inside: avoid; }
.cafe-sec-title { font-family: ${fontPairing.headingStack}; text-align: center; font-size: 15.5px; font-weight: 800; letter-spacing: 0.7px; text-transform: uppercase; color: ${palette.primary}; margin-bottom: 12px; }
.cafe-item { margin-bottom: 11px; }
.cafe-item-top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.cafe-item-name { font-weight: 800; text-transform: uppercase; font-size: 11.5px; letter-spacing: 0.25px; color: ${palette.primary}; }
.cafe-item-size { font-weight: 600; text-transform: none; opacity: 0.78; }
.cafe-item-price { font-weight: 800; font-size: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; color: ${palette.primary}; }
.cafe-item-desc { font-size: 9.8px; color: #364136; line-height: 1.35; max-width: 82%; margin-top: 2px; }
.cafe-item-packs { font-size: 9.5px; font-weight: 600; color: ${palette.dark}; margin-top: 2px; }
.cafe-item-ranges { font-size: 9px; color: #4b5563; margin-top: 2px; }
.bistro-split { display: grid; grid-template-columns: 45% minmax(0, 1fr); align-items: stretch; margin-top: 4px; }
.bistro-left { padding-right: 18px; border-right: 1px solid #141414; }
.bistro-right { padding-left: 18px; }
.bistro-title-wrap { padding-bottom: 12px; margin-bottom: 8px; }
.bistro-title { font-family: 'Playfair Display', Georgia, serif; font-weight: 900; text-transform: uppercase; color: #141414; }
.bistro-sub { font-size: 10px; font-style: italic; color: #444; margin-top: 6px; }
.bistro-sec { margin-bottom: 16px; page-break-inside: avoid; break-inside: avoid; }
.bistro-hdr { font-family: 'Playfair Display', Georgia, serif; font-size: 15px; font-weight: 700; color: #141414; border-top: 1px solid #141414; border-bottom: 1px solid #141414; padding: 5px 0; margin-bottom: 10px; }
.bistro-hdr-inv { font-family: 'Playfair Display', Georgia, serif; font-size: 14px; font-weight: 700; background: #141414; color: #eae7df; padding: 5px 10px; margin-bottom: 8px; }
.bistro-hdr-inv-rule { border-bottom: 1px solid #141414; margin-bottom: 10px; }
.bistro-item { margin-bottom: 8px; }
.bistro-item-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.bistro-item-name { font-weight: 700; font-size: 11px; color: #141414; }
.bistro-item-size { font-weight: 400; opacity: 0.78; }
.bistro-item-price { font-weight: 700; font-size: 11px; font-variant-numeric: tabular-nums; white-space: nowrap; color: #141414; }
.bistro-item-desc { font-size: 9.5px; color: #2b2b2b; line-height: 1.35; max-width: 82%; margin-top: 2px; }
.bistro-item-packs { font-size: 9.5px; font-weight: 600; color: #141414; margin-top: 2px; }
.bistro-item-ranges { font-size: 9px; color: #444; margin-top: 2px; }
.bistro-drinks { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.bistro-drinks-col:first-child { border-right: 1px solid #141414; padding-right: 8px; }
.bistro-drinks-col:last-child { padding-left: 8px; }
.bistro-drink-row { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; padding: 2px 0; font-size: 10px; color: #141414; }
.bistro-drink-name { font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bistro-drink-price { font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }
.bistro-footer { margin-top: 18px; border-top: 1px solid #141414; padding-top: 8px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 9.5px; color: #141414; }
.bistro-footer-biz { font-weight: 700; }
.bistro-footer-mid { font-style: italic; color: #2b2b2b; text-align: center; }
.bistro-footer-right { display: inline-flex; align-items: center; gap: 6px; }
.bistro-footer-right img { height: 13px; width: auto; opacity: 0.72; }
.mosaic-shell { display: grid; grid-template-columns: 22% minmax(0, 1fr); min-height: 100vh; }
.mosaic-strip { position: relative; overflow: hidden; background: #dcd8ca; display: flex; flex-direction: column; }
.mosaic-bg-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
.mosaic-scrim { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(15,23,42,0.08), rgba(15,23,42,0.4)); pointer-events: none; }
.mosaic-vert-text { position: absolute; right: 6px; bottom: 18px; writing-mode: vertical-rl; transform: rotate(180deg); font-size: 26px; font-weight: 800; letter-spacing: 3px; color: rgba(255,255,255,0.95); text-shadow: 0 1px 4px rgba(0,0,0,0.35); white-space: nowrap; }
.mosaic-main { position: relative; padding: 22px 26px; display: flex; flex-direction: column; }
.mosaic-sprig-top { position: absolute; top: 4px; left: 10px; width: 100px; height: 50px; pointer-events: none; opacity: 0.75; }
.mosaic-top-meta { text-align: right; font-size: 9px; font-weight: 600; color: #646b5e; letter-spacing: 0.7px; margin-bottom: 6px; }
.mosaic-title { font-family: ${fontPairing.headingStack}; font-size: 30px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #363932; line-height: 1.05; }
.mosaic-biz { font-size: 10px; color: #64748b; margin-bottom: 14px; }
.mosaic-sections { display: flex; flex-direction: column; gap: 12px; flex: 1; }
.mosaic-box { border: 1px solid #c9c3a5; border-top: 0; padding: 0 12px 10px 12px; page-break-inside: avoid; break-inside: avoid; }
.mosaic-box-hdr { display: flex; align-items: center; gap: 10px; margin: -7px -12px 8px -12px; }
.mosaic-box-title { font-family: ${fontPairing.headingStack}; font-size: 12.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; color: #363932; padding-left: 12px; }
.mosaic-box-line { flex: 1; height: 1px; background: #c9c3a5; }
.mosaic-stars { font-size: 10px; color: #a39d62; letter-spacing: 3px; padding-right: 12px; }
.mosaic-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 16px; }
.mosaic-bottom-pair { display: grid; grid-template-columns: 56% minmax(0, 1fr); gap: 12px; }
.mosaic-item-top { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; }
.mosaic-item-name { font-weight: 700; text-transform: uppercase; font-size: 9.8px; color: #363932; }
.mosaic-item-size { font-weight: 400; color: #64748b; text-transform: none; }
.mosaic-item-price { font-weight: 700; font-size: 9.8px; font-variant-numeric: tabular-nums; white-space: nowrap; color: #363932; }
.mosaic-item-desc { font-size: 8.8px; color: #64748b; line-height: 1.3; margin-top: 1px; }
.mosaic-packs { font-size: 8.8px; font-weight: 600; color: #6b673c; margin-top: 1px; }
.mosaic-footer, .tl-footer { margin-top: 14px; padding-top: 8px; border-top: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; font-size: 9px; color: #64748b; }
.mosaic-pw { display: inline-flex; align-items: center; gap: 5px; }
.mosaic-pw img { height: 13px; width: auto; opacity: 0.75; }
.tl-shell { display: grid; grid-template-columns: 31% minmax(0, 1fr); min-height: 100vh; }
.tl-sidebar { position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.tl-botanical-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; opacity: 0.2; }
.tl-vert-title { position: relative; z-index: 2; writing-mode: vertical-rl; transform: rotate(180deg); font-family: ${fontPairing.headingStack}; font-size: 46px; font-weight: 900; letter-spacing: 3px; color: #fff; text-transform: uppercase; white-space: nowrap; }
.tl-main { padding: 24px 28px; display: flex; flex-direction: column; }
.tl-biz-bar { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 14px; font-size: 10.5px; color: #475569; }
.tl-track { position: relative; flex: 1; }
.tl-track::before { content: ""; position: absolute; left: 26px; top: 12px; bottom: 8px; border-left: 1.5px dotted #cbd5e1; }
.tl-sec { position: relative; margin-bottom: 16px; page-break-inside: avoid; break-inside: avoid; }
.tl-cat-row { position: relative; display: flex; align-items: center; min-height: 28px; }
.tl-bar { position: absolute; left: 0; top: 2px; width: 148px; height: 24px; border-radius: 2px; }
.tl-dot { position: relative; z-index: 2; width: 7px; height: 7px; border-radius: 50%; background: #141414; margin-left: 23px; margin-right: 26px; flex-shrink: 0; }
.tl-cat-name { position: relative; z-index: 2; font-family: 'Space Mono', 'Playfair Display', Georgia, monospace; font-size: 16px; font-weight: 700; color: #1e293b; }
.tl-cat-dots { margin-left: 56px; margin-top: 4px; margin-bottom: 8px; width: 140px; border-bottom: 1.5px dotted #cbd5e1; }
.tl-items { padding-left: 56px; }
.tl-item { margin-bottom: 8px; }
.tl-item-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.tl-item-name { font-weight: 700; text-transform: uppercase; font-size: 10px; color: #0f172a; }
.tl-item-size { font-weight: 400; color: #64748b; text-transform: none; }
.tl-item-price { font-weight: 700; font-size: 10px; font-variant-numeric: tabular-nums; white-space: nowrap; color: #0f172a; }
.tl-item-desc { font-size: 9px; color: #64748b; line-height: 1.35; max-width: 82%; margin-top: 1px; }
.tl-packs { font-size: 9px; font-weight: 600; color: ${palette.primary}; margin-top: 1px; }
.tl-ranges { font-size: 8.8px; color: #64748b; margin-top: 1px; }
.menu-item-num, .cafe-item-num, .bistro-item-num, .mosaic-item-num, .tl-item-num, .menu-board-num { opacity: 0.65; font-weight: 600; font-variant-numeric: tabular-nums; margin-right: 4px; }
.bot-shell { display: flex; flex-direction: column; min-height: 100vh; background: #efeadd; overflow: hidden; }
.bot-bar { background: ${palette.primary}; color: #f7f4e9; min-height: 26px; padding: 4px 20px; display: flex; align-items: center; justify-content: center; font-size: 9.5px; font-weight: 600; letter-spacing: 0.5px; }
.bot-bar-footer { justify-content: space-between; }
.bot-pw { display: inline-flex; align-items: center; gap: 5px; }
.bot-pw img { height: 12px; width: auto; filter: brightness(0) invert(1); opacity: 0.9; }
.bot-hero { position: relative; text-align: center; padding: 20px 24px 12px 24px; min-height: 118px; overflow: hidden; }
.bot-hero-inner { position: relative; z-index: 2; display: inline-flex; flex-direction: column; align-items: center; }
.bot-hero-sub { font-size: 9px; font-weight: 700; color: ${palette.primary}; letter-spacing: 1px; margin-bottom: 2px; }
.bot-hero-title { font-family: ${fontPairing.headingStack}; font-size: 40px; font-weight: 900; line-height: 1; letter-spacing: 2px; color: ${palette.primary}; text-transform: ${headingTransform}; text-shadow: 2.5px 2.5px 0 #c59e6d; }
.bot-hero-tag { font-size: 10px; font-weight: 700; color: ${palette.primary}; letter-spacing: 1.4px; margin-top: 6px; }
.bot-leaf-tl, .bot-leaf-tr { position: absolute; top: -4px; width: 158px; height: 132px; pointer-events: none; opacity: 0.9; }
.bot-leaf-tl { left: -8px; }
.bot-leaf-tr { right: -8px; }
.bot-custom-top-l, .bot-custom-top-r { position: absolute; top: 8px; width: 118px; height: 100px; object-fit: cover; border-radius: 10px; opacity: 0.88; }
.bot-custom-top-l { left: 16px; }
.bot-custom-top-r { right: 16px; transform: scaleX(-1); }
.bot-grid-wrap { padding: 0 22px; flex: 1; position: relative; z-index: 2; }
.bot-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; align-items: stretch; }
.bot-right-stack { display: flex; flex-direction: column; gap: 14px; }
.bot-card { background: #f7f5ee; border: 1px solid #e4decb; border-radius: 4px; padding: 14px 16px; }
.bot-arch-wrap { display: flex; justify-content: center; margin-bottom: 6px; }
.bot-wave { display: flex; justify-content: center; margin: 12px 0; }
.bot-wave svg { width: 112px; height: 10px; }
.bot-item { margin-bottom: 7px; }
.bot-item-top { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.bot-item-name { font-weight: 700; text-transform: uppercase; font-size: 10px; color: ${palette.primary}; }
.bot-item-size { font-weight: 400; text-transform: none; opacity: 0.78; }
.bot-item-price { font-weight: 700; font-size: 10px; font-variant-numeric: tabular-nums; white-space: nowrap; color: ${palette.primary}; }
.bot-item-desc { font-size: 8.8px; color: #5b635a; line-height: 1.3; margin-top: 1px; max-width: 84%; }
.bot-item-packs { font-size: 8.8px; font-weight: 600; color: #9e784a; margin-top: 1px; }
.bot-item-ranges { font-size: 8.5px; color: #6b7280; margin-top: 1px; }
.bot-ticket { background: #c59d6c; border-radius: 3px; padding: 8px 10px; margin-bottom: 12px; color: #fff; }
.bot-ticket-hdr { text-align: center; font-size: 9.5px; font-weight: 700; letter-spacing: 1px; margin-bottom: 4px; }
.bot-ticket-meta { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: 8.8px; border-top: 1px solid rgba(255,255,255,0.35); padding-top: 4px; }
.bot-framed { border: 1.25px solid ${palette.primary}; border-radius: 4px; padding: 10px 12px; background: rgba(255,255,255,0.35); }
.bot-framed-hdr { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; }
.bot-framed-rule { flex: 1; height: 1px; background: #c59e6d; }
.bot-framed-title { font-family: ${fontPairing.headingStack}; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: ${palette.primary}; }
.bot-note { text-align: center; font-style: italic; font-size: 9px; color: ${palette.primary}; opacity: 0.78; margin: 10px 0 4px 0; }
.bot-bottom-art { margin-top: auto; }
.bot-custom-bottom { width: 100%; height: 70px; object-fit: cover; display: block; opacity: 0.9; }
</style>
</head>
<body>
    <div class="page1-wrap" style="${isEdgeSidebar ? "padding-top:0;" : menuMode && !usesHeaderChrome ? "padding-top:4mm;" : ""}">
        ${printDecorHtml}
        ${printHeaderHtml}
        ${summarySectionHtml}
        ${bodySectionHtml}
        ${signatureHtml}
        ${signoffSectionHtml}
        ${printBottomBarHtml}
    </div>
</body>
</html>`;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();

    const prevTitle = document.title;
    document.title = slugify(title);

    const imgs = Array.from(doc.images || []);
    const imgPromises = imgs.map(
        (img) =>
            new Promise((resolve) => {
                if (img.complete) return resolve();
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
            })
    );
    const fontPromise = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();

    const triggerPrint = () => {
        try {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
        } finally {
            document.title = prevTitle;
            setTimeout(() => iframe.remove(), 1500);
        }
    };

    Promise.race([
        Promise.all([...imgPromises, fontPromise]),
        new Promise((resolve) => setTimeout(resolve, 2600)),
    ]).then(() => {
        setTimeout(triggerPrint, 120);
    });
}
