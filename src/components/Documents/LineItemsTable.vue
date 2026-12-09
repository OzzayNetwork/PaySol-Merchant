<template>
<div class="line-items">
    <!-- Header: counts + how VAT is priced -->
    <div class="d-flex align-items-center justify-content-between mb-2">
        <div class="fw-semibold text-dark font-size-14">
            Items
            <span class="text-muted fw-normal font-size-12">· {{ sum.lines }} {{ sum.lines === 1 ? 'line' : 'lines' }} · {{ formatQty(sum.units) }} {{ sum.units === 1 ? 'unit' : 'units' }}</span>
        </div>
        <span v-if="sum.taxInclusive" class="text-muted font-size-12">Prices include VAT</span>
    </div>
    <div class="border rounded-3 overflow-hidden">
        <div class="li-row li-head">
            <span>#</span><span>Item</span><span class="text-end">Qty</span><span class="text-end">Unit price</span><span class="text-end">Amount</span>
        </div>
        <div v-for="(it, idx) in items" :key="it.id ?? idx" class="li-row">
            <span class="text-muted font-size-12">{{ idx + 1 }}</span>
            <div class="d-flex align-items-center gap-2 min-w-0">
                <!-- Product photo, else an icon for what it is; custom lines get a dashed pencil tile -->
                <span class="li-thumb" :class="{ 'is-custom': !it.product_id }">
                    <img
                        v-if="it.image_url && !brokenImg[it.id ?? idx]"
                        :src="it.image_url"
                        :alt="it.name"
                        loading="lazy"
                        @error="brokenImg[it.id ?? idx] = true"
                    />
                    <Icon v-else :icon="lineIcon(it)" />
                </span>
                <div class="min-w-0">
                    <div class="fw-semibold text-dark font-size-13 text-truncate">{{ it.name }}</div>
                    <div class="text-muted font-size-12 text-truncate">{{ lineMeta(it) }}</div>
                    <div v-if="it.description" class="text-muted font-size-12 li-desc">{{ it.description }}</div>
                    <span v-if="Number(it.line_discount) > 0" class="li-chip mt-1">{{ discountText(it) }}</span>
                </div>
            </div>
            <span class="text-end ledger-day-num font-size-13 text-dark">
                {{ formatQty(it.quantity) }}
                <small v-if="unitWord(it)" class="text-muted d-block font-size-11">{{ unitWord(it) }}</small>
            </span>
            <span class="text-end ledger-day-num font-size-13 text-dark">{{ kes(it.unit_price) }}</span>
            <span class="text-end ledger-day-num font-size-13 fw-semibold text-dark">{{ kes(it.line_total) }}</span>
        </div>
    </div>

    <!-- Totals -->
    <div v-if="totals" class="d-flex justify-content-end mt-3">
        <div class="li-totals">
            <div class="d-flex justify-content-between font-size-13 mb-1">
                <span class="text-muted">Subtotal</span>
                <span class="ledger-day-num text-dark">{{ kes(totals.subtotal) }}</span>
            </div>
            <div v-if="Number(totals.discount_total) > 0" class="d-flex justify-content-between font-size-13 mb-1">
                <span class="text-muted">Discounts</span>
                <span class="ledger-day-num li-disc">−{{ kes(totals.discount_total) }}</span>
            </div>
            <div v-if="Number(totals.tax_total) > 0" class="d-flex justify-content-between font-size-13 mb-1">
                <span class="text-muted">{{ sum.taxInclusive ? 'VAT included' : 'VAT' }}</span>
                <span class="ledger-day-num text-dark">{{ kes(totals.tax_total) }}</span>
            </div>
            <div class="d-flex justify-content-between fw-bold text-dark border-top pt-2 mt-2 font-size-15">
                <span>Total ({{ totals.currency || 'KES' }})</span>
                <span class="ledger-day-num">{{ kes(totals.total) }}</span>
            </div>
        </div>
    </div>
</div>
</template>

<script setup>
// LineItemsTable (9 Dec 2026)
// The standard way to show a document's lines (Kelvin adopted the quotation details table as
// the standard, 9 Dec): # · photo (else an icon for what it is, a dashed pencil for a custom
// line) · name with "type · VAT" under it, the description (2 lines) and a discount chip ·
// qty with its unit · unit price · amount; then a tinted totals panel.
//
// items:  the API's item rows (see utils/lineItems.js for the fields used)
// totals: { subtotal, discount_total, tax_total, total, currency }; leave out to hide the panel
// Used by QuotationDetailsModal; receipts, invoices and credit notes should use it too.
import { reactive, computed } from 'vue'
import { Icon } from '@iconify/vue'
import { kes, formatQty, lineIcon, unitWord, lineMeta, discountText, linesSummary } from '@/utils/lineItems'

const props = defineProps({
    items: { type: Array, default: () => [] },
    totals: { type: Object, default: null },
})

const sum = computed(() => linesSummary(props.items))
// A photo that fails to load shows the icon instead
const brokenImg = reactive({})
</script>

<style scoped>
/* Line items (9 Dec 2026) */
.li-row {
    display: grid;
    grid-template-columns: 26px minmax(0, 1fr) 72px 104px 110px;
    gap: 12px;
    align-items: center;
    padding: 10px 14px;
    border-top: 1px solid #eff2f7;
}
.li-head {
    border-top: 0;
    padding-top: 8px;
    padding-bottom: 8px;
    background: #f8f9fa;
    font-size: 11px;
    font-weight: 600;
    color: #74788d;
    text-transform: uppercase;
    letter-spacing: 0.03em;
}
.li-thumb {
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    border-radius: 8px;
    border: 1px solid #eff2f7;
    background: #f5f8ff;
    color: #2164f3;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    overflow: hidden;
}
.li-thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.li-thumb.is-custom {
    background: #f8f9fa;
    color: #74788d;
    border-style: dashed;
    border-color: #ced4da;
}
.li-desc {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}
.li-chip {
    display: inline-block;
    font-size: 11px;
    font-weight: 600;
    color: #92400e;
    background: #fef3e2;
    border-radius: 4px;
    padding: 1px 6px;
}
.li-disc {
    color: #92400e;
}
.li-totals {
    min-width: 280px;
    background: #f8f9fa;
    border-radius: 8px;
    padding: 12px 16px;
}
@media (max-width: 575.98px) {
    .li-row {
        grid-template-columns: minmax(0, 1fr) 48px 90px;
    }
    .li-row > :nth-child(1),
    .li-row > :nth-child(4) {
        display: none;
    }
    .li-totals {
        min-width: 100%;
    }
}
</style>
