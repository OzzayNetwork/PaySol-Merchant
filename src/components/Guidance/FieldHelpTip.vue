<template>
    <span
        ref="rootEl"
        class="fht-root"
        @mouseenter="onMouseEnter"
        @mouseleave="onMouseLeave"
    >
        <button
            type="button"
            class="fht-trigger"
            :class="{ 'is-open': isOpen }"
            :aria-expanded="isOpen ? 'true' : 'false'"
            :aria-label="`Explain ${title}`"
            @click.stop="togglePinned"
            @focus="hovered = true"
            @blur="hovered = false"
        >
            ?
        </button>

        <Transition name="fht-pop">
            <div
                v-if="isOpen"
                class="fht-popover"
                :class="`is-${align}`"
                role="tooltip"
                @click.stop
            >
                <div class="fht-header">
                    <span class="fht-title">{{ title }}</span>
                    <span v-if="clue" class="fht-clue">{{ clue }}</span>
                </div>
                <p class="fht-body mb-0">
                    <slot>{{ text }}</slot>
                </p>
                <div v-if="example" class="fht-example">
                    <span class="fht-example-label">Example</span>
                    <span class="fht-example-text" v-html="example"></span>
                </div>
            </div>
        </Transition>
    </span>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

defineProps({
    title: { type: String, required: true },
    text: { type: String, default: '' },
    clue: { type: String, default: '' },
    example: { type: String, default: '' },
    align: { type: String, default: 'left' }, // 'left' | 'right' | 'center'
})

const rootEl = ref(null)
const hovered = ref(false)
const pinned = ref(false)
let closeTimer = null

const isOpen = computed(() => pinned.value || hovered.value)

function onMouseEnter() {
    clearTimeout(closeTimer)
    hovered.value = true
}

function onMouseLeave() {
    clearTimeout(closeTimer)
    closeTimer = setTimeout(() => {
        hovered.value = false
    }, 110)
}

function togglePinned() {
    pinned.value = !pinned.value
    if (!pinned.value) hovered.value = false
}

function onDocumentClick(e) {
    if (pinned.value && rootEl.value && !rootEl.value.contains(e.target)) {
        pinned.value = false
    }
}

function onKeydown(e) {
    if (e.key === 'Escape' && (pinned.value || hovered.value)) {
        pinned.value = false
        hovered.value = false
    }
}

onMounted(() => {
    document.addEventListener('click', onDocumentClick)
    document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
    clearTimeout(closeTimer)
    document.removeEventListener('click', onDocumentClick)
    document.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
.fht-root {
    position: relative;
    display: inline-flex;
    align-items: center;
    vertical-align: middle;
    margin-left: 5px;
}

.fht-trigger {
    width: 16px;
    height: 16px;
    padding: 0;
    border-radius: 50%;
    border: 1px solid #cbd5e1;
    background-color: #ffffff;
    color: #64748b;
    font-size: 10.5px;
    font-weight: 700;
    line-height: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.fht-trigger:hover,
.fht-trigger:focus-visible,
.fht-trigger.is-open {
    border-color: #2164f3;
    background-color: #eef4ff;
    color: #2164f3;
    outline: none;
    box-shadow: 0 0 0 2px rgba(33, 100, 243, 0.14);
}

.fht-popover {
    position: absolute;
    bottom: calc(100% + 9px);
    left: -8px;
    z-index: 1050;
    width: 286px;
    max-width: min(286px, calc(100vw - 32px));
    background-color: #ffffff;
    border: 1px solid #d0d7de;
    border-radius: 8px;
    padding: 12px 14px;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12), 0 1px 3px rgba(15, 23, 42, 0.06);
    text-align: left;
    white-space: normal;
    font-weight: 400;
}

.fht-popover.is-right {
    left: auto;
    right: -8px;
}

.fht-popover.is-center {
    left: 50%;
    transform: translateX(-50%);
}

.fht-popover::after {
    content: "";
    position: absolute;
    top: 100%;
    left: 12px;
    width: 8px;
    height: 8px;
    background-color: #ffffff;
    border-right: 1px solid #d0d7de;
    border-bottom: 1px solid #d0d7de;
    transform: translateY(-4px) rotate(45deg);
}

.fht-popover.is-right::after {
    left: auto;
    right: 12px;
}

.fht-popover.is-center::after {
    left: 50%;
    margin-left: -4px;
}

.fht-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 6px;
}

.fht-title {
    font-size: 12.5px;
    font-weight: 600;
    color: #0f172a;
}

.fht-clue {
    font-size: 10.5px;
    font-weight: 600;
    color: #2164f3;
    background-color: #eef4ff;
    border-radius: 999px;
    padding: 1px 7px;
    white-space: nowrap;
}

.fht-body {
    font-size: 12px;
    line-height: 1.5;
    color: #475569;
}

.fht-example {
    margin-top: 8px;
    padding: 7px 9px;
    background-color: #f6f8fa;
    border: 1px solid #e5e9f0;
    border-radius: 6px;
    font-size: 11.5px;
    line-height: 1.45;
    color: #334155;
}

.fht-example-label {
    display: block;
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    color: #64748b;
    margin-bottom: 2px;
}

.fht-example-text :deep(code) {
    display: inline-block;
    padding: 0 5px;
    margin: 0 1px;
    font-size: 11px;
    color: #0f172a;
    background-color: #ffffff;
    border: 1px solid #d0d7de;
    border-radius: 4px;
    white-space: nowrap;
}

.fht-pop-enter-active,
.fht-pop-leave-active {
    transition: opacity 0.14s ease, transform 0.14s ease;
}

.fht-pop-enter-from,
.fht-pop-leave-to {
    opacity: 0;
    transform: translateY(4px);
}

.fht-popover.is-center.fht-pop-enter-from,
.fht-popover.is-center.fht-pop-leave-to {
    transform: translate(-50%, 4px);
}
</style>
