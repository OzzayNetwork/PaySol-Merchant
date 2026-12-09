<!--
  BirthdayInput (8 Dec 2026)

  Month + day birthday picker in the Google-account style: outlined fields with
  floating labels, side by side, no year. The month is a searchable combobox
  ("mar", "ju", "3"); the day is typed and clamped to the month's real length
  (31 → 30 in April; 29 allowed for February).

  Usage: <BirthdayInput v-model:month="form.birth_month" v-model:day="form.birth_day" />
-->
<template>
    <div class="row g-2 bd-input">
        <!-- Month (searchable) -->
        <div class="col-7">
            <div ref="monthWrap" class="form-floating position-relative">
                <input
                    :id="`${uid}-month`"
                    v-model="monthQuery"
                    type="text"
                    class="form-control bd-month-input"
                    placeholder="Month"
                    autocomplete="off"
                    spellcheck="false"
                    role="combobox"
                    :aria-expanded="open"
                    :aria-controls="`${uid}-list`"
                    @focus="openList"
                    @click="openList"
                    @input="onMonthInput"
                    @keydown.down.prevent="move(1)"
                    @keydown.up.prevent="move(-1)"
                    @keydown.enter.prevent="chooseHighlighted"
                    @keydown.tab="onTab"
                    @keydown.esc="closeList"
                    @blur="onMonthBlur"
                >
                <label :for="`${uid}-month`">Month</label>
                <i class="mdi mdi-chevron-down bd-chevron" :class="{ 'is-open': open }"></i>
                <ul v-if="open" :id="`${uid}-list`" class="bd-list shadow-sm" role="listbox">
                    <li
                        v-for="(m, i) in filtered"
                        :key="m.n"
                        role="option"
                        :aria-selected="m.n === month"
                        class="bd-option"
                        :class="{ 'is-active': i === highlight, 'is-selected': m.n === month }"
                        @mousedown.prevent="choose(m.n)"
                        @mouseenter="highlight = i"
                    >
                        <span>{{ m.name }}</span>
                        <i v-if="m.n === month" class="mdi mdi-check"></i>
                    </li>
                    <li v-if="!filtered.length" class="bd-empty">No month matches “{{ monthQuery }}”</li>
                </ul>
            </div>
        </div>

        <!-- Day (typed, clamped to the month) -->
        <div class="col-5">
            <div class="form-floating">
                <input
                    :id="`${uid}-day`"
                    :value="dayText"
                    type="text"
                    inputmode="numeric"
                    maxlength="2"
                    class="form-control"
                    placeholder="Day"
                    autocomplete="off"
                    @input="onDayInput"
                    @blur="onDayBlur"
                >
                <label :for="`${uid}-day`">Day</label>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
    month: { type: Number, default: null },
    day: { type: Number, default: null },
})
const emit = defineEmits(['update:month', 'update:day'])

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
// 29 for February so a 29 Feb birthday can be recorded
const MONTH_DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const ALL = MONTHS.map((name, i) => ({ n: i + 1, name }))

const uid = `bd-${Math.random().toString(36).slice(2, 8)}`
const monthWrap = ref(null)
const open = ref(false)
const highlight = ref(0)
const monthQuery = ref(props.month ? MONTHS[props.month - 1] : '')
const dayText = ref(props.day ? String(props.day) : '')
// While the user types, show every month until they actually filter
const filtering = ref(false)

const maxDay = computed(() => (props.month ? MONTH_DAYS[props.month - 1] : 31))

// Months matching the query: name starts with it first, then contains it; a number matches its month
const filtered = computed(() => {
    const q = monthQuery.value.trim().toLowerCase()
    if (!filtering.value || !q) return ALL
    if (/^\d{1,2}$/.test(q)) {
        const n = Number(q)
        return n >= 1 && n <= 12 ? [ALL[n - 1]] : []
    }
    const starts = ALL.filter((m) => m.name.toLowerCase().startsWith(q))
    const contains = ALL.filter((m) => !m.name.toLowerCase().startsWith(q) && m.name.toLowerCase().includes(q))
    return [...starts, ...contains]
})

function openList() {
    if (open.value) return
    open.value = true
    filtering.value = false
    const idx = props.month ? props.month - 1 : 0
    highlight.value = idx
}
function closeList() {
    open.value = false
}
function onMonthInput() {
    open.value = true
    filtering.value = true
    highlight.value = 0
}
function move(step) {
    if (!open.value) { openList(); return }
    const n = filtered.value.length
    if (!n) return
    highlight.value = (highlight.value + step + n) % n
}
function choose(n) {
    emit('update:month', n)
    monthQuery.value = MONTHS[n - 1]
    filtering.value = false
    open.value = false
    // Keep the day valid for the new month (e.g. 31 → April becomes 30)
    if (props.day && props.day > MONTH_DAYS[n - 1]) {
        emit('update:day', MONTH_DAYS[n - 1])
        dayText.value = String(MONTH_DAYS[n - 1])
    }
}
function chooseHighlighted() {
    const m = filtered.value[highlight.value]
    if (m) choose(m.n)
}
function onTab() {
    // Tab out with a filtered list: take the top match, like Enter
    if (open.value && filtering.value && filtered.value.length) chooseHighlighted()
}
function onMonthBlur() {
    const q = monthQuery.value.trim()
    if (!q) {
        // Cleared: no birthday month (and therefore no day)
        emit('update:month', null)
        emit('update:day', null)
        dayText.value = ''
        open.value = false
        return
    }
    if (filtering.value && filtered.value.length === 1) {
        choose(filtered.value[0].n)
        return
    }
    // Anything else: put back the month that is actually selected
    monthQuery.value = props.month ? MONTHS[props.month - 1] : ''
    filtering.value = false
    open.value = false
}

function onDayInput(e) {
    let digits = String(e.target.value || '').replace(/\D/g, '').slice(0, 2)
    if (!digits) {
        dayText.value = ''
        e.target.value = ''
        emit('update:day', null)
        return
    }
    let n = Number(digits)
    // Never past the month's real length
    if (n > maxDay.value) {
        n = maxDay.value
        digits = String(n)
    }
    dayText.value = digits
    e.target.value = digits
    // A lone leading 0 (typing "05") is not a day yet
    emit('update:day', n >= 1 ? n : null)
}
function onDayBlur() {
    const n = Number(dayText.value || 0)
    if (!n) {
        dayText.value = ''
        emit('update:day', null)
    } else {
        dayText.value = String(n) // "05" → "5"
    }
}

// External changes (e.g. the form being reset) flow back into the fields
watch(() => props.month, (m) => {
    if (!open.value) monthQuery.value = m ? MONTHS[m - 1] : ''
})
watch(() => props.day, (d) => {
    const next = d ? String(d) : ''
    if (Number(dayText.value || 0) !== Number(d || 0)) dayText.value = next
})
</script>

<style scoped>
.bd-month-input {
    padding-right: 34px;
    cursor: pointer;
}
.bd-chevron {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 18px;
    color: #8a94a6;
    pointer-events: none;
    transition: transform 0.15s ease;
}
.bd-chevron.is-open {
    transform: translateY(-50%) rotate(180deg);
}
.bd-list {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    right: 0;
    z-index: 30;
    margin: 0;
    padding: 4px;
    list-style: none;
    background: #fff;
    border: 1px solid #e6eaf0;
    border-radius: 8px;
    max-height: 224px;
    overflow-y: auto;
}
.bd-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 10px;
    border-radius: 6px;
    font-size: 13px;
    color: #1f2937;
    cursor: pointer;
}
.bd-option.is-active {
    background: color-mix(in srgb, #2164f3 8%, #fff);
}
.bd-option.is-selected {
    font-weight: 600;
    color: #2164f3;
}
.bd-empty {
    padding: 8px 10px;
    font-size: 12px;
    color: #8a94a6;
}
</style>
