<template>
    <!-- What a recipe or a bundle is made of (29 Nov 2026): a Mojito's ingredients, a gift hamper's items -->
    <div class="recipe-ing">
        <!-- Search the shop's products (and supplies, for recipes) -->
        <div class="position-relative" @focusout="onSearchBlur">
            <label class="form-label" :for="searchId">{{ words.searchLabel }}</label>
            <div class="search-box mb-0 me-0">
                <div class="position-relative">
                    <input :id="searchId" v-model="query" type="text" class="form-control bg-white" autocomplete="off"
                        :placeholder="words.searchPlaceholder" :aria-label="words.searchLabel"
                        @input="onSearch" @focus="open = true" @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter.prevent="pickActive">
                    <i class="bx bx-search-alt search-icon fs-4"></i>
                </div>
            </div>

            <!-- Results -->
            <div v-if="open && query.trim().length >= 2" class="recipe-ing-results" role="listbox">
                <div v-if="searching" class="p-3"><SkeletonLoader type="text" :lines="3" height="12px" /></div>
                <template v-else>
                    <button v-for="(p, i) in results" :key="p.id" type="button" class="recipe-ing-result" :class="{ 'is-active': i === activeIndex }"
                        role="option" :aria-selected="i === activeIndex" @mousedown.prevent="addProduct(p)">
                        <span class="flex-grow-1 min-w-0">
                            <span class="d-block text-truncate fw-medium text-dark">{{ p.name }}</span>
                            <small class="text-muted">
                                <template v-if="isBundle">{{ money(p.selling_price) }} each · cost {{ p.cost_price !== null && p.cost_price !== undefined ? money(p.cost_price) : 'unknown' }}</template>
                                <template v-else>
                                    {{ p.is_for_sale === false ? 'Supply' : 'Product' }} · counted in {{ unitShort(p.unit) }}
                                    · {{ p.cost_price !== null && p.cost_price !== undefined ? `${money(p.cost_price)} per ${unitShort(p.unit)}` : 'no buying price' }}
                                </template>
                            </small>
                        </span>
                        <small class="text-muted flex-shrink-0">{{ stockLabel(p) }}</small>
                    </button>
                    <div v-if="!results.length" class="p-3 text-muted small">{{ words.noMatch(query.trim()) }}</div>
                </template>
            </div>
        </div>

        <!-- The lines -->
        <div v-if="lines.length" class="recipe-ing-list mt-3" role="list">
            <div v-for="(l, i) in lines" :key="l._key" class="recipe-ing-row" :class="{ 'is-untracked': l.is_untracked }" role="listitem">
                <span class="recipe-ing-icon"><Icon :icon="l.is_untracked ? 'ri:drop-line' : words.lineIcon" /></span>

                <!-- What -->
                <div class="recipe-ing-what min-w-0">
                    <template v-if="l.is_untracked">
                        <label class="recipe-ing-label" :for="`${idPrefix}Name${i}`">Not counted</label>
                        <input :id="`${idPrefix}Name${i}`" v-model.trim="l.name" type="text" maxlength="60" class="form-control form-control-sm" placeholder="e.g. Ice, lime wedge">
                    </template>
                    <template v-else>
                        <div class="recipe-ing-label">{{ isBundle ? 'Item' : l.product.is_for_sale === false ? 'Supply' : 'Product' }}</div>
                        <div class="fw-medium text-dark text-truncate" :title="l.product.name">{{ l.product.name }}</div>
                        <small v-if="usedUp(l)" class="text-muted">{{ usedUp(l) }}</small>
                    </template>
                </div>

                <!-- How much -->
                <div class="recipe-ing-qty">
                    <template v-if="l.is_untracked">
                        <label class="recipe-ing-label" :for="`${idPrefix}Cost${i}`">Cost each time</label>
                        <div class="input-group input-group-sm">
                            <span class="input-group-text">KSh</span>
                            <input :id="`${idPrefix}Cost${i}`" v-model="l.unit_cost" type="number" min="0" step="any" inputmode="decimal" class="form-control" placeholder="e.g. 10">
                        </div>
                    </template>
                    <template v-else>
                        <label class="recipe-ing-label" :for="`${idPrefix}Qty${i}`">{{ isBundle ? 'How many' : 'Amount' }}</label>
                        <div class="input-group input-group-sm">
                            <input :id="`${idPrefix}Qty${i}`" v-model="l.quantity" type="number" min="0" :step="isBundle ? 1 : 'any'" inputmode="decimal" class="form-control"
                                :class="{ 'is-invalid': errorFor(i) }" :placeholder="isBundle ? 'e.g. 1' : 'e.g. 50'">
                            <select v-model="l.measure" class="form-select flex-grow-0 w-auto" :aria-label="`Measure for ${l.product.name}`">
                                <option v-for="m in measuresFor(l.product)" :key="m.key" :value="m.key">{{ m.label }}</option>
                            </select>
                        </div>
                    </template>
                </div>

                <!-- Cost of this line -->
                <div class="recipe-ing-cost">
                    <div class="recipe-ing-label">Costs</div>
                    <span v-if="lineCost(l) !== null" class="fw-semibold text-dark">{{ money(lineCost(l)) }}</span>
                    <span v-else class="badge bg-warning bg-soft text-warning">No buying price</span>
                </div>

                <button type="button" class="btn btn-sm btn-soft-danger border border-danger-subtle recipe-ing-remove" :aria-label="`Remove ${l.name || l.product?.name || 'line'}`"
                    @click="remove(i)"><i class="mdi mdi-trash-can-outline"></i></button>
            </div>
        </div>

        <!-- Nothing yet -->
        <div v-else class="recipe-ing-empty mt-3">
            <Icon :icon="words.emptyIcon" class="fs-3 text-muted" />
            <div>
                <div class="fw-medium text-dark">{{ words.emptyTitle }}</div>
                <small class="text-muted">{{ words.emptyText }}</small>
            </div>
        </div>

        <button v-if="!isBundle" type="button" class="recipe-ing-add mt-2" @click="addUntracked()">
            <i class="mdi mdi-plus me-1"></i>Add something not counted <small class="text-muted fw-normal">· ice, garnish, a straw</small>
        </button>
        <small v-if="error" class="text-danger d-block mt-1">{{ error }}</small>

        <!-- What it all adds up to -->
        <div v-if="lines.length" class="recipe-ing-total mt-3" :class="{ 'has-three': isBundle }">
            <div>
                <div class="recipe-ing-label">{{ words.costLabel }}</div>
                <div class="fs-5 fw-semibold text-dark">{{ money(totals.cost) }}</div>
                <small v-if="!totals.complete" class="text-warning">Cost incomplete: {{ totals.missing.join(', ') }} {{ totals.missing.length === 1 ? 'has' : 'have' }} no buying price</small>
            </div>
            <div v-if="isBundle">
                <div class="recipe-ing-label">Sold separately</div>
                <div class="fs-5 fw-semibold text-dark">{{ money(totals.separatePrice) }}</div>
                <small class="text-muted">what the items cost one by one</small>
            </div>
            <div>
                <div class="recipe-ing-label">{{ words.canMakeLabel }}</div>
                <div class="fs-5 fw-semibold" :class="totals.canMake === 0 ? 'text-danger' : 'text-dark'">{{ totals.canMake === null ? '-' : totals.canMake }}</div>
                <small v-if="totals.limitedBy" class="text-muted">{{ totals.canMake === 0 ? 'Out of' : 'Limited by' }} {{ totals.limitedBy }}</small>
                <small v-else class="text-muted">with the stock you have now</small>
            </div>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// What a recipe or a bundle is made of (29 Nov 2026).
//
// mode="recipe" (Kelvin: "the ingredients thing", Prompt 22, QA RC):
//   measured amounts of the shop's products and supplies (50 ml rum, 10 g mint,
//   1 can) plus things not counted (ice, garnish) that only carry a cost.
// mode="bundle" (Kelvin, 28 Nov: "search an item, set its quantity, move to the
//   next", Prompt 10, QA BN): whole items for sale, by the piece or one of their
//   ways of selling (a 6-pack); it also shows what the items cost one by one.
//
// The cost and "can make" here are a guide worked out in the browser; the
// server keeps its own figures and decides at the Counter.
//
// v-model: the lines. Each line is either
//   { product, quantity, measure }  measure = 'base' | 'small' (g of a kg, ml of a litre) | `pack:<id>`
//   { is_untracked: true, name, unit_cost }   (recipes only)
// Emits `totals` ({ cost, complete, missing, canMake, limitedBy, separatePrice }) whenever they change.
// ---------------------------------------------------------------
import { ref, computed, watch } from 'vue'
import { Icon } from '@iconify/vue'

import ProductsAPI from '@/api/products'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import { unitShort, money } from '../helpers/productMeta'

const props = defineProps({
    modelValue: { type: Array, default: () => [] },
    mode: { type: String, default: 'recipe' },   // 'recipe' | 'bundle'
    error: { type: String, default: '' },
    errors: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['update:modelValue', 'totals'])

const isBundle = computed(() => props.mode === 'bundle')
const idPrefix = computed(() => (isBundle.value ? 'bun' : 'ing'))
const searchId = computed(() => (isBundle.value ? 'bundleItemSearch' : 'recipeIngredientSearch'))

// The words follow what is being made
const words = computed(() => (isBundle.value
    ? {
        searchLabel: 'Add an item',
        searchPlaceholder: 'Search what you sell, e.g. wine, chocolate, flowers',
        lineIcon: 'ri:gift-line',
        emptyIcon: 'ri:gift-line',
        emptyTitle: 'No items yet',
        emptyText: 'Search above, pick an item, set how many, then add the next: 1 bottle of wine, 2 chocolates, 1 card.',
        costLabel: 'Cost of the bundle',
        canMakeLabel: 'You can put together',
        noMatch: (q) => `Nothing for sale matches "${q}". Add it as a product first.`,
    }
    : {
        searchLabel: 'Add an ingredient',
        searchPlaceholder: 'Search your products and supplies, e.g. rum, mint, milk',
        lineIcon: 'ri:flask-line',
        emptyIcon: 'ri:goblet-line',
        emptyTitle: 'No ingredients yet',
        emptyText: 'Search above and add what goes into one serving: 50 ml rum, 10 g mint, 1 can of soda.',
        costLabel: 'Cost of one',
        canMakeLabel: 'You can make',
        noMatch: (q) => `Nothing matches "${q}". Add it as a product or supply first, or add it below as something not counted.`,
    }))

const lines = computed(() => props.modelValue)
const setLines = (next) => emit('update:modelValue', next)

// ---- Search ----
const query = ref('')
const results = ref([])
const searching = ref(false)
const open = ref(false)
const activeIndex = ref(0)
let timer = null

// Recipes take goods and supplies; bundles take goods that are for sale. Never services, bundles or recipes.
const usable = (p) => !['service', 'bundle', 'recipe'].includes(p.type) && (!isBundle.value || p.is_for_sale !== false)

function onSearch() {
    open.value = true
    clearTimeout(timer)
    const q = query.value.trim()
    if (q.length < 2) { results.value = []; return }
    searching.value = true
    timer = setTimeout(async () => {
        try {
            const { data } = await ProductsAPI.list({ q, per_page: 8, ...(isBundle.value ? { is_for_sale: 1 } : {}) })
            // Skip what's already in, so the same item isn't added twice
            const inside = new Set(lines.value.filter((l) => !l.is_untracked).map((l) => l.product.id))
            results.value = (data.data || []).filter((p) => usable(p) && !inside.has(p.id))
            activeIndex.value = 0
        } catch (e) {
            console.error('Error searching products:', e)
            results.value = []
        } finally {
            searching.value = false
        }
    }, 300)
}
function onSearchBlur(e) { if (!e.currentTarget.contains(e.relatedTarget)) open.value = false }
function move(step) { if (results.value.length) activeIndex.value = (activeIndex.value + step + results.value.length) % results.value.length }
function pickActive() { const p = results.value[activeIndex.value]; if (p) addProduct(p) }

// ---- Measures: the stock unit, a smaller unit for kg/litre (recipes), and the ways it's sold ----
const SMALLER = { kg: { key: 'g', factor: 1000 }, litre: { key: 'ml', factor: 1000 } }
function measuresFor(p) {
    const out = [{ key: 'base', label: unitShort(p.unit), units: 1, price: Number(p.selling_price) || 0 }]
    const small = SMALLER[p.unit]
    if (small && !isBundle.value) out.push({ key: 'small', label: small.key, units: 1 / small.factor, price: (Number(p.selling_price) || 0) / small.factor })
    for (const k of p.packs || []) {
        if (k.is_measured || !(Number(k.units) > 0) || !k.id) continue
        out.push({ key: `pack:${k.id}`, label: k.name, units: Number(k.units), packId: k.id, price: Number(k.selling_price) || 0 })
    }
    return out
}
// A sensible first measure: ml of a litre bottle, g of a kg bag (recipes); otherwise the stock unit
const firstMeasure = (p) => (SMALLER[p.unit] && !isBundle.value ? 'small' : 'base')

function addProduct(p) {
    setLines([...lines.value, { _key: `i${p.id}${Date.now()}`, product: p, quantity: isBundle.value ? 1 : '', measure: firstMeasure(p) }])
    query.value = ''
    results.value = []
    open.value = false
    // Jump to the amount of the line just added
    setTimeout(() => { const el = document.getElementById(`${idPrefix.value}Qty${lines.value.length - 1}`); el?.focus(); el?.select?.() }, 50)
}
function addUntracked() {
    setLines([...lines.value, { _key: `u${Date.now()}`, is_untracked: true, name: '', unit_cost: '' }])
    setTimeout(() => document.getElementById(`${idPrefix.value}Name${lines.value.length - 1}`)?.focus(), 50)
}
function remove(i) { setLines(lines.value.filter((_, n) => n !== i)) }

// ---- Figures per line ----
const measureOf = (l) => measuresFor(l.product).find((x) => x.key === l.measure) || { units: 1, price: Number(l.product.selling_price) || 0 }
// How much of the item's stock unit one serving / one bundle uses
function baseUnits(l) {
    const q = Number(l.quantity)
    if (!(q > 0)) return 0
    return Math.round(q * measureOf(l).units * 10000) / 10000
}
function lineCost(l) {
    if (l.is_untracked) return l.unit_cost === '' ? 0 : Math.round((Number(l.unit_cost) || 0) * 100) / 100
    const c = l.product.cost_price
    if (c === null || c === undefined || c === '') return null
    return Math.round(baseUnits(l) * Number(c) * 100) / 100
}
// What the customer would pay for this line bought on its own
function linePrice(l) {
    if (l.is_untracked) return 0
    const q = Number(l.quantity)
    return q > 0 ? Math.round(q * measureOf(l).price * 100) / 100 : 0
}
// "30 servings per bottle" style hint (recipes), only when a display pack makes it meaningful
function usedUp(l) {
    if (isBundle.value) return ''
    const b = baseUnits(l)
    if (!b) return ''
    const display = (l.product.packs || []).find((k) => k.is_display && Number(k.units) > 0 && !k.is_measured)
    if (!display || l.measure === `pack:${display.id}`) return ''
    const servings = Math.floor(Number(display.units) / b)
    return servings > 0 ? `${servings} servings per ${display.name.toLowerCase()}` : ''
}
const stockLabel = (p) => (p.total_stock === null || p.total_stock === undefined ? 'Not counted' : p.stock_display || `${Number(p.total_stock)} ${unitShort(p.unit)}`)
const errorFor = (i) => props.errors[`components.${i}.quantity`] || props.errors[`components.${i}.product_id`]

// ---- Totals: cost, what it'd cost one by one, and how many the stock allows ----
const totals = computed(() => {
    let cost = 0
    let separatePrice = 0
    const missing = []
    let canMake = null
    let limitedBy = ''
    for (const l of lines.value) {
        const c = lineCost(l)
        if (c === null) missing.push(l.product.name)
        else cost += c
        separatePrice += linePrice(l)
        if (l.is_untracked) continue
        const b = baseUnits(l)
        const stock = l.product.total_stock
        if (!b || stock === null || stock === undefined) continue
        const n = Math.max(Math.floor(Number(stock) / b), 0)
        if (canMake === null || n < canMake) { canMake = n; limitedBy = l.product.name }
    }
    return {
        cost: Math.round(cost * 100) / 100,
        separatePrice: Math.round(separatePrice * 100) / 100,
        complete: missing.length === 0, missing, canMake, limitedBy,
    }
})
watch(totals, (t) => emit('totals', t), { immediate: true, deep: true })

// What the API takes: product lines in the stock unit or a way of selling; untracked lines with a cost (recipes)
function toPayload() {
    return lines.value.map((l, i) => {
        if (l.is_untracked) return { name: l.name, unit_cost: Number(l.unit_cost) || 0, sort_order: i }
        const m = measuresFor(l.product).find((x) => x.key === l.measure)
        if (m?.packId) return { product_id: l.product.id, pack_id: m.packId, quantity: Number(l.quantity), sort_order: i }
        return { product_id: l.product.id, quantity: baseUnits(l), sort_order: i }
    })
}
defineExpose({ toPayload })
</script>

<style scoped>
.recipe-ing-results {
    position: absolute; left: 0; right: 0; top: 100%; z-index: 20; margin-top: 4px;
    background: #fff; border: 1px solid #e4e8ef; border-radius: 8px; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
    max-height: 320px; overflow-y: auto;
}
.recipe-ing-result { display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 14px; border: 0; background: transparent; text-align: left; }
.recipe-ing-result + .recipe-ing-result { border-top: 1px solid #f1f3f7; }
.recipe-ing-result:hover, .recipe-ing-result.is-active { background: #f3f7ff; }
.recipe-ing-list { display: flex; flex-direction: column; gap: 8px; }
.recipe-ing-row {
    display: grid; grid-template-columns: 36px minmax(0, 1.4fr) minmax(0, 1.2fr) minmax(80px, 0.6fr) 34px;
    gap: 12px; align-items: center; padding: 10px 12px; background: #fff; border: 1px solid #e4e8ef; border-radius: 8px;
}
.recipe-ing-row.is-untracked { background: #fafbfc; border-style: dashed; }
.recipe-ing-icon { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 50%; background: #eef4ff; color: #2164F3; font-size: 16px; }
.recipe-ing-row.is-untracked .recipe-ing-icon { background: #f1f3f7; color: #74788d; }
.recipe-ing-label { display: block; font-size: 11px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.03em; color: #74788d; margin-bottom: 3px; }
.recipe-ing-remove { width: 34px; height: 31px; padding: 0; }
.recipe-ing-empty { display: flex; gap: 12px; align-items: center; padding: 14px; border: 1px dashed #c3cad6; border-radius: 8px; background: #fff; }
.recipe-ing-add {
    display: block; width: 100%; padding: 9px 14px; border: 1px dashed #c3cad6; border-radius: 8px; background: transparent;
    color: var(--bs-primary); font-weight: 600; text-align: left; transition: border-color 0.15s ease, background-color 0.15s ease;
}
.recipe-ing-add:hover { border-color: var(--bs-primary); background: #f3f7ff; }
.recipe-ing-total { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 12px 14px; border: 1px solid #e4e8ef; border-radius: 8px; background: #fff; }
.recipe-ing-total.has-three { grid-template-columns: repeat(3, 1fr); }

@media (max-width: 767.98px) {
    .recipe-ing-row { grid-template-columns: 32px minmax(0, 1fr) 34px; row-gap: 8px; }
    .recipe-ing-what { grid-column: 2; }
    .recipe-ing-qty { grid-column: 2; grid-row: 2; }
    .recipe-ing-cost { grid-column: 2; grid-row: 3; }
    .recipe-ing-remove { grid-column: 3; grid-row: 1; }
    .recipe-ing-total.has-three { grid-template-columns: 1fr 1fr; }
}
</style>
