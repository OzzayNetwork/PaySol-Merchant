<!--
  RichTextInput (8 Dec 2026)

  A compact formatted-text box in the style of a chat composer: you write in a
  rounded field, a slim row of icon tools sits along the bottom, and a
  character counter sits in the corner. Bold, italic, underline, bullet and
  numbered lists. Markdown-style shortcuts work while typing: **bold**,
  *italic*, "- " for bullets, "1. " for numbers.

  The limit counts visible characters (not formatting) and is enforced by the
  editor itself, pastes included.

  v-model is HTML (sanitised subset; see utils/richText). Empty → ''.

  Usage: <RichTextInput v-model="form.notes" :max-length="1000" placeholder="…" />
-->
<template>
    <div
        class="rti"
        :class="{ 'is-focused': focused, 'is-near': nearLimit && !atLimit, 'is-full': atLimit }"
        @click="focusEditor"
    >
        <EditorContent v-if="editor" :editor="editor" class="rti-content" :style="{ minHeight }" />

        <div class="rti-bar" @click.stop>
            <div class="rti-tools">
                <template v-for="(t, i) in tools" :key="t.key">
                    <span v-if="t.divider" class="rti-divider"></span>
                    <button
                        v-else
                        type="button"
                        class="rti-tool"
                        :class="{ 'is-active': t.active && t.active() }"
                        :title="t.title"
                        :aria-label="t.title"
                        :aria-pressed="t.active ? !!t.active() : undefined"
                        @mousedown.prevent="t.run()"
                    >
                        <Icon :icon="t.icon" />
                    </button>
                </template>
            </div>
            <span class="rti-count" :title="`${count} of ${maxLength} characters`">
                {{ count.toLocaleString('en-KE') }} / {{ maxLength.toLocaleString('en-KE') }}
            </span>
        </div>
    </div>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { Icon } from '@iconify/vue'
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { Placeholder, CharacterCount } from '@tiptap/extensions'
import { sanitizeRichText } from '@/utils/richText'

const props = defineProps({
    modelValue: { type: String, default: '' },
    placeholder: { type: String, default: 'Write something…' },
    maxLength: { type: Number, default: 1000 },
    minHeight: { type: String, default: '96px' },
})
const emit = defineEmits(['update:modelValue'])

const focused = ref(false)
// Last HTML we emitted, so our own updates don't bounce back through the watcher
let lastEmitted = null

const editor = useEditor({
    content: sanitizeRichText(props.modelValue),
    extensions: [
        StarterKit.configure({
            // Short notes only need inline marks + lists
            heading: false,
            blockquote: false,
            codeBlock: false,
            code: false,
            horizontalRule: false,
            strike: false,
            link: false,
        }),
        Placeholder.configure({ placeholder: () => props.placeholder }),
        CharacterCount.configure({ limit: props.maxLength }),
    ],
    onFocus: () => { focused.value = true },
    onBlur: () => { focused.value = false },
    onUpdate: ({ editor: ed }) => {
        const html = ed.isEmpty ? '' : ed.getHTML()
        lastEmitted = html
        emit('update:modelValue', html)
    },
})

const count = computed(() => editor.value?.storage.characterCount?.characters() ?? 0)
const nearLimit = computed(() => count.value >= props.maxLength * 0.9)
const atLimit = computed(() => count.value >= props.maxLength)

const run = (fn) => () => editor.value && fn(editor.value.chain().focus()).run()
const tools = [
    { key: 'bold', icon: 'ri:bold', title: 'Bold (Ctrl+B)', run: run((c) => c.toggleBold()), active: () => editor.value?.isActive('bold') },
    { key: 'italic', icon: 'ri:italic', title: 'Italic (Ctrl+I)', run: run((c) => c.toggleItalic()), active: () => editor.value?.isActive('italic') },
    { key: 'underline', icon: 'ri:underline', title: 'Underline (Ctrl+U)', run: run((c) => c.toggleUnderline()), active: () => editor.value?.isActive('underline') },
    { key: 'd1', divider: true },
    { key: 'bullets', icon: 'ri:list-unordered', title: 'Bullet list', run: run((c) => c.toggleBulletList()), active: () => editor.value?.isActive('bulletList') },
    { key: 'numbers', icon: 'ri:list-ordered', title: 'Numbered list', run: run((c) => c.toggleOrderedList()), active: () => editor.value?.isActive('orderedList') },
    { key: 'd2', divider: true },
    { key: 'clear', icon: 'ri:format-clear', title: 'Clear formatting', run: run((c) => c.unsetAllMarks().clearNodes()) },
]

function focusEditor() {
    editor.value?.commands.focus()
}

// Outside changes (prefill, loading a saved quotation) flow into the editor
watch(() => props.modelValue, (val) => {
    if (!editor.value) return
    const next = val || ''
    if (next === lastEmitted) return
    editor.value.commands.setContent(sanitizeRichText(next), { emitUpdate: false })
    lastEmitted = next
})

onBeforeUnmount(() => editor.value?.destroy())
</script>

<style>
/* Composer-style box */
.rti {
    border: 1px solid #dde3ea;
    border-radius: 14px;
    background: #fff;
    padding: 12px 14px 8px;
    cursor: text;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.rti:hover {
    border-color: #c9d1dc;
}
.rti.is-focused {
    border-color: #b8c2d0;
    box-shadow: 0 2px 12px rgba(15, 23, 42, 0.07);
}
.rti.is-full {
    border-color: #f1a7a7;
}

/* Writing area */
.rti-content .ProseMirror {
    outline: none;
    font-size: 14px;
    line-height: 1.55;
    color: #1f2937;
    max-height: 320px;
    overflow-y: auto;
}
.rti-content .ProseMirror p {
    margin: 0 0 6px;
}
.rti-content .ProseMirror p:last-child {
    margin-bottom: 0;
}
.rti-content .ProseMirror ul,
.rti-content .ProseMirror ol {
    padding-left: 1.3rem;
    margin: 0 0 6px;
}
.rti-content .ProseMirror li p {
    margin: 0;
}
.rti-content .ProseMirror p.is-editor-empty:first-child::before {
    content: attr(data-placeholder);
    color: #9aa3b2;
    float: left;
    height: 0;
    pointer-events: none;
}

/* Bottom bar: tools left, counter right */
.rti-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: 8px;
    cursor: default;
}
.rti-tools {
    display: flex;
    align-items: center;
    gap: 2px;
}
.rti-tool {
    width: 30px;
    height: 30px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #6b7280;
    font-size: 16px;
    transition: background-color 0.12s ease, color 0.12s ease;
}
.rti-tool:hover {
    background: #f1f4f9;
    color: #1f2937;
}
.rti-tool.is-active {
    background: color-mix(in srgb, #2164f3 11%, #fff);
    color: #2164f3;
}
.rti-divider {
    width: 1px;
    height: 18px;
    background: #e5e9f0;
    margin: 0 4px;
}
.rti-count {
    font-size: 11px;
    color: #9aa3b2;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}
.rti.is-near .rti-count {
    color: #b45309;
    font-weight: 600;
}
.rti.is-full .rti-count {
    color: #dc2626;
    font-weight: 600;
}

/* Read-only rendering of saved rich text (details view) */
.rt-view {
    font-size: 13px;
    line-height: 1.55;
}
.rt-view p {
    margin: 0 0 6px;
}
.rt-view p:last-child {
    margin-bottom: 0;
}
.rt-view ul,
.rt-view ol {
    padding-left: 1.3rem;
    margin: 0 0 6px;
}
</style>
