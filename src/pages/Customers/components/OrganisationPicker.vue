<!--
  OrganisationPicker (8 Dec 2026)

  Links a person to an organisation (a business-type customer), e.g. staff who
  drink on a company account. Type to search your business customers; pick one.
  v-model = { id, name } | null
-->
<template>
    <div ref="rootRef" class="org-picker position-relative">
        <!-- Picked -->
        <div v-if="modelValue?.id" class="org-picked d-flex align-items-center justify-content-between gap-2">
            <div class="d-flex align-items-center gap-2 min-w-0">
                <span class="org-icon flex-shrink-0"><i class="bx bx-buildings"></i></span>
                <span class="fw-semibold text-dark text-truncate font-size-13">{{ modelValue.name }}</span>
            </div>
            <button type="button" class="btn btn-sm btn-link text-muted p-0 text-decoration-none font-size-12" @click="clear">Change</button>
        </div>

        <!-- Search -->
        <template v-else>
            <div class="position-relative">
                <i class="bx bx-search org-search-icon"></i>
                <input
                    ref="inputRef"
                    v-model="query"
                    type="text"
                    class="form-control ps-5"
                    :placeholder="placeholder"
                    autocomplete="off"
                    @focus="onFocus"
                    @input="onInput"
                    @keydown.down.prevent="move(1)"
                    @keydown.up.prevent="move(-1)"
                    @keydown.enter.prevent="pickHighlighted"
                    @keydown.esc="open = false"
                />
            </div>
            <div v-if="open" class="dropdown-menu show w-100 p-1 shadow-sm org-menu">
                <div v-if="loading" class="px-3 py-2 text-muted font-size-12">
                    <span class="spinner-border spinner-border-sm me-1"></span> Searching…
                </div>
                <template v-else>
                    <a
                        v-for="(o, i) in results"
                        :key="o.id"
                        href="javascript:void(0);"
                        class="dropdown-item rounded d-flex align-items-center justify-content-between gap-2 py-2"
                        :class="{ active: i === highlight }"
                        @mousedown.prevent="pick(o)"
                    >
                        <span class="d-flex align-items-center gap-2 min-w-0">
                            <i class="bx bx-buildings text-muted"></i>
                            <span class="text-truncate">{{ o.name }}</span>
                        </span>
                        <small class="text-muted flex-shrink-0">{{ o.industry || o.phone }}</small>
                    </a>
                    <div v-if="!results.length" class="px-3 py-2 text-muted font-size-12">
                        {{ query.trim() ? `No organisation called “${query.trim()}”. Register it first as a Business customer.` : 'No organisations yet. Register one as a Business customer.' }}
                    </div>
                </template>
            </div>
        </template>
    </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import customersApi from '@/api/customers'

const props = defineProps({
    modelValue: { type: Object, default: null },
    placeholder: { type: String, default: 'Search your organisations…' },
    excludeId: { type: String, default: null },
})
const emit = defineEmits(['update:modelValue'])

const rootRef = ref(null)
const inputRef = ref(null)
const query = ref('')
const results = ref([])
const loading = ref(false)
const open = ref(false)
const highlight = ref(0)
let timer = null
let seq = 0

async function search() {
    const my = ++seq
    loading.value = true
    try {
        const { data } = await customersApi.list({ customer_type: 'business', search: query.value.trim() || undefined, limit: 8 })
        if (my !== seq) return
        results.value = (data?.data || []).filter((o) => o.id !== props.excludeId)
        highlight.value = 0
    } catch {
        if (my === seq) results.value = []
    } finally {
        if (my === seq) loading.value = false
    }
}

function onFocus() {
    open.value = true
    search()
}
function onInput() {
    open.value = true
    clearTimeout(timer)
    timer = setTimeout(search, 250)
}
function move(step) {
    if (!results.value.length) return
    highlight.value = (highlight.value + step + results.value.length) % results.value.length
}
function pick(o) {
    emit('update:modelValue', { id: o.id, name: o.name })
    open.value = false
    query.value = ''
}
function pickHighlighted() {
    const o = results.value[highlight.value]
    if (o) pick(o)
}
function clear() {
    emit('update:modelValue', null)
    setTimeout(() => inputRef.value?.focus(), 0)
}

const onDocClick = (e) => { if (rootRef.value && !rootRef.value.contains(e.target)) open.value = false }
onMounted(() => document.addEventListener('mousedown', onDocClick))
onBeforeUnmount(() => { document.removeEventListener('mousedown', onDocClick); clearTimeout(timer) })
</script>

<style scoped>
.org-picked {
    border: 1px solid #dee2e6;
    border-radius: 6px;
    padding: 7px 12px;
    background: #fff;
}
.org-icon {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: #2164f3;
    background: color-mix(in srgb, #2164f3 12%, #fff);
}
.org-search-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: #74788d;
    font-size: 16px;
}
.org-menu {
    max-height: 260px;
    overflow-y: auto;
    z-index: 1060;
}
</style>
