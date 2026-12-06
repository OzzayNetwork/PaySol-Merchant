// src/utils/trendSeries.js
// Builds Daily (<= 62d) or Weekly (> 62d) time-series points from
// sparse Nairobi YYYY-MM-DD summary buckets for TrendCompareChart.
import {
    subDays,
    addDays,
    startOfWeek,
    format,
    parseISO,
    differenceInCalendarDays,
    isValid,
} from 'date-fns'

export function formatShortKesAxis(n) {
    const v = Number(n || 0)
    if (v >= 1000000) return `${(v / 1000000).toFixed(1).replace(/\.0$/, '')}M`
    if (v >= 1000) return `${(v / 1000).toFixed(1).replace(/\.0$/, '')}k`
    return String(Math.round(v))
}

export function formatCompactKes(n) {
    return formatShortKesAxis(n)
}

export function resolveTrendBounds({ daily = [], from = null, to = null } = {}) {
    const parseDate = (v) => {
        if (!v) return null
        if (v instanceof Date) return isValid(v) ? v : null
        const dt = parseISO(String(v))
        return isValid(dt) ? dt : null
    }

    let fromDt = parseDate(from)
    let toDt = parseDate(to)
    if (!fromDt || !toDt) {
        const sorted = (daily || []).map((d) => d?.date).filter(Boolean).sort()
        toDt = toDt || (sorted.length ? parseDate(sorted[sorted.length - 1]) : new Date())
        fromDt = fromDt || (sorted.length ? parseDate(sorted[0]) : subDays(toDt, 29))
    }
    if (fromDt > toDt) fromDt = toDt
    const spanDays = Math.max(1, differenceInCalendarDays(toDt, fromDt) + 1)
    return { fromDt, toDt, spanDays }
}

export function buildTrendSeries({
    daily = [],
    from = null,
    to = null,
    field,
    weekStartsOn = 1,
    weeklyThreshold = 62,
}) {
    const { fromDt, toDt, spanDays } = resolveTrendBounds({ daily, from, to })
    const weekly = spanDays > weeklyThreshold
    const byDate = new Map()
    for (const d of daily || []) {
        if (d?.date) byDate.set(d.date, d)
    }

    const sameYear = fromDt.getFullYear() === toDt.getFullYear()
    const fromTxt = format(fromDt, sameYear ? 'd MMM' : 'd MMM yyyy')
    const toTxt = format(toDt, 'd MMM yyyy')
    const rangeLabel = fromTxt === format(toDt, 'd MMM') && sameYear ? toTxt : `${fromTxt} – ${toTxt}`

    if (!weekly) {
        const points = []
        for (let i = 0; i < spanDays; i++) {
            const dt = addDays(fromDt, i)
            const entry = byDate.get(format(dt, 'yyyy-MM-dd'))
            points.push({
                label: spanDays === 1 ? format(dt, 'EEE, d MMM') : format(dt, 'd MMM'),
                value: Number(entry?.[field] || 0),
                previous: null,
            })
        }
        return { points, weekly: false, bucketLabel: 'Daily', rangeLabel }
    }

    const weeks = new Map()
    for (let i = 0; i < spanDays; i++) {
        const dt = addDays(fromDt, i)
        const wkStart = startOfWeek(dt, { weekStartsOn })
        const wkKey = format(wkStart, 'yyyy-MM-dd')
        if (!weeks.has(wkKey)) {
            weeks.set(wkKey, { label: format(wkStart, 'd MMM'), value: 0 })
        }
        const entry = byDate.get(format(dt, 'yyyy-MM-dd'))
        if (entry) {
            weeks.get(wkKey).value += Number(entry[field] || 0)
        }
    }

    const points = Array.from(weeks.values()).map((w) => ({
        label: w.label,
        value: Math.round(w.value * 100) / 100,
        previous: null,
    }))
    return { points, weekly: true, bucketLabel: 'Weekly', rangeLabel }
}
