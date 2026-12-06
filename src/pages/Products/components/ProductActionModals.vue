<template>
    <!-- Shared confirmation + label printing modals for Products & Prices list and Product Details -->
    <div>
        <!-- Stop selling (Deactivate) / Start selling again (Reactivate) / Delete confirmation -->
        <div
            ref="confirmModalEl"
            class="modal fade"
            tabindex="-1"
            aria-labelledby="productActionConfirmTitle"
            aria-hidden="true"
        >
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content flat-card border">
                    <div class="modal-header border-bottom">
                        <div class="d-flex align-items-center gap-2 min-w-0">
                            <span
                                class="avatar-xs flex-shrink-0"
                            >
                                <span
                                    class="avatar-title rounded-circle font-size-16"
                                    :class="confirmTone.avatarClass"
                                >
                                    <Icon :icon="confirmTone.icon" />
                                </span>
                            </span>
                            <h5 id="productActionConfirmTitle" class="modal-title fw-semibold text-dark text-truncate mb-0">
                                {{ confirmTitle }}
                            </h5>
                        </div>
                        <button
                            type="button"
                            class="btn-close"
                            :disabled="busy"
                            aria-label="Close"
                            @click="closeConfirm"
                        ></button>
                    </div>

                    <div class="modal-body">
                        <div v-if="targetProduct" class="d-flex align-items-center gap-2 p-2 rounded border bg-light mb-3">
                            <div class="product-photo is-tiny flex-shrink-0">
                                <img
                                    v-if="targetProduct.image_url"
                                    :src="targetProduct.image_url"
                                    :alt="targetProduct.name"
                                    @error="targetProduct.image_url = null"
                                >
                                <Icon v-else :icon="productIcon(targetProduct)" class="text-muted fs-5" />
                            </div>
                            <div class="min-w-0 flex-grow-1">
                                <div class="fw-semibold text-dark text-truncate">{{ targetProduct.name }}</div>
                                <div class="text-muted font-size-12 text-truncate">
                                    {{ targetProduct.is_for_sale === false ? 'Not sold on counter' : money(targetProduct.selling_price) }}
                                    <template v-if="targetProduct.barcode"> · {{ targetProduct.barcode }}</template>
                                </div>
                            </div>
                        </div>

                        <!-- Blocking delete state when item already has history (offer Stop selling instead) -->
                        <div v-if="deleteBlockedReasons.length" class="alert alert-warning mb-0 d-flex align-items-start gap-2">
                            <Icon icon="ri:error-warning-line" class="fs-5 flex-shrink-0 mt-1" />
                            <div class="font-size-13">
                                <div class="fw-semibold mb-1">Cannot delete this item</div>
                                <p class="mb-2">{{ deleteBlockedMessage }}</p>
                                <ul class="ps-3 mb-0">
                                    <li v-for="r in deleteBlockedReasons" :key="r">{{ REASON_LABELS[r] || r }}</li>
                                </ul>
                            </div>
                        </div>

                        <!-- Recipe confirmation warning when used in active recipes (409 -> confirm_used_in_recipes=1) -->
                        <div v-else-if="blockingRecipes.length" class="alert alert-warning mb-0 d-flex align-items-start gap-2">
                            <Icon icon="ri:flask-line" class="fs-5 flex-shrink-0 mt-1" />
                            <div class="font-size-13">
                                <div class="fw-semibold mb-1">Used as an ingredient in active recipes</div>
                                <p class="mb-2">Deleting this item will remove it from these recipes:</p>
                                <ul class="ps-3 mb-0">
                                    <li v-for="rc in blockingRecipes" :key="rc.id || rc.name">{{ rc.name || rc }}</li>
                                </ul>
                            </div>
                        </div>

                        <!-- Standard prompt copy -->
                        <p v-else class="text-muted mb-0 font-size-13">{{ confirmMessage }}</p>

                        <p v-if="confirmError" class="text-danger font-size-12 mt-2 mb-0">
                            <Icon icon="ri:alert-line" class="me-1 align-middle" />{{ confirmError }}
                        </p>
                    </div>

                    <div class="modal-footer border-top">
                        <button type="button" class="btn btn-white" :disabled="busy" @click="closeConfirm">
                            Cancel
                        </button>

                        <!-- Fallback when delete is blocked by existing sales/stock: offer 1-click deactivate -->
                        <button
                            v-if="deleteBlockedReasons.length && targetProduct?.is_active"
                            type="button"
                            class="btn btn-warning fw-semibold"
                            :disabled="busy"
                            @click="switchToDeactivate"
                        >
                            <span v-if="busy" class="spinner-border spinner-border-sm me-1"></span>
                            Deactivate (Stop selling) instead
                        </button>

                        <!-- Recipe delete force-confirm -->
                        <button
                            v-else-if="blockingRecipes.length"
                            type="button"
                            class="btn btn-danger fw-semibold"
                            :disabled="busy"
                            @click="submitDelete(true)"
                        >
                            <span v-if="busy" class="spinner-border spinner-border-sm me-1"></span>
                            Delete anyway
                        </button>

                        <!-- Normal confirm CTA -->
                        <button
                            v-else-if="!deleteBlockedReasons.length"
                            type="button"
                            class="btn fw-semibold"
                            :class="confirmTone.btnClass"
                            :disabled="busy"
                            @click="submitConfirm"
                        >
                            <span v-if="busy" class="spinner-border spinner-border-sm me-1"></span>
                            {{ confirmButtonLabel }}
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Print Shelf Price & Barcode Label Modal (POST /products/labels) -->
        <div
            ref="labelModalEl"
            class="modal fade"
            tabindex="-1"
            aria-labelledby="productLabelModalTitle"
            aria-hidden="true"
        >
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content flat-card border">
                    <div class="modal-header border-bottom">
                        <h5 id="productLabelModalTitle" class="modal-title fw-semibold text-dark d-flex align-items-center gap-2 mb-0">
                            <Icon icon="ri:barcode-box-line" class="text-primary fs-5" />
                            <span>Print Price Label</span>
                        </h5>
                        <button
                            type="button"
                            class="btn-close"
                            :disabled="printingLabel"
                            aria-label="Close"
                            @click="closeLabelModal"
                        ></button>
                    </div>

                    <div class="modal-body">
                        <div v-if="labelTarget" class="d-flex align-items-center gap-2 p-2 rounded border bg-light mb-3">
                            <div class="product-photo is-tiny flex-shrink-0">
                                <img
                                    v-if="labelTarget.image_url"
                                    :src="labelTarget.image_url"
                                    :alt="labelTarget.name"
                                    @error="labelTarget.image_url = null"
                                >
                                <Icon v-else :icon="productIcon(labelTarget)" class="text-muted fs-5" />
                            </div>
                            <div class="min-w-0 flex-grow-1">
                                <div class="fw-semibold text-dark text-truncate">
                                    {{ labelTarget.name }}
                                    <span v-if="labelPack" class="text-muted fw-normal"> · {{ labelPack.name }}</span>
                                </div>
                                <div class="text-muted font-size-12">
                                    {{ money(labelPack ? labelPack.selling_price : labelTarget.selling_price) }}
                                    <template v-if="labelPack?.barcode || labelTarget.barcode">
                                        · {{ labelPack?.barcode || labelTarget.barcode }}
                                    </template>
                                </div>
                            </div>
                        </div>

                        <div class="mb-3">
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
                            <label for="productLabelCopies" class="form-label fw-semibold font-size-13 mb-1">Number of copies</label>
                            <div class="d-flex align-items-center gap-2">
                                <input
                                    id="productLabelCopies"
                                    v-model.number="labelCopies"
                                    type="number"
                                    min="1"
                                    max="50"
                                    class="form-control"
                                    style="max-width: 110px;"
                                >
                                <div class="d-flex flex-wrap gap-1">
                                    <button
                                        v-for="preset in [1, 4, 12, 24]"
                                        :key="preset"
                                        type="button"
                                        class="btn btn-sm"
                                        :class="labelCopies === preset ? 'btn-soft-primary border border-primary-subtle fw-semibold' : 'btn-white border'"
                                        @click="labelCopies = preset"
                                    >
                                        {{ preset }}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <p v-if="labelError" class="text-danger font-size-12 mt-2 mb-0">
                            <Icon icon="ri:alert-line" class="me-1 align-middle" />{{ labelError }}
                        </p>
                    </div>

                    <div class="modal-footer border-top">
                        <button type="button" class="btn btn-white" :disabled="printingLabel" @click="closeLabelModal">
                            Cancel
                        </button>
                        <button type="button" class="btn btn-primary fw-semibold d-inline-flex align-items-center gap-2" :disabled="printingLabel" @click="generateLabels">
                            <span v-if="printingLabel" class="spinner-border spinner-border-sm"></span>
                            <Icon v-else icon="ri:printer-line" />
                            <span>Open PDF Labels</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// ProductActionModals — shared Deactivate / Reactivate, Delete (with
// 409 recipe & history guards), and Shelf Price Label PDF modal for
// Products.List.vue and Products.Details.vue.
// ---------------------------------------------------------------
import { Icon } from '@iconify/vue'
import { computed, onBeforeUnmount, ref } from 'vue'

// API
import ProductsAPI from '@/api/products'

// Utils
import { money, LABEL_SIZES, openLabelPdfBlob, extractBlobApiError } from '../helpers/productMeta'

const emit = defineEmits(['updated', 'deleted', 'toast'])

const REASON_LABELS = {
    has_sales: 'Recorded on completed receipts',
    has_stock_movements: 'Has stock deliveries, counts, or adjustments',
    on_open_tab: 'Currently sitting on an open customer tab',
}

// ---- Confirm modal state ----
const confirmModalEl = ref(null)
const actionMode = ref('toggle') // 'toggle' | 'delete'
const targetProduct = ref(null)
const busy = ref(false)
const confirmError = ref('')
const deleteBlockedReasons = ref([])
const deleteBlockedMessage = ref('')
const blockingRecipes = ref([])

// ---- Label modal state ----
const labelModalEl = ref(null)
const labelTarget = ref(null)
const labelPack = ref(null)
const labelSize = ref('50x30')
const labelCopies = ref(1)
const printingLabel = ref(false)
const labelError = ref('')

const confirmTitle = computed(() => {
    const name = targetProduct.value?.name || 'this item'
    if (actionMode.value === 'delete') return `Delete ${name}?`
    return targetProduct.value?.is_active ? `Deactivate ${name}?` : `Activate ${name}?`
})

const confirmMessage = computed(() => {
    if (actionMode.value === 'delete') {
        return 'This removes the product permanently. Only items with no sales, stock movements, or open tabs can be deleted.'
    }
    if (targetProduct.value?.is_active) {
        return 'Cashiers will stop seeing this item at the Counter POS. Existing sales receipts, stock counts, and history stay safe, and you can turn it back on anytime.'
    }
    return 'This puts the item straight back on the Counter POS so staff can sell it again.'
})

const confirmButtonLabel = computed(() => {
    if (actionMode.value === 'delete') return 'Delete permanently'
    return targetProduct.value?.is_active ? 'Deactivate (Stop selling)' : 'Activate (Start selling)'
})

const confirmTone = computed(() => {
    if (actionMode.value === 'delete') {
        return { icon: 'ri:delete-bin-line', avatarClass: 'bg-danger-subtle text-danger', btnClass: 'btn-danger' }
    }
    if (targetProduct.value?.is_active) {
        return { icon: 'ri:pause-circle-line', avatarClass: 'bg-warning-subtle text-warning', btnClass: 'btn-warning' }
    }
    return { icon: 'ri:play-circle-line', avatarClass: 'bg-success-subtle text-success', btnClass: 'btn-success' }
})

function productIcon(p) {
    if (p?.type === 'service') return 'ri:tools-line'
    if (p?.type === 'recipe') return 'ri:goblet-line'
    if (p?.type === 'bundle') return 'ri:gift-line'
    return 'ri:box-3-line'
}

function resetConfirmState() {
    busy.value = false
    confirmError.value = ''
    deleteBlockedReasons.value = []
    deleteBlockedMessage.value = ''
    blockingRecipes.value = []
}

function confirmToggleSelling(product) {
    if (!product?.id) return
    resetConfirmState()
    actionMode.value = 'toggle'
    targetProduct.value = product
    window.bootstrap?.Modal?.getOrCreateInstance(confirmModalEl.value)?.show()
}

function confirmDelete(product) {
    if (!product?.id) return
    resetConfirmState()
    actionMode.value = 'delete'
    targetProduct.value = product
    window.bootstrap?.Modal?.getOrCreateInstance(confirmModalEl.value)?.show()
}

function closeConfirm() {
    if (busy.value) return
    window.bootstrap?.Modal?.getInstance(confirmModalEl.value)?.hide()
}

async function submitConfirm() {
    if (actionMode.value === 'delete') {
        await submitDelete(false)
    } else {
        await submitToggle()
    }
}

async function submitToggle() {
    if (!targetProduct.value || busy.value) return
    busy.value = true
    confirmError.value = ''
    const nextActive = !targetProduct.value.is_active
    try {
        const { data } = await ProductsAPI.update(targetProduct.value.id, { is_active: nextActive })
        const updated = data.data
        emit('updated', updated)
        emit('toast', {
            title: updated.is_active ? 'Selling Again' : 'Item Deactivated',
            message: updated.is_active
                ? `${updated.name} is active on the counter again.`
                : `${updated.name} was hidden from the counter. Its history is kept.`,
        })
        window.bootstrap?.Modal?.getInstance(confirmModalEl.value)?.hide()
    } catch (error) {
        confirmError.value = error.response?.data?.message || 'Could not update product status. Please try again.'
    } finally {
        busy.value = false
    }
}

async function submitDelete(forceRecipes = false) {
    if (!targetProduct.value || busy.value) return
    busy.value = true
    confirmError.value = ''
    try {
        await ProductsAPI.remove(targetProduct.value.id, forceRecipes ? { confirm_used_in_recipes: 1 } : {})
        const deleted = targetProduct.value
        emit('deleted', deleted)
        emit('toast', {
            title: 'Item Deleted',
            message: `${deleted.name} was removed permanently.`,
        })
        window.bootstrap?.Modal?.getInstance(confirmModalEl.value)?.hide()
    } catch (error) {
        const res = error.response
        if (res?.status === 409 && Array.isArray(res.data?.recipes) && res.data.recipes.length) {
            blockingRecipes.value = res.data.recipes
        } else if (res?.status === 409 && Array.isArray(res.data?.reasons) && res.data.reasons.length) {
            deleteBlockedReasons.value = res.data.reasons
            deleteBlockedMessage.value = res.data.message || 'Stop selling it instead so receipts and stock logs remain intact.'
        } else {
            confirmError.value = res?.data?.message || 'Could not delete item. Please try again.'
        }
    } finally {
        busy.value = false
    }
}

async function switchToDeactivate() {
    actionMode.value = 'toggle'
    deleteBlockedReasons.value = []
    deleteBlockedMessage.value = ''
    await submitToggle()
}

function openLabelModal(product, pack = null) {
    if (!product?.id) return
    labelTarget.value = product
    labelPack.value = pack
    labelCopies.value = 1
    labelError.value = ''
    printingLabel.value = false
    window.bootstrap?.Modal?.getOrCreateInstance(labelModalEl.value)?.show()
}

function closeLabelModal() {
    if (printingLabel.value) return
    window.bootstrap?.Modal?.getInstance(labelModalEl.value)?.hide()
}

async function generateLabels() {
    if (!labelTarget.value || printingLabel.value) return
    printingLabel.value = true
    labelError.value = ''
    const copies = Math.max(1, Math.min(50, Number(labelCopies.value) || 1))
    const payload = {
        size: labelSize.value,
        copies,
        ...(labelPack.value?.id
            ? { pack_ids: [Number(labelPack.value.id)] }
            : { product_ids: [String(labelTarget.value.id)] }),
    }
    try {
        const { data } = await ProductsAPI.labels(payload)
        const slug = String(labelTarget.value.name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-')
        openLabelPdfBlob(data, `label-${slug}.pdf`)
        emit('toast', {
            title: 'Labels Ready',
            message: `Prepared ${copies} ${labelSize.value} label${copies === 1 ? '' : 's'} for ${labelTarget.value.name}.`,
        })
        window.bootstrap?.Modal?.getInstance(labelModalEl.value)?.hide()
    } catch (error) {
        labelError.value = await extractBlobApiError(error, 'Could not generate label PDF. Please try again.')
    } finally {
        printingLabel.value = false
    }
}

onBeforeUnmount(() => {
    if (confirmModalEl.value) window.bootstrap?.Modal?.getInstance(confirmModalEl.value)?.dispose()
    if (labelModalEl.value) window.bootstrap?.Modal?.getInstance(labelModalEl.value)?.dispose()
})

defineExpose({ confirmToggleSelling, confirmDelete, openLabelModal })
</script>

<style scoped>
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
</style>
