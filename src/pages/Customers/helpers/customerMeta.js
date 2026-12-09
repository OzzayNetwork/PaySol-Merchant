// ---------------------------------------------------------------
// Customer display helpers — risk tiers, loyalty tiers, initials and
// order-status chips. Shared by the Customers list and details drawer
// so labels and tones stay identical across the two surfaces.
// ---------------------------------------------------------------

// Effective risk tiers the backend returns (Customer::getEffectiveRiskTier).
export const RISK_TIERS = {
    new: { label: 'New', tone: '#64748b', icon: 'ri:user-add-fill' },
    reliable: { label: 'Reliable', tone: '#2164f3', icon: 'ri:shield-check-fill' },
    trusted: { label: 'Trusted', tone: '#10b981', icon: 'ri:verified-badge-fill' },
    watch: { label: 'Watch', tone: '#f59e0b', icon: 'ri:error-warning-fill' },
    risky: { label: 'Risky', tone: '#ef4444', icon: 'ri:alarm-warning-fill' },
    blocked: { label: 'Blocked', tone: '#ef4444', icon: 'ri:forbid-fill' },
}

export function riskTierMeta(tier) {
    const key = String(tier || 'new').toLowerCase()
    return RISK_TIERS[key] || { label: titleCase(key), tone: '#64748b', icon: 'ri:user-fill' }
}

// Loyalty ladder. The backend stores loyalty_points + loyalty_tier but has no
// points→tier thresholds yet, so the classification and the "next tier" rungs are
// defined here (single source of truth). Derive the tier from points so the tag
// and the progress bar always agree. When the backend formalizes thresholds,
// change only this array / loyaltyStanding().
export const LOYALTY_LADDER = [
    { key: 'bronze', label: 'Bronze', min: 0, tone: '#b45309', icon: 'ri:medal-fill' },
    { key: 'silver', label: 'Silver', min: 500, tone: '#94a3b8', icon: 'ri:medal-2-fill' },
    { key: 'gold', label: 'Gold', min: 2000, tone: '#d4a017', icon: 'ri:vip-crown-2-fill' },
    { key: 'platinum', label: 'Platinum', min: 5000, tone: '#0ea5e9', icon: 'ri:vip-diamond-fill' },
]

/**
 * Where a customer sits on the loyalty ladder, with progress toward the next rung.
 * @returns { points, tier, next|null, isMax, pct (0-100), toNext }
 */
export function loyaltyStanding(points) {
    const pts = Math.max(0, Number(points || 0))
    let idx = 0
    for (let i = 0; i < LOYALTY_LADDER.length; i++) {
        if (pts >= LOYALTY_LADDER[i].min) idx = i
    }
    const tier = LOYALTY_LADDER[idx]
    const next = LOYALTY_LADDER[idx + 1] || null
    if (!next) {
        return { points: pts, tier, next: null, isMax: true, pct: 100, toNext: 0 }
    }
    const span = next.min - tier.min
    const into = pts - tier.min
    const pct = span > 0 ? Math.min(100, Math.max(0, Math.round((into / span) * 100))) : 0
    return { points: pts, tier, next, isMax: false, pct, toNext: Math.max(0, next.min - pts) }
}

export function initialsOf(name) {
    if (!name) return '?'
    const parts = String(name).trim().split(/\s+/).filter(Boolean)
    if (!parts.length) return '?'
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function customerTypeMeta(type) {
    return type === 'business'
        ? { label: 'Business', icon: 'ri:building-2-fill' }
        : { label: 'Individual', icon: 'ri:user-3-fill' }
}

// Sale / order status chips (mirrors receipts list conventions).
export function orderStatusMeta(status) {
    const map = {
        completed: { label: 'Completed', cls: 'bg-success-subtle text-success' },
        paid: { label: 'Paid', cls: 'bg-success-subtle text-success' },
        open: { label: 'Open tab', cls: 'bg-warning-subtle text-warning' },
        partial: { label: 'Part-paid', cls: 'bg-warning-subtle text-warning' },
        pending: { label: 'Pending', cls: 'bg-warning-subtle text-warning' },
        unpaid: { label: 'Unpaid', cls: 'bg-danger-subtle text-danger' },
        voided: { label: 'Voided', cls: 'bg-danger-subtle text-danger' },
        cancelled: { label: 'Cancelled', cls: 'bg-danger-subtle text-danger' },
        refunded: { label: 'Refunded', cls: 'bg-light text-muted' },
    }
    const key = String(status || '').toLowerCase()
    return map[key] || { label: titleCase(key) || '—', cls: 'bg-light text-dark' }
}

// ---- Profile fields added 8 Dec 2026 ----

// Optional; null = not asked
export const GENDERS = [
    { value: 'male', label: 'Male', icon: 'ri:men-line' },
    { value: 'female', label: 'Female', icon: 'ri:women-line' },
    { value: 'prefer_not_to_say', label: 'Prefer not to say', icon: 'ri:question-line' },
]
export function genderLabel(g) {
    return GENDERS.find((x) => x.value === g)?.label || 'Not given'
}

// Sectors an SME's corporate customers usually come from
export const INDUSTRIES = [
    'Hospitality & events', 'Retail & wholesale', 'NGO / non-profit', 'School / education',
    'Government / county', 'Healthcare', 'Construction & real estate', 'Transport & logistics',
    'Manufacturing', 'Agriculture', 'Finance & insurance', 'Tech & media', 'Religious organisation', 'Other',
]

// null = pay on receipt
export const PAYMENT_TERMS = [
    { value: null, label: 'On receipt' },
    { value: 7, label: 'Within 7 days' },
    { value: 14, label: 'Within 14 days' },
    { value: 30, label: 'Within 30 days' },
    { value: 60, label: 'Within 60 days' },
    { value: 90, label: 'Within 90 days' },
]
export function paymentTermsLabel(days) {
    if (days === null || days === undefined || days === '') return 'On receipt'
    return PAYMENT_TERMS.find((t) => t.value === Number(days))?.label || `Within ${days} days`
}

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// "14 March" / "Today 🎉" for a stored month + day
export function birthdayLabel(month, day) {
    if (!month || !day) return ''
    const now = new Date()
    if (now.getMonth() + 1 === Number(month) && now.getDate() === Number(day)) return 'Today 🎉'
    return `${day} ${MONTHS[month - 1]}`
}

function titleCase(s) {
    if (!s) return ''
    return String(s).replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}
