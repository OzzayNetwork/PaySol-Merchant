// ---------------------------------------------------------------
// Payment status and verification status (27 Nov 2026).
//
// Two separate questions, shown as two badges side by side:
//  - payment status: what happened to the money (order: paid / partially_paid /
//    unpaid / refunds; payment: completed / failed / reversed ...)
//  - verification: has anyone confirmed it (not_required / unverified / verified /
//    flagged). Cash needs no confirmation one by one: it is checked when the
//    shift's drawer is counted, so cash shows its shift check instead.
// One place for the words and colours, so every screen says the same thing.
// ---------------------------------------------------------------
import { formatKES } from "@/utils/currency";

/** Order payment status: the money only */
export function orderPaymentMeta(status) {
    const s = String(status || "").toLowerCase();
    if (s === "paid") return { label: "Paid", icon: "ri:checkbox-circle-line", cls: "bg-success-subtle text-success" };
    if (s === "partially_paid" || s === "partial") return { label: "Partly paid", icon: "ri:pie-chart-2-line", cls: "bg-info-subtle text-info" };
    if (s === "partially_refunded") return { label: "Partly refunded", icon: "ri:arrow-go-back-line", cls: "bg-secondary-subtle text-secondary" };
    if (s === "refunded") return { label: "Refunded", icon: "ri:arrow-go-back-line", cls: "bg-secondary-subtle text-secondary" };
    if (s === "voided") return { label: "Voided", icon: "ri:forbid-2-line", cls: "bg-secondary-subtle text-secondary" };
    return { label: "Unpaid", icon: "ri:close-circle-line", cls: "bg-danger-subtle text-danger" };
}

/** Verification of an order (summary of its payments) or one payment. null = nothing to show */
export function verificationMeta(status) {
    const s = String(status || "").toLowerCase();
    if (s === "pending_verification" || s === "unverified") {
        return { label: "Awaiting confirmation", short: "Awaiting", icon: "ri:time-line", cls: "bg-warning-subtle text-warning",
            hint: "Typed in at the till. Not yet confirmed by Safaricom, the bank or a manager." };
    }
    if (s === "verified") {
        return { label: "Confirmed", short: "Confirmed", icon: "ri:verified-badge-line", cls: "bg-success-subtle text-success",
            hint: "Confirmed by Safaricom, the bank or a manager." };
    }
    if (s === "flagged") {
        return { label: "Flagged", short: "Flagged", icon: "ri:spam-2-line", cls: "bg-danger-subtle text-danger",
            hint: "Checked and doesn't match. It no longer counts as paid." };
    }
    return null; // not_required: cash, credit, loyalty
}

/**
 * Cash on a sale is checked with its shift's drawer count (order.cash_reconciliation).
 * null when the sale took no cash.
 */
export function cashCheckMeta(rec) {
    if (!rec || !rec.status) return null;
    const shift = rec.shift_number ? ` · ${rec.shift_number}` : "";
    if (rec.status === "balanced") {
        return { label: "Cash balanced", icon: "ri:scales-3-line", cls: "bg-success-subtle text-success",
            hint: `The drawer matched when the shift was closed${shift}.` };
    }
    if (rec.status === "short") {
        return { label: `Cash short ${formatKES(Math.abs(rec.variance || 0))}`, icon: "ri:scales-3-line", cls: "bg-danger-subtle text-danger",
            hint: `The drawer was short when the shift was closed${shift}.` };
    }
    if (rec.status === "over") {
        return { label: `Cash over ${formatKES(Math.abs(rec.variance || 0))}`, icon: "ri:scales-3-line", cls: "bg-warning-subtle text-warning",
            hint: `The drawer had more than expected when the shift was closed${shift}.` };
    }
    return { label: "Cash · checked at close", icon: "ri:safe-2-line", cls: "bg-light text-muted border",
        hint: `Cash is checked when the shift is closed and the drawer is counted${shift}.` };
}

/** A payment can be confirmed or flagged by hand only if it needs confirming */
export function canBeVerified(payment) {
    const s = String(payment?.verification_status || "").toLowerCase();
    return s === "unverified" || s === "flagged" || s === "verified";
}

/** Filter values that are verification, not payment status (sent as verification_status) */
export const VERIFICATION_FILTERS = ["pending_verification", "verified", "flagged"];
