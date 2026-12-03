/**
 * v-tab-ink — Sliding active underline indicator for any horizontal tab bar.
 *
 * Works out of the box on:
 *   - `.page-tabs` (`.page-tab.active`)
 *   - `.nav-tabs-custom` (`.nav-link.active`)
 *   - Underline modal/drawer tab bars (`.rcp-nav-tab.is-active`, `.sup-nav-tab.is-active`)
 *
 * Positions itself using getBoundingClientRect() relative to the host container
 * (accounting for horizontal scroll), snaps on first paint without flash, and
 * smoothly glides on every click, badge-count update, modal open, or resize.
 */

const ACTIVE_SELECTOR =
  '.page-tab.active, .is-active, .nav-link.active, [role="tab"][aria-selected="true"]';

function positionInk(el, ink, { instant = false } = {}) {
  const active = el.querySelector(ACTIVE_SELECTOR);
  if (!active || active.offsetWidth === 0) {
    ink.style.opacity = '0';
    return;
  }

  const hostRect = el.getBoundingClientRect();
  const activeRect = active.getBoundingClientRect();
  const left = activeRect.left - hostRect.left + el.scrollLeft;
  const width = activeRect.width;

  if (instant) {
    ink.classList.add('is-instant');
  }

  ink.style.transform = `translateX(${left}px)`;
  ink.style.width = `${width}px`;
  ink.style.opacity = '1';

  if (instant) {
    // Force reflow so subsequent clicks animate cleanly
    void ink.offsetWidth;
    requestAnimationFrame(() => {
      ink.classList.remove('is-instant');
    });
  }
}

export const tabInkDirective = {
  mounted(el) {
    el.classList.add('has-ink');
    if (getComputedStyle(el).position === 'static') {
      el.style.position = 'relative';
    }

    const ink = document.createElement('span');
    ink.className = 'page-tab-ink is-instant';
    ink.setAttribute('aria-hidden', 'true');
    el.appendChild(ink);

    let initialized = false;
    let rafId = null;

    const scheduleUpdate = (instant = false) => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const firstPaint = !initialized;
        positionInk(el, ink, { instant: instant || firstPaint });
        if (firstPaint && ink.style.opacity === '1') {
          initialized = true;
        }
      });
    };

    // Initial placement
    scheduleUpdate(true);

    // Watch active class / aria-selected / badge count changes inside the tab bar
    const mutationObserver = new MutationObserver(() => scheduleUpdate(false));
    mutationObserver.observe(el, {
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'aria-selected'],
      childList: true,
      characterData: true,
    });

    // Watch container & tab resizes (e.g. modal/drawer opening or window resize)
    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => scheduleUpdate(!initialized));
      resizeObserver.observe(el);
    }

    const onResize = () => scheduleUpdate(false);
    window.addEventListener('resize', onResize);

    el.__tabInkCleanup = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      mutationObserver.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      if (ink.parentNode === el) el.removeChild(ink);
      el.classList.remove('has-ink');
    };
  },

  updated(el) {
    const ink = el.querySelector(':scope > .page-tab-ink');
    if (ink) {
      requestAnimationFrame(() => positionInk(el, ink, { instant: false }));
    }
  },

  unmounted(el) {
    if (typeof el.__tabInkCleanup === 'function') {
      el.__tabInkCleanup();
      delete el.__tabInkCleanup;
    }
  },
};

export default tabInkDirective;
