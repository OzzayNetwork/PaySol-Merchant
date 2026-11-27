<template>
    <!--
        Payment status and verification, side by side (27 Nov 2026).
        Order: "Paid · Awaiting confirmation", "Unpaid · Flagged", "Paid · Cash balanced".
        Payment (pass `payment`): its verification only, or the cash note.
    -->
    <span class="d-inline-flex flex-wrap align-items-center gap-1">
        <span v-if="money" class="badge font-size-10 fw-semibold rounded-1 d-inline-flex align-items-center gap-1" :class="money.cls">
            <Icon :icon="money.icon" class="font-size-11" />{{ money.label }}
        </span>
        <span v-if="check" class="badge font-size-10 fw-semibold rounded-1 d-inline-flex align-items-center gap-1"
            :class="check.cls" :title="check.hint">
            <Icon :icon="check.icon" class="font-size-11" />{{ compact && check.short ? check.short : check.label }}
        </span>
    </span>
</template>

<script setup>
// ---------------------------------------------------------------
// PaymentStatus.Badges — the money and its confirmation as two badges.
//
// Props:
//   order    a sales order from GET /tenant/sales/orders (payment_status,
//            verification_status, cash_reconciliation)
//   payment  one payment instead (verification_status, method); shows only
//            its confirmation, or "Cash · checked at close" for cash
//   compact  shorter words ("Awaiting") for tight rows
//   hideMoney  show the confirmation badge only
// Words and colours come from utils/paymentStatus.js.
// ---------------------------------------------------------------
import { computed } from "vue";
import { Icon } from "@iconify/vue";
import { orderPaymentMeta, verificationMeta, cashCheckMeta } from "@/utils/paymentStatus";

const props = defineProps({
    order: { type: Object, default: null },
    payment: { type: Object, default: null },
    compact: { type: Boolean, default: false },
    hideMoney: { type: Boolean, default: false },
});

const money = computed(() => (props.order && !props.hideMoney ? orderPaymentMeta(props.order.payment_status) : null));

// Electronic payments show their confirmation; cash shows how it is checked
const check = computed(() => {
    if (props.payment) {
        return verificationMeta(props.payment.verification_status)
            || (String(props.payment.method).toLowerCase() === "cash" ? cashCheckMeta({ status: "counted_at_close" }) : null);
    }
    if (!props.order) return null;
    return verificationMeta(props.order.verification_status) || cashCheckMeta(props.order.cash_reconciliation);
});
</script>
