<template>
    <!-- Shared teleported row/card context menu so @click.stop cells and .table-responsive never block or clip menus -->
    <div class="d-inline-flex align-items-center justify-content-end gap-1" @click.stop>
        <slot name="before" />

        <a
            v-if="triggerVariant !== 'actions-btn'"
            ref="triggerEl"
            href="javascript:void(0);"
            title="More actions"
            :aria-label="label"
            :aria-expanded="isOpen"
            class="text-decoration-none text-black waves-effect px-2 py-1 rounded font-size-20 d-inline-flex align-items-center justify-content-center row-menu-trigger"
            :class="{ 'is-open': isOpen }"
            @click.prevent.stop="toggle"
        >
            <i class="bx bx-dots-horizontal-rounded"></i>
        </a>
        <button
            v-else
            ref="triggerEl"
            type="button"
            :aria-expanded="isOpen"
            :aria-label="label"
            title="More actions"
            class="btn btn-white border d-inline-flex align-items-center gap-1"
            @click.stop="toggle"
        >
            <i class="bx bx-dots-horizontal-rounded fs-5"></i>
            <span class="d-none d-sm-inline">Actions</span>
            <i class="mdi mdi-chevron-down fs-5"></i>
        </button>

        <Teleport to="body">
            <ul
                v-if="isOpen"
                ref="menuEl"
                class="dropdown-menu p-2 row-context-menu is-visible"
                :style="menuStyle"
                @click.stop
            >
                <template v-for="(section, sIdx) in sections" :key="section.id ?? sIdx">
                    <li v-if="sIdx > 0"><hr class="dropdown-divider"></li>
                    <li v-for="item in section.items" :key="item.key">
                        <a
                            href="javascript:void(0);"
                            class="dropdown-item d-flex align-items-center py-2"
                            :class="[item.className, { active: item.active }]"
                            @click.prevent="pick(item.key)"
                        >
                            <Icon :icon="item.icon" class="me-2 fs-5 flex-shrink-0" :class="item.iconClass" />
                            <span>{{ item.label }}</span>
                        </a>
                    </li>
                </template>
            </ul>
        </Teleport>
    </div>
</template>

<script>
// Shared singleton ID so opening any row's context menu closes any open menu elsewhere
import { ref } from 'vue'
const activeMenuKey = ref(null)
let nextMenuUid = 1
</script>

<script setup>
// ---------------------------------------------------------------
// RowActionsMenu — Staff/Products-style context dropdown menu.
// Teleports `.dropdown-menu` directly to <body> with `.is-visible`
// overriding Skote's `.dropdown-menu.show { top: 100% !important }`
// so menus work reliably inside `@click.stop` cells and scrollable
// `.table-responsive` containers on both desktop and 375px phones.
// ---------------------------------------------------------------
import { Icon } from '@iconify/vue'
import { computed, nextTick, onBeforeUnmount, watch } from 'vue'

const props = defineProps({
    sections: { type: Array, default: () => [] }, // [{ id, items: [{ key, label, icon, className?, iconClass?, active? }] }]
    label: { type: String, default: 'More actions' },
    triggerVariant: { type: String, default: 'dots' }, // 'dots' | 'actions-btn'
    minWidth: { type: Number, default: 215 },
})

const emit = defineEmits(['select'])

const instanceKey = `rm-${nextMenuUid++}`
const triggerEl = ref(null)
const menuEl = ref(null)
const menuPos = ref({ top: 0, left: 0, minWidth: props.minWidth })

const isOpen = computed(() => activeMenuKey.value === instanceKey)

const menuStyle = computed(() => ({
    '--rm-top': `${menuPos.value.top}px`,
    '--rm-left': `${menuPos.value.left}px`,
    '--rm-min-width': `${menuPos.value.minWidth}px`,
}))

function positionMenu() {
    const trigger = triggerEl.value
    const menu = menuEl.value
    if (!trigger || !menu) return
    const rect = trigger.getBoundingClientRect()
    const baseMin = Math.max(180, Number(props.minWidth) || 215)
    const menuWidth = Math.max(menu.offsetWidth || baseMin, baseMin)
    const menuHeight = menu.offsetHeight || 260
    const vw = window.innerWidth
    const vh = window.innerHeight
    const pad = 8

    let left = rect.right - menuWidth
    if (left < pad) left = Math.min(rect.left, vw - menuWidth - pad)
    left = Math.max(pad, Math.min(left, vw - menuWidth - pad))

    const spaceBelow = vh - rect.bottom - pad
    const spaceAbove = rect.top - pad
    let top = rect.bottom + 4
    if (spaceBelow < Math.min(menuHeight, 260) && spaceAbove > spaceBelow) {
        top = Math.max(pad, rect.top - menuHeight - 4)
    } else if (top + menuHeight > vh - pad) {
        top = Math.max(pad, vh - menuHeight - pad)
    }

    menuPos.value = { top: Math.round(top), left: Math.round(left), minWidth: baseMin }
}

function close() {
    if (activeMenuKey.value === instanceKey) {
        activeMenuKey.value = null
    }
}

async function toggle() {
    if (isOpen.value) {
        close()
        return
    }
    activeMenuKey.value = instanceKey
    await nextTick()
    positionMenu()
}

function pick(key) {
    close()
    emit('select', key)
}

function onDocClick(e) {
    if (!isOpen.value) return
    if (triggerEl.value?.contains(e.target) || menuEl.value?.contains(e.target)) return
    close()
}

function onKeyDown(e) {
    if (e.key === 'Escape') close()
}

function onWindowMove() {
    if (isOpen.value) positionMenu()
}

watch(isOpen, (open) => {
    if (open) {
        document.addEventListener('click', onDocClick, true)
        document.addEventListener('keydown', onKeyDown)
        window.addEventListener('scroll', onWindowMove, true)
        window.addEventListener('resize', onWindowMove)
    } else {
        document.removeEventListener('click', onDocClick, true)
        document.removeEventListener('keydown', onKeyDown)
        window.removeEventListener('scroll', onWindowMove, true)
        window.removeEventListener('resize', onWindowMove)
    }
})

onBeforeUnmount(() => {
    close()
    document.removeEventListener('click', onDocClick, true)
    document.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('scroll', onWindowMove, true)
    window.removeEventListener('resize', onWindowMove)
})
</script>

<style scoped>
.row-menu-trigger {
    transition: background-color 0.15s ease;
}
.row-menu-trigger:hover,
.row-menu-trigger.is-open {
    background-color: #f1f5f9;
}
</style>

<style>
/* Teleported menu lives under <body>; non-scoped to beat Skote's .dropdown-menu.show { top: 100% !important } */
.row-context-menu.is-visible {
    display: block !important;
    position: fixed !important;
    top: var(--rm-top, 0px) !important;
    left: var(--rm-left, 0px) !important;
    right: auto !important;
    bottom: auto !important;
    min-width: var(--rm-min-width, 215px) !important;
    max-height: 75vh;
    overflow-y: auto;
    z-index: 2050 !important;
    margin: 0 !important;
    animation: none !important;
    -webkit-animation: none !important;
    transform: none !important;
}
</style>
