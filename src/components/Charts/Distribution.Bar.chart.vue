<script setup>
// ---------------------------------------------------------------
// DistributionBarChart — reusable Highcharts horizontal bar chart
// showing distribution across Top 5 items + Others (e.g. Top services
// earned by a staff member). Flat clean styling, ResizeObserver reflow,
// and black-titled tooltips matching PaySol flat-card UI.
// ---------------------------------------------------------------
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import Highcharts from 'highcharts'

const props = defineProps({
    items: { type: Array, default: () => [] },
    valueLabel: { type: String, default: 'Commission' },
    unitPrefix: { type: String, default: 'KES ' },
    primaryColor: { type: String, default: '#1976f3' },
    othersColor: { type: String, default: '#94a3b8' },
    minHeight: { type: Number, default: 150 },
})

const chartEl = ref(null)
let chart = null
let resizer = null

const chartHeight = computed(() => Math.max(props.minHeight, (props.items?.length || 1) * 42 + 48))

function formatMoney(val) {
    const num = Number(val || 0)
    return `${props.unitPrefix}${num.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function formatAxisMoney(val) {
    const num = Number(val || 0)
    if (num >= 1000) return `${props.unitPrefix}${(num / 1000).toFixed(num % 1000 === 0 ? 0 : 1)}k`
    return `${props.unitPrefix}${Math.round(num).toLocaleString('en-KE')}`
}

function buildConfig() {
    const rows = props.items || []
    const categories = rows.map((r) => r.label)
    const seriesData = rows.map((r) => ({
        y: Number(r.value || 0),
        color: r.isOthers ? props.othersColor : props.primaryColor,
        custom: {
            sharePct: Number(r.sharePct ?? 0),
            jobsCount: Number(r.jobsCount ?? 0),
            salesValue: Number(r.salesValue ?? 0),
            servicesCount: Number(r.servicesCount ?? 0),
            isOthers: Boolean(r.isOthers),
        },
    }))

    return {
        chart: {
            type: 'bar',
            height: chartHeight.value,
            backgroundColor: 'transparent',
            spacing: [8, 28, 8, 4],
            style: { fontFamily: 'inherit' },
            animation: { duration: 350 },
        },
        title: { text: null },
        credits: { enabled: false },
        legend: { enabled: false },
        xAxis: {
            categories,
            lineWidth: 0,
            tickLength: 0,
            labels: {
                style: {
                    color: '#1e293b',
                    fontSize: '12px',
                    fontWeight: '600',
                },
            },
        },
        yAxis: {
            min: 0,
            maxPadding: 0.18,
            endOnTick: true,
            tickPixelInterval: 85,
            title: { text: null },
            gridLineColor: '#eef0f4',
            gridLineDashStyle: 'Dash',
            labels: {
                overflow: 'allow',
                style: { color: '#64748b', fontSize: '11px' },
                formatter() {
                    return formatAxisMoney(this.value)
                },
            },
        },
        tooltip: {
            useHTML: true,
            backgroundColor: '#ffffff',
            borderColor: '#cbd5e1',
            borderRadius: 8,
            shadow: false,
            padding: 10,
            formatter() {
                const c = this.point.custom || {}
                const qtyLine = c.isOthers && c.servicesCount
                    ? `${c.servicesCount} other services · ${c.jobsCount} ${c.jobsCount === 1 ? 'job' : 'jobs'}`
                    : `${c.jobsCount} ${c.jobsCount === 1 ? 'job' : 'jobs'} · ${formatMoney(c.salesValue)} sales`
                return `
                    <div style="font-size:12px;font-weight:700;color:#000000;margin-bottom:3px">${this.key}</div>
                    <div style="font-size:12px;color:#1976f3;font-weight:700">${formatMoney(this.y)} <span style="color:#64748b;font-weight:500">(${c.sharePct.toFixed(1)}%)</span></div>
                    <div style="font-size:11px;color:#475569;margin-top:2px">${qtyLine}</div>
                `
            },
        },
        plotOptions: {
            bar: {
                borderRadius: 4,
                borderWidth: 0,
                maxPointWidth: 26,
                dataLabels: {
                    enabled: true,
                    style: {
                        color: '#0f172a',
                        fontSize: '11.5px',
                        fontWeight: '600',
                        textOutline: 'none',
                    },
                    formatter() {
                        const pct = Number(this.point.custom?.sharePct ?? 0)
                        return `${formatMoney(this.y)} (${Math.round(pct)}%)`
                    },
                },
            },
            series: {
                states: {
                    inactive: { opacity: 1 },
                },
            },
        },
        series: [
            {
                name: props.valueLabel,
                data: seriesData,
            },
        ],
    }
}

function renderChart() {
    if (!chartEl.value) return
    if (chart) {
        chart.destroy()
        chart = null
    }
    chart = Highcharts.chart(chartEl.value, buildConfig())
}

onMounted(() => {
    renderChart()
    resizer = new ResizeObserver(() => chart?.reflow())
    if (chartEl.value) resizer.observe(chartEl.value)
})

watch(() => [props.items, props.primaryColor, props.othersColor], renderChart, { deep: true })

onBeforeUnmount(() => {
    resizer?.disconnect()
    chart?.destroy()
    chart = null
})
</script>

<template>
    <div
        ref="chartEl"
        class="w-100"
        :style="{ minHeight: `${chartHeight}px` }"
        role="img"
        :aria-label="`${valueLabel} distribution bar chart`"
    ></div>
</template>
