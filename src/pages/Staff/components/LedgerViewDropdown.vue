<template>
    <div class="position-relative d-flex flex-shrink-0">
        <button
            type="button"
            class="d-flex align-items-center fw-bold btn waves-effect gap-2 text-nowrap"
            :class="isNonDefault ? 'btn-soft-primary' : 'btn-light'"
            data-bs-toggle="dropdown"
            aria-expanded="false"
            title="Switch report view"
        >
            <Icon
                :icon="activeOption.icon"
                class="fs-5"
            />
            <span>{{ activeOption.label }}</span>
            <i class="mdi mdi-chevron-down fs-5"></i>
        </button>
        <div class="dropdown-menu dropdown-menu-end p-2 shadow-sm" style="min-width: 230px;">
            <h6 class="dropdown-header">{{ headerLabel }}</h6>
            <a
                v-for="opt in resolvedOptions"
                :key="opt.key"
                href="javascript:void(0);"
                class="dropdown-item d-flex align-items-start gap-2 py-2"
                :class="{ active: modelValue === opt.key }"
                @click="emit('update:modelValue', opt.key)"
            >
                <Icon :icon="opt.icon" class="fs-5 mt-1 flex-shrink-0" />
                <span class="min-w-0">
                    <span class="d-block fw-medium">{{ opt.label }}</span>
                    <small class="d-block font-size-11 opacity-75 text-wrap">{{ opt.hint }}</small>
                </span>
            </a>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// LedgerViewDropdown — shared mode switcher for Completed Job
// Ledgers: Job by job (detailed), Daily totals (summary), Calendar.
// ---------------------------------------------------------------
import { computed } from 'vue'
import { Icon } from '@iconify/vue'

const props = defineProps({
    modelValue: { type: String, default: 'detailed' },
    options: { type: Array, default: null },
    headerLabel: { type: String, default: 'Ledger view' },
    defaultKey: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue'])

const DEFAULT_LEDGER_VIEW_OPTIONS = [
    {
        key: 'detailed',
        label: 'Job by job',
        icon: 'ri:list-check-2',
        hint: 'Every service ticket inside each day',
    },
    {
        key: 'table',
        label: 'Table',
        icon: 'ri:table-line',
        hint: 'Classic multi-column jobs table',
    },
    {
        key: 'summary',
        label: 'Daily totals',
        icon: 'ri:calendar-check-line',
        hint: 'One combined total row per day',
    },
    {
        key: 'calendar',
        label: 'Calendar',
        icon: 'ri:calendar-2-line',
        hint: 'Monthly schedule showing payouts per day',
    },
]

const resolvedOptions = computed(() =>
    Array.isArray(props.options) && props.options.length ? props.options : DEFAULT_LEDGER_VIEW_OPTIONS,
)

const resolvedDefaultKey = computed(() => props.defaultKey || resolvedOptions.value[0]?.key || 'detailed')
const isNonDefault = computed(() => props.modelValue !== resolvedDefaultKey.value)

const activeOption = computed(() =>
    resolvedOptions.value.find((o) => o.key === props.modelValue) || resolvedOptions.value[0],
)
</script>
