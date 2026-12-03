<template>
    <!-- Products & Prices → Logs tab (30 Nov 2026, Kelvin). The business Activity Log, scoped to
         product events (GET /tenant/activity?kind=products), reusing the same day boxes, search,
         Who filter, date range and event panel. A left rail navigates the product activity
         categories (price, stock, details, lifecycle, blocked) with a count on each; it is sticky
         on a laptop and scrolls across the top on a phone. -->
    <div class="product-logs d-flex flex-column flex-md-row gap-3 gap-md-4">
        <!-- Left rail: category navigation with counts -->
        <aside class="logs-rail flex-shrink-0">
            <button v-for="c in cats" :key="c.key" type="button" class="logs-cat"
                :class="{ 'is-on': activeCat === c.key }" @click="setCat(c.key)">
                <span class="logs-cat-ic" :style="activeCat === c.key && c.color ? { background: c.color, color: '#fff' } : null">
                    <Icon :icon="c.icon" />
                </span>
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
                            <form @submit.prevent="reload()" class="input-group bg-light rounded pb-0 flex-nowrap">
                                <div class="flex-grow-1">
                                    <input style="border-radius: 0; padding-right: 35px;" type="text" class="form-control bg-light rounded flex-grow-1"
                                        placeholder="Search a product or person..." spellcheck="false" aria-label="Search product logs" v-model="q" @input="onSearch">
                                    <i class="bx bx-search-alt search-icon fs-4"></i>
                                    <i v-if="q !== ''" title="Clear search" style="right: 15px; left: unset;"
                                        class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect" @click="q = ''; reload()"></i>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                <!-- Product filter (shop-wide Logs only): type to search, scopes the feed to one product -->
                <div v-if="!historyMode" class="position-relative d-flex">
                    <button ref="productToggle" class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2" type="button"
                        data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false">
                        <Icon :icon="productFilter ? 'ri:price-tag-3-fill' : 'ri:price-tag-3-line'" class="fs-4" />
                        <span class="d-none d-sm-inline text-truncate" style="max-width: 150px;">{{ productFilter ? productFilter.name : 'Product' }}</span>
                        <i class="mdi mdi-chevron-down fs-4"></i>
                    </button>
                    <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 260px;">
                        <input v-model="productQuery" type="text" class="form-control form-control-sm mb-2" placeholder="Search a product..."
                            spellcheck="false" aria-label="Search a product" @input="onProductSearch" @click.stop @keydown.enter.prevent>
                        <a v-if="productFilter" href="javascript:void(0);" class="dropdown-item text-primary d-flex align-items-center gap-2" @click="clearProductFilter">
                            <i class="mdi mdi-close"></i> Clear product filter
                        </a>
                        <div v-if="productSearching" class="px-2 py-2"><SkeletonLoader type="text" :lines="1" height="10px" width="180px" /></div>
                        <template v-else>
                            <a v-for="p in productResults" :key="p.id" href="javascript:void(0);" class="dropdown-item d-flex align-items-center gap-2"
                                :class="{ active: productFilter && productFilter.id === p.id }" @click="setProductFilter(p)">
                                <Icon icon="ri:box-3-line" class="flex-shrink-0 text-muted" /> <span class="text-truncate">{{ p.name }}</span>
                            </a>
                            <div v-if="!productResults.length" class="px-2 py-1 text-muted font-size-12">{{ productQuery.trim() ? 'No products match.' : 'Type to search your products.' }}</div>
                        </template>
                    </div>
                </div>

                <!-- Who -->
                <div class="position-relative d-flex">
                    <button class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                        <Icon :icon="actor ? 'ri:user-3-fill' : 'ri:user-3-line'" class="fs-4" />
                        <span class="d-none d-sm-inline text-truncate" style="max-width: 140px;">{{ personName || ACTOR_OPTIONS.find((a) => a.key === actor)?.short || 'Who' }}</span>
                        <i class="mdi mdi-chevron-down fs-4"></i>
                    </button>
                    <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 220px;">
                        <a v-for="a in ACTOR_OPTIONS" :key="a.key" href="javascript:void(0);" class="dropdown-item"
                            :class="{ active: actor === a.key && !personName }" @click="setActor(a.key)">{{ a.label }}</a>
                        <template v-if="people.length">
                            <div class="dropdown-divider"></div>
                            <h6 class="dropdown-header">People</h6>
                            <a v-for="p in people" :key="`who-${p.filter}`" href="javascript:void(0);" class="dropdown-item d-flex align-items-center gap-2"
                                :class="{ active: actor === p.filter }" @click="setPerson(p.filter, p.name)">
                                <span class="avatar-xs flex-shrink-0"><span class="avatar-title rounded-circle fw-semibold font-size-11" :class="whoTint(p.type)">{{ nameInitials(p.name) }}</span></span>
                                {{ p.name }}
                            </a>
                        </template>
                    </div>
                </div>

                <!-- Date range (the shared picker) -->
                <div class="position-relative d-flex align-items-center flex-shrink-0 text-nowrap">
                    <DateRangePicker v-model:dateFrom="dateFrom" v-model:dateTo="dateTo" />
                </div>
            </div>

            <!-- Showing X of Y + filters in use -->
            <div class="d-flex flex-wrap align-items-center gap-2 font-size-13 mb-2">
                <div v-if="loading && !events.length"><SkeletonLoader type="text" :lines="1" height="10px" width="150px" /></div>
                <span v-else class="text-muted">Showing <span class="fw-bold text-black">{{ items.length }}</span> of <span class="fw-bold text-black">{{ total }}</span> changes</span>
                <template v-if="chips.length">
                    <span class="text-muted">· Filters in use:</span>
                    <span v-for="c in chips" :key="c.key" class="badge rounded-pill bg-primary bg-soft text-primary font-size-12 fw-medium px-2 py-1 d-inline-flex align-items-center gap-1">
                        {{ c.label }}
                        <a href="javascript:void(0);" class="text-primary" :title="`Remove ${c.label}`" @click="c.clear()"><i class="mdi mdi-close"></i></a>
                    </span>
                </template>
            </div>

            <!-- The trail, in the shared day boxes -->
            <ActivityDays :items="items" :loading="loading && page === 1" :loading-more="loading && page > 1"
                :has-more="hasMore" :selected-id="selected?.id" :end-note="endNote" :skeleton-rows="6"
                @open="open" @who="(it) => setPerson(it.whoFilter, it.who)" @more="loadMore">
                <template #empty>
                    <Icon icon="ri:history-line" class="text-black opacity-25" style="font-size: 100px;" />
                    <h4 class="fw-bold text-dark mb-2">{{ emptyTitle }}</h4>
                    <p class="text-muted mb-0">{{ emptyText }}</p>
                </template>
            </ActivityDays>
        </div>

        <Teleport to="body">
            <ActivityEventAside id="productLogsAside" :eventId="selected?.event_id || null" :preview="selectedPreview"
                :ids="events.map((e) => e.event_id).filter(Boolean)" :fetcher="ActivityAPI.get"
                :showBusiness="false" @navigate="onNavigate" @filter="onPanelFilter" @closed="selected = null" />
        </Teleport>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// Product.Logs — the Products & Prices "Logs" tab. A product-scoped copy of
// ActivityLog.List: reads GET /tenant/activity?kind=products and renders the
// same day boxes, search, Who filter, date range and event panel. A left rail
// navigates the product activity categories (price / stock / details /
// lifecycle / blocked) with a live count on each — sticky on a laptop, a
// horizontal scroller on a phone. Default window is the last 90 days; the date
// picker widens or narrows it.
// ---------------------------------------------------------------
import { Icon } from '@iconify/vue'
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { subDays, format } from 'date-fns'

import ActivityAPI from '@/api/activity'
import ProductsAPI from '@/api/products'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import DateRangePicker from '@/components/DatePickers/datePicker.facebookstyle.vue'
import ActivityDays from '@/components/Data-tools/Activity.Days.vue'
import ActivityEventAside from '@/pages/ActivityLog/components/ActivityEvent.aside.vue'
import { RESULT_META } from '@/pages/ActivityLog/helpers/activityMeta'
import { ACTOR_OPTIONS, whoTint, nameInitials } from '@/pages/ActivityLog/helpers/businessActivity'
import { formatDate } from '@/utils/dates'

// Optional: scope the whole log to ONE product. Set from the product details
// page's History tab; unset on the business-wide Products & Prices "Logs" tab.
const props = defineProps({
    productId: { type: [String, Number], default: '' },
})

const KIND = 'products'   // this tab is always the product log

// ---- Product activity categories (same buckets as the per-product History tab) ----
const PRICE_FIELDS = new Set(['selling_price', 'cost_price', 'price', 'unit_price'])
const CAT_META = {
    price:       { label: 'Price',       icon: 'ri:price-tag-3-line', color: '#2563EB' },
    stock:       { label: 'Stock',       icon: 'ri:archive-2-line',   color: '#0D9488' },
    details:     { label: 'Details',     icon: 'ri:edit-2-line',      color: '#7C3AED' },
    lifecycle:   { label: 'Lifecycle',   icon: 'ri:flag-line',        color: '#64748B' },
    composition: { label: 'Composition', icon: 'ri:flask-line',       color: '#D97706' },
    blocked:     { label: 'Blocked',     icon: 'ri:forbid-line',      color: '#DC2626' },
}
const CAT_ORDER = ['price', 'stock', 'details', 'lifecycle', 'composition', 'blocked']

// A product activity event → its category bucket
function categoryOf(e) {
    if (e.cat) return e.cat                               // mapped straight from /history entries
    if (e.result && e.result !== 'ok') return 'blocked'
    const key = e.key || ''
    const verb = (e.verb || '').toLowerCase()
    const fields = (e.changes || []).map((c) => c.field)
    if (fields.some((f) => PRICE_FIELDS.has(f))) return 'price'
    if (/^stock\.(received|adjusted|movement|recount|transfer)/.test(key)) return 'stock'
    if (/component|bundle|recipe|composition/.test(key)) return 'composition'
    if (/added|created/.test(key) || /\b(started selling|stopped selling|restarted|deleted|archived)\b/.test(verb)) return 'lifecycle'
    return 'details'   // product.updated (non-price), product.image, stock.reorder_point, supplier.registered
}

const events = ref([])
const loading = ref(false)
const page = ref(1)
const lastPage = ref(1)
const total = ref(0)
const summary = ref(null)
const selected = ref(null)

const actor = ref('')
const personName = ref('')
const dateFrom = ref(subDays(new Date(), 90))
const dateTo = ref(new Date())
const q = ref('')
const activeCat = ref('all')

// Product filter (shop-wide Logs only): scope the whole feed to ONE product via subject_id
// (the backend tags product/stock events with their product id — Prompt 26). Type-to-search picker.
const productFilter = ref(null)       // { id, name } or null
const productQuery = ref('')
const productResults = ref([])
const productSearching = ref(false)
const productToggle = ref(null)
const nextBefore = ref(null)                         // /history cursor (per-product mode)
// With a productId this is one product's History, read from /products/{id}/history
// (the per-product merged timeline) — same chrome, client-side search/Who/date.
const historyMode = computed(() => !!props.productId)

const hasMore = computed(() => historyMode.value ? !!nextBefore.value : page.value < lastPage.value)
const hasFilters = computed(() => !!(actor.value || personName.value || q.value.trim() || activeCat.value !== 'all' || productFilter.value))

// A /products/{id}/history entry → the activity-event shape this view renders.
function fromHistory(h) {
    const cat = h.result === 'refused' ? 'blocked'
        : h.type === 'price' ? 'price'
        : h.type === 'stock' ? 'stock'
        : h.type === 'composition' ? 'composition'
        : h.type === 'lifecycle' ? 'lifecycle'
        : 'details'
    return {
        id: h.id, at: h.at, cat,
        who: h.actor || 'Someone', who_type: 'user', who_filter: null, who_role: 'Business',
        verb: h.title, what: '',
        key: h.type, result: h.result || 'ok', reason: h.reason || '',
        changes: (h.lines || []).map((l) => ({ field: l.label || null, before: l.from, after: l.to })),
        device: null, location: h.branch || null, event_id: null, text: h.text || '',
    }
}

async function getActivity(more = false) {
    loading.value = true
    try {
        if (historyMode.value) {
            const params = { per_page: 50 }
            if (more && nextBefore.value) params.before = nextBefore.value
            const { data } = await ProductsAPI.history(props.productId, params)
            const mapped = (data.data || []).map(fromHistory)
            events.value = more ? [...events.value, ...mapped] : mapped
            nextBefore.value = data.meta?.next_before || null
            total.value = events.value.length
        } else {
            const params = { kind: KIND, page: page.value, per_page: 30 }
            if (actor.value) params.actor = actor.value
            if (q.value.trim()) params.q = q.value.trim()
            if (productFilter.value) params.subject_id = productFilter.value.id
            if (dateFrom.value) params.from = format(dateFrom.value, 'yyyy-MM-dd')
            if (dateTo.value) params.to = format(dateTo.value, 'yyyy-MM-dd')
            const { data } = await ActivityAPI.list(params)
            events.value = more ? [...events.value, ...(data.data || [])] : (data.data || [])
            lastPage.value = data.meta?.last_page || 1
            total.value = data.meta?.total ?? events.value.length
            summary.value = data.meta?.summary || summary.value
        }
    } catch (error) {
        console.error('Error loading product logs:', error)
    } finally {
        loading.value = false
    }
}

function reload() { if (historyMode.value) { getActivity(); return } page.value = 1; getActivity() }
function loadMore() { if (!hasMore.value || loading.value) return; if (historyMode.value) { getActivity(true); return } page.value++; getActivity(true) }

let searchTimer = null
function onSearch() { if (historyMode.value) return; clearTimeout(searchTimer); searchTimer = setTimeout(reload, 400) }  // client-side in history mode

const people = computed(() => historyMode.value
    ? [...new Set(events.value.map((e) => e.who).filter(Boolean))].map((n) => ({ filter: n, name: n }))
    : (summary.value?.people || []).filter((p) => p.filter && p.filter.startsWith('user:')))
function setActor(next) { actor.value = historyMode.value ? '' : next; personName.value = ''; if (!historyMode.value) reload() }
function setPerson(filter, name) { actor.value = filter || ''; personName.value = filter ? name : ''; selected.value = null; if (!historyMode.value) reload() }
function setCat(key) { activeCat.value = key }   // client-side, on the loaded rows

// ---- Product filter: type-to-search picker, scopes the server feed by subject_id ----
let productTimer = null
function onProductSearch() { clearTimeout(productTimer); productTimer = setTimeout(searchProducts, 300) }
async function searchProducts() {
    productSearching.value = true
    try {
        const { data } = await ProductsAPI.list({ q: productQuery.value.trim(), per_page: 8, sort_by: 'name' })
        productResults.value = (data.data || []).map((p) => ({ id: p.id, name: p.name }))
    } catch (e) { productResults.value = [] } finally { productSearching.value = false }
}
function closeProductDd() { if (productToggle.value) window.bootstrap?.Dropdown.getInstance(productToggle.value)?.hide() }
function setProductFilter(p) { productFilter.value = { id: p.id, name: p.name }; closeProductDd(); reload() }
function clearProductFilter() { productFilter.value = null; productQuery.value = ''; productResults.value = []; closeProductDd(); reload() }

let dateTimer = null
watch([dateFrom, dateTo], () => { if (historyMode.value) return; clearTimeout(dateTimer); dateTimer = setTimeout(reload, 50) })

// In per-product history mode the search / Who / date filters run on the client.
const scoped = computed(() => {
    if (!historyMode.value) return events.value
    const term = q.value.trim().toLowerCase()
    const from = dateFrom.value ? new Date(dateFrom.value).setHours(0, 0, 0, 0) : null
    const to = dateTo.value ? new Date(dateTo.value).setHours(23, 59, 59, 999) : null
    return events.value.filter((e) => {
        if (actor.value && e.who !== actor.value) return false
        if (from || to) { const t = new Date(e.at).getTime(); if ((from && t < from) || (to && t > to)) return false }
        if (term) {
            const hay = [e.verb, e.what, e.who, e.location, ...(e.changes || []).flatMap((c) => [c.field, c.before, c.after])].filter(Boolean).join(' ').toLowerCase()
            if (!hay.includes(term)) return false
        }
        return true
    })
})

// ---- The left rail: a count per category, from the loaded rows ----
const catCounts = computed(() => {
    const out = {}
    for (const e of scoped.value) { const c = categoryOf(e); out[c] = (out[c] || 0) + 1 }
    return out
})
const cats = computed(() => {
    const list = [{ key: 'all', label: 'All', icon: 'ri:apps-2-line', color: '#0F172A', count: scoped.value.length }]
    for (const key of CAT_ORDER) {
        if (catCounts.value[key]) list.push({ key, ...CAT_META[key], count: catCounts.value[key] })
    }
    return list
})
// If a filtered category empties after a reload, fall back to All
watch(cats, (list) => { if (!list.some((c) => c.key === activeCat.value)) activeCat.value = 'all' })

// Rows in the shape Activity.Days draws; the badge colour/icon shows the row's category
const items = computed(() => scoped.value
    .filter((e) => activeCat.value === 'all' || categoryOf(e) === activeCat.value)
    .map((e) => {
        const result = RESULT_META[e.result] || RESULT_META.refused
        const cat = CAT_META[categoryOf(e)] || CAT_META.details
        return {
            id: e.id, at: e.at, initials: nameInitials(e.who), tintClass: whoTint(e.who_type),
            badgeIcon: cat.icon, badgeColor: cat.color, who: e.who, whoFilter: e.who_filter, whoClickable: !!e.who_filter,
            verb: e.verb, what: e.what,
            meta: [e.who_role, e.device, e.location].filter(Boolean).join(' · '),
            reason: e.result !== 'ok' ? e.reason : '',
            pill: e.result === 'ok' ? 'Done' : 'Refused', pillBg: result.bg, pillFg: result.fg, raw: e,
        }
    }))

const emptyTitle = computed(() => hasFilters.value ? 'Nothing matches' : 'No product changes yet')
const emptyText = computed(() => hasFilters.value
    ? 'Nothing matches your search, category or filters.'
    : 'Price edits, stock and other product changes will show here.')

const endNote = computed(() => {
    if (!items.value.length) return ''
    const range = dateFrom.value && dateTo.value ? ` from ${formatDate(dateFrom.value.toISOString())} to ${formatDate(dateTo.value.toISOString())}` : ''
    const label = activeCat.value === 'all' ? '' : ` ${(CAT_META[activeCat.value]?.label || '').toLowerCase()}`
    return `Showing all ${items.value.length}${label} ${items.value.length === 1 ? 'change' : 'changes'}${range}`
})

const chips = computed(() => {
    const out = []
    if (productFilter.value) out.push({ key: 'product', label: productFilter.value.name, clear: clearProductFilter })
    if (activeCat.value !== 'all') out.push({ key: 'cat', label: CAT_META[activeCat.value]?.label || 'Category', clear: () => setCat('all') })
    if (actor.value) out.push({ key: 'who', label: personName.value || ACTOR_OPTIONS.find((a) => a.key === actor.value)?.short || 'One person', clear: () => setActor('') })
    if (q.value.trim()) out.push({ key: 'q', label: `"${q.value.trim()}"`, clear: () => { q.value = ''; reload() } })
    return out
})

// ---- The side panel (same component as the Activity Log page) ----
function eventAside() {
    const el = document.getElementById('productLogsAside')
    return el ? window.bootstrap.Offcanvas.getOrCreateInstance(el) : null
}
function open(it) { selected.value = it?.raw || it; eventAside()?.show() }

const selectedPreview = computed(() => {
    const e = selected.value
    if (!e || e.event_id) return null
    return {
        id: e.id, occurred_at: e.at, result: e.result === 'ok' ? 'ok' : 'refused', verb: e.verb, subject: e.what, reason: e.reason,
        actor: { type: e.who_type === 'user' ? 'user' : e.who_type, name: e.who, role: e.who_role },
        category: { label: 'Products' }, type: { label: e.key }, event_key: e.key, changes: e.changes,
        ip_address: e.ip_address, location: e.location, request_id: e.request_id, source: 'tenant_activities',
    }
})
function onNavigate(eventId) { selected.value = events.value.find((e) => e.event_id === eventId) || selected.value }
function onPanelFilter(f) {
    eventAside()?.hide()
    if (f.q) { q.value = f.q; reload(); return }
    if (f.actor === 'admin') return setPerson('team', 'PaySol team')
    if (f.actor === 'system') return setPerson('system', 'Automatic')
    if (f.actor === 'user' && f.actor_id) setPerson(`user:${f.actor_id}`, f.label)
}

// The sticky rail needs a scroll context that reaches the window; Skote's
// `.main-content` wrapper clips with overflow:hidden, which kills `position:
// sticky`. Lift the clip while this tab is open and restore it on leave, so
// no other page is touched.
let mainContentEl = null
let prevOverflow = ''
function liftStickyClip(on) {
    if (!mainContentEl) mainContentEl = document.querySelector('.main-content')
    if (!mainContentEl) return
    if (on) { prevOverflow = mainContentEl.style.overflow; mainContentEl.style.overflow = 'visible' }
    else { mainContentEl.style.overflow = prevOverflow }
}

onMounted(() => { liftStickyClip(true); getActivity() })
onBeforeUnmount(() => { clearTimeout(searchTimer); clearTimeout(dateTimer); clearTimeout(productTimer); eventAside()?.hide(); liftStickyClip(false) })
</script>

<style scoped>
/* Left rail — category navigation. Sticky on a laptop; a horizontal scroller on a phone. */
.logs-rail {
    display: flex;
    flex-direction: column;
    gap: 4px;
    width: 190px;
}
.logs-cat {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 9px 11px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: #495057;
    font-size: 13.5px;
    font-weight: 500;
    text-align: left;
    transition: background .15s ease, color .15s ease;
}
.logs-cat:hover { background: rgba(15, 23, 42, .05); color: #0f172a; }
.logs-cat.is-on { background: rgba(21, 122, 96, .1); color: #0f172a; font-weight: 600; }
.logs-cat-ic {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: #eef1f6;
    color: #5b6b8c;
    font-size: 15px;
}
.logs-cat-label { flex-grow: 1; min-width: 0; }
.logs-cat-count {
    flex-shrink: 0;
    min-width: 22px;
    padding: 1px 7px;
    border-radius: 999px;
    background: #eef1f6;
    color: #495057;
    font-size: 11.5px;
    font-weight: 600;
    text-align: center;
}
.logs-cat.is-on .logs-cat-count { background: rgba(21, 122, 96, .18); color: #0f5a45; }

/* Sticky on a laptop so it stays beside the scrolling trail */
@media (min-width: 768px) {
    .logs-rail {
        position: sticky;
        top: 84px;
        align-self: flex-start;
        max-height: calc(100vh - 100px);
        overflow-y: auto;
    }
}

/* Phone: a horizontal strip above the trail */
@media (max-width: 767.98px) {
    .logs-rail {
        flex-direction: row;
        width: 100%;
        overflow-x: auto;
        gap: 6px;
        padding-bottom: 4px;
        -webkit-overflow-scrolling: touch;
    }
    .logs-cat {
        width: auto;
        flex-shrink: 0;
        padding: 7px 10px;
        border: 1px solid #e9ecef;
        border-radius: 999px;
    }
    .logs-cat.is-on { border-color: transparent; }
    .logs-cat-ic { width: 22px; height: 22px; font-size: 13px; }
}

/* More air between the day boxes — they felt squeezed (Kelvin, 30 Nov) */
.product-logs :deep(.activity-day) { margin-bottom: 1.5rem; }
.product-logs :deep(.activity-day:last-child) { margin-bottom: 0; }
</style>
