/**
 * documentSpreadsheet.js — Bank-Statement-Style CSV & Excel Exporter (KCB Convention)
 *
 * Produces finance-ready CSV and Excel (.xlsx) exports modeled on Kenyan bank
 * account statements (e.g. KCB):
 *  - Row 1: Single multi-line statement header block in A1 (merged across all
 *           columns in Excel; quoted multi-line cell + trailing commas in CSV)
 *           with Report Title, Timestamp, Business/Branch, KRA PIN, Period,
 *           Filters, Totals, Payment Breakdown, and Prepared By.
 *  - Row 2: Clean transaction table column headers (including Running Total).
 *  - Row 3+: Machine-readable rows with numeric currency cells (no "KES " string
 *            prefix) and ISO dates so Excel / accounting tools can SUM & pivot
 *            immediately.
 */
import * as XLSX from "xlsx";

/**
 * Build the multi-line KCB-style statement header string.
 * @param {object} meta
 * @returns {string}
 */
export function buildBankStatementHeaderBlock(meta = {}) {
    const lines = [];
    const title = String(meta.title || "Account Statement").trim();
    lines.push(title);

    if (meta.generatedAt) {
        lines.push(`Date: ${meta.generatedAt}`);
    }

    if (meta.businessName) {
        const branchSuffix = meta.branchName ? ` (${meta.branchName})` : "";
        const pinSuffix = meta.kraPin ? `   KRA PIN: ${meta.kraPin}` : "";
        lines.push(`Business: ${meta.businessName}${branchSuffix}${pinSuffix}`);
    }

    if (meta.period || meta.filtersSummary) {
        const parts = [];
        if (meta.period) parts.push(`Period: ${meta.period}`);
        if (meta.filtersSummary) parts.push(`Filters: ${meta.filtersSummary}`);
        lines.push(parts.join("   "));
    }

    if (Array.isArray(meta.metricLines) && meta.metricLines.length > 0) {
        for (const line of meta.metricLines) {
            if (line) lines.push(line);
        }
    }

    if (meta.preparedBy || meta.source) {
        const parts = [];
        if (meta.preparedBy) parts.push(`Prepared By: ${meta.preparedBy}`);
        if (meta.source) parts.push(`Source: ${meta.source}`);
        lines.push(parts.join("   "));
    }

    return lines.join("\n");
}

function escapeCsvCell(value) {
    if (value === null || value === undefined) return "";
    const str = String(value);
    if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

function roundMoney(val) {
    const num = Number(val || 0);
    if (!Number.isFinite(num)) return 0;
    return Math.round(num * 100) / 100;
}

function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/**
 * Export a KCB-style bank statement CSV.
 *
 * @param {object} options
 * @param {string} options.filename - Filename without extension
 * @param {object} options.headerMeta - Passed to buildBankStatementHeaderBlock()
 * @param {string[]} options.headers - Column header labels
 * @param {Array<Array<string|number>>} options.rows - Data rows matching headers length
 */
export function exportBankStyleCsv({ filename = "statement", headerMeta = {}, headers = [], rows = [] }) {
    const colCount = Math.max(1, headers.length);
    const headerBlock = buildBankStatementHeaderBlock(headerMeta);

    // Row 1: Single quoted multi-line block in column A + empty trailing cells matching column count
    const firstRow = [headerBlock, ...Array(Math.max(0, colCount - 1)).fill("")];
    const allRows = [firstRow, headers, ...rows];

    const csvText = allRows
        .map((row) => row.map((cell) => escapeCsvCell(cell)).join(","))
        .join("\r\n");

    const blob = new Blob(["\uFEFF" + csvText], { type: "text/csv;charset=utf-8;" });
    triggerDownload(blob, `${filename}.csv`);
}

/**
 * Export a KCB-style bank statement Excel (.xlsx) workbook.
 *
 * @param {object} options
 * @param {string} options.filename - Filename without extension
 * @param {string} [options.statementSheetName="Statement"]
 * @param {object} options.headerMeta - Passed to buildBankStatementHeaderBlock()
 * @param {string[]} options.headers - Column header labels
 * @param {Array<Array<string|number>>} options.rows - Data rows matching headers length
 * @param {number[]} [options.colWidths] - Optional column widths in characters
 * @param {object} [options.summarySheet] - Optional second sheet: { name, headers, rows, totalsRow }
 */
export function exportBankStyleExcel({
    filename = "statement",
    statementSheetName = "Statement",
    headerMeta = {},
    headers = [],
    rows = [],
    colWidths = [],
    summarySheet = null,
}) {
    const colCount = Math.max(1, headers.length);
    const headerBlock = buildBankStatementHeaderBlock(headerMeta);
    const headerLinesCount = headerBlock.split("\n").length;

    // Row 1: Statement header block in A1 (merged across all columns)
    // Row 2: Transaction headers
    // Row 3+: Transaction rows (numeric money cells stay numeric)
    const statementAoa = [
        [headerBlock, ...Array(Math.max(0, colCount - 1)).fill("")],
        headers,
        ...rows,
    ];

    const ws = XLSX.utils.aoa_to_sheet(statementAoa);

    // Merge Row 1 across all table columns just like a bank statement workbook
    if (colCount > 1) {
        ws["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: colCount - 1 } }];
    }

    // Set comfortable Row 1 height for multi-line header block & Row 2 height for column headers
    ws["!rows"] = [
        { hpt: Math.max(92, headerLinesCount * 16 + 14) },
        { hpt: 24 },
    ];

    // Auto-calculate column widths if not supplied
    if (Array.isArray(colWidths) && colWidths.length > 0) {
        ws["!cols"] = colWidths.map((wch) => ({ wch }));
    } else {
        ws["!cols"] = headers.map((h, colIdx) => {
            let maxLen = String(h || "").length + 2;
            for (const r of rows.slice(0, 200)) {
                const len = String(r[colIdx] ?? "").length;
                if (len > maxLen) maxLen = len;
            }
            return { wch: Math.min(44, Math.max(12, maxLen + 2)) };
        });
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, statementSheetName.slice(0, 31));

    // Optional second sheet: Payment / Category Summary
    if (summarySheet && Array.isArray(summarySheet.headers)) {
        const sumAoa = [
            [headerBlock, ...Array(Math.max(0, summarySheet.headers.length - 1)).fill("")],
            summarySheet.headers,
            ...(summarySheet.rows || []),
        ];
        if (Array.isArray(summarySheet.totalsRow)) {
            sumAoa.push(summarySheet.totalsRow);
        }
        const sumWs = XLSX.utils.aoa_to_sheet(sumAoa);
        if (summarySheet.headers.length > 1) {
            sumWs["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: summarySheet.headers.length - 1 } }];
        }
        sumWs["!rows"] = [
            { hpt: Math.max(92, headerLinesCount * 16 + 14) },
            { hpt: 24 },
        ];
        sumWs["!cols"] = summarySheet.headers.map((h, i) => ({
            wch: i === 0 ? 8 : i === 1 ? 30 : 20,
        }));
        XLSX.utils.book_append_sheet(wb, sumWs, (summarySheet.name || "Summary").slice(0, 31));
    }

    XLSX.writeFile(wb, `${filename}.xlsx`);
}

export { roundMoney };
