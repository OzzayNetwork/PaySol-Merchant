<template>
    <!-- Family Map (28 Nov 2026): the admin Catalogue's Tree View, for the business's product families -->
    <div class="row g-3">
        <!-- ===== Left: the map, suggestions, all families ===== -->
        <div class="col-xl-8 d-flex flex-column gap-3">
            <!-- The map: category → family (→ size once the map API is in), each block as wide as its measure -->
            <div class="card flat-card mb-0">
                <div class="card-body">
                    <div class="d-flex align-items-center gap-3 flex-wrap mb-3">
                        <div class="min-w-0">
                            <h5 class="card-title mb-1">Family Map</h5>
                            <p class="text-muted mb-0">Width = {{ measureWord }}. Click a family to see it.</p>
                        </div>
                        <div class="btn-group btn-group-sm ms-auto" role="group" aria-label="What the width shows">
                            <button v-for="m in measures" :key="m.key" type="button" class="btn"
                                :class="measure === m.key ? 'btn-primary' : 'btn-light'" :disabled="m.waiting"
                                :title="m.waiting ? 'Waiting for the API (units sold per family)' : ''" @click="measure = m.key">
                                {{ m.label }}<small v-if="m.waiting" class="ms-1">· soon</small>
                            </button>
                        </div>
                    </div>

                    <template v-if="loading">
                        <SkeletonLoader type="rectangle" height="120px" :rounded="true" />
                    </template>
                    <div v-else-if="!bands.length" class="text-center text-muted py-4">
                        No families yet. Group sizes of one product (300 ml, 500 ml, 1 L) from the suggestions below or from Add product.
                    </div>
                    <div v-else class="family-map-scroll">
                        <div class="family-map">
                            <div v-for="c in bands" :key="c.key" class="family-map-col" :style="{ flexGrow: c.weight || 1 }">
                                <div class="family-map-block is-category" :style="{ backgroundColor: c.color }" :title="`${c.name}: ${c.valueText}`">
                                    <span class="family-map-name">{{ c.name }}</span>
                                    <span class="family-map-count">{{ c.valueText }}</span>
                                </div>
                                <div class="family-map-row">
                                    <div v-for="f in c.families" :key="f.id" class="family-map-col" :style="{ flexGrow: f.weight || 1 }">
                                        <button type="button" class="family-map-block is-family" :class="{ 'is-picked': f.id === selectedId }"
                                            :style="{ '--tone': c.color }" :title="`${f.name}: ${f.valueText}`" @click="pick(f.id)">
                                            <span class="family-map-name">{{ f.name }}</span>
                                            <span class="family-map-count">{{ f.valueText }}</span>
                                        </button>
                                        <!-- Sizes band: only when the map API sends sizes -->
                                        <div v-if="f.sizes?.length" class="family-map-row">
                                            <span v-for="s in f.sizes" :key="s.id || s.label" class="family-map-block is-size" :class="`is-${s.stock_state || 'ok'}`"
                                                :style="{ flexGrow: measure === 'sizes' ? 1 : Math.max(Number(s.units_sold) || 0, 1) }" :title="`${s.label}: ${s.units_sold ?? 0} sold`">
                                                {{ s.label }}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="d-flex flex-wrap gap-3 mt-3 font-size-12 text-muted">
                        <span v-if="mapWaiting"><i class="mdi mdi-progress-clock me-1"></i>Sizes on the map and units sold are waiting for the API; the table below already shows sales per size.</span>
                        <span v-else><span class="family-key is-out"></span> Out of stock <span class="family-key is-low ms-2"></span> Low stock</span>
                    </div>
                </div>
            </div>

            <!-- Suggested families (GET /product-families/suggestions): group them, or never ask again -->
            <div v-if="suggestions.length" class="card flat-card mb-0 border border-primary border-opacity-25">
                <div class="card-body d-flex align-items-center gap-3 flex-wrap">
                    <span class="avatar-sm flex-shrink-0"><span class="avatar-title rounded-circle tone-chip font-size-20" style="--tone: #2164F3"><Icon icon="ri:sparkling-line" /></span></span>
                    <div class="flex-grow-1 min-w-0">
                        <div class="fw-semibold text-dark">PaySol found {{ suggestions.length }} {{ suggestions.length === 1 ? 'family' : 'families' }} to group</div>
                        <div class="text-muted">{{ suggestionLine(suggestions[0]) }}</div>
                    </div>
                    <div class="d-flex gap-2 flex-wrap">
                        <button type="button" class="btn btn-primary btn-sm" :disabled="!!busy" @click="acceptSuggestion(suggestions[0])">
                            <span v-if="busy === 'accept'" class="spinner-border spinner-border-sm me-1"></span>Group them
                        </button>
                        <button type="button" class="btn btn-white btn-sm" :disabled="!!busy" @click="dismissSuggestion(suggestions[0])">Not the same</button>
                        <button v-if="suggestions.length > 1" type="button" class="btn btn-link btn-sm" @click="showAllSuggestions = !showAllSuggestions">
                            {{ showAllSuggestions ? 'Hide' : `See all ${suggestions.length}` }}
                        </button>
                    </div>
                    <div v-if="showAllSuggestions" class="w-100">
                        <div v-for="sg in suggestions.slice(1)" :key="sg.signature" class="d-flex align-items-center gap-2 flex-wrap py-2 border-top">
                            <span class="flex-grow-1 min-w-0">{{ suggestionLine(sg) }}</span>
                            <button type="button" class="btn btn-light btn-sm" :disabled="!!busy" @click="acceptSuggestion(sg)">Group them</button>
                            <button type="button" class="btn btn-link btn-sm text-muted" :disabled="!!busy" @click="dismissSuggestion(sg)">Not the same</button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- All Families: open a family to see each size (sold in 30 days, price per 100 ml, stock) -->
            <div class="card flat-card mb-0">
                <div class="card-body border-bottom d-flex align-items-center gap-2 flex-wrap">
                    <div class="min-w-0">
                        <h5 class="card-title mb-1">All Families</h5>
                        <p class="text-muted mb-0">{{ families.length }} {{ families.length === 1 ? 'family' : 'families' }} · {{ totalSizes }} sizes. Each size keeps its own price and stock.</p>
                    </div>
                    <div class="ms-auto d-flex gap-2">
                        <button type="button" class="btn btn-light waves-effect" @click="openAll()">Open all</button>
                        <button type="button" class="btn btn-light waves-effect" @click="open = {}">Close all</button>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table verticle-middle table-hover mb-0">
                        <thead class="table-light text-nowrap">
                            <tr>
                                <th class="product-num"><span class="visually-hidden">Sizes</span></th>
                                <th>Family / size</th>
                                <th class="text-end">Sold, 30 days</th>
                                <th class="text-end d-none d-sm-table-cell" title="A family's price range; a size's price per 100 ml">Price · per 100 ml</th>
                                <th class="text-end">In stock</th>
                            </tr>
                        </thead>
                        <tbody v-if="loading">
                            <tr v-for="n in 4" :key="`sk-${n}`"><td v-for="c in 5" :key="c"><SkeletonLoader type="text" :lines="1" height="10px" width="70px" /></td></tr>
                        </tbody>
                        <tbody v-else>
                            <template v-for="f in families" :key="f.id">
                                <tr class="product-family-row cursor-pointer" :class="{ 'table-active': f.id === selectedId }" @click="pick(f.id)">
                                    <td class="product-num"><GroupToggle :open="!!open[f.id]" :count="f.member_count" label="sizes" @toggle="toggleFamily(f.id)" /></td>
                                    <td>
                                        <span class="fw-semibold text-dark">{{ f.name }}</span>
                                        <small class="text-muted ms-2">{{ f.tenant_category?.name || 'No category' }}</small>
                                    </td>
                                    <td class="text-end">{{ detailOf(f.id) ? qty(soldOf(f.id)) : mapSold[f.id] !== undefined ? qty(mapSold[f.id]) : '—' }}</td>
                                    <td class="text-end d-none d-sm-table-cell text-muted">{{ !f.price_range ? '' : f.price_range.min === f.price_range.max ? money(f.price_range.min) : `${money(f.price_range.min)} – ${money(f.price_range.max)}` }}</td>
                                    <td class="text-end">{{ qty(f.total_stock) }}</td>
                                </tr>
                                <template v-if="open[f.id]">
                                    <tr v-if="!detailOf(f.id)"><td></td><td colspan="4"><SkeletonLoader type="text" :lines="1" height="10px" width="160px" /></td></tr>
                                    <tr v-for="m in detailOf(f.id)?.members || []" :key="m.product_id" class="product-size-row cursor-pointer" @click="emit('open-product', m.product_id)">
                                        <td></td>
                                        <td class="product-size-name">
                                            {{ m.size_label || m.name }}
                                            <span v-if="m.product_id === bestValueId(f.id)" class="badge bg-success bg-soft text-success ms-1">Best value</span>
                                        </td>
                                        <td class="text-end">{{ qty(m.units_sold_30d || 0) }}</td>
                                        <td class="text-end d-none d-sm-table-cell" :class="m.product_id === bestValueId(f.id) ? 'text-success fw-semibold' : ''">{{ m.unit_price_comparison?.label || '—' }}</td>
                                        <td class="text-end" :class="stockOf(m) <= 0 ? 'text-danger fw-semibold' : ''">{{ stockOf(m) <= 0 ? 'Out' : qty(stockOf(m)) }}</td>
                                    </tr>
                                </template>
                            </template>
                            <tr v-if="!families.length"><td colspan="5" class="text-center text-muted py-4">No families yet.</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- ===== Right: the picked family (ProductDetails.aside style) ===== -->
        <div class="col-xl-4">
            <div class="card flat-card mb-0 family-aside">
                <div class="card-body">
                    <div v-if="!selectedId" class="text-center text-muted py-4">Click a family on the map or in the table.</div>
                    <template v-else-if="!selected">
                        <SkeletonLoader type="text" :lines="6" height="12px" />
                    </template>
                    <template v-else>
                        <div class="d-flex gap-3 align-items-center mb-3">
                            <div class="product-photo flex-shrink-0">
                                <img v-if="selected.image_url" :src="selected.image_url" alt="" @error="selected.image_url = null">
                                <span v-else class="fw-semibold text-primary font-size-18">{{ initials(selected.name) }}</span>
                            </div>
                            <div class="min-w-0 flex-grow-1">
                                <template v-if="renaming">
                                    <div class="input-group input-group-sm">
                                        <input v-model.trim="newName" class="form-control" maxlength="160" aria-label="Family name" @keyup.enter="rename()">
                                        <button type="button" class="btn btn-primary" :disabled="!newName || busy === 'rename'" @click="rename()">Save</button>
                                        <button type="button" class="btn btn-light" @click="renaming = false">Cancel</button>
                                    </div>
                                </template>
                                <h5 v-else class="mb-1 text-dark text-truncate">{{ selected.name }}</h5>
                                <p class="text-muted mb-0">{{ selected.tenant_category?.name || 'No category' }} · {{ selected.member_count }} sizes</p>
                            </div>
                        </div>

                        <!-- What to look at: sizes out, the top seller, the best value -->
                        <div class="legal-note mb-3" :class="notes.some((n) => n.tone !== 'success') ? 'is-warning' : 'is-info'">
                            <div class="fw-semibold text-dark mb-1">What to look at</div>
                            <div v-for="n in notes" :key="n.text" class="d-flex gap-2 mt-1">
                                <i class="mdi mdi-circle font-size-10 mt-1" :class="`text-${n.tone}`"></i><span>{{ n.text }}</span>
                            </div>
                        </div>

                        <h6 class="bg-light rounded px-2 py-2 mb-2">Sold in the last 30 days</h6>
                        <div v-for="m in selected.members" :key="m.product_id" class="mb-2">
                            <div class="d-flex justify-content-between font-size-12">
                                <span class="text-dark fw-medium">{{ m.size_label || m.name }}</span>
                                <span>{{ qty(m.units_sold_30d || 0) }} sold<template v-if="m.unit_price_comparison"> · {{ m.unit_price_comparison.label }}</template></span>
                            </div>
                            <!-- Square-ended bar (Kelvin's preference) -->
                            <div class="family-bar"><span :style="{ width: barWidth(m), backgroundColor: stockOf(m) <= 0 ? 'var(--bs-danger)' : 'var(--bs-primary)' }"></span></div>
                        </div>

                        <h6 class="bg-light rounded px-2 py-2 mt-3 mb-1">Details</h6>
                        <div class="detail-line"><span>Brand</span><span>{{ selected.brand || '—' }}</span></div>
                        <div class="detail-line"><span>Sizes</span><span class="text-end">{{ selected.members.map((m) => m.size_label || m.name).join(', ') }}</span></div>
                        <div class="detail-line"><span>Sold, 30 days</span><span>{{ qty(soldOf(selected.id)) }}</span></div>
                        <div class="detail-line"><span>In stock</span><span>{{ qty(selected.members.reduce((t, m) => t + stockOf(m), 0)) }}</span></div>

                        <div class="d-flex flex-wrap gap-2 mt-3">
                            <router-link to="/products/add" class="btn btn-primary btn-sm"><i class="mdi mdi-plus me-1"></i>Add a size</router-link>
                            <button type="button" class="btn btn-white btn-sm" @click="startRename()">Rename</button>
                            <button type="button" class="btn btn-white btn-sm" @click="emit('show-in-list', selected)">Show in list</button>
                        </div>
                    </template>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// Family.Map — the Family Map tab on Products & Prices (28 Nov 2026), built
// like the admin Catalogue's Tree View (map, open/close table, details card).
//
// API: GET /product-families (the list: category, sizes, price range, stock),
// GET /product-families/map (Prompt 21, live 29 Nov: units sold per family and
// size, stock state, the sizes band), GET /product-families/{id} (each size's
// price per 100 ml, stock per branch, units sold in 30 days), the suggestions
// with accept / dismiss, PATCH /product-families/{id} (rename).
// If the map API ever fails, "Sold" turns off and the map draws category →
// family from the list.
//
// Emits: open-product (product id), show-in-list (the family), changed.
// ---------------------------------------------------------------
import { ref, computed, onMounted } from 'vue'
import { Icon } from '@iconify/vue'

// API
import ProductsAPI from '@/api/products'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import GroupToggle from '@/components/Data-tools/Group.Toggle.vue'

// Utils
import { money } from '../helpers/productMeta'

const props = defineProps({
    branchId: { type: [Number, String], default: null },
})
const emit = defineEmits(['open-product', 'show-in-list', 'changed', 'toast'])

// Data
const families = ref([])
const details = ref({})            // family id → GET /product-families/{id}
const mapData = ref(null)          // the map API's answer, once it exists
const mapWaiting = ref(false)      // true while the map API is not there yet
const suggestions = ref([])
const loading = ref(true)
const busy = ref('')

// State
const selectedId = ref(null)
const open = ref({})
const showAllSuggestions = ref(false)
const renaming = ref(false)
const newName = ref('')

// One colour per category, in order
const CATEGORY_COLORS = ['#2164F3', '#E8833A', '#7B5CD6', '#198754', '#0B8FA8', '#CC9A06', '#D63384']

// ---- What the width shows ----
const measure = ref('stock')
const measures = computed(() => [
    { key: 'sold', label: 'Sold', waiting: mapWaiting.value },
    { key: 'stock', label: 'In stock', waiting: false },
    { key: 'sizes', label: 'Sizes', waiting: false },
])
const measureWord = computed(() => ({ sold: 'units sold in the last 30 days', stock: 'stock on hand', sizes: 'number of sizes' }[measure.value]))

// ---- Small helpers ----
const qty = (n) => Number(n || 0).toLocaleString('en-KE', { maximumFractionDigits: 2 })
const initials = (name = '') => name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
const isMissing = (e) => [404, 405].includes(e?.response?.status)
const detailOf = (id) => details.value[id] || null
const stockOf = (m) => (m.stock_per_branch || []).reduce((t, b) => t + Number(b.quantity || 0), 0)
const soldOf = (id) => (detailOf(id)?.members || []).reduce((t, m) => t + Number(m.units_sold_30d || 0), 0)
const totalSizes = computed(() => families.value.reduce((t, f) => t + Number(f.member_count || 0), 0))
// Units sold per family from the map API, so the table shows sales before a family is opened
const mapSold = computed(() => Object.fromEntries((mapData.value || []).flatMap((c) => c.families || []).map((f) => [f.id, Number(f.units_sold || 0)])))
function bestValueId(id) {
    const priced = (detailOf(id)?.members || []).filter((m) => m.unit_price_comparison?.value)
    if (priced.length < 2) return null
    return priced.reduce((a, b) => (b.unit_price_comparison.value < a.unit_price_comparison.value ? b : a)).product_id
}

// ---- The map's bands ----
// From the map API when it exists (sizes and units sold), else from the families list
const bands = computed(() => {
    const valueOf = (f) => (measure.value === 'sold' ? Number(f.units_sold || 0) : measure.value === 'sizes' ? Number(f.member_count || f.sizes?.length || 0) : Number(f.total_stock || 0))
    const unit = (n) => (measure.value === 'sizes' ? `${qty(n)} sizes` : measure.value === 'sold' ? `${qty(n)} sold` : `${qty(n)} in stock`)
    let groups
    if (mapData.value) {
        groups = mapData.value.map((c) => ({ name: c.category?.name || c.category || 'No category', families: c.families || [] }))
    } else {
        const byCat = {}
        families.value.forEach((f) => {
            const name = f.tenant_category?.name || 'No category'
            ;(byCat[name] = byCat[name] || []).push(f)
        })
        groups = Object.entries(byCat).map(([name, list]) => ({ name, families: list }))
    }
    return groups.map((g, i) => {
        const fams = g.families.map((f) => ({ ...f, weight: valueOf(f), valueText: unit(valueOf(f)) }))
        const total = fams.reduce((t, f) => t + f.weight, 0)
        return { key: g.name, name: g.name, color: CATEGORY_COLORS[i % CATEGORY_COLORS.length], families: fams, weight: total, valueText: unit(total) }
    }).sort((a, b) => b.weight - a.weight)
})

// ---- The picked family ----
const selected = computed(() => detailOf(selectedId.value))
const notes = computed(() => {
    const f = selected.value
    if (!f) return []
    const out = []
    const top = f.members.reduce((a, b) => (Number(b.units_sold_30d || 0) > Number(a?.units_sold_30d || 0) ? b : a), null)
    f.members.filter((m) => stockOf(m) <= 0).forEach((m) => out.push({
        tone: 'danger',
        text: `${m.size_label || m.name} is out of stock.${top && top.product_id !== m.product_id ? ` Customers can take the ${top.size_label || top.name} instead.` : ''}`,
    }))
    if (top && Number(top.units_sold_30d) > 0) out.push({ tone: 'success', text: `${top.size_label || top.name} sells most (${qty(top.units_sold_30d)} in 30 days).` })
    const best = f.members.find((m) => m.product_id === bestValueId(f.id))
    if (best) out.push({ tone: 'success', text: `${best.size_label || best.name} is the best value (${best.unit_price_comparison.label}).` })
    if (!out.length) out.push({ tone: 'secondary', text: 'No sales in the last 30 days yet.' })
    return out
})
function barWidth(m) {
    const max = Math.max(...selected.value.members.map((x) => Number(x.units_sold_30d || 0)), 0)
    return max ? `${Math.round((Number(m.units_sold_30d || 0) / max) * 100)}%` : '0%'
}
function suggestionLine(sg) {
    const sizes = (sg.products || []).map((p) => p.size_label || p.name).join(', ')
    return `${sg.suggested_name}: ${sizes} look like sizes of one product.`
}

// ---- Loading ----
async function getFamilies() {
    try {
        const params = { per_page: 100 }
        if (props.branchId) params.branch_id = props.branchId
        const { data } = await ProductsAPI.families(params)
        families.value = data.data || []
        if (!selectedId.value && families.value[0]) pick(families.value[0].id)
    } catch (error) {
        console.error('Error fetching families:', error)
    }
}
// The map API (Prompt 21): its absence is expected for now
async function getMap() {
    try {
        const params = { days: 30 }
        if (props.branchId) params.branch_id = props.branchId
        const { data } = await ProductsAPI.familyMap(params)
        mapData.value = data.data || []
        mapWaiting.value = false
        measure.value = 'sold'
    } catch (error) {
        mapWaiting.value = true
        if (!isMissing(error)) console.error('Error fetching the family map:', error)
    }
}
async function getSuggestions() {
    try {
        const { data } = await ProductsAPI.familySuggestions()
        suggestions.value = data.data || []
    } catch (error) {
        console.error('Error fetching family suggestions:', error)
    }
}
async function loadDetail(id, force = false) {
    if (!id || (details.value[id] && !force)) return
    try {
        const { data } = await ProductsAPI.family(id)
        details.value = { ...details.value, [id]: data.data }
    } catch (error) {
        console.error('Error fetching the family:', error)
    }
}
async function reload() {
    loading.value = true
    details.value = {}
    await Promise.all([getFamilies(), getMap(), getSuggestions()])
    loading.value = false
}

// ---- Actions ----
function pick(id) {
    selectedId.value = id
    renaming.value = false
    loadDetail(id)
}
function toggleFamily(id) {
    open.value = { ...open.value, [id]: !open.value[id] }
    if (open.value[id]) loadDetail(id)
}
function openAll() {
    open.value = Object.fromEntries(families.value.map((f) => [f.id, true]))
    families.value.forEach((f) => loadDetail(f.id))
}
function startRename() {
    newName.value = selected.value?.name || ''
    renaming.value = true
}
async function rename() {
    if (!newName.value || busy.value) return
    busy.value = 'rename'
    try {
        await ProductsAPI.updateFamily(selectedId.value, { name: newName.value })
        renaming.value = false
        await Promise.all([getFamilies(), loadDetail(selectedId.value, true)])
        emit('toast', { title: 'Family Renamed', message: `It is now called ${newName.value}.` })
        emit('changed')
    } catch (error) {
        console.error('Error renaming the family:', error)
        emit('toast', { error: true, title: 'Could Not Rename', message: error.response?.data?.message || 'Please try again.' })
    } finally {
        busy.value = ''
    }
}
async function acceptSuggestion(sg) {
    busy.value = 'accept'
    try {
        await ProductsAPI.acceptFamilySuggestion({ name: sg.suggested_name, product_ids: sg.product_ids })
        emit('toast', { title: 'Family Made', message: `${sg.suggested_name} now groups ${sg.product_ids.length} sizes.` })
        emit('changed')
        await reload()
    } catch (error) {
        console.error('Error accepting the suggestion:', error)
        emit('toast', { error: true, title: 'Could Not Group', message: error.response?.data?.message || 'Please try again.' })
    } finally {
        busy.value = ''
    }
}
async function dismissSuggestion(sg) {
    busy.value = 'dismiss'
    try {
        await ProductsAPI.dismissFamilySuggestion({ product_ids: sg.product_ids })
        suggestions.value = suggestions.value.filter((x) => x.signature !== sg.signature)
    } catch (error) {
        console.error('Error dismissing the suggestion:', error)
    } finally {
        busy.value = ''
    }
}

defineExpose({ reload })
onMounted(reload)
</script>

<style scoped>
/* The map (an icicle like the admin Category Map): flex columns, a child always under its parent */
.family-map-scroll { overflow-x: auto; }
.family-map { display: flex; gap: 3px; min-width: 560px; }
.family-map-col { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.family-map-row { display: flex; gap: 3px; }
.family-map-block { display: flex; flex-direction: column; align-items: flex-start; min-width: 0; padding: 8px 10px; border: 0; border-radius: 3px; text-align: left; white-space: nowrap; overflow: hidden; }
.family-map-block.is-category { color: #fff; }
.family-map-block.is-family { background-color: color-mix(in srgb, var(--tone) 18%, #fff); color: #343a40; transition: box-shadow 0.15s ease; }
.family-map-block.is-family:hover { box-shadow: inset 0 0 0 1px var(--tone); }
.family-map-block.is-family.is-picked { background-color: #343a40; color: #fff; box-shadow: 0 0 0 2px var(--bs-primary); }
.family-map-block.is-size { flex: 1 1 0; padding: 6px; font-size: 11px; background: #f8f9fa; border: 1px solid #e5e7eb; color: #495057; }
.family-map-block.is-size.is-low { background: #fff6da; border-color: #fbe3a6; color: #997404; }
.family-map-block.is-size.is-out { background: #fcebec; border-color: #f5c2c7; color: #dc3545; }
.family-map-name { font-weight: 600; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
.family-map-count { font-size: 11px; opacity: 0.85; }
.family-key { display: inline-block; width: 10px; height: 10px; vertical-align: -1px; border: 1px solid; }
.family-key.is-out { background: #fcebec; border-color: #f5c2c7; }
.family-key.is-low { background: #fff6da; border-color: #fbe3a6; }

/* Square-ended bars for sales per size */
.family-bar { height: 8px; margin-top: 4px; background: #eff2f7; }
.family-bar > span { display: block; height: 8px; transition: width 0.3s ease; }

/* The details card stays in view while the map scrolls (wide screens) */
@media (min-width: 1200px) { .family-aside { position: sticky; top: 90px; } }
</style>
