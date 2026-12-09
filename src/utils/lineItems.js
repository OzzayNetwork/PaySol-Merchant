// Line-item helpers (9 Dec 2026)
// The quotation details table set the standard for showing what was sold or quoted, so
// every document with lines (quotation, receipt, invoice, credit note) reads the same.
// Shape: the API's item rows: name, product_id, product_type, image_url, unit, quantity,
// unit_price, line_discount_type, line_discount_value, line_discount, tax_rate,
// tax_inclusive, line_total. Custom lines have no product_id.
import { formatKES } from '@/utils/currency'

// Whole shillings (formatKES's option is showDecimals, not decimals)
export const kes = (v) => formatKES(Number(v || 0), { showDecimals: false })

// 10, 2.5, 0.25: no trailing zeros
export function formatQty(n) {
    const v = Number(n || 0)
    return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/\.?0+$/, '')
}

const TYPE_LABEL = { service: 'Service', supply: 'Supply', bundle: 'Bundle', recipe: 'Recipe' }

// Icon when there's no photo: what the line is; a pencil for a typed-in custom line
export function lineIcon(it) {
    if (!it.product_id) return 'ri:edit-2-line'
    return { service: 'ri:customer-service-2-line', bundle: 'ri:gift-2-line', recipe: 'ri:restaurant-2-line' }[it.product_type] || 'ri:box-3-line'
}

// The unit shown under the qty ("crates"), left out when it's just a piece
export function unitWord(it) {
    const u = String(it.unit || '').trim()
    return u && !['pc', 'pcs', 'piece', 'pieces', 'each', 'unit'].includes(u.toLowerCase()) ? u : ''
}

// "Product · VAT 16%" / "Service · no VAT" / "Custom line · VAT 16%"
export function lineMeta(it) {
    const kind = !it.product_id ? 'Custom line' : TYPE_LABEL[it.product_type] || 'Product'
    const rate = Number(it.tax_rate || 0)
    return `${kind} · ${rate > 0 ? `VAT ${Number.isInteger(rate) ? rate : rate.toFixed(1)}%` : 'no VAT'}`
}

// "10% off · −KES 1,800" or "KES 500 off"
export function discountText(it) {
    const amt = kes(it.line_discount)
    return it.line_discount_type === 'percent' || it.line_discount_type === 'percentage'
        ? `${Number(it.line_discount_value)}% off · −${amt}`
        : `${amt} off`
}

// Header counts and the VAT wording for a set of lines
export function linesSummary(items = []) {
    const taxed = items.filter((it) => Number(it.tax_rate) > 0)
    return {
        lines: items.length,
        units: items.reduce((s, it) => s + Number(it.quantity || 0), 0),
        // "Prices include VAT" when every taxed line is VAT-inclusive (how PaySol prices)
        taxInclusive: taxed.every((it) => it.tax_inclusive !== false),
    }
}
