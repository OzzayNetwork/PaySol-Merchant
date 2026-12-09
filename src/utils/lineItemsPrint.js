// Printing a document with lines (9 Dec 2026)
// Kelvin: printed documents use the business's document header (the same engine and saved design as
// the reports: utils/documentPrint.js), and the printed lines carry no photos, only the # index.
// Screens keep the photos (LineItemsTable); paper doesn't need them.
//
// buildLineItemsDocument() makes the content once; printLineItemsDocument() prints it straight away,
// and the Design Studio (DocumentDesignerModal in documentMode) previews and prints the same content.
// Used by quotations; receipts, invoices and credit notes should print through it too.
import { printReportDocument } from '@/utils/documentPrint'
import { kes, formatQty, unitWord, lineMeta, discountText, linesSummary } from '@/utils/lineItems'

const esc = (s) =>
    String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')

/**
 * cfg:
 *  branding      the API's `branding` (TenantReportBranding: business, logo, colours, `report` design)
 *  fallback      { businessName } when the API sent no branding
 *  title         "Quotation";  subtitle "QUO-0001 · Valid until 23 Dec 2026"
 *  party         { heading: 'Quotation for', lines: ['Wanjiku Events', '0712…'] }
 *  facts         [{ label: 'Quotation no.', value: 'QUO-0001' }, …]  (right-hand block)
 *  items         API item rows;  totals { subtotal, discount_total, tax_total, total, currency }
 *  notes         [{ title: 'Terms', html: '<p>…</p>' }]  (html already sanitised by the caller)
 *  options       what prints: { showDescriptions, showDiscounts, showLineDetails } (default all on)
 *  (signature boxes: the business's own names from branding.report.signature_labels, set in the
 *   Design Studio or Business › Documents; the document doesn't choose who signs)
 *  showSignature  true/false for this printout only; left out = the business's saved default
 *  preparedBy, preparedOn, disclaimer, footerLabel
 */
export function buildLineItemsDocument(cfg = {}) {
    const b = cfg.branding || {}
    const items = cfg.items || []
    const t = cfg.totals || {}
    const opt = { showDescriptions: true, showDiscounts: true, showLineDetails: true, ...(cfg.options || {}) }
    const sum = linesSummary(items)

    // Lines: # comes from the engine; name with its detail line underneath; no photos
    const columns = [
        { key: 'item', label: 'Item', html: true },
        { key: 'qty', label: 'Qty', align: 'right' },
        { key: 'price', label: 'Unit price', align: 'right' },
        { key: 'amount', label: 'Amount', align: 'right' },
    ]
    const rows = items.map((it) => {
        const detail = [
            opt.showLineDetails ? lineMeta(it) : '',
            opt.showDiscounts && Number(it.line_discount) > 0 ? discountText(it) : '',
        ].filter(Boolean).join(' · ')
        return {
            item: `<div style="font-weight:700">${esc(it.name)}</div>`
                + (detail ? `<div style="font-size:0.85em;color:#64748b">${esc(detail)}</div>` : '')
                + (opt.showDescriptions && it.description ? `<div style="font-size:0.85em;color:#64748b">${esc(it.description)}</div>` : ''),
            qty: `${formatQty(it.quantity)}${unitWord(it) ? ` ${unitWord(it)}` : ''}`,
            price: kes(it.unit_price),
            amount: kes(it.line_total),
        }
    })

    // Who it's for (left) and the document's facts (right)
    const party = cfg.party || {}
    const facts = cfg.facts || []
    const before = `
        <div style="display:flex;justify-content:space-between;gap:24px;margin:4px 0 14px">
            <div>
                <div style="font-size:0.8em;color:#64748b;text-transform:uppercase;letter-spacing:.4px;font-weight:700">${esc(party.heading || 'For')}</div>
                ${(party.lines || []).filter(Boolean).map((l, i) => `<div style="${i === 0 ? 'font-weight:700;font-size:1.05em' : 'color:#475569'}">${esc(l)}</div>`).join('')}
            </div>
            <div style="text-align:right">
                ${facts.filter((f) => f.value).map((f) => `<div><span style="color:#64748b">${esc(f.label)}</span> <strong>${esc(f.value)}</strong></div>`).join('')}
            </div>
        </div>`

    // Totals and notes after the table (discounts always show in the totals: they change the sum)
    const line = (label, value, style = '') =>
        `<div style="display:flex;justify-content:space-between;gap:16px;padding:3px 0;${style}"><span>${esc(label)}</span><span>${esc(value)}</span></div>`
    const after = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:24px;margin-top:10px">
            <div style="font-size:0.85em;color:#64748b">${sum.lines} ${sum.lines === 1 ? 'line' : 'lines'} · ${formatQty(sum.units)} ${sum.units === 1 ? 'unit' : 'units'}${sum.taxInclusive ? ' · Prices include VAT' : ''}</div>
            <div style="min-width:240px">
                ${line('Subtotal', kes(t.subtotal))}
                ${Number(t.discount_total) > 0 ? line('Discounts', `-${kes(t.discount_total)}`) : ''}
                ${Number(t.tax_total) > 0 ? line(sum.taxInclusive ? 'VAT included' : 'VAT', kes(t.tax_total)) : ''}
                ${line(`Total (${t.currency || 'KES'})`, kes(t.total), 'font-weight:800;font-size:1.1em;border-top:1.5px solid #cbd5e1;margin-top:4px;padding-top:6px')}
            </div>
        </div>
        ${(cfg.notes || []).filter((n) => n.html).map((n) => `
            <div style="margin-top:14px;font-size:0.9em">
                <div style="font-weight:700;margin-bottom:2px">${esc(n.title)}</div>
                <div>${n.html}</div>
            </div>`).join('')}`

    return {
        branding: b,
        businessName: b.business_name || cfg.fallback?.businessName || 'PaySol Business',
        title: cfg.title || 'Document',
        subtitle: cfg.subtitle || '',
        // A customer document, not the internal-report wording
        footerLabel: cfg.footerLabel || 'Thank you for your business',
        disclaimer: cfg.disclaimer || 'Prices are in Kenyan Shillings.',
        preparedBy: cfg.preparedBy || 'Staff',
        preparedOn: cfg.preparedOn || new Date().toLocaleString('en-GB'),
        detailHeading: 'ITEMS',
        columns,
        rows,
        before,
        after,
        signatureLabels: Array.isArray(b.report?.signature_labels) && b.report.signature_labels.length
            ? b.report.signature_labels
            : ['Authorised by', 'Received by'],
    }
}

// Print straight away with the business's saved design (signature lines if ticked there)
export function printLineItemsDocument(cfg = {}) {
    const d = buildLineItemsDocument(cfg)
    const b = d.branding
    const r = b.report || {}
    printReportDocument({
        orientation: 'portrait',
        headerStyle: r.header_style || 'angled_ribbon',
        fontPairing: r.font_pairing || 'corporate',
        fontScale: r.font_scale || 'standard',
        paletteId: r.palette_id || 'brand_primary',
        logoPosition: r.logo_position || 'left',
        showBranch: r.show_branch !== false,
        showKraPin: r.show_kra_pin !== false,
        showTagline: r.show_tagline !== false,
        // This printout's choice (e.g. the switch on the quotation pop-up), else the business default
        showSignature: typeof cfg.showSignature === 'boolean' ? cfg.showSignature : r.show_signature === true,
        signatureLabels: d.signatureLabels,
        primaryColor: b.primary_color,
        accentColor: b.accent_color,
        businessName: d.businessName,
        branchName: b.branch_name || '',
        logoUrl: b.logo_url || '',
        address: b.address || '',
        phone: b.phone || '',
        email: b.email || '',
        kraPin: b.kra_pin || '',
        tagline: b.tagline || '',
        reportTitle: d.title,
        reportSubtitle: d.subtitle,
        footerLabel: d.footerLabel,
        disclaimer: d.disclaimer,
        preparedBy: d.preparedBy,
        preparedOn: d.preparedOn,
        summaryRows: [],
        detailHeading: d.detailHeading,
        detailColumns: d.columns,
        detailRows: d.rows,
        detailTotalRow: false,
        beforeDetailHtml: d.before,
        afterDetailHtml: d.after,
    })
}
