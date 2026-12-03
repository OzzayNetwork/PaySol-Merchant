// ---------------------------------------------------------------
// useFieldFocus — guide the user to a field at the moments that matter:
//   • on a failed save, jump to the first field with an error;
//   • when they choose to fill a missing-but-important field before saving.
// Scrolls the field into view, focuses it and gives it a brief highlight
// flash so the eye lands on it. The flash CSS is injected once, so this
// works in any page with no extra stylesheet wiring.
//
//   const { focusFirstInvalid, focusEl } = useFieldFocus()
//   if (!validate()) { await nextTick(); focusFirstInvalid('form'); return }
//   focusEl('#productCost')   // a specific field (id, selector or element)
// ---------------------------------------------------------------
let styleInjected = false
function ensureStyle() {
    if (styleInjected || typeof document === 'undefined') return
    styleInjected = true
    const el = document.createElement('style')
    el.id = 'paysol-field-focus-style'
    el.textContent = `
@keyframes paysolFieldFlash {
  0%   { box-shadow: 0 0 0 0 rgba(33,100,243,0); }
  25%  { box-shadow: 0 0 0 4px rgba(33,100,243,.28); }
  100% { box-shadow: 0 0 0 0 rgba(33,100,243,0); }
}
.paysol-field-flash,
.paysol-field-flash .form-control,
.paysol-field-flash .form-select {
  animation: paysolFieldFlash 1.1s ease-out;
  border-radius: 6px;
}`
    document.head.appendChild(el)
}

function resolve(target) {
    if (!target) return null
    if (typeof target === 'string') return document.querySelector(target)
    return target?.$el || target        // a Vue component ref or a raw element
}

export function useFieldFocus() {
    function flash(el) {
        if (!el) return
        ensureStyle()
        el.classList.add('paysol-field-flash')
        setTimeout(() => el.classList.remove('paysol-field-flash'), 1100)
    }

    function focusEl(target) {
        const el = resolve(target)
        if (!el) return false
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        const focusable = el.matches?.('input,select,textarea,button')
            ? el
            : el.querySelector?.('input,select,textarea,button')
        setTimeout(() => focusable?.focus?.({ preventScroll: true }), 160)
        flash(el)
        return true
    }

    // The first field carrying Bootstrap's .is-invalid (DOM order ≈ top of the form)
    function focusFirstInvalid(container) {
        const root = resolve(container) || document
        const el = root.querySelector?.('.is-invalid') || document.querySelector('.is-invalid')
        if (!el) return false
        // flash the field's wrapper so the label is caught too, but focus the input itself
        return focusEl(el)
    }

    return { focusEl, focusFirstInvalid, flash }
}
