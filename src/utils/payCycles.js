// src/utils/payCycles.js
// Resolves work-week start days and commission pay cycles (`weekly`,
// `biweekly`, `monthly`) from the business's saved schedule settings.
import {
    startOfWeek,
    endOfWeek,
    subWeeks,
    addDays,
    startOfMonth,
    endOfMonth,
    subMonths,
    differenceInCalendarDays,
    format,
} from 'date-fns'

export const WEEK_START_OPTIONS = [
    { value: 'monday', label: 'Monday (Mon – Sun)', dateFnsIndex: 1, short: 'Mon – Sun' },
    { value: 'sunday', label: 'Sunday (Sun – Sat)', dateFnsIndex: 0, short: 'Sun – Sat' },
    { value: 'saturday', label: 'Saturday (Sat – Fri)', dateFnsIndex: 6, short: 'Sat – Fri' },
]

export const PAY_CYCLE_OPTIONS = [
    { value: 'weekly', label: 'Weekly', desc: 'Paid once every week on your chosen work-week schedule' },
    { value: 'biweekly', label: 'Bi-weekly (Every 2 weeks)', desc: 'Paid every 14 days aligned to your work week' },
    { value: 'monthly', label: 'Monthly', desc: 'Paid once a month (calendar month or custom cutoff day)' },
]

const WEEK_INDEX_MAP = {
    sunday: 0,
    monday: 1,
    saturday: 6,
}

export const DEFAULT_SCHEDULE = Object.freeze({
    week_starts_on: 'monday',
    pay_cycle: 'weekly',
    cutoff_day: 'last',
    biweekly_anchor: null,
})

export function normalizeSchedule(raw = null) {
    const src = raw && typeof raw === 'object' ? raw : {}
    const weekStart = ['monday', 'sunday', 'saturday'].includes(src.week_starts_on)
        ? src.week_starts_on
        : 'monday'
    const payCycle = ['weekly', 'biweekly', 'monthly'].includes(src.pay_cycle)
        ? src.pay_cycle
        : 'weekly'
    const cutoffNum = Number(src.cutoff_day)
    const cutoffDay = src.cutoff_day !== 'last' && Number.isInteger(cutoffNum) && cutoffNum >= 1 && cutoffNum <= 28
        ? String(cutoffNum)
        : 'last'
    const anchor = typeof src.biweekly_anchor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(src.biweekly_anchor)
        ? src.biweekly_anchor
        : null

    return {
        week_starts_on: weekStart,
        pay_cycle: payCycle,
        cutoff_day: cutoffDay,
        biweekly_anchor: anchor,
    }
}

export function resolveWeekStartsOn(schedule) {
    const normalized = normalizeSchedule(schedule)
    return WEEK_INDEX_MAP[normalized.week_starts_on] ?? 1
}

export function describeSchedule(schedule) {
    const norm = normalizeSchedule(schedule)
    const weekMeta = WEEK_START_OPTIONS.find((w) => w.value === norm.week_starts_on) || WEEK_START_OPTIONS[0]
    if (norm.pay_cycle === 'monthly') {
        if (norm.cutoff_day === 'last') return 'Monthly · 1st – End of month'
        return `Monthly · ${norm.cutoff_day}th cutoff`
    }
    if (norm.pay_cycle === 'biweekly') {
        return `Bi-weekly · ${weekMeta.short}`
    }
    return `Weekly · ${weekMeta.short}`
}

function clampDayInMonth(year, monthIndex, targetDay) {
    const lastDay = endOfMonth(new Date(year, monthIndex, 1)).getDate()
    return new Date(year, monthIndex, Math.min(targetDay, lastDay))
}

function getMonthlyCycleWindows(cutoffDay, now) {
    if (cutoffDay === 'last') {
        const currentStart = startOfMonth(now)
        const prevAnchor = subMonths(now, 1)
        const prevStart = startOfMonth(prevAnchor)
        const prevEnd = endOfMonth(prevAnchor)
        return {
            current: { from: currentStart, to: now },
            previous: { from: prevStart, to: prevEnd },
        }
    }

    const cutoff = Math.max(1, Math.min(28, Number(cutoffDay) || 1))
    const todayDay = now.getDate()
    const year = now.getFullYear()
    const month = now.getMonth()

    let currentStart
    if (todayDay >= cutoff) {
        currentStart = clampDayInMonth(year, month, cutoff)
    } else {
        const mPrev = subMonths(new Date(year, month, 1), 1)
        currentStart = clampDayInMonth(mPrev.getFullYear(), mPrev.getMonth(), cutoff)
    }

    const prevEnd = addDays(currentStart, -1)
    const prevMonthRef = subMonths(currentStart, 1)
    const prevStart = clampDayInMonth(prevMonthRef.getFullYear(), prevMonthRef.getMonth(), cutoff)

    return {
        current: { from: currentStart, to: now },
        previous: { from: prevStart, to: prevEnd },
    }
}

function getBiweeklyCycleWindows(weekStartsOn, anchorStr, now) {
    const thisWeekStart = startOfWeek(now, { weekStartsOn })
    let anchorWeekStart = new Date(2026, 0, 5) // deterministic reference week
    if (anchorStr) {
        const parsed = new Date(`${anchorStr}T00:00:00`)
        if (!Number.isNaN(parsed.getTime())) {
            anchorWeekStart = parsed
        }
    }
    const alignedAnchor = startOfWeek(anchorWeekStart, { weekStartsOn })
    const diffDays = differenceInCalendarDays(thisWeekStart, alignedAnchor)
    const diffWeeks = Math.floor(diffDays / 7)
    const mod = ((diffWeeks % 2) + 2) % 2
    const currentStart = mod === 0 ? thisWeekStart : subWeeks(thisWeekStart, 1)
    const prevStart = addDays(currentStart, -14)
    const prevEnd = addDays(currentStart, -1)

    return {
        current: { from: currentStart, to: now },
        previous: { from: prevStart, to: prevEnd },
    }
}

export function getWeekWindows(weekStartsOn = 1, now = new Date()) {
    const currentFrom = startOfWeek(now, { weekStartsOn })
    const prevWeekRef = subWeeks(now, 1)
    return {
        thisWeek: { from: currentFrom, to: now },
        lastWeek: {
            from: startOfWeek(prevWeekRef, { weekStartsOn }),
            to: endOfWeek(prevWeekRef, { weekStartsOn }),
        },
    }
}

/**
 * Returns `current` and `previous` pay-cycle windows + UI labels for Commissions screens.
 */
export function getPayCycleRanges(schedule, now = new Date()) {
    const norm = normalizeSchedule(schedule)
    const weekStartsOn = resolveWeekStartsOn(norm)

    let windows
    let currentLabel
    let previousLabel
    let currentPresetLabel
    let previousPresetLabel

    if (norm.pay_cycle === 'monthly') {
        windows = getMonthlyCycleWindows(norm.cutoff_day, now)
        currentLabel = 'This month'
        previousLabel = 'Last month'
        currentPresetLabel = norm.cutoff_day === 'last'
            ? 'This pay month'
            : `This pay cycle (from ${format(windows.current.from, 'd MMM')})`
        previousPresetLabel = norm.cutoff_day === 'last'
            ? 'Last pay month'
            : `Last cycle (${format(windows.previous.from, 'd MMM')} – ${format(windows.previous.to, 'd MMM')})`
    } else if (norm.pay_cycle === 'biweekly') {
        windows = getBiweeklyCycleWindows(weekStartsOn, norm.biweekly_anchor, now)
        currentLabel = 'This 2-week cycle'
        previousLabel = 'Last 2-week cycle'
        currentPresetLabel = `This 2-week cycle (from ${format(windows.current.from, 'd MMM')})`
        previousPresetLabel = `Last 2-week cycle (${format(windows.previous.from, 'd MMM')} – ${format(windows.previous.to, 'd MMM')})`
    } else {
        const wk = getWeekWindows(weekStartsOn, now)
        windows = { current: wk.thisWeek, previous: wk.lastWeek }
        currentLabel = 'This week'
        previousLabel = 'Last week'
        currentPresetLabel = `This week (${format(windows.current.from, 'EEE')} – Today)`
        previousPresetLabel = `Last week (${format(windows.previous.from, 'd MMM')} – ${format(windows.previous.to, 'd MMM')})`
    }

    return {
        schedule: norm,
        weekStartsOn,
        current: {
            ...windows.current,
            label: currentLabel,
            presetLabel: currentPresetLabel,
            shortRange: `${format(windows.current.from, 'd MMM')} – ${format(windows.current.to, 'd MMM')}`,
        },
        previous: {
            ...windows.previous,
            label: previousLabel,
            presetLabel: previousPresetLabel,
            shortRange: `${format(windows.previous.from, 'd MMM')} – ${format(windows.previous.to, 'd MMM')}`,
        },
    }
}

export function isSameDayRange(fromA, toA, fromB, toB) {
    if (!fromA || !toA || !fromB || !toB) return false
    return (
        format(new Date(fromA), 'yyyy-MM-dd') === format(new Date(fromB), 'yyyy-MM-dd') &&
        format(new Date(toA), 'yyyy-MM-dd') === format(new Date(toB), 'yyyy-MM-dd')
    )
}
