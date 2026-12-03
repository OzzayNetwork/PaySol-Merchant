<template>
    <!-- Add a pack type (1 Dec 2026, Kelvin): the shop's own way of selling by the pack, on top of
         PaySol's reference list. Built like QuickCreate.modal — live "already exists", Clear / Save,
         own errors. The COUNT starts EMPTY on purpose: the owner must type how many their pack holds,
         so a wrong default can never slip in. -->
    <div class="modal fade" id="packTypeAddModal" tabindex="-1" aria-hidden="true" ref="modalEl">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <form @submit.prevent="save" novalidate>
                    <div class="modal-header">
                        <div class="d-flex align-items-center gap-3">
                            <span class="avatar-sm flex-shrink-0">
                                <span class="avatar-title rounded-circle tone-chip font-size-20" :style="{ '--tone': '#2164F3' }"><Icon icon="ri:archive-drawer-line" /></span>
                            </span>
                            <div>
                                <h5 class="modal-title mb-0">New Pack Type</h5>
                                <small class="text-muted">A way you sell by the pack — crate, box, tray…</small>
                            </div>
                        </div>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>

                    <div class="modal-body">
                        <div class="mb-3">
                            <label class="form-label" for="ptName">What you call it <span class="text-danger">*</span></label>
                            <input id="ptName" ref="firstRef" v-model.trim="form.name" maxlength="80" class="form-control"
                                :class="{ 'is-invalid': errors.name || duplicate }" placeholder="e.g. Water crate, Half-dozen">
                            <div v-if="duplicate" class="invalid-feedback">
                                {{ duplicate.source === 'paysol'
                                    ? `PaySol already has “${duplicate.name}”. Change its count on the reference list instead.`
                                    : `You already have “${duplicate.name}”.` }}
                            </div>
                            <div v-else-if="errors.name" class="invalid-feedback">{{ errors.name }}</div>
                        </div>
                        <div class="mb-2">
                            <label class="form-label" for="ptUnits">How many does it hold? <span class="text-danger">*</span></label>
                            <input id="ptUnits" v-model="form.units" type="number" min="2" max="10000" step="1" inputmode="numeric" class="form-control"
                                :class="{ 'is-invalid': errors.units }" placeholder="Type the count — e.g. 24">
                            <div v-if="errors.units" class="invalid-feedback">{{ errors.units }}</div>
                            <small v-else class="text-muted">The number of single items inside one pack. Left empty on purpose — enter your own so nothing is assumed.</small>
                        </div>
                        <div>
                            <label class="form-label" for="ptHint">Note <span class="text-muted">(optional)</span></label>
                            <input id="ptHint" v-model.trim="form.hint" maxlength="200" class="form-control" placeholder="e.g. 500 ml bottles only">
                        </div>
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
// PackType.Add.modal — add the shop's own pack type (1 Dec 2026). open() shows it.
// The COUNT (units) starts EMPTY and is required: the owner always states it, so
// a wrong default count can never be saved by mistake. A name the business or
// PaySol already has is caught while typing. Emits created(item) with the merged
// row from GET /tenant/pack-types. API: POST /tenant/pack-types (owner / can_manage_products).
// ---------------------------------------------------------------
import { ref, reactive, computed, nextTick } from 'vue'
import { Icon } from '@iconify/vue'
import ProductsAPI from '@/api/products'

const props = defineProps({
    // The merged pack-types list already loaded by the parent, for the duplicate check.
    existing: { type: Array, default: () => [] },
})
const emit = defineEmits(['created'])

const modalEl = ref(null)
const firstRef = ref(null)
const saving = ref(false)
const errors = ref({})
const blank = () => ({ name: '', units: '', hint: '' })   // units EMPTY on purpose
const form = reactive(blank())

const duplicate = computed(() => {
    const name = form.name.trim().toLowerCase()
    if (!name) return null
    return props.existing.find((x) => String(x.name).trim().toLowerCase() === name) || null
})

function reset() { Object.assign(form, blank()); errors.value = {} }

async function open() {
    reset()
    bootstrap.Modal.getOrCreateInstance(modalEl.value).show()
    await nextTick()
    setTimeout(() => firstRef.value?.focus(), 200)
}

async function save() {
    const e = {}
    if (!form.name) e.name = 'Enter what you call it.'
    const units = Number(form.units)
    if (!form.units && form.units !== 0) e.units = 'Enter how many it holds.'
    else if (!Number.isInteger(units) || units < 2) e.units = 'The count must be a whole number, 2 or more.'
    errors.value = e
    if (Object.keys(e).length || duplicate.value) return

    saving.value = true
    try {
        const { data } = await ProductsAPI.createPackType({
            name: form.name,
            units,
            hint: form.hint || undefined,
        })
        emit('created', data.data)
        bootstrap.Modal.getOrCreateInstance(modalEl.value).hide()
    } catch (error) {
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
