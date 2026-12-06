// ---------------------------------------------------------------
// Shared formatting & action metadata for Agreed Commissions & History
// ---------------------------------------------------------------
import { formatKES } from '@/utils/currency'
import { PRODUCT_TAG_TONES } from '@/pages/Products/helpers/productMeta'

export function formatRuleLabel(rule) {
    if (!rule || rule.type == null || rule.value == null) return 'Not configured'
    if (rule.type === 'fixed_kes') {
        return `${formatKES(rule.value, { decimals: 0 })} / service`
    }
    const basis = rule.basis === 'excl_vat' ? 'Excl. VAT' : 'Incl. VAT'
    return `${Number(rule.value)}% (${basis})`
}

export function formatRuleShort(rule) {
    if (!rule || rule.type == null || rule.value == null) return 'Default'
    if (rule.type === 'fixed_kes') {
        return formatKES(rule.value, { decimals: 0 })
    }
    return `${Number(rule.value)}%`
}

export function estimateRulePayout(rule, sellingPrice, vatType = 'standard_16') {
    if (!rule || rule.type == null || rule.value == null) return null
    if (rule.type === 'fixed_kes') return Number(rule.value)
    if (sellingPrice == null || Number.isNaN(Number(sellingPrice))) return null
    const price = Number(sellingPrice)
    const rate = vatType === 'standard_16' ? 0.16 : 0
    const base = rule.basis === 'excl_vat' && rate > 0 ? price / (1 + rate) : price
    return Math.round((base * (Number(rule.value) / 100)) * 100) / 100
}

export const HISTORY_ACTION_META = {
    assigned: {
        label: 'Assigned service',
        icon: 'ri:add-circle-line',
        tone: PRODUCT_TAG_TONES.emerald,
    },
    rate_updated: {
        label: 'Rate updated',
        icon: 'ri:exchange-funds-line',
        tone: PRODUCT_TAG_TONES.blue,
    },
    override_removed: {
        label: 'Reset to default',
        icon: 'ri:arrow-go-back-line',
        tone: PRODUCT_TAG_TONES.amber,
    },
    unassigned: {
        label: 'Removed service',
        icon: 'ri:close-circle-line',
        tone: PRODUCT_TAG_TONES.rose,
    },
    default_updated: {
        label: 'Default rule updated',
        icon: 'ri:settings-4-line',
        tone: PRODUCT_TAG_TONES.slate,
    },
}
