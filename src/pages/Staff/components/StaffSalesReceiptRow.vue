<template>
    <div
        role="button"
        tabindex="0"
        class="ledger-day-row is-clickable"
        :title="`View receipt ${order.receipt_number || order.order_number || ''}`"
        @click="emit('open', order)"
        @keydown.enter.prevent="emit('open', order)"
        @keydown.space.prevent="emit('open', order)"
    >
        <span
            class="ledger-day-icon"
            :class="{ 'is-split': order.verification_status === 'flagged' || order.order_status === 'voided' }"
            :title="String(order.order_status || 'completed').replace('_', ' ')"
        >
            <Icon icon="ri:bill-line" />
        </span>

        <span class="min-w-0 d-flex flex-column gap-1">
            <span class="d-flex align-items-baseline gap-2 min-w-0 flex-wrap">
                <span class="fw-semibold text-primary font-size-13">
                    {{ order.receipt_number || order.order_number }}
                </span>
                <span class="fw-medium text-dark text-truncate font-size-13">
                    {{ order.customer?.name || 'Walk-in customer' }}
                </span>
            </span>
            <span class="text-muted font-size-12 text-truncate text-capitalize">
                {{ order.channel || 'counter' }}
                <template v-if="order.branch?.name"> · {{ order.branch.name }}</template>
                · {{ itemQty }} items
                <span v-if="Number(order.discount_amount) > 0" class="text-warning"> · Disc -{{ formatKES(order.discount_amount) }}</span>
                <span class="ledger-mobile-meta">
                    · {{ paymentLabel }}
                </span>
            </span>
        </span>

        <span class="ledger-col-share text-end text-nowrap">
            <span class="badge bg-light border text-dark font-size-11 text-capitalize">
                {{ paymentLabel }}
            </span>
        </span>

        <span class="ledger-col-sales text-end text-nowrap">
            <span class="badge rounded-1 font-size-11 text-capitalize" :class="statusClass">
                {{ String(order.order_status || 'completed').replace('_', ' ') }}
            </span>
            <span
                v-if="order.verification_status === 'flagged'"
                class="badge bg-danger-subtle text-danger rounded-1 font-size-11 ms-1"
            >
                Flagged
            </span>
        </span>

        <span class="text-end text-nowrap">
            <span class="d-block fw-semibold text-dark font-size-13 ledger-day-num">{{ formatKES(order.total_amount) }}</span>
            <span class="d-block text-muted font-size-11">Receipt total</span>
        </span>

        <span
            class="text-end text-muted font-size-12 activity-time"
            :title="order.created_at ? longWhen(order.created_at) : ''"
        >
            {{ order.created_at ? timeOf(order.created_at) : '—' }}
        </span>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// StaffSalesReceiptRow — clickable receipt row shared between the
// day-grouped Receipt-by-receipt list and the Calendar day drawer.
// ---------------------------------------------------------------
import { computed } from 'vue'
import { Icon } from '@iconify/vue'
import { formatKES } from '@/utils/currency'
import { timeOf, longWhen } from '@/pages/ActivityLog/helpers/activityMeta'

const props = defineProps({
    order: { type: Object, required: true },
})

const emit = defineEmits(['open'])

const itemQty = computed(() =>
    props.order?.items_sum_quantity ?? props.order?.items_count ?? (props.order?.items?.length || 0),
)

const paymentLabel = computed(() => {
    const methods = (props.order?.payments || []).map((p) => p.method || p.payment_method?.name).filter(Boolean)
    if (!methods.length) return props.order?.payment_status || 'Unpaid'
    const unique = [...new Set(methods)]
    return unique.length > 1 ? `Split (${unique.join(' + ')})` : unique[0]
})

const statusClass = computed(() => {
    const status = props.order?.order_status
    if (status === 'voided') return 'bg-danger-subtle text-danger'
    if (status === 'refunded' || status === 'partially_refunded') return 'bg-warning-subtle text-warning'
    if (status === 'pending_payment') return 'bg-info-subtle text-info'
    return 'bg-success-subtle text-success'
})
</script>
