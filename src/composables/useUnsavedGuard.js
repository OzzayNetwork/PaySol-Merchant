// ---------------------------------------------------------------
// useUnsavedGuard — warn before leaving a page with unsaved work.
// Mirrors the Counter/cart pattern so every long form behaves the same.
//
// The page owns the confirm modal and passes:
//   isDirty    a getter (or ref) → is there unsaved work right now?
//   openPrompt a callback that opens the "Leave page?" modal
//
// Wiring in a page:
//   const guard = useUnsavedGuard(() => isDirty.value, () => leaveModal.value?.open())
//   <UnsavedChangesConfirm ref="leaveModal" @confirm="guard.leave()" @cancel="guard.stay()" />
//   // after a successful save, call guard.disarm() before navigating/resetting;
//   // when a fresh record starts on the same page, call guard.rearm().
//
// Covers both in-app navigation (onBeforeRouteLeave) and a hard reload / tab
// close / external link (beforeunload).
// ---------------------------------------------------------------
import { ref, unref, onMounted, onBeforeUnmount } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'

export function useUnsavedGuard(isDirty, openPrompt) {
    const router = useRouter()
    const bypass = ref(false)      // true = allow the next leave without asking
    const pending = ref(null)      // the route we paused, re-pushed when the user confirms

    const dirty = () => (typeof isDirty === 'function' ? !!isDirty() : !!unref(isDirty))

    onBeforeRouteLeave((to) => {
        if (bypass.value || !dirty()) return true
        pending.value = to.fullPath
        openPrompt?.()
        return false               // pause here; guard.leave()/stay() decides next
    })

    const beforeUnload = (e) => {
        if (!dirty() || bypass.value) return
        e.preventDefault()
        e.returnValue = ''         // the browser shows its own generic prompt
    }
    onMounted(() => window.addEventListener('beforeunload', beforeUnload))
    onBeforeUnmount(() => window.removeEventListener('beforeunload', beforeUnload))

    function leave() {             // user chose "Leave page"
        bypass.value = true
        const to = pending.value
        pending.value = null
        if (to) router.push(to)
    }
    function stay() {              // user chose "Stay"
        pending.value = null
    }
    function disarm() {            // after a successful save: don't block the post-save nav
        bypass.value = true
    }
    function rearm() {             // a fresh record started on the same page
        bypass.value = false
    }

    return { leave, stay, disarm, rearm }
}
