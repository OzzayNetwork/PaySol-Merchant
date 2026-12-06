<template>
    <!-- Bulk shelf price & barcode label printing modal (POST /products/labels, up to 200 items + 200 packs per PDF) -->
    <div
        ref="modalEl"
        class="modal fade"
        tabindex="-1"
        aria-labelledby="bulkLabelsModalTitle"
        aria-hidden="true"
    >
        <div class="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable modal-fullscreen-sm-down">
            <div class="modal-content flat-card border">
                <div class="modal-header border-bottom">
                    <div class="d-flex align-items-center gap-2 min-w-0">
                        <span class="avatar-xs flex-shrink-0">
                            <span class="avatar-title rounded-circle bg-primary-subtle text-primary font-size-16">
                                <Icon icon="ri:barcode-box-line" />
                            </span>
                        </span>
                        <div class="min-w-0">
                            <h5 id="bulkLabelsModalTitle" class="modal-title fw-semibold text-dark mb-0 text-truncate">
                                Bulk Print Barcode &amp; Price Labels
                            </h5>
                            <div class="text-muted font-size-12 text-truncate">
                                Print thermal stickers or A4 sheets for multiple items at once
                            </div>
                        </div>
                    </div>
                    <button
                        type="button"
                        class="btn-close"
                        :disabled="printing"
                        aria-label="Close"
                        @click="close"
                    ></button>
                </div>

                <div class="modal-body p-0">
                    <div class="row g-0">
                        <!-- Left column: Pick products to label -->
                        <div class="col-lg-7 border-end-lg d-flex flex-column">
                            <div class="p-3 border-bottom bg-light text-dark">
                                <div class="row g-2 align-items-center">
                                    <div class="col-sm-7">
                                        <div class="search-box mb-0 me-0">
                                            <div class="position-relative">
                                                <input
                                                    v-model="searchQuery"
                                                    type="text"
                                                    class="form-control bg-white"
                                                    placeholder="Search items or barcodes..."
                                                    spellcheck="false"
                                                    @input="onSearch"
                                                >
                                                <i class="bx bx-search-alt search-icon fs-5"></i>
                                                <i
                                                    v-if="searchQuery"
                                                    class="mdi mdi-close search-icon cursor-pointer fs-5"
                                                    style="left: unset; right: 10px;"
                                                    title="Clear search"
                                                    @click="searchQuery = ''; fetchCatalog()"
                                                ></i>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-sm-5">
                                        <select v-model="categoryFilter" class="form-select" @change="fetchCatalog()">
                                            <option :value="null">All categories</option>
                                            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
                                        </select>
                                    </div>
                                </div>

                                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-2 pt-1">
                                    <div class="d-flex flex-wrap align-items-center gap-3">
                                        <div class="form-check form-switch design-switch mb-0">
                                            <input id="bulkBarcodeOnly" v-model="withBarcodeOnly" class="form-check-input" type="checkbox">
                                            <label class="form-check-label font-size-12 fw-medium" for="bulkBarcodeOnly">With barcode only</label>
                                        </div>
                                        <div class="form-check form-switch design-switch mb-0">
                                            <input id="bulkIncludePacks" v-model="includePacks" class="form-check-input" type="checkbox">
                                            <label class="form-check-label font-size-12 fw-medium" for="bulkIncludePacks">Include pack labels</label>
                                        </div>
                                    </div>
                                    <div class="d-flex align-items-center gap-2">
                                        <button
                                            type="button"
                                            class="btn btn-sm btn-white border"
                                            :disabled="!filteredCatalog.length"
                                            @click="selectVisible"
                                        >
                                            Select visible ({{ filteredCatalog.length }})
                                        </button>
                                        <button
                                            v-if="selectedList.length"
                                            type="button"
                                            class="btn btn-sm btn-soft-danger border border-danger-subtle"
                                            @click="clearSelection"
                                        >
                                            Clear
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- Catalog checklist -->
                            <div class="bulk-label-list flex-grow-1">
                                <div v-if="loadingCatalog" class="p-3">
                                    <div v-for="i in 5" :key="i" class="d-flex align-items-center gap-2 py-2 border-bottom">
                                        <SkeletonLoader width="18px" height="18px" custom-radius="4px" />
                                        <SkeletonLoader width="36px" height="36px" custom-radius="6px" />
                                        <div class="flex-grow-1">
                                            <SkeletonLoader type="text" width="55%" height="12px" class="mb-1" />
                                            <SkeletonLoader type="text" width="35%" height="10px" />
                                        </div>
                                    </div>
                                </div>

                                <div v-else-if="!filteredCatalog.length" class="text-center p-5 text-muted">
                                    <Icon icon="ri:barcode-line" style="font-size: 48px;" class="opacity-50 mb-2" />
                                    <div class="fw-semibold text-dark mb-1">No matching printable items</div>
                                    <small>Try clearing the search or turning off "With barcode only".</small>
                                </div>

                                <div v-else>
                                    <label
                                        v-for="p in filteredCatalog"
                                        :key="p.id"
                                        class="bulk-label-row d-flex align-items-center gap-2 px-3 py-2 border-bottom mb-0 cursor-pointer"
                                        :class="{ 'is-checked': isSelected(p.id) }"
                                    >
                                        <input
                                            type="checkbox"
                                            class="form-check-input flex-shrink-0 mt-0"
                                            :checked="isSelected(p.id)"
                                            @change="toggleProduct(p)"
                                        >
                                        <div class="product-photo is-tiny flex-shrink-0">
                                            <img v-if="p.image_url" :src="p.image_url" :alt="p.name" @error="p.image_url = null">
                                            <Icon v-else :icon="p.type === 'recipe' ? 'ri:goblet-line' : p.type === 'bundle' ? 'ri:gift-line' : 'ri:box-3-line'" class="text-muted fs-5" />
                                        </div>
                                        <div class="min-w-0 flex-grow-1">
                                            <div class="d-flex align-items-center gap-2">
                                                <span class="fw-semibold text-dark text-truncate">{{ p.name }}</span>
                                                <span v-if="p.size_label" class="text-muted font-size-12 flex-shrink-0">{{ p.size_label }}</span>
                                            </div>
                                            <div class="text-muted font-size-11 text-truncate">
                                                <template v-if="p.barcode">{{ p.barcode }}</template>
                                                <span v-else class="text-warning">No barcode (price tag only)</span>
                                                <template v-if="(p.packs || []).length">
                                                    · +{{ p.packs.length }} {{ p.packs.length === 1 ? 'pack' : 'packs' }}
                                                </template>
                                            </div>
                                        </div>
                                        <div class="fw-semibold text-dark font-size-13 text-nowrap flex-shrink-0">
                                            {{ money(p.selling_price) }}
                                        </div>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <!-- Right column: Size, Copies, Branch & Queued Summary -->
                        <div class="col-lg-5 p-3 d-flex flex-column gap-3 bg-light text-dark">
                            <div v-if="branches.length > 1">
                                <label for="bulkLabelBranch" class="form-label fw-semibold font-size-13 mb-1">Branch pricing</label>
                                <select id="bulkLabelBranch" v-model="selectedBranchId" class="form-select">
                                    <option v-for="b in branches" :key="b.id" :value="b.id">
                                        {{ b.name }}{{ b.is_main ? ' (Main)' : '' }}
                                    </option>
                                </select>
                            </div>

                            <div>
                                <label class="form-label fw-semibold font-size-13 mb-2">Label size</label>
                                <div class="row g-2">
                                    <div v-for="sz in LABEL_SIZES" :key="sz.key" class="col-4">
                                        <button
                                            type="button"
                                            class="w-100 text-start p-2 rounded border bg-white label-size-card"
                                            :class="{ 'is-selected': labelSize === sz.key }"
                                            @click="labelSize = sz.key"
                                        >
                                            <div class="fw-semibold text-dark font-size-13">{{ sz.label }}</div>
                                            <div class="text-muted font-size-11">{{ sz.hint }}</div>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label for="bulkLabelCopies" class="form-label fw-semibold font-size-13 mb-1">Copies per item</label>
                                <div class="d-flex align-items-center gap-2 flex-wrap">
                                    <input
                                        id="bulkLabelCopies"
                                        v-model.number="copies"
                                        type="number"
                                        min="1"
                                        max="50"
                                        class="form-control"
                                        style="max-width: 100px;"
                                    >
                                    <div class="d-flex flex-wrap gap-1">
                                        <button
                                            v-for="preset in [1, 2, 4, 12, 24]"
                                            :key="preset"
                                            type="button"
                                            class="btn btn-sm"
                                            :class="copies === preset ? 'btn-soft-primary border border-primary-subtle fw-semibold' : 'btn-white border'"
                                            @click="copies = preset"
                                        >
                                            {{ preset }}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div class="card flat-card mb-0 bg-white flex-grow-1 d-flex flex-column">
                                <div class="card-body p-3 d-flex flex-column">
                                    <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                                        <span class="fw-semibold text-dark font-size-13">Print Queue</span>
                                        <span class="badge bg-primary-subtle text-primary font-size-11">
                                            {{ totalLabels }} {{ totalLabels === 1 ? 'label' : 'labels' }}
                                        </span>
                                    </div>
                                    <div class="text-muted font-size-12 mb-2">
                                        {{ selectedProductIds.length }} {{ selectedProductIds.length === 1 ? 'product' : 'products' }}
                                        <template v-if="includePacks && selectedPackIds.length">
                                            + {{ selectedPackIds.length }} {{ selectedPackIds.length === 1 ? 'pack' : 'packs' }}
                                        </template>
                                        · {{ safeCopies }} {{ safeCopies === 1 ? 'copy' : 'copies' }} each
                                        <template v-if="labelSize === 'A4-24' && totalLabels">
                                            ({{ Math.ceil(totalLabels / 24) }} A4 {{ Math.ceil(totalLabels / 24) === 1 ? 'page' : 'pages' }})
                                        </template>
                                    </div>

                                    <div v-if="!selectedList.length" class="text-muted font-size-12 my-auto py-3 text-center">
                                        Tick products on the left to add them to your print batch.
                                    </div>
                                    <div v-else class="bulk-queue-chips d-flex flex-wrap gap-1 overflow-auto" style="max-height: 150px;">
                                        <span
                                            v-for="item in selectedList"
                                            :key="item.id"
                                            class="badge font-size-11 fw-medium d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1"
                                            :style="productTagStyle(PRODUCT_TAG_TONES.blue)"
                                        >
                                            <span class="text-truncate" style="max-width: 150px;">{{ item.name }}</span>
                                            <a
                                                href="javascript:void(0);"
                                                class="d-inline-flex align-items-center"
                                                :style="{ color: PRODUCT_TAG_TONES.blue.color }"
                                                title="Remove"
                                                @click.prevent="removeSelected(item.id)"
                                            >
                                                <i class="mdi mdi-close"></i>
                                            </a>
                                        </span>
                                    </div>

                                    <p v-if="overLimit" class="text-warning font-size-11 mt-2 mb-0">
                                        Maximum 200 products and 200 packs per PDF batch — remove extra items first.
                                    </p>
                                </div>
                            </div>

                            <p v-if="errorMsg" class="text-danger font-size-12 mb-0">
                                <Icon icon="ri:alert-line" class="me-1 align-middle" />{{ errorMsg }}
                            </p>
                        </div>
                    </div>
                </div>

                <div class="modal-footer border-top">
                    <button type="button" class="btn btn-white border" :disabled="printing" @click="close">
                        Cancel
                    </button>
                    <button
                        type="button"
                        class="btn btn-primary fw-semibold d-inline-flex align-items-center gap-2"
                        :disabled="printing || !selectedList.length || overLimit"
                        @click="generate"
                    >
                        <span v-if="printing" class="spinner-border spinner-border-sm"></span>
                        <Icon v-else icon="ri:printer-line" />
                        <span>Generate {{ totalLabels || '' }} PDF {{ totalLabels === 1 ? 'Label' : 'Labels' }}</span>
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// BulkLabelsModal — multi-product & pack shelf price / barcode label
// PDF generator calling POST /products/labels (max 200 products +
// 200 packs, sizes 50x30 | 38x25 | A4-24, 1..50 copies).
// Can open empty (browse/filter/select all visible) or pre-seeded from
// checked rows on Products & Prices.
// ---------------------------------------------------------------
import { Icon } from '@iconify/vue'
import { computed, onBeforeUnmount, ref } from 'vue'

// API
import ProductsAPI from '@/api/products'
import { useAuthStore } from '@/stores/auth'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'

// Utils
import {
    money,
    PRODUCT_TAG_TONES,
    productTagStyle,
    LABEL_SIZES,
    openLabelPdfBlob,
    extractBlobApiError,
} from '../helpers/productMeta'

const props = defineProps({
    categories: { type: Array, default: () => [] },
    loadedProducts: { type: Array, default: () => [] },
})

const emit = defineEmits(['toast'])
const authStore = useAuthStore()

const modalEl = ref(null)
const searchQuery = ref('')
const categoryFilter = ref(null)
const withBarcodeOnly = ref(false)
const includePacks = ref(false)
const labelSize = ref('50x30')
const copies = ref(1)
const selectedBranchId = ref(null)

const catalog = ref([])
const loadingCatalog = ref(false)
const selectedMap = ref({}) // { [productId]: productObject }
const printing = ref(false)
const errorMsg = ref('')

let searchTimer = null

const branches = computed(() => authStore.accessibleBranches || [])
const safeCopies = computed(() => Math.max(1, Math.min(50, Number(copies.value) || 1)))

const isPrintable = (p) => p && p.is_for_sale !== false && p.type !== 'service'

const filteredCatalog = computed(() =>
    catalog.value.filter((p) => isPrintable(p) && (!withBarcodeOnly.value || Boolean(p.barcode))),
)

const selectedList = computed(() => Object.values(selectedMap.value))
const selectedProductIds = computed(() => selectedList.value.map((p) => String(p.id)))
const selectedPackIds = computed(() => {
    if (!includePacks.value) return []
    const ids = []
    for (const p of selectedList.value) {
        for (const k of p.packs || []) {
            if (k?.id != null) ids.push(Number(k.id))
        }
    }
    return [...new Set(ids)]
})

const totalLabels = computed(() => (selectedProductIds.value.length + selectedPackIds.value.length) * safeCopies.value)
const overLimit = computed(() => selectedProductIds.value.length > 200 || selectedPackIds.value.length > 200)

function isSelected(id) {
    return Boolean(selectedMap.value[String(id)])
}

function toggleProduct(p) {
    const id = String(p.id)
    const next = { ...selectedMap.value }
    if (next[id]) delete next[id]
    else next[id] = p
    selectedMap.value = next
}

function removeSelected(id) {
    const next = { ...selectedMap.value }
    delete next[String(id)]
    selectedMap.value = next
}

function selectVisible() {
    const next = { ...selectedMap.value }
    for (const p of filteredCatalog.value) {
        next[String(p.id)] = p
    }
    selectedMap.value = next
}

function clearSelection() {
    selectedMap.value = {}
}

async function fetchCatalog() {
    loadingCatalog.value = true
    errorMsg.value = ''
    try {
        const params = { page: 1, per_page: 100, is_for_sale: 1, sort_by: 'name', sort_order: 'asc' }
        if (searchQuery.value.trim()) params.q = searchQuery.value.trim()
        if (categoryFilter.value) params.tenant_category_id = categoryFilter.value
        const { data } = await ProductsAPI.list(params)
        catalog.value = (data?.data || []).filter(isPrintable)
    } catch {
        catalog.value = (props.loadedProducts || []).filter(isPrintable)
    } finally {
        loadingCatalog.value = false
    }
}

function onSearch() {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(fetchCatalog, 300)
}

function open(preselected = []) {
    errorMsg.value = ''
    printing.value = false
    copies.value = 1
    searchQuery.value = ''
    categoryFilter.value = null
    selectedBranchId.value = authStore.activeBranch?.id || branches.value[0]?.id || null

    const initial = {}
    for (const p of preselected || []) {
        if (isPrintable(p)) initial[String(p.id)] = p
    }
    selectedMap.value = initial

    if (props.loadedProducts?.length) {
        catalog.value = props.loadedProducts.filter(isPrintable)
    }
    window.bootstrap?.Modal?.getOrCreateInstance(modalEl.value)?.show()
    fetchCatalog()
}

function close() {
    if (printing.value) return
    window.bootstrap?.Modal?.getInstance(modalEl.value)?.hide()
}

async function generate() {
    if (!selectedList.value.length || overLimit.value || printing.value) return
    printing.value = true
    errorMsg.value = ''
    try {
        const payload = {
            product_ids: selectedProductIds.value,
            size: labelSize.value,
            copies: safeCopies.value,
        }
        if (selectedPackIds.value.length) payload.pack_ids = selectedPackIds.value
        if (selectedBranchId.value) payload.branch_id = Number(selectedBranchId.value)

        const { data } = await ProductsAPI.labels(payload)
        openLabelPdfBlob(data, `paysol-labels-${labelSize.value}.pdf`)
        emit('toast', {
            title: 'Bulk Labels Ready',
            message: `Prepared ${totalLabels.value} ${labelSize.value} label${totalLabels.value === 1 ? '' : 's'} across ${selectedProductIds.value.length} item${selectedProductIds.value.length === 1 ? '' : 's'}.`,
        })
        window.bootstrap?.Modal?.getInstance(modalEl.value)?.hide()
    } catch (error) {
        errorMsg.value = await extractBlobApiError(error, 'Could not generate bulk barcode labels. Please try again.')
    } finally {
        printing.value = false
    }
}

onBeforeUnmount(() => {
    clearTimeout(searchTimer)
    if (modalEl.value) window.bootstrap?.Modal?.getInstance(modalEl.value)?.dispose()
})

defineExpose({ open })
</script>

<style scoped>
.bulk-label-list {
    max-height: 410px;
    min-height: 260px;
    overflow-y: auto;
}
.bulk-label-row:hover {
    background-color: #f8fafc;
}
.bulk-label-row.is-checked {
    background-color: #f0f5ff;
}
.label-size-card {
    transition: border-color 0.15s ease, background-color 0.15s ease;
    cursor: pointer;
}
.label-size-card:hover {
    border-color: #93c5fd !important;
}
.label-size-card.is-selected {
    border-color: #2164f3 !important;
    background-color: #eef4ff !important;
}

.design-switch { display: inline-flex; align-items: center; gap: 8px; min-height: 24px; padding-left: 0; }
.design-switch .form-check-input {
    flex-shrink: 0; float: none; width: 44px; height: 24px; margin: 0; cursor: pointer;
    background-color: #ced4da;
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='4' fill='%23fff'/%3e%3c/svg%3e");
    background-repeat: no-repeat; background-size: 18px 18px; background-position: left 3px center;
    border: 0; border-radius: 12px; transition: background-color 0.15s ease, background-position 0.15s ease;
}
.design-switch .form-check-input:checked,
.design-switch .form-check-input:focus {
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='4' fill='%23fff'/%3e%3c/svg%3e");
}
.design-switch .form-check-input:checked { background-color: #2164f3; background-position: right 3px center; }
.design-switch .form-check-input:focus { border: 0; box-shadow: 0 0 0 3px rgba(33, 100, 243, 0.2); }
.design-switch .form-check-label { margin-bottom: 0; cursor: pointer; }

@media (min-width: 992px) {
    .border-end-lg {
        border-right: 1px solid var(--bs-border-color, #eff2f7);
    }
}
</style>
