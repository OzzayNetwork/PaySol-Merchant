import { formatKES } from "@/utils/currency";

/**
 * Formats integer or fractional counts compactly (e.g. 1,250 or 3.5).
 */
export function formatQtyCompact(val) {
    const n = Number(val || 0);
    if (Number.isInteger(n)) return n.toLocaleString("en-KE");
    return n.toLocaleString("en-KE", { maximumFractionDigits: 2 });
}

/**
 * Computes PaySol KPI stat-card comparison badge payload against `previous_period`.
 *
 * Returns null when `prevMeta` is missing (e.g. "All time" with no date bounds).
 */
export function buildPeriodDelta(currentVal, prevVal, prevMeta, { type = "count", invertTone = false, titleNote = "" } = {}) {
    if (!prevMeta) return null;

    const cur = Number(currentVal || 0);
    const old = Number(prevVal || 0);
    const diff = cur - old;
    const absDiff = Math.abs(diff);

    let pctLabel = "0%";
    if (old > 0) {
        const pct = Math.round((diff / old) * 100);
        pctLabel = `${pct > 0 ? "+" : ""}${pct}%`;
    } else if (cur > 0) {
        pctLabel = "New";
    }

    const sign = diff > 0 ? "+" : diff < 0 ? "−" : "";
    const formattedAbs = type === "money"
        ? `KES ${absDiff.toLocaleString("en-KE", { maximumFractionDigits: 0 })}`
        : formatQtyCompact(absDiff);
    const diffLabel = diff === 0
        ? "vs prev"
        : `${sign}${formattedAbs} vs prev`;

    let badgeClass = "bg-light text-muted border";
    let icon = "ri:subtract-line";
    if (diff > 0) {
        icon = "ri:arrow-up-line";
        badgeClass = invertTone
            ? "bg-danger-subtle text-danger"
            : "bg-success-subtle text-success";
    } else if (diff < 0) {
        icon = "ri:arrow-down-line";
        badgeClass = invertTone
            ? "bg-success-subtle text-success"
            : "bg-danger-subtle text-danger";
    }

    const prevFormatted = type === "money" ? formatKES(old) : formatQtyCompact(old);
    const baseTitle = `Previous ${prevMeta.days}d (${prevMeta.date_from} to ${prevMeta.date_to}): ${prevFormatted}`;
    const title = titleNote ? `${baseTitle} (${titleNote})` : baseTitle;

    return { pctLabel, diffLabel, badgeClass, icon, title };
}
