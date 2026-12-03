<template>
    <!-- Item history (29 Nov 2026; Logs-style layout 30 Nov, Kelvin).
         Per-product (product details → History) or shop-wide, reading the merged /history endpoint.
         Same chrome as the Products & Prices "Logs" tab: a left category rail with counts, a search
         box, a Who filter, a date range, and day-grouped rows. Filters are client-side over the
         loaded entries (the /history endpoint pages by a `before` cursor). -->
    <div class="item-history d-flex flex-column flex-md-row gap-3 gap-md-4">
        <!-- Left rail: category navigation with counts -->
        <aside class="logs-rail flex-shrink-0">
            <button v-for="c in cats" :key="c.key" type="button" class="logs-cat" :class="{ 'is-on': activeCat === c.key }" @click="activeCat = c.key">
                <span class="logs-cat-ic" :style="activeCat === c.key && c.color ? { background: c.color, color: '#fff' } : null"><Icon :icon="c.icon" /></span>
                <span class="logs-cat-label text-truncate">{{ c.label }}</span>
                <span class="logs-cat-count">{{ c.count }}</span>
            </button>
        </aside>

        <!-- Right: toolbar + trail -->
        <div class="logs-main flex-grow-1 min-w-0">
            <!-- Toolbar: search, Who, date range -->
            <div class="d-flex flex-wrap gap-2 gap-md-3 align-items-center mb-3">
                <div class="flex-grow-1" style="min-width: 180px;">
                    <div class="search-box mb-0 me-0">
                        <div class="position-relative">
                            <div class="input-group bg-light rounded flex-nowrap">
                                <div class="flex-grow-1">
                                    <input style="border-radius: 0; padding-right: 35px;" type="text" class="form-control bg-light rounded"
                                        placeholder="Search this product's changes..." spellcheck="false" aria-label="Search history" v-model="q">
                                    <i class="bx bx-search-alt search-icon fs-4"></i>
                                    <i v-if="q !== ''" title="Clear search" style="right: 15px; left: unset;" class="mdi mdi-close search-icon cursor-pointer fs-3" @click="q = ''"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Who (built from the loaded entries' actors) -->
                <div v-if="people.length > 1" class="position-relative d-flex">
                    <button class="d-flex align-items-center fw-bold btn btn-light gap-2" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                        <Icon :icon="actor ? 'ri:user-3-fill' : 'ri:user-3-line'" class="fs-4" />
                        <span class="d-none d-sm-inline text-truncate" style="max-width: 140px;">{{ actor || 'Who' }}</span>
                        <i class="mdi mdi-chevron-down fs-4"></i>
                    </button>
                    <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 200px;">
                        <a href="javascript:void(0);" class="dropdown-item" :class="{ active: !actor }" @click="actor = ''">Everyone</a>
                        <div class="dropdown-divider"></div>
                        <a v-for="p in people" :key="p" href="javascript:void(0);" class="dropdown-item d-flex align-items-center gap-2" :class="{ active: actor === p }" @click="actor = p">
                            <span class="avatar-xs flex-shrink-0"><span class="avatar-title rounded-circle bg-light text-body fw-semibold font-size-11">{{ initials(p) }}</span></span>{{ p }}
                        </a>
                    </div>
                </div>

                <div class="position-relative d-flex align-items-center flex-shrink-0 text-nowrap">
                    <DateRangePicker v-model:dateFrom="dateFrom" v-model:dateTo="dateTo" />
                </div>
            </div>

            <!-- Showing line + active filter chips -->
            <div class="d-flex flex-wrap align-items-center gap-2 font-size-13 mb-2">
                <span v-if="loading && !entries.length"><SkeletonLoader type="text" :lines="1" height="10px" width="150px" /></span>
                <span v-else class="text-muted">{{ filtered.length }} {{ filtered.length === 1 ? 'change' : 'changes' }}{{ activeCat !== 'all' ? ` · ${catLabel(activeCat)}` : '' }}</span>
                <span v-for="chip in chips" :key="chip.key" class="badge bg-light text-body border d-inline-flex align-items-center gap-1 fw-medium">
                    {{ chip.label }} <i class="mdi mdi-close cursor-pointer" @click="chip.clear()"></i>
                </span>
            </div>

            <div v-if="loading && !entries.length"><SkeletonLoader type="text" :lines="6" height="12px" /></div>

            <template v-else>
                <p v-if="!filtered.length" class="text-muted small mb-0">{{ entries.length ? 'Nothing matches your search, category or date.' : 'No changes recorded yet.' }}</p>

                <div v-else class="history-days">
                    <div v-for="day in days" :key="day.key" class="history-day">
                        <div class="history-day-head">{{ day.label }}<span class="text-muted fw-normal"> · {{ day.items.length }}</span></div>
                        <div class="history-list" role="list">
                            <div v-for="e in day.items" :key="e.key" class="history-row" :class="{ 'is-refused': e.result === 'refused' }" role="listitem">
                                <span class="history-icon" :class="meta(e).tone"><Icon :icon="meta(e).icon" /></span>
                                <div class="flex-grow-1 min-w-0">
                                    <a v-if="showProduct && e.product && e.product.id" href="javascript:void(0);" class="history-product" @click="$emit('open-product', e.product.id)">{{ e.product.name }}</a>
                                    <span v-else-if="showProduct && e.product" class="history-product is-plain">{{ e.product.name }}</span>
                                    <div class="d-flex flex-wrap align-items-center gap-2">
                                        <span class="fw-semibold text-dark">{{ e.title }}</span>
                                        <span v-if="e.result === 'refused'" class="badge bg-danger bg-soft text-danger font-size-11">Blocked</span>
                                    </div>
                                    <div v-if="e.lines && e.lines.length" class="history-lines">
                                        <span v-for="(l, i) in e.lines" :key="i" class="history-change">
                                            <span v-if="l.label" class="text-muted">{{ l.label }}</span>
                                            <span class="history-from">{{ l.from }}</span>
                                            <i class="mdi mdi-arrow-right text-muted"></i>
                                            <span class="fw-medium text-dark">{{ l.to }}</span>
                                        </span>
                                    </div>
                                    <div v-else-if="e.text" class="small text-dark">{{ e.text }}</div>
                                    <div v-if="e.reason" class="small text-danger">{{ e.reason }}</div>
                                    <small class="text-muted d-block mt-1">{{ [e.actor && `by ${e.actor}`, e.branch, smartTime(e.at)].filter(Boolean).join(' · ') }}</small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="canLoadMore" class="text-center mt-3">
                    <button type="button" class="btn btn-sm btn-white border" :disabled="loadingMore" @click="loadMore">
                        <span v-if="loadingMore" class="spinner-border spinner-border-sm me-1"></span>Load more
                    </button>
                </div>

                <p v-if="mode === 'fallback'" class="text-muted font-size-11 mt-3 mb-0">
                    <i class="mdi mdi-information-outline me-1"></i>{{ shop
                        ? 'Showing recorded edits across your products. Price and stock changes join this feed once the history API is live.'
                        : 'Showing price and stock changes. Edits, blocked discounts and other logs appear once the history API is live.' }}
                </p>
            </template>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { Icon } from '@iconify/vue'
import { subDays } from 'date-fns'

import ProductsAPI from '@/api/products'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import DateRangePicker from '@/components/DatePickers/datePicker.facebookstyle.vue'
import { money } from '../helpers/productMeta'

const props = defineProps({
    productId: { type: String, default: '' },        // per-product mode
    movements: { type: Array, default: () => [] },     // the product's loaded movements (per-product fallback)
    active: { type: Boolean, default: false },
    shop: { type: Boolean, default: false },           // shop-wide Logs feed
    showProduct: { type: Boolean, default: false },    // render each entry's product (shop-wide)
})
defineEmits(['open-product'])

const entries = ref([])
const loading = ref(false)
const loadingMore = ref(false)
const loaded = ref(false)
const mode = ref('live')
const nextBefore = ref(null)       // live cursor
const fbPage = ref(1)              // shop fallback page
const fbLastPage = ref(1)

// ---- Filters (client-side over the loaded entries) ----
const q = ref('')
const actor = ref('')
const dateFrom = ref(subDays(new Date(), 90))
const dateTo = ref(new Date())
const activeCat = ref('all')

// ---- The left rail: category → bucket, with a count ----
const CAT_META = {
    price:       { label: 'Price',       icon: 'ri:price-tag-3-line', color: '#2563EB' },
    stock:       { label: 'Stock',       icon: 'ri:archive-2-line',   color: '#0D9488' },
    details:     { label: 'Details',     icon: 'ri:edit-2-line',      color: '#7C3AED' },
    lifecycle:   { label: 'Lifecycle',   icon: 'ri:flag-line',        color: '#64748B' },
    composition: { label: 'Composition', icon: 'ri:flask-line',       color: '#D97706' },
    blocked:     { label: 'Blocked',     icon: 'ri:forbid-line',      color: '#DC2626' },
}
const CAT_ORDER = ['price', 'stock', 'details', 'lifecycle', 'composition', 'blocked']
function catOf(e) {
    if (e.result === 'refused' || e.type === 'refused') return 'blocked'
    if (e.type === 'price') return 'price'
    if (e.type === 'stock') return 'stock'
    if (e.type === 'composition') return 'composition'
    if (e.type === 'lifecycle') return 'lifecycle'
    return 'details'   // attribute / anything else
}
const catLabel = (k) => (k === 'all' ? 'All' : CAT_META[k]?.label || k)

// All loaded entries, counted by category (the rail is over everything loaded, not the date window)
const catCounts = computed(() => {
    const out = {}
    for (const e of entries.value) { const c = catOf(e); out[c] = (out[c] || 0) + 1 }
    return out
})
const cats = computed(() => {
    const list = [{ key: 'all', label: 'All', icon: 'ri:apps-2-line', color: '#0F172A', count: entries.value.length }]
    for (const key of CAT_ORDER) if (catCounts.value[key]) list.push({ key, ...CAT_META[key], count: catCounts.value[key] })
    return list
})
// If the active category empties, fall back to All
watch(cats, (list) => { if (!list.some((c) => c.key === activeCat.value)) activeCat.value = 'all' })

const people = computed(() => [...new Set(entries.value.map((e) => e.actor).filter(Boolean))])

// Entries after every filter
const filtered = computed(() => {
    const term = q.value.trim().toLowerCase()
    const from = dateFrom.value ? new Date(dateFrom.value).setHours(0, 0, 0, 0) : null
    const to = dateTo.value ? new Date(dateTo.value).setHours(23, 59, 59, 999) : null
    return entries.value.filter((e) => {
        if (activeCat.value !== 'all' && catOf(e) !== activeCat.value) return false
        if (actor.value && e.actor !== actor.value) return false
        if (from || to) { const t = new Date(e.at).getTime(); if ((from && t < from) || (to && t > to)) return false }
        if (term) {
            const hay = [e.title, e.text, e.actor, e.branch, e.product?.name, ...(e.lines || []).flatMap((l) => [l.label, l.from, l.to])].filter(Boolean).join(' ').toLowerCase()
            if (!hay.includes(term)) return false
        }
        return true
    })
})

// Grouped into day boxes
const days = computed(() => {
    const groups = new Map()
    for (const e of filtered.value) {
        const d = new Date(e.at); const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
        if (!groups.has(key)) groups.set(key, { key, at: d, items: [] })
        groups.get(key).items.push(e)
    }
    return [...groups.values()].sort((a, b) => b.at - a.at).map((g) => ({ ...g, label: dayLabel(g.at) }))
})

const chips = computed(() => {
    const out = []
    if (activeCat.value !== 'all') out.push({ key: 'cat', label: catLabel(activeCat.value), clear: () => (activeCat.value = 'all') })
    if (actor.value) out.push({ key: 'who', label: actor.value, clear: () => (actor.value = '') })
    if (q.value.trim()) out.push({ key: 'q', label: `"${q.value.trim()}"`, clear: () => (q.value = '') })
    return out
})

const canLoadMore = computed(() => (mode.value === 'live' ? !!nextBefore.value : props.shop && fbPage.value < fbLastPage.value))

// Load the first time the view is shown; reset if the product changes
watch(() => [props.active, props.productId], ([active]) => {
    if (active && (props.shop || props.productId) && !loaded.value) load()
}, { immediate: true })
watch(() => props.productId, () => { reset(); if (props.active) load() })

function reset() { loaded.value = false; entries.value = []; nextBefore.value = null; fbPage.value = 1; fbLastPage.value = 1; activeCat.value = 'all'; actor.value = ''; q.value = '' }

async function load() {
    loading.value = true
    try {
        const call = props.shop ? ProductsAPI.shopHistory({ per_page: 50 }) : ProductsAPI.history(props.productId, { per_page: 50 })
        const { data } = await call
        mode.value = 'live'
        entries.value = (data.data || []).map(normalize)
        nextBefore.value = data.meta?.next_before || null
    } catch (e) {
        if ([404, 405].includes(e.response?.status)) {
            mode.value = 'fallback'
            if (props.shop) await loadShopFallback(1)
            else await loadProductFallback()
        } else {
            console.error('Error loading history:', e)
            entries.value = []
        }
    } finally {
        loading.value = false
        loaded.value = true
    }
}

async function loadMore() {
    if (loadingMore.value || !canLoadMore.value) return
    loadingMore.value = true
    try {
        if (mode.value === 'live') {
            const call = props.shop ? ProductsAPI.shopHistory({ per_page: 50, before: nextBefore.value }) : ProductsAPI.history(props.productId, { per_page: 50, before: nextBefore.value })
            const { data } = await call
            entries.value = [...entries.value, ...(data.data || []).map(normalize)]
            nextBefore.value = data.meta?.next_before || null
        } else if (props.shop) {
            await loadShopFallback(fbPage.value + 1)
        }
    } catch (e) {
        console.error('Error loading more history:', e)
        nextBefore.value = null
    } finally {
        loadingMore.value = false
    }
}

// ---- Per-product fallback: real price changes + the product's movements ----
async function loadProductFallback() {
    const out = []
    for (const m of props.movements || []) {
        out.push({
            key: `stock:${m.id}`, at: m.at, type: 'stock', result: 'ok',
            title: m.type_label || 'Stock change',
            text: `${m.quantity > 0 ? '+' : ''}${n(m.quantity)}${m.balance_after !== null && m.balance_after !== undefined ? ` · now ${n(m.balance_after)}` : ''}${m.notes ? ` · ${m.notes}` : ''}`,
            actor: m.by, branch: m.branch,
        })
    }
    try {
        const { data } = await ProductsAPI.priceHistory(props.productId)
        for (const r of data.data || []) {
            out.push({
                key: `price:${r.id}`, at: r.created_at, type: 'price', result: 'ok',
                title: priceTitle(r.scope, r.pack_name),
                lines: [{ label: '', from: money(r.old_price), to: money(r.new_price) }],
                actor: r.changed_by, branch: r.branch,
            })
        }
    } catch (e) {
        if (![404, 405].includes(e.response?.status)) console.error('Error loading price history:', e)
    }
    entries.value = out.sort((a, b) => new Date(b.at) - new Date(a.at))
    nextBefore.value = null
}

// ---- Shop-wide fallback: the business activity feed, product events only ----
async function loadShopFallback(page) {
    try {
        const { data } = await ProductsAPI.activityLogs({ kind: 'products', per_page: 30, page })
        const mapped = (data.data || []).map(fromActivity)
        entries.value = page > 1 ? [...entries.value, ...mapped] : mapped
        fbPage.value = data.meta?.current_page || page
        fbLastPage.value = data.meta?.last_page || page
    } catch (e) {
        if (![404, 405].includes(e.response?.status)) console.error('Error loading activity logs:', e)
        if (page === 1) entries.value = []
    }
}

const IGNORE_FIELDS = new Set(['role', 'updated_at', 'created_at', 'id', 'tenant_id'])
const PRICE_FIELDS = new Set(['selling_price', 'cost_price', 'price', 'unit_price'])
function fromActivity(r) {
    const raw = (r.changes || []).map((c) => c.field).filter((f) => f && !IGNORE_FIELDS.has(f))
    const fields = raw.map(fieldLabel).filter(Boolean)
    const isPrice = raw.some((f) => PRICE_FIELDS.has(f))
    return {
        key: `act:${r.id}`, at: r.at, result: r.result || 'ok', reason: r.reason || null,
        type: r.result === 'refused' ? 'refused' : (isPrice ? 'price' : typeFromKey(r.key, r.result)),
        title: capitalize(r.verb || 'Changed'),
        text: fields.length ? `Changed ${fields.join(', ')}` : null,
        product: r.what ? { id: r.subject_type === 'product' ? r.subject_id : null, name: r.what } : null,
        actor: r.who, branch: r.branch,
    }
}

function normalize(e) { return { key: e.id || `${e.type}:${e.at}`, ...e } }

// ---- Presentation ----
const TYPE_META = {
    price: { icon: 'ri:price-tag-3-line', tone: 'is-blue' },
    stock: { icon: 'ri:archive-2-line', tone: 'is-teal' },
    attribute: { icon: 'ri:edit-2-line', tone: 'is-purple' },
    details: { icon: 'ri:edit-2-line', tone: 'is-purple' },
    lifecycle: { icon: 'ri:flag-line', tone: 'is-grey' },
    composition: { icon: 'ri:flask-line', tone: 'is-amber' },
    refused: { icon: 'ri:forbid-line', tone: 'is-red' },
}
const meta = (e) => (e.result === 'refused' ? TYPE_META.refused : TYPE_META[e.type] || TYPE_META.lifecycle)
const priceTitle = (scope, pack) => (scope === 'pack_price' ? `${pack || 'Pack'} price changed` : scope === 'price_range' ? 'Bulk price changed' : 'Selling price changed')
function typeFromKey(key = '', result) {
    if (result === 'refused') return 'refused'
    if (/deleted|added|unit_changed|stopped|restarted/.test(key)) return 'lifecycle'
    if (/component/.test(key)) return 'composition'
    return 'attribute'
}
const fieldLabel = (f) => (f ? String(f).replace(/_/g, ' ').replace(/\bid\b/, '').trim() : '')
const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)
const n = (v) => (v === null || v === undefined ? '' : Number(v).toLocaleString('en-KE', { maximumFractionDigits: 3 }))
const initials = (name) => String(name || '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

function dayLabel(d) {
    const today = new Date(); today.setHours(0, 0, 0, 0)
    const that = new Date(d); that.setHours(0, 0, 0, 0)
    const diff = Math.round((today - that) / 86400000)
    if (diff === 0) return 'Today'
    if (diff === 1) return 'Yesterday'
    return d.toLocaleDateString('en-KE', { weekday: 'short', day: 'numeric', month: 'short', year: d.getFullYear() === today.getFullYear() ? undefined : 'numeric' })
}
function smartTime(iso) {
    if (!iso) return ''
    const d = new Date(iso)
    const mins = Math.round((Date.now() - d.getTime()) / 60000)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins} min ago`
    const hrs = Math.round(mins / 60)
    if (hrs < 24) return `${hrs} hr ago`
    return d.toLocaleTimeString('en-KE', { hour: 'numeric', minute: '2-digit' })
}

// Sticky rail needs a scroll context reaching the window; Skote's .main-content clips with
// overflow:hidden, which kills position:sticky. Lift it while the tab is open, restore on leave.
let mainContentEl = null
let prevOverflow = ''
function liftStickyClip(on) {
    if (!mainContentEl) mainContentEl = document.querySelector('.main-content')
    if (!mainContentEl) return
    if (on) { prevOverflow = mainContentEl.style.overflow; mainContentEl.style.overflow = 'visible' }
    else { mainContentEl.style.overflow = prevOverflow }
}
onMounted(() => liftStickyClip(true))
onBeforeUnmount(() => liftStickyClip(false))
</script>

<style scoped>
/* Left rail — category navigation. Sticky on a laptop; a horizontal scroller on a phone. */
.logs-rail { display: flex; flex-direction: column; gap: 4px; width: 190px; }
.logs-cat { display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 11px; border: 0; border-radius: 10px; background: transparent; color: #495057; font-size: 13.5px; font-weight: 500; text-align: left; transition: background .15s ease, color .15s ease; }
.logs-cat:hover { background: rgba(15, 23, 42, .05); color: #0f172a; }
.logs-cat.is-on { background: rgba(21, 122, 96, .1); color: #0f172a; font-weight: 600; }
.logs-cat-ic { display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; width: 28px; height: 28px; border-radius: 8px; background: #eef1f6; color: #5b6b8c; font-size: 15px; }
.logs-cat-label { flex-grow: 1; min-width: 0; }
.logs-cat-count { flex-shrink: 0; min-width: 22px; padding: 1px 7px; border-radius: 999px; background: #eef1f6; color: #495057; font-size: 11.5px; font-weight: 600; text-align: center; }
.logs-cat.is-on .logs-cat-count { background: rgba(21, 122, 96, .18); color: #0f5a45; }
@media (min-width: 768px) {
    .logs-rail { position: sticky; top: 84px; align-self: flex-start; max-height: calc(100vh - 100px); overflow-y: auto; }
}
@media (max-width: 767.98px) {
    .logs-rail { flex-direction: row; width: 100%; overflow-x: auto; gap: 6px; padding-bottom: 4px; -webkit-overflow-scrolling: touch; }
    .logs-cat { width: auto; flex-shrink: 0; padding: 7px 10px; border: 1px solid #e9ecef; border-radius: 999px; }
    .logs-cat.is-on { border-color: transparent; }
    .logs-cat-ic { width: 22px; height: 22px; font-size: 13px; }
}

/* Day boxes */
.history-day { margin-bottom: 1.5rem; }
.history-day:last-child { margin-bottom: 0; }
.history-day-head { font-size: 12px; font-weight: 600; color: #74788d; text-transform: uppercase; letter-spacing: .02em; padding: 4px 0 8px; border-bottom: 1px solid #eef1f6; margin-bottom: 6px; }

.history-list { display: flex; flex-direction: column; }
.history-row { display: flex; gap: 12px; padding: 12px 0; border-bottom: 1px solid #f1f3f7; }
.history-row:last-child { border-bottom: 0; }
.history-row.is-refused { background: #fdf2f2; border-radius: 8px; padding: 12px; margin: 2px 0; border-bottom: 0; }
.history-icon { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; flex-shrink: 0; border-radius: 50%; font-size: 15px; }
.history-icon.is-blue { background: #eef4ff; color: #2164F3; }
.history-icon.is-teal { background: #e9f8f2; color: #34C38F; }
.history-icon.is-purple { background: #f3eefe; color: #7B5CD6; }
.history-icon.is-grey { background: #f1f3f7; color: #74788d; }
.history-icon.is-amber { background: #fff6e8; color: #E8833A; }
.history-icon.is-red { background: #fdecec; color: #f46a6a; }
.history-product { display: block; font-size: 12px; font-weight: 600; color: var(--bs-primary); margin-bottom: 1px; }
.history-product.is-plain { color: #495057; }
.history-lines { display: flex; flex-wrap: wrap; gap: 4px 14px; margin-top: 2px; }
.history-change { display: inline-flex; align-items: center; gap: 5px; font-size: 13px; }
.history-from { color: #74788d; text-decoration: line-through; }
</style>
