// ---------------------------------------------------------------
// Shared Credit Note & Return helpers (8 Dec 2026).
// Single source of truth for return reasons, stock dispositions,
// refund channels, and returnable quantity guards.
// ---------------------------------------------------------------

export const REASON_OPTIONS = [
    { key: "damaged", label: "Damaged item", icon: "ri:hammer-line", tone: "rose" },
    { key: "expired", label: "Expired item", icon: "ri:calendar-close-line", tone: "amber" },
    { key: "defective", label: "Defective / faulty", icon: "ri:error-warning-line", tone: "rose" },
    { key: "wrong_item", label: "Wrong item given", icon: "ri:exchange-box-line", tone: "blue" },
    { key: "changed_mind", label: "Customer changed mind", icon: "ri:arrow-go-back-line", tone: "slate" },
    { key: "service_issue", label: "Service not completed / issue", icon: "ri:scissors-2-line", tone: "purple" },
    { key: "other", label: "Other reason", icon: "ri:file-text-line", tone: "slate" },
];

export const DISPOSITION_OPTIONS = [
    { key: "restock", label: "Restock to shelf", short: "Restocked", icon: "ri:inbox-archive-line", tone: "emerald" },
    { key: "damage", label: "Dispose — Damaged", short: "Damaged (Disposed)", icon: "ri:delete-bin-6-line", tone: "rose" },
    { key: "expiry", label: "Dispose — Expired", short: "Expired (Disposed)", icon: "ri:timer-flash-line", tone: "amber" },
    { key: "waste_spoilage", label: "Recorded as waste", short: "Waste", icon: "ri:flask-line", tone: "amber" },
    { key: "none", label: "No stock change", short: "No stock change", icon: "ri:checkbox-blank-circle-line", tone: "slate" },
];

export const REFUND_METHOD_OPTIONS = [
    { key: "cash", label: "Cash payout", short: "Cash" },
    { key: "mpesa", label: "M-Pesa refund", short: "M-Pesa" },
    { key: "bank", label: "Bank transfer", short: "Bank" },
    { key: "card", label: "Card reversal", short: "Card" },
    { key: "credit_adjustment", label: "Reduce customer balance", short: "Credit adj." },
    { key: "none", label: "No money refunded", short: "None" },
];

const REASON_MAP = Object.fromEntries(REASON_OPTIONS.map((r) => [r.key, r]));
const DISPOSITION_MAP = Object.fromEntries(DISPOSITION_OPTIONS.map((d) => [d.key, d]));
const METHOD_MAP = Object.fromEntries(REFUND_METHOD_OPTIONS.map((m) => [m.key, m]));

const TONE_BADGES = {
    emerald: { bg: "#ecfdf5", color: "#047857", border: "#a7f3d0" },
    rose: { bg: "#fef2f2", color: "#b91c1c", border: "#fecaca" },
    amber: { bg: "#fffbeb", color: "#b45309", border: "#fde68a" },
    blue: { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
    purple: { bg: "#f5f3ff", color: "#6d28d9", border: "#ddd6fe" },
    slate: { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1" },
};

export function getReasonMeta(code) {
    const row = REASON_MAP[String(code || "other").toLowerCase()] || REASON_MAP.other;
    return { ...row, style: TONE_BADGES[row.tone] || TONE_BADGES.slate };
}

export function getDispositionMeta(disp) {
    const row = DISPOSITION_MAP[String(disp || "restock").toLowerCase()] || DISPOSITION_MAP.none;
    return { ...row, style: TONE_BADGES[row.tone] || TONE_BADGES.slate };
}

export function getRefundMethodLabel(method, useShort = false) {
    const row = METHOD_MAP[String(method || "cash").toLowerCase()];
    if (!row) return String(method || "Cash").toUpperCase();
    return useShort ? row.short : row.label;
}

export function formatReturnQty(q) {
    const n = Number(q || 0);
    return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(3)));
}

export function canOrderBeReturned(order) {
    if (!order) return false;
    const status = String(order.order_status || "").toLowerCase();
    if (status === "refunded" || status === "voided" || status === "cancelled") return false;
    if (order.return_policy && order.return_policy.can_return === false) return false;
    if (Array.isArray(order.items) && order.items.length > 0) {
        return order.items.some((i) => Number(i.remaining_quantity ?? (Number(i.quantity || 0) - Number(i.returned_quantity || 0))) > 0.0001);
    }
    return Number(order.total_amount || 0) > Number(order.refunded_amount || 0);
}

function escapeHtml(val) {
    return String(val ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function formatPrintDate(ts) {
    if (!ts) return "—";
    const d = new Date(ts);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
}

function formatKesSimple(val) {
    const n = Number(val || 0);
    return `KES ${n.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function printCreditNoteDocument(cn) {
    if (!cn) return false;
    const biz = cn.branding?.business || {};
    const rowsHtml = (cn.items || [])
        .map(
            (i) => `
            <tr>
              <td>${escapeHtml(i.product_name)}<br><small style="color:#666">${escapeHtml(getDispositionMeta(i.disposition).short)}</small></td>
              <td style="text-align:right">${escapeHtml(formatReturnQty(i.returned_quantity))}</td>
              <td style="text-align:right">-${escapeHtml(formatKesSimple(i.refund_amount))}</td>
            </tr>`
        )
        .join("");

    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(cn.credit_note_number || "Credit Note")}</title>
<style>
  body { font-family: Arial, sans-serif; color: #111; margin: 24px; max-width: 520px; }
  h2 { margin: 0 0 4px; font-size: 18px; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
  th, td { border-bottom: 1px solid #e5e7eb; padding: 6px 4px; text-align: left; }
  .meta { font-size: 12px; color: #555; line-height: 1.5; margin-bottom: 10px; }
  .total { font-size: 15px; font-weight: bold; margin-top: 12px; text-align: right; }
</style>
</head>
<body>
  <h2>CREDIT NOTE · ${escapeHtml(cn.credit_note_number)}</h2>
  <div class="meta">
    ${escapeHtml(biz.name || "PaySol Business")}${biz.kra_pin ? ` · KRA PIN: ${escapeHtml(biz.kra_pin)}` : ""}<br>
    Original Receipt: ${escapeHtml(cn.order?.order_number || "—")}<br>
    Customer: ${escapeHtml(cn.customer?.name || "Walk-in")}<br>
    Processed by: ${escapeHtml(cn.processed_by?.name || "Manager")} · ${escapeHtml(formatPrintDate(cn.processed_at))}<br>
    Reason: ${escapeHtml(getReasonMeta(cn.reason_code).label)}${cn.reason_notes ? ` — ${escapeHtml(cn.reason_notes)}` : ""}
  </div>
  <table>
    <thead><tr><th>Item</th><th style="text-align:right">Qty</th><th style="text-align:right">Refund</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <div class="total">Total Credited (${escapeHtml(getRefundMethodLabel(cn.refund_method, true))}): -${escapeHtml(formatKesSimple(cn.total_refunded))}</div>
</body>
</html>`;

    const win = window.open("", "_blank", "width=620,height=720");
    if (!win) return false;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
    return true;
}
