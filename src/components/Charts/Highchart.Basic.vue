<script setup>
// ---------------------------------------------------------------
// HighchartBasic (8 Dec 2026) — any Highcharts chart from an options
// object, with the app's quiet defaults (no credits, inherit font,
// transparent background, soft tooltip). Built for the Customers
// Insights tab; usable anywhere a one-off chart is needed.
//
// Created once; new options are applied with chart.update (animated),
// so switching a range glides instead of flashing. Follows its
// container's width (ResizeObserver).
//
// options: a Highcharts options object (chart.type, series, xAxis…)
// No API calls.
// ---------------------------------------------------------------
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import Highcharts from 'highcharts'
// Polar / radial charts (the Customers birthday wheel). v12 modules register themselves on import.
import 'highcharts/highcharts-more'
// Heatmaps (the Customers "do new customers come back?" grid)
import 'highcharts/modules/heatmap'

const props = defineProps({
    options: { type: Object, required: true },
    height: { type: Number, default: 260 },
    label: { type: String, default: 'Chart' },
})

const el = ref(null)
let chart = null
let resizer = null

// App-wide look; page options override any of it
const BASE = {
    chart: { backgroundColor: 'transparent', style: { fontFamily: 'inherit' }, spacing: [10, 4, 6, 0] },
    title: { text: null },
    credits: { enabled: false },
    legend: { itemStyle: { fontSize: '12px', fontWeight: '500', color: '#495057' }, symbolRadius: 2 },
    tooltip: {
        useHTML: true,
        backgroundColor: '#ffffff',
        borderColor: '#e3e7ee',
        borderRadius: 6,
        shadow: { color: 'rgba(15,34,58,.08)', offsetX: 0, offsetY: 4, width: 12 },
        padding: 10,
        style: { fontSize: '12px' },
    },
    xAxis: { lineColor: '#eef0f4', tickLength: 0, labels: { style: { color: '#74788d', fontSize: '11px' } } },
    yAxis: { title: { text: null }, gridLineColor: '#eef0f4', gridLineDashStyle: 'Dash', labels: { style: { color: '#74788d', fontSize: '11px' } } },
    plotOptions: { series: { animation: { duration: 600 }, states: { inactive: { opacity: 0.6 } } } },
}

function merged() {
    const o = Highcharts.merge(BASE, props.options)
    o.chart = { ...o.chart, height: props.height }
    return o
}

onMounted(() => {
    chart = Highcharts.chart(el.value, merged())
    resizer = new ResizeObserver(() => chart?.reflow())
    resizer.observe(el.value)
})

// New data or range: update in place (oneToOne so series are replaced, not merged)
watch(() => [props.options, props.height], () => {
    if (chart) chart.update(merged(), true, true, { duration: 450 })
}, { deep: true })

onBeforeUnmount(() => {
    resizer?.disconnect()
    chart?.destroy()
    chart = null
})
</script>

<template>
    <div ref="el" class="w-100" :style="{ height: `${height}px` }" role="img" :aria-label="label"></div>
</template>
