// ---------------------------------------------------------------
// Product helpers (12 Nov 2026): "Sold by" units, VAT choices, pack names and
// where a lookup's details came from. Shared by Products.Add, Products.List
// and Barcode.Lookup. Words follow the API (ProductController).
// ---------------------------------------------------------------

// "Sold by": stock is counted in this unit
export const UNITS = [
    { key: 'piece', label: 'Piece', short: 'pc', icon: 'ri:checkbox-blank-line' },
    { key: 'kg', label: 'Kilo', short: 'kg', icon: 'ri:scales-3-line' },
    { key: 'litre', label: 'Litre', short: 'L', icon: 'ri:drop-line' },
    { key: 'metre', label: 'Metre', short: 'm', icon: 'ri:ruler-line' },
]
// Counted in ml or grams (28 Nov 2026): spirits sold by the tot, perfume by the bottle size.
// Not offered as "Sold by" chips; the form switches to them when tots or measured sizes are added.
export const SMALL_UNITS = [
    { key: 'ml', label: 'Millilitre', short: 'ml' },
    { key: 'g', label: 'Gram', short: 'g' },
]
export const unitShort = (key) => [...UNITS, ...SMALL_UNITS].find((u) => u.key === key)?.short || 'pc'

// Size of one item and its packaging (TenantProduct::SIZE_UNITS / PACK_FORMATS)
export const SIZE_UNITS = ['ml', 'l', 'g', 'kg', 'pcs', 'm']
export const PACK_FORMATS = [
    { key: 'glass', label: 'Glass bottle' },
    { key: 'can', label: 'Can' },
    { key: 'plastic', label: 'Plastic bottle' },
    { key: 'carton', label: 'Carton' },
    { key: 'sachet', label: 'Sachet' },
    { key: 'other', label: 'Other' },
]
// A size in ml, for working out tots per bottle (500 ml, 0.75 L…)
export function sizeInMl(value, unit) {
    const v = Number(value) || 0
    if (unit === 'ml') return v
    if (unit === 'l') return v * 1000
    return 0
}

// The tot sizes a bar picks from (the bar's own size is a packaging size)
export const TOT_SIZES = [25, 30, 35, 50]

// "Price by quantity" words follow "Sold by"
export const UNIT_WORDS = {
    piece: { many: 'items', short: 'pcs', each: 'per item', eachWord: 'each' },
    kg: { many: 'kilograms', short: 'kg', each: 'per kg', eachWord: 'per kg' },
    litre: { many: 'litres', short: 'litres', each: 'per litre', eachWord: 'per litre' },
    metre: { many: 'metres', short: 'metres', each: 'per metre', eachWord: 'per metre' },
    ml: { many: 'ml', short: 'ml', each: 'per ml', eachWord: 'per ml' },
    g: { many: 'grams', short: 'g', each: 'per gram', eachWord: 'per gram' },
}

// Service durations offered as chips (minutes)
export const DURATIONS = [15, 30, 45, 60, 90]

// Commission bases (ServiceCommissionRule::BASES), as the owner reads them
export const COMMISSION_BASES = [
    { key: 'before_tax', label: 'Without VAT' },
    { key: 'after_tax', label: 'With VAT' },
]

// VAT (KRA's classes). Prices include VAT (Confirmed by Kelvin, 28 Nov 2026)
export const VAT_TYPES = [
    { key: 'standard_16', label: '16% VAT', rate: 0.16 },
    { key: 'zero_rated', label: 'Zero rated', rate: 0 },
    { key: 'exempt', label: 'Exempt', rate: 0 },
]
// The VAT inside a VAT-inclusive price
export function vatInside(price, vatType) {
    const rate = VAT_TYPES.find((v) => v.key === vatType)?.rate || 0
    const p = Number(price) || 0
    return rate ? Math.round((p - p / (1 + rate)) * 100) / 100 : 0
}

// The quick pack types and the usual count in each (Kaunta POS's chips,
// widened 28 Nov 2026). Picking one fills the count; the owner can change it.
// Any name is allowed. This is the fallback until the PaySol-wide list
// (managed in the admin console, Prompt 20) comes from the API.
export const PACK_PRESETS = [
    { name: '6-pack', units: 6, hint: 'Sodas, beers in a shrink-wrap' },
    { name: 'Dozen', units: 12, hint: 'Always 12' },
    { name: 'Box', units: 12, hint: 'Varies; check the box' },
    { name: 'Carton', units: 24, hint: 'Often 24; check the carton' },
    // Each kind of crate with its own count (Kelvin, 28 Nov 2026: "lets just have all crates")
    { name: 'Beer crate', units: 25, hint: '500 ml beer bottles (Tusker, Guinness…)' },
    { name: 'Soda crate', units: 24, hint: '300 ml / 500 ml glass soda bottles' },
    { name: 'Tray', units: 30, hint: 'Eggs' },
    { name: 'Bale', units: 12, hint: 'e.g. 12 × 2 kg flour; check the bale' },
]
export const PACK_NAMES = PACK_PRESETS.map((p) => p.name)
export const PACK_DEFAULT_UNITS = Object.fromEntries(PACK_PRESETS.map((p) => [p.name, p.units]))

// Where the details came from (the lookup's `source`)
export const SOURCE_META = {
    shop: { label: 'Already in your shop', icon: 'mdi:alert-circle-outline', tone: 'warning' },
    catalogue: { label: 'PaySol catalogue', icon: 'mdi:check-decagram', tone: 'primary' },
    openfoodfacts: { label: 'Open Food Facts', icon: 'mdi:cloud-check', tone: 'info' },
    openproductsfacts: { label: 'Open Products Facts', icon: 'mdi:cloud-check', tone: 'info' },
    openbeautyfacts: { label: 'Open Beauty Facts', icon: 'mdi:cloud-check', tone: 'info' },
    openpetfoodfacts: { label: 'Open Pet Food Facts', icon: 'mdi:cloud-check', tone: 'info' },
    none: { label: 'Not found', icon: 'mdi:magnify-scan', tone: 'secondary' },
    manual: { label: 'Typed in', icon: 'mdi:pencil-outline', tone: 'secondary' },
}

// The steps the lookup goes through, as the person sees them
export const LOOKUP_STEPS = [
    { key: 'shop', label: 'Your shop' },
    { key: 'catalogue', label: 'PaySol catalogue' },
    { key: 'open', label: 'Open Food Facts' },
]

export const money = (n) => (n === null || n === undefined || n === '' ? '—' : `KSh ${Number(n).toLocaleString('en-KE', { maximumFractionDigits: 2 })}`)

// Receipts-style color-coded tag palette (matching getOrderTypeBadge in utils/orderTypes.js)
export const PRODUCT_TAG_TONES = {
    blue:    { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
    purple:  { bg: '#f5f3ff', color: '#6d28d9', border: '#ddd6fe' },
    amber:   { bg: '#fffbeb', color: '#b45309', border: '#fde68a' },
    cyan:    { bg: '#ecfeff', color: '#0e7490', border: '#a5f3fc' },
    emerald: { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' },
    slate:   { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' },
    rose:    { bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' },
}

export function productTagStyle(badge) {
    if (!badge) return undefined
    return {
        backgroundColor: badge.bg,
        color: badge.color,
        border: `1px solid ${badge.border}`,
    }
}

export function getProductTypeBadge(product, stats) {
    if (!product) return null
    const type = String(product.type || '').toLowerCase()
    if (type === 'service') return { label: 'Service', icon: 'ri:scissors-cut-line', ...PRODUCT_TAG_TONES.blue }
    if (type === 'bundle') return { label: 'Bundle', icon: 'ri:gift-line', ...PRODUCT_TAG_TONES.purple }
    if (type === 'recipe') return { label: 'Recipe', icon: 'ri:flask-line', ...PRODUCT_TAG_TONES.amber }
    if (type === 'supply' || product.is_for_sale === false) {
        return { label: 'Supply', icon: 'ri:tools-line', ...PRODUCT_TAG_TONES.cyan }
    }
    const pop = Number(stats?.popularity_score)
    if (stats && !stats.is_learning && pop >= 70) {
        return { label: 'Best seller', icon: 'ri:fire-line', ...PRODUCT_TAG_TONES.emerald }
    }
    return { label: 'Product', icon: 'ri:price-tag-3-line', ...PRODUCT_TAG_TONES.cyan }
}

export function getProductStatusBadge(product) {
    if (!product) return null
    if (product.is_active) {
        return { label: 'Selling', icon: 'ri:checkbox-circle-line', ...PRODUCT_TAG_TONES.emerald }
    }
    return { label: 'Stopped', icon: 'ri:pause-circle-line', ...PRODUCT_TAG_TONES.slate }
}

export function getMarginBadge(marginPct) {
    if (marginPct === null || marginPct === undefined) return null
    if (marginPct < 0) return { label: `${marginPct}%`, icon: 'ri:arrow-down-line', ...PRODUCT_TAG_TONES.rose }
    if (marginPct < 15) return { label: `${marginPct}%`, icon: 'ri:funds-line', ...PRODUCT_TAG_TONES.amber }
    return { label: `${marginPct}%`, icon: 'ri:funds-line', ...PRODUCT_TAG_TONES.emerald }
}

export function getPopularityBadge(stats) {
    const score = stats?.popularity_score
    if (score == null || stats?.is_learning) return null
    if (score >= 70) return { label: 'High', icon: 'ri:fire-line', ...PRODUCT_TAG_TONES.emerald }
    if (score >= 40) return { label: 'Steady', icon: 'ri:pulse-line', ...PRODUCT_TAG_TONES.blue }
    return { label: 'Low', icon: 'ri:arrow-down-circle-line', ...PRODUCT_TAG_TONES.amber }
}

export function getStockAlertBadge(product, inStore, reorderPoint) {
    if (!product || product.type === 'service' || ['bundle', 'recipe'].includes(product.type) || reorderPoint == null) {
        return null
    }
    const stock = Number(inStore) || 0
    const reorder = Number(reorderPoint)
    if (stock <= 0) return { label: 'Out of stock', icon: 'ri:error-warning-line', ...PRODUCT_TAG_TONES.rose }
    if (stock <= reorder) return { label: 'Low stock', icon: 'ri:alert-line', ...PRODUCT_TAG_TONES.amber }
    return null
}

const isTotPack = (k) => (
    /^tot/i.test(k?.name || '') ||
    /^tot/i.test(k?.packaging_size?.name || '') ||
    (Number(k?.units) > 0 && Number(k?.units) <= 60 && !k?.is_display && !k?.is_measured && /ml/i.test(k?.name || ''))
)

const fmtCount = (n) => Number(n).toLocaleString('en-KE', { maximumFractionDigits: 3 })

/**
 * Normalise a product's alternative ways of selling (packs, crates, tots, measured
 * quantities) and bulk wholesale tiers into uniform price-list breakdown rows.
 */
export function buildPriceBreakdown(product) {
    if (!product || product.type === 'service') return []

    const out = []
    const baseUnit = unitShort(product.unit)
    const baseSell = product.selling_price != null ? Number(product.selling_price) : null
    const baseCost = product.cost_price != null ? Number(product.cost_price) : null
    const hasStock = product.total_stock !== null && product.total_stock !== undefined && !['service', 'bundle', 'recipe'].includes(product.type)
    const totalStock = hasStock ? Number(product.total_stock) : null

    ;(product.packs || []).forEach((k, idx) => {
        const units = Number(k.units || 0)
        const sell = Number(k.selling_price ?? 0)
        const kind = k.kind || 'sell'
        const measured = !!k.is_measured
        const tot = !measured && isTotPack(k)

        let badge = { label: 'Bulk pack', icon: 'ri:box-3-line', ...PRODUCT_TAG_TONES.blue }
        if (measured) badge = { label: 'Measured', icon: 'ri:scales-3-line', ...PRODUCT_TAG_TONES.cyan }
        else if (tot) badge = { label: 'Tot', icon: 'ri:goblet-line', ...PRODUCT_TAG_TONES.purple }
        else if (kind === 'buy') badge = { label: 'Buy only', icon: 'ri:shopping-cart-line', ...PRODUCT_TAG_TONES.slate }
        else if (kind === 'both') badge = { label: 'Buy & Sell', icon: 'ri:arrow-left-right-line', ...PRODUCT_TAG_TONES.blue }

        const unitEquiv = !measured && units > 0 && kind !== 'buy' ? sell / units : null
        const savingsPct = unitEquiv !== null && baseSell > 0 && unitEquiv < baseSell
            ? Math.round(((baseSell - unitEquiv) / baseSell) * 100)
            : null

        let packStock = null
        if (hasStock && !measured && units > 0) {
            const full = Math.floor(totalStock / units)
            const rem = Math.round((totalStock - full * units) * 1000) / 1000
            packStock = { full, rem }
        }

        const effectiveCost = k.cost_price != null
            ? Number(k.cost_price)
            : (baseCost !== null && units > 0 ? Math.round(baseCost * units * 100) / 100 : null)
        const marginPct = kind !== 'buy' && effectiveCost !== null && sell > 0
            ? Math.round(((sell - effectiveCost) / sell) * 1000) / 10
            : null

        let statusBadge
        if (kind === 'buy') statusBadge = { label: 'Buy only', icon: 'ri:shopping-cart-line', ...PRODUCT_TAG_TONES.slate }
        else if (product.is_active && product.is_for_sale !== false) statusBadge = { label: 'Selling', icon: 'ri:checkbox-circle-line', ...PRODUCT_TAG_TONES.emerald }
        else statusBadge = { label: 'Stopped', icon: 'ri:pause-circle-line', ...PRODUCT_TAG_TONES.slate }

        const unitsText = measured
            ? `Sold by ${baseUnit}${k.min_quantity ? ` · min ${fmtCount(k.min_quantity)}` : ''}`
            : (units > 0 ? `${fmtCount(units)} ${baseUnit}` : '')

        const tierNotes = (k.price_ranges || []).map((t) => {
            const from = t.from ?? t.min_qty
            return `${fmtCount(from)}+ @ ${money(t.price)}`
        })

        out.push({
            key: `pack-${k.id ?? idx}`,
            isTier: false,
            name: k.name || (measured ? 'Any amount' : 'Pack'),
            badge,
            selling_price: sell,
            kind,
            units,
            unitsText,
            sizeText: k.packaging_size?.formatted_size || '',
            barcode: k.barcode || '',
            unitEquiv,
            baseUnit,
            savingsPct,
            packStock,
            cost: effectiveCost,
            marginPct,
            tierNotes,
            statusBadge,
        })
    })

    if (product.is_for_sale !== false) {
        ;(product.price_ranges || []).forEach((t, idx) => {
            const from = t.from ?? t.min_qty
            const to = t.to ?? t.max_qty
            const price = Number(t.price ?? 0)
            const rangeLabel = to != null ? `${fmtCount(from)} – ${fmtCount(to)} ${baseUnit}` : `${fmtCount(from)}+ ${baseUnit}`
            const savingsPct = baseSell > 0 && price < baseSell
                ? Math.round(((baseSell - price) / baseSell) * 100)
                : null
            const marginPct = baseCost !== null && price > 0
                ? Math.round(((price - baseCost) / price) * 1000) / 10
                : null

            out.push({
                key: `tier-${t.id ?? idx}`,
                isTier: true,
                name: `Bulk tier · ${rangeLabel}`,
                badge: { label: 'Wholesale tier', icon: 'ri:price-tag-3-line', ...PRODUCT_TAG_TONES.amber },
                selling_price: price,
                kind: 'sell',
                units: Number(from || 0),
                unitsText: `From ${fmtCount(from)} ${baseUnit}`,
                sizeText: '',
                barcode: '',
                unitEquiv: null,
                baseUnit,
                savingsPct,
                packStock: null,
                cost: baseCost,
                marginPct,
                tierNotes: [],
                statusBadge: product.is_active
                    ? { label: 'Auto at till', icon: 'ri:checkbox-circle-line', ...PRODUCT_TAG_TONES.emerald }
                    : { label: 'Stopped', icon: 'ri:pause-circle-line', ...PRODUCT_TAG_TONES.slate },
            })
        })
    }

    return out
}

// Shared shelf price & barcode label sizes (LabelPdfBuilder::VALID_SIZES) + PDF Blob helpers
export const LABEL_SIZES = [
    { key: '50x30', label: '50 × 30 mm', hint: 'Standard thermal' },
    { key: '38x25', label: '38 × 25 mm', hint: 'Small sticker' },
    { key: 'A4-24', label: 'A4 Sheet', hint: '24 labels / page' },
]

export function openLabelPdfBlob(data, filename = 'paysol-labels.pdf') {
    const blob = data instanceof Blob ? data : new Blob([data], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const win = window.open(url, '_blank', 'noopener')
    if (!win) {
        const a = document.createElement('a')
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000)
}

export async function extractBlobApiError(error, fallback = 'Please try again.') {
    let msg = error?.response?.data?.message || ''
    if (!msg && error?.response?.data instanceof Blob) {
        try {
            const parsed = JSON.parse(await error.response.data.text())
            msg = parsed?.message || ''
        } catch { /* non-JSON blob */ }
    }
    return msg || fallback
}

// Detect whether an item/product represents a service (used in Counter cart, grid, list, and modals)
export function isServiceProduct(product) {
    if (!product) return false
    const type = String(product.type || '').toLowerCase()
    return type === 'service' || Boolean(product.needs_provider)
}

// Neutral placeholder palette matching packaging.svg (#d1d5db / #e5e7eb on #f8f9fa)
export const PLACEHOLDER_NEUTRAL_TONE = {
    bg: '#f8f9fa',
    color: '#b0b7c3',
    border: '#e5e7eb',
}

// Service-aware placeholder icon & neutral palette for items without an uploaded photo
const SERVICE_PLACEHOLDER_MATCHERS = [
    {
        pattern: /\b(hair|haircut|cut|trim|shave|fade|beard|braid|blow|weave|dread|barber|salon|loc|retouch|dye|style)\b/i,
        icon: 'ri:scissors-2-line',
        label: 'Salon & barber service',
    },
    {
        pattern: /\b(spa|massage|facial|manicure|pedicure|nail|scrub|makeup|lash|brow|beauty|wellness|sauna)\b/i,
        icon: 'ri:sparkling-2-line',
        label: 'Spa & beauty service',
    },
    {
        pattern: /\b(car|wash|detail|polish|tyre|tire|oil|lube|valet|engine|auto|bike|boda)\b/i,
        icon: 'ri:car-line',
        label: 'Auto & wash service',
    },
    {
        pattern: /\b(repair|fix|install|setup|diagnostic|tailor|alter|sew|laundry|clean|iron|press|screen|phone)\b/i,
        icon: 'ri:tools-line',
        label: 'Repair & care service',
    },
]

export function getProductPlaceholder(product) {
    if (!isServiceProduct(product)) {
        return {
            isService: false,
            icon: 'ri:box-3-line',
            ...PLACEHOLDER_NEUTRAL_TONE,
            label: 'Product',
        }
    }

    const catText = typeof product?.category === 'object' && product?.category !== null
        ? (product.category.name || '')
        : (product?.category || '')
    const haystack = `${product?.name || ''} ${product?.category_name || ''} ${catText}`.trim()

    for (const matcher of SERVICE_PLACEHOLDER_MATCHERS) {
        if (matcher.pattern.test(haystack)) {
            return {
                isService: true,
                icon: matcher.icon,
                ...PLACEHOLDER_NEUTRAL_TONE,
                label: matcher.label,
            }
        }
    }

    return {
        isService: true,
        icon: 'ri:customer-service-2-line',
        ...PLACEHOLDER_NEUTRAL_TONE,
        label: 'Service',
    }
}
