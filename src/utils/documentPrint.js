/**
 * Shared A4 Print / Export PDF engine for PaySol's unified Document Designer.
 *
 * Renders the exact same 7 designs, curated Figma font pairings, brand-derived palettes,
 * spacing tokens, multi-page running headers, and corporate sign-off footer as the
 * interactive browser preview (`ReportDocumentPreview.vue`).
 */
import { formatKES } from "@/utils/currency";
import { getFontPairing, getFontScale, getGoogleFontsLinkHtml } from "@/utils/documentFonts";
import { resolveBrandPalette } from "@/utils/documentPalettes";
import paysolLogoUrl from "@/assets/images/color-log0.svg";

function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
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
    const title = String(cfg.reportTitle || "POS REPORT").toUpperCase();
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
    const logoPosition = cfg.logoPosition || "left";
    const showBranch = cfg.showBranch !== false;
    const showKraPin = cfg.showKraPin !== false;
    const showTagline = cfg.showTagline !== false;
    const footerLabel = cfg.footerLabel || "Confidential · Internal Management Report";
    const disclaimer =
        cfg.disclaimer ||
        "The amounts shown on this report reflect recorded POS transactions as at this report generation date.";
    const preparedBy = cfg.preparedBy || "Staff";
    const preparedOn = cfg.preparedOn || new Date().toLocaleString("en-GB");

    const fontPairing = getFontPairing(cfg.fontPairing || "corporate");
    const fontScale = getFontScale(cfg.fontScale || "standard");
    const palette = resolveBrandPalette(cfg.paletteId || "brand_primary", cfg.primaryColor, cfg.accentColor);

    const summaryRows = Array.isArray(cfg.summaryRows) ? cfg.summaryRows : [];
    const detailColumns = Array.isArray(cfg.detailColumns) ? cfg.detailColumns : [];
    const detailRows = Array.isArray(cfg.detailRows) ? cfg.detailRows : [];
    const detailTotalLabel = cfg.detailTotalLabel || (detailRows.length === 1 ? "RECORD" : "RECORDS");
    const totalSummaryCount = summaryRows.reduce((acc, r) => acc + Number(r.count || 0), 0);
    const totalSummaryAmount = summaryRows.reduce((acc, r) => acc + Number(r.amount || 0), 0);
    const detailTotalAmount =
        cfg.detailTotalAmount !== null && cfg.detailTotalAmount !== undefined
            ? Number(cfg.detailTotalAmount)
            : totalSummaryAmount;

    const isLandscape = cfg.orientation === "landscape" || detailColumns.length >= 7;
    const absolutePaysolLogo = new URL(paysolLogoUrl, window.location.origin).href;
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
                        return `<td class="${cls}">${escapeHtml(row[c.key] ?? "")}</td>`;
                    })
                    .join("");
            return `<tr class="${idx % 2 === 1 ? "alt" : ""}">${tds}</tr>`;
        })
        .join("");

    const safeCssTitle = title.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    const sourceLabel = branchName ? `PaySol POS — ${branchName}` : "PaySol POS";

    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
${getGoogleFontsLinkHtml(fontPairing.id)}
<style>
@page {
    size: A4 ${isLandscape ? "landscape" : "portrait"};
    margin: 22mm 14mm 16mm 14mm;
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
    margin-left: 14mm;
    margin-right: 14mm;
    @top-left { content: none; border-bottom: none; }
    @top-right { content: none; border-bottom: none; }
}
* { box-sizing: border-box; }
body {
    margin: 0;
    font-family: ${fontPairing.bodyStack};
    font-size: ${fontScale.bodySize};
    color: #1e293b;
    background: #ffffff;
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
.lh-org { font-family: ${fontPairing.headingStack}; font-size: 20px; font-weight: 800; color: ${palette.primary}; text-transform: uppercase; letter-spacing: 0.45px; line-height: 1.15; }
.lh-branch { font-family: ${fontPairing.headingStack}; font-size: 11px; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.35px; margin-top: 3px; }
.lh-contact { font-size: 10.5px; color: #334155; margin-top: 4px; line-height: 1.45; }
.lh-tagline { font-size: 10px; font-style: italic; color: #475569; margin-top: 3px; }
.report-title-block { text-align: center; margin: 16px 0 18px 0; }
.report-title { font-family: ${fontPairing.headingStack}; font-size: 15px; font-weight: 800; color: ${palette.primary}; text-transform: uppercase; letter-spacing: 0.5px; }
.report-period { font-size: 11px; font-style: italic; font-weight: 600; color: #0f172a; margin-top: 4px; }
.section-heading { font-family: ${fontPairing.headingStack}; text-align: center; font-size: 11.5px; font-weight: 800; color: ${palette.primary}; text-transform: uppercase; letter-spacing: 0.6px; margin: 18px 0 8px 0; }
table { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
thead { display: table-header-group; }
tr { page-break-inside: avoid; break-inside: avoid; }
th { font-family: ${fontPairing.headingStack}; background: ${palette.headerBg}; color: #0f172a; font-size: ${fontScale.thSize}; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; padding: ${fontScale.cellPadY} ${fontScale.cellPadX}; text-align: left; border-bottom: 1.5px solid ${palette.borderTint}; }
td { padding: ${fontScale.cellPadY} ${fontScale.cellPadX}; font-size: ${fontScale.tableSize}; color: #1e293b; border-bottom: 1px solid #eef2f7; vertical-align: top; line-height: 1.4; }
tr.alt td { background: #f8fafc; }
.idx { color: #64748b; width: 34px; white-space: nowrap; }
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 9.5px; }
.num { font-variant-numeric: tabular-nums; white-space: nowrap; }
.right { text-align: right; }
.center { text-align: center; }
.bold { font-weight: 700; color: #0f172a; }
tr.total-row td { font-family: ${fontPairing.headingStack}; background: ${palette.totalBg}; font-weight: 700; color: #0f172a; border-top: 1.5px solid ${palette.borderTint}; border-bottom: 2.5px solid ${palette.primary}; padding: 9px ${fontScale.cellPadX}; }
.exec-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 18px; padding-bottom: 14px; border-bottom: 3px solid ${palette.primary}; margin-bottom: 14px; }
.exec-left { display: flex; align-items: center; gap: 14px; }
.exec-right { text-align: right; flex-shrink: 0; max-width: 44%; }
.banner-header { background: ${palette.primary}; color: #ffffff; margin: -14mm -14mm 16px -14mm; padding: 14mm 14mm 16px 14mm; display: flex; align-items: center; justify-content: space-between; gap: 18px; }
.banner-left { display: flex; align-items: center; gap: 14px; }
.banner-logo-wrap { background: #ffffff; border-radius: 8px; padding: 5px; display: flex; align-items: center; justify-content: center; }
.banner-org { font-family: ${fontPairing.headingStack}; font-size: 19px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.4px; }
.banner-branch { font-family: ${fontPairing.headingStack}; font-size: 10.5px; font-weight: 700; opacity: 0.88; text-transform: uppercase; margin-top: 2px; }
.banner-contact { font-size: 10px; opacity: 0.9; margin-top: 4px; line-height: 1.4; }
.banner-right { text-align: right; flex-shrink: 0; max-width: 44%; }
.banner-title { font-family: ${fontPairing.headingStack}; font-size: 14px; font-weight: 800; text-transform: uppercase; }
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
.signoff-panel { margin-top: 22px; background: ${palette.totalBg}; padding: 16px 20px 14px 20px; border-radius: 4px; page-break-inside: avoid; break-inside: avoid; }
.signoff-meta { font-size: 10.5px; color: #1e293b; line-height: 1.75; }
.signoff-meta strong { color: #0f172a; }
.signoff-disclaimer { text-align: center; font-size: 10px; font-style: italic; font-weight: 700; color: #1e293b; margin: 14px 0 10px 0; }
.signoff-rule { border: 0; border-top: 2px solid ${palette.primary}; margin: 0 0 10px 0; }
.signoff-bottom { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.footer-classification { font-family: ${fontPairing.headingStack}; font-size: 10.5px; font-weight: 700; color: ${palette.primary}; letter-spacing: 0.25px; }
.powered-by { display: inline-flex; align-items: center; gap: 8px; font-size: 10.5px; font-style: italic; color: #334155; flex-shrink: 0; }
.powered-by img { height: 22px; width: auto; }
</style>
</head>
<body>
    <div class="page1-wrap">
        ${leftRibbonDecorHtml}
        ${headerSectionHtml}
        ${summarySectionHtml}

        <div class="section-heading">DETAILED REPORT</div>
        <table>
            <thead><tr>${detailHeaderCells}</tr></thead>
            <tbody>
                ${detailBodyRows || `<tr><td colspan="${detailColumns.length + 1}" style="text-align:center;padding:18px;color:#64748b;">No records found for the selected filters.</td></tr>`}
                <tr class="total-row">
                    <td colspan="${Math.max(1, detailColumns.length)}">${detailRows.length.toLocaleString()} ${escapeHtml(detailTotalLabel)}</td>
                    <td class="num right">${escapeHtml(formatKES(detailTotalAmount))}</td>
                </tr>
            </tbody>
        </table>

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
        </div>
        ${bottomBarHtml}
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
