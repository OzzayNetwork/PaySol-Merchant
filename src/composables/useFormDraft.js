// ---------------------------------------------------------------
// useFormDraft — keep a recoverable draft of a form (8 Dec 2026).
//
// Pairs with useUnsavedGuard. The guard asks before leaving; this keeps the
// work safe no matter how the page closes:
//   • autosaves while the form is dirty (debounced) and again when the page
//     is hidden / closed / refreshed (browsers only allow their own generic
//     prompt on refresh, so the draft is what actually protects the work);
//   • on return, `available` holds the saved draft so the page can offer
//     Restore / Discard (see DraftRestoreBanner);
//   • the leave modal's "Save draft & leave" calls save(); "Discard" and a
//     successful real save call clear().
//
// Drafts live in localStorage, scoped to business + signed-in user (a shared
// counter PC never shows one cashier's draft to another), and expire after
// 7 days.
//
// Wiring:
//   const draft = useFormDraft(`quotation:${id || 'new'}`, { getState, applyState, isDirty })
//   watch(stateSources, () => draft.schedule(), { deep: true })
//   onMounted: after the form has loaded → draft.check()
//   <DraftRestoreBanner v-if="draft.available.value" :saved-at="draft.available.value.savedAt"
//                       @restore="draft.restore()" @discard="draft.dismiss()" />
// ---------------------------------------------------------------
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useAuthStore } from '@/stores/auth'

const PREFIX = 'paysol:draft:'
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

export function useFormDraft(formKey, { getState, applyState, isDirty, autosaveMs = 1500 } = {}) {
    const auth = useAuthStore()

    const available = ref(null)    // a saved draft found on return: { savedAt, data }
    const lastSavedAt = ref(null)  // when this session last wrote the draft

    const dirty = () => (typeof isDirty === 'function' ? !!isDirty() : false)
    const storageKey = () => {
        const fk = typeof formKey === 'function' ? formKey() : formKey
        return `${PREFIX}${auth.tenant?.id || 'tenant'}:${auth.user?.id || 'user'}:${fk}`
    }

    function read() {
        try {
            const raw = localStorage.getItem(storageKey())
            if (!raw) return null
            const d = JSON.parse(raw)
            if (!d?.savedAt || Date.now() - d.savedAt > MAX_AGE_MS) {
                localStorage.removeItem(storageKey())
                return null
            }
            return d
        } catch {
            return null
        }
    }

    function save() {
        try {
            const d = { savedAt: Date.now(), data: getState() }
            localStorage.setItem(storageKey(), JSON.stringify(d))
            lastSavedAt.value = d.savedAt
            return true
        } catch {
            return false // storage full / private mode: the leave prompt still protects the work
        }
    }

    function clear() {
        try { localStorage.removeItem(storageKey()) } catch { /* ignore */ }
        available.value = null
        lastSavedAt.value = null
        clearTimeout(timer)
    }

    // Call once the form has finished loading
    function check() {
        available.value = read()
        return available.value
    }

    function restore() {
        const d = available.value || read()
        if (!d) return
        applyState(d.data)
        available.value = null
        lastSavedAt.value = d.savedAt
    }

    // "Discard" on the banner
    function dismiss() {
        clear()
    }

    // Autosave (debounced). While an older draft is still waiting for Restore/Discard,
    // don't overwrite it.
    let timer = null
    function schedule() {
        if (available.value || !dirty()) return
        clearTimeout(timer)
        timer = setTimeout(() => {
            if (!available.value && dirty()) save()
        }, autosaveMs)
    }

    const onPageLeave = () => {
        if (!available.value && dirty()) save()
    }
    const onVisibility = () => {
        if (document.visibilityState === 'hidden') onPageLeave()
    }

    onMounted(() => {
        window.addEventListener('beforeunload', onPageLeave)
        window.addEventListener('pagehide', onPageLeave)
        document.addEventListener('visibilitychange', onVisibility)
    })
    onBeforeUnmount(() => {
        window.removeEventListener('beforeunload', onPageLeave)
        window.removeEventListener('pagehide', onPageLeave)
        document.removeEventListener('visibilitychange', onVisibility)
        clearTimeout(timer)
    })

    return { available, lastSavedAt, check, save, clear, restore, dismiss, schedule }
}
