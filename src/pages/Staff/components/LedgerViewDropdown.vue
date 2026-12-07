<template>
    <div ref="rootRef" class="position-relative d-flex flex-shrink-0 ps-ledger-dropdown">
        <button
            ref="triggerRef"
            type="button"
            class="d-flex align-items-center fw-bold btn gap-2 text-nowrap ps-ledger-trigger"
            :class="[
                isNonDefault ? 'btn-soft-primary' : 'btn-light',
                { 'is-open': isOpen },
            ]"
            aria-haspopup="listbox"
            :aria-expanded="isOpen ? 'true' : 'false'"
            :aria-controls="isOpen ? menuId : undefined"
            title="Switch report view"
            @click="toggleMenu"
            @keydown.down.prevent="openAndFocus(0)"
            @keydown.up.prevent="openAndFocus(resolvedOptions.length - 1)"
            @keydown.escape="closeMenu"
        >
            <Icon
                :icon="activeOption.icon"
                class="fs-5 flex-shrink-0"
            />
            <span>{{ activeOption.label }}</span>
            <Icon
                icon="ri:arrow-down-s-line"
                class="fs-5 ps-ledger-chevron flex-shrink-0"
                :class="{ 'is-open': isOpen }"
                aria-hidden="true"
            />
        </button>

        <Teleport to="body">
            <Transition
                name="ps-popover"
                @after-enter="syncPosition"
            >
                <div
                    v-if="isOpen"
                    :id="menuId"
                    ref="menuRef"
                    role="listbox"
                    :aria-label="headerLabel"
                    class="ps-popover-menu"
                    :style="menuStyle"
                    @keydown.escape.stop.prevent="closeAndRestoreFocus"
                    @keydown.down.prevent="moveFocus(1)"
                    @keydown.up.prevent="moveFocus(-1)"
                    @keydown.home.prevent="focusOption(0)"
                    @keydown.end.prevent="focusOption(resolvedOptions.length - 1)"
                >
                    <div class="ps-popover-header">{{ headerLabel }}</div>
                    <button
                        v-for="(opt, idx) in resolvedOptions"
                        :key="opt.key"
                        :ref="(el) => setOptionRef(el, idx)"
                        type="button"
                        role="option"
                        :aria-selected="modelValue === opt.key ? 'true' : 'false'"
                        class="ps-popover-option"
                        :class="{ 'is-active': modelValue === opt.key }"
                        @click="selectOption(opt.key)"
                    >
                        <span class="ps-popover-opt-icon" aria-hidden="true">
                            <Icon :icon="opt.icon" class="font-size-16" />
                        </span>
                        <span class="min-w-0 flex-grow-1">
                            <span class="ps-popover-opt-title">{{ opt.label }}</span>
                            <span v-if="opt.hint" class="ps-popover-opt-hint">{{ opt.hint }}</span>
                        </span>
                        <span class="ps-popover-opt-check" aria-hidden="true">
                            <Icon v-if="modelValue === opt.key" icon="ri:check-line" class="font-size-16 text-primary" />
                        </span>
                    </button>
                </div>
            </Transition>
        </Teleport>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// LedgerViewDropdown — shared mode switcher for Completed Job
// Ledgers, Receipts, and Commissions views. Teleported popover with
// trigger-anchored scaling and automatic viewport/drawer collision
// avoidance so menus never clip off drawer or screen edges.
// ---------------------------------------------------------------
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { Icon } from '@iconify/vue'

let nextMenuUid = 0

const props = defineProps({
    modelValue: { type: String, default: 'detailed' },
    options: { type: Array, default: null },
    headerLabel: { type: String, default: 'Ledger view' },
    defaultKey: { type: String, default: '' },
    align: {
        type: String,
        default: 'auto',
        validator: (v) => ['auto', 'start', 'end'].includes(v),
    },
})

const emit = defineEmits(['update:modelValue'])

const DEFAULT_LEDGER_VIEW_OPTIONS = [
    {
        key: 'detailed',
        label: 'Job by job',
        icon: 'ri:list-check-2',
        hint: 'Every service ticket inside each day',
    },
    {
        key: 'table',
        label: 'Table',
        icon: 'ri:table-line',
        hint: 'Classic multi-column jobs table',
    },
    {
        key: 'summary',
        label: 'Daily totals',
        icon: 'ri:calendar-check-line',
        hint: 'One combined total row per day',
    },
    {
        key: 'calendar',
        label: 'Calendar',
        icon: 'ri:calendar-2-line',
        hint: 'Monthly schedule showing payouts per day',
    },
]

const resolvedOptions = computed(() =>
    Array.isArray(props.options) && props.options.length ? props.options : DEFAULT_LEDGER_VIEW_OPTIONS,
)

const resolvedDefaultKey = computed(() => props.defaultKey || resolvedOptions.value[0]?.key || 'detailed')
const isNonDefault = computed(() => props.modelValue !== resolvedDefaultKey.value)

const activeOption = computed(() =>
    resolvedOptions.value.find((o) => o.key === props.modelValue) || resolvedOptions.value[0],
)

const menuId = `ps-ledger-menu-${++nextMenuUid}`
const rootRef = ref(null)
const triggerRef = ref(null)
const menuRef = ref(null)
const optionRefs = ref([])
const isOpen = ref(false)
const pos = ref({
    top: 0,
    left: 0,
    originX: 24,
    originY: '0%',
})

const menuStyle = computed(() => ({
    top: `${pos.value.top}px`,
    left: `${pos.value.left}px`,
    transformOrigin: `${pos.value.originX}px ${pos.value.originY}`,
}))

function setOptionRef(el, idx) {
    if (el) optionRefs.value[idx] = el
}

function resolveMenuPosition() {
    const trigger = triggerRef.value
    const menu = menuRef.value
    if (!trigger) return

    const vpGutter = 12
    const gap = 6
    const vpWidth = window.innerWidth
    const vpHeight = window.innerHeight
    const triggerRect = trigger.getBoundingClientRect()

    // Fallback estimates before first paint; syncPosition refines with exact DOM size.
    const menuWidth = menu?.offsetWidth || 260
    const menuHeight = menu?.offsetHeight || 240

    let boundLeft = vpGutter
    let boundRight = vpWidth - vpGutter

    const hostContainer = trigger.closest('.offcanvas, .modal-content')
    if (hostContainer) {
        const hostRect = hostContainer.getBoundingClientRect()
        if (hostRect.width >= menuWidth + vpGutter * 2) {
            boundLeft = Math.max(boundLeft, hostRect.left + vpGutter)
            boundRight = Math.min(boundRight, hostRect.right - vpGutter)
        }
    }

    const startLeft = triggerRect.left
    const endLeft = triggerRect.right - menuWidth
    const startFits = startLeft >= boundLeft && startLeft + menuWidth <= boundRight
    const endFits = endLeft >= boundLeft && endLeft + menuWidth <= boundRight

    let rawLeft
    if (props.align === 'start') {
        rawLeft = !startFits && endFits ? endLeft : startLeft
    } else if (props.align === 'end') {
        rawLeft = !endFits && startFits ? startLeft : endLeft
    } else if (startFits && !endFits) {
        rawLeft = startLeft
    } else if (endFits && !startFits) {
        rawLeft = endLeft
    } else {
        const triggerCenter = triggerRect.left + triggerRect.width / 2
        const containerCenter = (boundLeft + boundRight) / 2
        rawLeft = triggerCenter > containerCenter ? endLeft : startLeft
    }

    const maxViewportLeft = Math.max(vpGutter, vpWidth - menuWidth - vpGutter)
    const clampedLeft = Math.round(Math.max(vpGutter, Math.min(rawLeft, maxViewportLeft)))

    const spaceBelow = vpHeight - triggerRect.bottom - vpGutter
    const spaceAbove = triggerRect.top - vpGutter
    const openBelow = menuHeight <= spaceBelow || spaceBelow >= spaceAbove

    const rawTop = openBelow
        ? Math.min(triggerRect.bottom + gap, Math.max(vpGutter, vpHeight - menuHeight - vpGutter))
        : Math.max(vpGutter, triggerRect.top - gap - menuHeight)

    const triggerCenterX = triggerRect.left + triggerRect.width / 2
    const originX = Math.round(Math.max(16, Math.min(menuWidth - 16, triggerCenterX - clampedLeft)))

    pos.value = {
        top: Math.round(rawTop),
        left: clampedLeft,
        originX,
        originY: openBelow ? '0%' : '100%',
    }
}

let rafId = 0
function syncPosition() {
    cancelAnimationFrame(rafId)
    rafId = requestAnimationFrame(resolveMenuPosition)
}

function toggleMenu() {
    if (isOpen.value) {
        closeMenu()
    } else {
        openMenu()
    }
}

async function openMenu() {
    optionRefs.value = []
    isOpen.value = true
    await nextTick()
    resolveMenuPosition()
}

function closeMenu() {
    isOpen.value = false
    cancelAnimationFrame(rafId)
}

function closeAndRestoreFocus() {
    closeMenu()
    triggerRef.value?.focus()
}

function selectOption(key) {
    emit('update:modelValue', key)
    closeAndRestoreFocus()
}

async function openAndFocus(idx) {
    if (!isOpen.value) await openMenu()
    await nextTick()
    focusOption(idx)
}

function focusOption(idx) {
    const clamped = Math.max(0, Math.min(idx, resolvedOptions.value.length - 1))
    optionRefs.value[clamped]?.focus()
}

function moveFocus(delta) {
    const activeEl = document.activeElement
    const currentIdx = optionRefs.value.findIndex((el) => el === activeEl)
    if (currentIdx === -1) {
        const selectedIdx = resolvedOptions.value.findIndex((o) => o.key === props.modelValue)
        focusOption(selectedIdx >= 0 ? selectedIdx : 0)
        return
    }
    const nextIdx = (currentIdx + delta + resolvedOptions.value.length) % resolvedOptions.value.length
    focusOption(nextIdx)
}

function onPointerDownOutside(e) {
    if (!isOpen.value) return
    const target = e.target
    if (triggerRef.value?.contains(target) || menuRef.value?.contains(target)) return
    closeMenu()
}

function onViewportChange(e) {
    if (!isOpen.value) return
    // Close if the trigger was scrolled inside a scroll container away from view; otherwise re-anchor cleanly.
    const trigger = triggerRef.value
    if (!trigger) {
        closeMenu()
        return
    }
    const rect = trigger.getBoundingClientRect()
    if (rect.width === 0 || rect.bottom < 0 || rect.top > window.innerHeight) {
        closeMenu()
        return
    }
    if (e?.type === 'scroll' && e.target !== document && e.target !== window && !e.target?.contains?.(trigger)) {
        return
    }
    syncPosition()
}

watch(isOpen, (open) => {
    if (open) {
        document.addEventListener('pointerdown', onPointerDownOutside, true)
        window.addEventListener('resize', onViewportChange, { passive: true })
        document.addEventListener('scroll', onViewportChange, { capture: true, passive: true })
    } else {
        document.removeEventListener('pointerdown', onPointerDownOutside, true)
        window.removeEventListener('resize', onViewportChange)
        document.removeEventListener('scroll', onViewportChange, { capture: true })
    }
})

onBeforeUnmount(() => {
    cancelAnimationFrame(rafId)
    document.removeEventListener('pointerdown', onPointerDownOutside, true)
    window.removeEventListener('resize', onViewportChange)
    document.removeEventListener('scroll', onViewportChange, { capture: true })
})
</script>

<style scoped>
.ps-ledger-trigger {
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition:
        transform 120ms cubic-bezier(0.23, 1, 0.32, 1),
        background-color 150ms ease,
        border-color 150ms ease,
        box-shadow 150ms ease;
}

.ps-ledger-trigger:active:not(:disabled) {
    transform: scale(0.97);
}

.ps-ledger-trigger.is-open {
    border-color: rgba(33, 100, 243, 0.38);
    box-shadow: 0 0 0 3px rgba(33, 100, 243, 0.14);
}

.ps-ledger-chevron {
    transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-ledger-chevron.is-open {
    transform: rotate(180deg);
}

@media (pointer: coarse) {
    .ps-ledger-trigger {
        min-height: 44px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .ps-ledger-trigger,
    .ps-ledger-chevron {
        transition: none;
    }

    .ps-ledger-trigger:active:not(:disabled) {
        transform: none;
    }

    .ps-ledger-chevron.is-open {
        transform: rotate(180deg);
    }
}
</style>

<style>
.ps-popover-menu {
    position: fixed;
    z-index: 1085;
    min-width: 248px;
    max-width: min(304px, calc(100vw - 24px));
    padding: 6px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.92);
    backdrop-filter: blur(20px) saturate(180%);
    -webkit-backdrop-filter: blur(20px) saturate(180%);
    border: 1px solid rgba(15, 23, 42, 0.09);
    box-shadow:
        0 16px 36px -6px rgba(15, 23, 42, 0.16),
        0 4px 12px -2px rgba(15, 23, 42, 0.06),
        inset 0 1px 0 rgba(255, 255, 255, 0.75);
}

@media (prefers-reduced-transparency: reduce) {
    .ps-popover-menu {
        background: #ffffff;
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
    }
}

.ps-popover-header {
    padding: 6px 10px 5px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.02em;
    color: #64748b;
}

.ps-popover-option {
    width: 100%;
    border: 0;
    background: transparent;
    text-align: left;
    border-radius: 9px;
    padding: 8px 10px;
    display: flex;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    transition:
        background-color 120ms ease,
        transform 100ms cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-popover-option:active {
    transform: scale(0.985);
}

@media (hover: hover) and (pointer: fine) {
    .ps-popover-option:hover:not(.is-active) {
        background-color: rgba(15, 23, 42, 0.045);
    }
}

.ps-popover-option.is-active {
    background-color: rgba(33, 100, 243, 0.09);
}

.ps-popover-option:focus-visible {
    outline: 2px solid rgba(33, 100, 243, 0.5);
    outline-offset: -2px;
}

.ps-popover-opt-icon {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background-color: #f1f5f9;
    color: #475569;
    transition: background-color 120ms ease, color 120ms ease;
}

.ps-popover-option.is-active .ps-popover-opt-icon {
    background-color: rgba(33, 100, 243, 0.14);
    color: #2164f3;
}

.ps-popover-opt-title {
    display: block;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.25;
    color: #0f172a;
}

.ps-popover-option.is-active .ps-popover-opt-title {
    color: #1d4ed8;
}

.ps-popover-opt-hint {
    display: block;
    font-size: 11.5px;
    line-height: 1.35;
    color: #64748b;
    margin-top: 2px;
}

.ps-popover-opt-check {
    width: 18px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

@media (pointer: coarse) {
    .ps-popover-option {
        min-height: 44px;
        padding: 9px 10px;
    }
}

/* Origin-anchored fluid spring transition */
.ps-popover-enter-active {
    transition:
        opacity 170ms cubic-bezier(0.23, 1, 0.32, 1),
        transform 170ms cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-popover-leave-active {
    transition:
        opacity 120ms cubic-bezier(0.23, 1, 0.32, 1),
        transform 120ms cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-popover-enter-from,
.ps-popover-leave-to {
    opacity: 0;
    transform: scale(0.95);
}

@media (prefers-reduced-motion: reduce) {
    .ps-popover-option,
    .ps-popover-opt-icon {
        transition: none;
    }

    .ps-popover-option:active {
        transform: none;
    }

    .ps-popover-enter-active,
    .ps-popover-leave-active {
        transition: opacity 100ms ease;
    }

    .ps-popover-enter-from,
    .ps-popover-leave-to {
        transform: none;
    }
}
</style>
