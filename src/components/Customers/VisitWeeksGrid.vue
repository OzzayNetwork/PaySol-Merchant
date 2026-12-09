<template>
    <!--
        Visits grid (9 Dec 2026, canvas "Quotations: Customer tab"): GitHub's contribution grid,
        but one square per WEEK instead of per day, so a weekly regular fills it instead of
        leaving six empty days in seven. Columns are months, rows are the weeks of the month
        (a week belongs to the month its Monday falls in). Shade = paid visits that week, one
        hue light → dark; grey = no visit; the current week is outlined.
        Data: `customer.streak.weeks` from the API (52 weeks, oldest first: start, visits, spend).
    -->
    <div class="vwg">
        <!-- Title and summary centred above the grid -->
        <div class="text-center mb-3">
            <!-- Leave title empty when the host already names the grid (the quotation tab's switch row) -->
            <div v-if="title" class="fw-semibold font-size-13 text-dark">{{ title }}</div>
            <div class="text-muted font-size-12" :class="{ 'mt-1': title }">{{ summary }}</div>
        </div>

        <div class="vwg-scroll" @mouseleave="tip = null">
            <div class="vwg-x">
            <div class="vwg-grid" :style="{ gridTemplateColumns: `28px repeat(${months.length}, var(--vwg-cell))` }" role="img" :aria-label="ariaLabel">
                <!-- Month labels across the top -->
                <span></span>
                <span v-for="m in months" :key="'h' + m.key" class="vwg-month">{{ m.label }}</span>

                <!-- One row per week of the month -->
                <template v-for="r in 5" :key="'r' + r">
                    <span class="vwg-row">{{ r % 2 ? `W${r}` : '' }}</span>
                    <span
                        v-for="m in months"
                        :key="m.key + '-' + r"
                        class="vwg-cell"
                        :class="cellClass(m.rows[r - 1])"
                        :style="m.rows[r - 1] ? { backgroundColor: shade(m.rows[r - 1].visits) } : null"
                        @mouseenter="(e) => showTip(e, m.rows[r - 1])"
                    ></span>
                </template>
            </div>
            </div>

            <!-- Hover: the week, its visits and what they spent -->
            <div v-if="tip" class="vwg-tip" :style="{ left: tip.x + 'px', top: tip.y + 'px' }">
                <div class="vwg-tip-title">{{ tip.title }}</div>
                <div class="vwg-tip-row"><span class="vwg-sw" :style="{ backgroundColor: tip.color }"></span>{{ tip.line }}</div>
            </div>
        </div>

        <!-- Key at the bottom, centred, GitHub style -->
        <div class="vwg-key d-flex align-items-center justify-content-center gap-1 font-size-11 text-muted">
            <span class="me-1">No visit</span>
            <span v-for="(c, i) in RAMP" :key="i" class="vwg-legend" :style="{ backgroundColor: c }"></span>
            <span class="ms-1">4+ visits</span>
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
    /** 52 weeks oldest first: { start: 'Y-m-d' (Monday), visits, spend } */
    weeks: { type: Array, default: () => [] },
    /** The streak object, for the summary line (current, longest) */
    streak: { type: Object, default: null },
    title: { type: String, default: 'Visits, last 12 months' },
})

// Empty, then 1, 2, 3, 4+ visits: one hue (PaySol primary), light → dark
const RAMP = ['#eef2f7', '#c6d8fd', '#8fb1f9', '#4f86f5', '#2164f3']
function shade(visits) {
    return RAMP[Math.min(4, Math.max(0, Number(visits) || 0))]
}

// Monday of this week (local), to outline the current square
const thisWeek = (() => {
    const d = new Date()
    const day = (d.getDay() + 6) % 7
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - day)
    return ymd(d)
})()
function ymd(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Group the weeks into month columns; a week's row = which week of the month its Monday is
const months = computed(() => {
    const out = []
    const byKey = {}
    for (const w of props.weeks || []) {
        const [y, mo, d] = String(w.start).split('-').map(Number)
        if (!y) continue
        const key = `${y}-${mo}`
        if (!byKey[key]) {
            byKey[key] = {
                key,
                label: new Date(y, mo - 1, 1).toLocaleDateString('en-GB', { month: 'short' }),
                rows: [null, null, null, null, null],
            }
            out.push(byKey[key])
        }
        byKey[key].rows[Math.min(4, Math.ceil(d / 7) - 1)] = w
    }
    return out
})

const totals = computed(() => {
    const ws = props.weeks || []
    return {
        weeks: ws.length,
        active: ws.filter((w) => Number(w.visits) > 0).length,
        visits: ws.reduce((t, w) => t + (Number(w.visits) || 0), 0),
    }
})
// "31 of 52 weeks · best streak 9"
const summary = computed(() => {
    const t = totals.value
    const best = Number(props.streak?.longest || 0)
    const unit = props.streak?.period === 'month' ? 'months' : 'weeks'
    return [`${t.active} of ${t.weeks} weeks`, best ? `best streak ${best} ${unit}` : ''].filter(Boolean).join(' · ')
})
const ariaLabel = computed(() => `Came in ${totals.value.active} of the last ${totals.value.weeks} weeks, ${totals.value.visits} visits in all.`)

function cellClass(w) {
    if (!w) return 'is-blank'
    return { 'is-now': w.start === thisWeek }
}

function weekLabel(start) {
    const [y, m, d] = String(start).split('-').map(Number)
    return `Week of ${new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
}
const kes = (v) => `KES ${Math.round(Number(v) || 0).toLocaleString('en-KE')}`

// Hover text: title on top, one line with the figures (the app's short-tooltip rule)
const tip = ref(null)
function showTip(e, w) {
    if (!w) {
        tip.value = null
        return
    }
    const host = e.currentTarget.closest('.vwg-scroll').getBoundingClientRect()
    const r = e.currentTarget.getBoundingClientRect()
    const n = Number(w.visits) || 0
    tip.value = {
        x: r.left - host.left + r.width / 2,
        y: r.top - host.top,
        title: weekLabel(w.start) + (w.start === thisWeek ? ' (this week)' : ''),
        line: n ? `${n} ${n === 1 ? 'visit' : 'visits'} · ${kes(w.spend)}` : 'No visit',
        color: shade(n),
    }
}
</script>

<style scoped>
.vwg {
    --vwg-cell: 22px;
}
/* The tooltip sits outside the scrolling box so it isn't clipped above the first row */
.vwg-scroll {
    position: relative;
}
.vwg-x {
    overflow-x: auto;
    text-align: center;
}
/* Centred: the right padding balances the W1/W3/W5 label column so the squares sit in the middle */
.vwg-grid {
    display: inline-grid;
    padding-right: 28px;
    text-align: left;
    grid-auto-rows: var(--vwg-cell);
    gap: 5px;
    align-items: center;
}
.vwg-month {
    font-size: 11px;
    color: #74788d;
    text-align: center;
}
.vwg-row {
    font-size: 10px;
    color: #74788d;
}
.vwg-cell {
    width: var(--vwg-cell);
    height: var(--vwg-cell);
    border-radius: 5px;
    outline: 1px solid rgba(27, 31, 36, 0.06);
    outline-offset: -1px;
}
.vwg-cell.is-blank {
    outline: 0;
    background: transparent;
}
/* The current week: outlined, so an empty square reads as "not yet" rather than "missed" */
.vwg-cell.is-now {
    outline: 2px solid #2164f3;
    outline-offset: 1px;
}
.vwg-key {
    margin-top: 14px;
    padding-top: 12px;
    border-top: 1px solid #eef2f7;
}
.vwg-legend {
    width: 12px;
    height: 12px;
    border-radius: 3px;
    display: inline-block;
}
.vwg-tip {
    position: absolute;
    transform: translate(-50%, calc(-100% - 8px));
    background: #fff;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 6px 10px;
    font-size: 12px;
    white-space: nowrap;
    pointer-events: none;
    z-index: 2;
}
.vwg-tip-title {
    font-size: 11px;
    color: #74788d;
}
.vwg-tip-row {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
    color: #212529;
}
.vwg-sw {
    width: 10px;
    height: 10px;
    border-radius: 3px;
    display: inline-block;
}
@media (min-width: 576px) {
    .vwg {
        --vwg-cell: 26px;
    }
}
</style>
