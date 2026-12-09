// ---------------------------------------------------------------
// Rich text helpers for short formatted fields (quotation notes & terms).
//
// The editor (RichTextInput) produces a small subset of HTML: paragraphs,
// line breaks, bold, italic, underline and bullet / numbered lists. Anything
// shown back to people (details view, print-out) goes through
// sanitizeRichText first, so only those tags survive and no attribute ever
// does (no onclick, no style, no links). Old plain-text values are turned
// into paragraphs so they keep their line breaks.
// ---------------------------------------------------------------

const ALLOWED_TAGS = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'UL', 'OL', 'LI'])

export function isHtml(value) {
  return /<\/?[a-z][\s\S]*?>/i.test(String(value || ''))
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

// "Line one\nLine two\n\nNew paragraph" → <p>Line one<br>Line two</p><p>New paragraph</p>
export function plainToHtml(text) {
  const t = String(text || '').trim()
  if (!t) return ''
  return t
    .split(/\n{2,}/)
    .map((para) => `<p>${escapeHtml(para).replace(/\n/g, '<br>')}</p>`)
    .join('')
}

// Keep only the allowed tags, with no attributes; unwrap everything else.
export function sanitizeRichText(input) {
  if (!input) return ''
  const html = isHtml(input) ? String(input) : plainToHtml(input)
  const parsed = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html')
  const root = parsed.body.firstChild
  const out = document.createElement('div')

  const walk = (node, parent) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        parent.appendChild(document.createTextNode(child.textContent))
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        if (ALLOWED_TAGS.has(child.tagName)) {
          const el = document.createElement(child.tagName.toLowerCase())
          parent.appendChild(el)
          walk(child, el)
        } else {
          walk(child, parent) // unwrap disallowed tags, keep their text
        }
      }
    })
  }
  if (root) walk(root, out)
  return out.innerHTML
}

// Visible characters only (what the counter shows)
export function richTextLength(input) {
  if (!input) return 0
  const div = document.createElement('div')
  div.innerHTML = sanitizeRichText(input)
  return (div.textContent || '').length
}

export function isRichTextEmpty(input) {
  return richTextLength(input) === 0
}
