<template>
    <!-- Quick create (28 Nov 2026): a category or a packaging size, from Products & Prices' Create menu.
         Built like the console's products.category.add.pos.vue: live "already exists", Clear / Save, own toast. -->
    <div class="modal fade" id="productsQuickCreateModal" tabindex="-1" aria-hidden="true" ref="modalEl">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <form @submit.prevent="save" novalidate>
                    <div class="modal-header">
                        <div class="d-flex align-items-center gap-3">
                            <span class="avatar-sm flex-shrink-0">
                                <span class="avatar-title rounded-circle tone-chip font-size-20" :style="{ '--tone': meta.tone }"><Icon :icon="meta.icon" /></span>
                            </span>
                            <div>
                                <h5 class="modal-title mb-0">{{ meta.title }}</h5>
                                <small class="text-muted">{{ meta.hint }}</small>
                            </div>
                        </div>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>

                    <div class="modal-body">
                        <!-- Category: a name, and optionally the category it sits under -->
                        <template v-if="kind === 'category'">
                            <div class="mb-3">
                                <label class="form-label" for="qcCategoryName">Category name <span class="text-danger">*</span></label>
                                <input id="qcCategoryName" ref="firstRef" v-model.trim="form.name" maxlength="80" class="form-control"
                                    :class="{ 'is-invalid': errors.name || duplicate }" placeholder="e.g. Beer, Soft drinks, Kinyozi services">
                                <div v-if="duplicate" class="invalid-feedback">You already have “{{ duplicate.name }}”.</div>
                                <div v-else-if="errors.name" class="invalid-feedback">{{ errors.name }}</div>
                            </div>
                            <div>
                                <label class="form-label" for="qcCategoryParent">Inside <span class="text-muted">(optional)</span></label>
                                <select id="qcCategoryParent" v-model="form.parent_id" class="form-select">
                                    <option :value="null">Top level</option>
                                    <option v-for="c in categories.filter((x) => !x.parent_id)" :key="c.id" :value="c.id">{{ c.name }}</option>
                                </select>
                                <small class="text-muted">e.g. Lager inside Beer. Reports can show both.</small>
                            </div>
                        </template>

                        <!-- Packaging size: the shop's own word for a size (Chupa ndogo 30 ml, Tot 25 ml) -->
                        <template v-else>
                            <div class="mb-3">
                                <label class="form-label" for="qcSizeName">What you call it <span class="text-danger">*</span></label>
                                <input id="qcSizeName" ref="firstRef" v-model.trim="form.name" maxlength="60" class="form-control"
                                    :class="{ 'is-invalid': errors.name || duplicate }" placeholder="e.g. Chupa ndogo, Tot, Half kilo">
                                <div v-if="duplicate" class="invalid-feedback">You already have “{{ duplicate.name }}”.</div>
                                <div v-else-if="errors.name" class="invalid-feedback">{{ errors.name }}</div>
                            </div>
                            <div class="row g-2">
                                <div class="col-7">
                                    <label class="form-label" for="qcSizeQty">How much <span class="text-danger">*</span></label>
                                    <input id="qcSizeQty" v-model="form.quantity" type="number" min="0" step="any" inputmode="decimal" class="form-control"
                                        :class="{ 'is-invalid': errors.quantity }" placeholder="e.g. 30">
                                    <div class="invalid-feedback">{{ errors.quantity }}</div>
                                </div>
                                <div class="col-5">
                                    <label class="form-label" for="qcSizeUnit">Unit</label>
                                    <select id="qcSizeUnit" v-model="form.unit" class="form-select">
                                        <option v-for="u in SIZE_UNITS" :key="u" :value="u">{{ u }}</option>
                                    </select>
                                </div>
                            </div>
                            <small class="text-muted d-block mt-2">It then shows as a quick add under “Sold in other ways” on every product.</small>
                        </template>
                    </div>

                    <div class="modal-footer">
                        <button type="button" class="btn btn-light me-auto" @click="reset()">Clear Form</button>
                        <button type="submit" class="btn btn-primary" :disabled="saving || !!duplicate">
                            <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>Save
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// QuickCreate.modal — Products & Prices' Create menu → Category or
// Packaging size (28 Nov 2026), without leaving the page.
//
// open('category' | 'packaging') shows it. A name the business already has
// is caught while typing (case-insensitive). Emits created({ kind, item }).
// API: GET/POST /tenant/categories, GET/POST /tenant/packaging-sizes
// (owner, manager; the API checks again and its 422 shows under the field).
// ---------------------------------------------------------------
import { ref, reactive, computed, nextTick } from 'vue'
import { Icon } from '@iconify/vue'

// API
import ProductsAPI from '@/api/products'

const emit = defineEmits(['created'])

// The two kinds this window makes
const KINDS = {
    category: { title: 'New Category', hint: 'Group products on the Counter and in reports', icon: 'ri:folder-add-line', tone: '#2164F3' },
    packaging: { title: 'New Packaging Size', hint: 'Your own word for a size you sell in', icon: 'ri:flask-line', tone: '#7B5CD6' },
}
const SIZE_UNITS = ['ml', 'l', 'g', 'kg', 'pcs']

const modalEl = ref(null)
const firstRef = ref(null)
const kind = ref('category')
const meta = computed(() => KINDS[kind.value])
const categories = ref([])
const sizes = ref([])
const saving = ref(false)
const errors = ref({})
const blank = () => ({ name: '', parent_id: null, quantity: '', unit: 'ml' })
const form = reactive(blank())

// "You already have …" while typing
const duplicate = computed(() => {
    const name = form.name.trim().toLowerCase()
    if (!name) return null
    const list = kind.value === 'category' ? categories.value : sizes.value
    return list.find((x) => String(x.name).trim().toLowerCase() === name) || null
})

function reset() {
    Object.assign(form, blank())
    errors.value = {}
}

async function open(which = 'category') {
    kind.value = which
    reset()
    bootstrap.Modal.getOrCreateInstance(modalEl.value).show()
    // What the business already has, for the duplicate check
    try {
        if (which === 'category') categories.value = (await ProductsAPI.businessCategories()).data.data || []
        else sizes.value = (await ProductsAPI.packagingSizes()).data.data || []
    } catch (error) {
        console.error('Error fetching existing names:', error)
    }
    await nextTick()
    setTimeout(() => firstRef.value?.focus(), 200)
}

async function save() {
    const e = {}
    if (!form.name) e.name = kind.value === 'category' ? 'Enter the category name.' : 'Enter what you call it.'
    if (kind.value === 'packaging' && !(Number(form.quantity) > 0)) e.quantity = 'Enter how much it holds.'
    errors.value = e
    if (Object.keys(e).length || duplicate.value) return

    saving.value = true
    try {
        const { data } = kind.value === 'category'
            ? await ProductsAPI.createCategory({ name: form.name, parent_id: form.parent_id || undefined })
            : await ProductsAPI.createPackagingSize({ name: form.name, quantity: Number(form.quantity), unit: form.unit })
        emit('created', { kind: kind.value, item: data.data })
        bootstrap.Modal.getOrCreateInstance(modalEl.value).hide()
    } catch (error) {
        console.error('Error creating:', error)
        const apiErrors = error.response?.data?.errors
        errors.value = apiErrors
            ? Object.fromEntries(Object.entries(apiErrors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]))
            : { name: error.response?.data?.message || 'Could not save. Please try again.' }
    } finally {
        saving.value = false
    }
}

defineExpose({ open })
</script>
