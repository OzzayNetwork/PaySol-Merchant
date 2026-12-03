<template>
  <!-- Save review: a calm preview of what will be saved, with a gentle note of
       optional-but-useful fields left empty. Informative, never a blocker. -->
  <div class="modal fade text-dark" :id="modalId" tabindex="-1" :aria-labelledby="`${modalId}Label`"
    aria-hidden="true" ref="reviewModal" style="z-index: 1000000;">
    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
      <div class="modal-content shadow-lg border-0">

        <div class="modal-header border-0 p-4 pb-2">
          <div>
            <h5 class="modal-title fw-bold text-black fs-4 mb-1" :id="`${modalId}Label`">{{ title }}</h5>
            <p class="text-muted mb-0" style="font-size: 14px;">{{ subtitle }}</p>
          </div>
          <button type="button" class="btn-close fs-6" data-bs-dismiss="modal" aria-label="Close" @click="handleBack"></button>
        </div>

        <div class="modal-body p-4 pt-2">
          <!-- What they keyed in -->
          <div class="review-card mb-3">
            <div class="review-head">You're adding</div>
            <dl class="review-list mb-0">
              <div v-for="row in keyed" :key="row.label" class="review-row">
                <dt>{{ row.label }}</dt>
                <dd>{{ row.value }}</dd>
              </div>
            </dl>
          </div>

          <!-- Worth adding (optional, empty) -->
          <div v-if="missing.length" class="miss-card">
            <div class="miss-head">
              <i class="mdi mdi-lightbulb-on-outline me-1"></i>Worth adding while you're here
            </div>
            <ul class="miss-list mb-0">
              <li v-for="m in missing" :key="m.label">
                <span class="miss-label">{{ m.label }}</span>
                <span class="miss-why">{{ m.why }}</span>
              </li>
            </ul>
            <small class="text-muted d-block mt-2">These are optional — you can always add them later.</small>
          </div>
        </div>

        <div class="modal-footer border-0 pt-0 px-4 pb-4 gap-2">
          <button type="button" class="btn btn-link waves-effect fw-semibold" data-bs-dismiss="modal"
            @click="handleBack" :disabled="saving">
            {{ missing.length ? 'Add these first' : 'Go back' }}
          </button>
          <button type="button" class="btn btn-primary fw-semibold px-4" @click="handleSave" :disabled="saving">
            <span v-if="saving" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            {{ saveText }}
          </button>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  modalId: { type: String, default: 'saveReviewModal' },
  title: { type: String, default: 'Ready to save?' },
  subtitle: { type: String, default: 'A quick look before it goes in.' },
  keyed: { type: Array, default: () => [] },      // [{ label, value }]
  missing: { type: Array, default: () => [] },    // [{ label, why }]
  saveText: { type: String, default: 'Save anyway' },
  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['save', 'back', 'opened', 'closed'])
const reviewModal = ref(null)

function open() {
  if (!reviewModal.value) return
  bootstrap.Modal.getOrCreateInstance(reviewModal.value, { backdrop: true, keyboard: true }).show()
  emit('opened')
}
function close() {
  if (!reviewModal.value) return
  bootstrap.Modal.getInstance(reviewModal.value)?.hide()
}
const handleSave = () => emit('save')
const handleBack = () => emit('back')

onMounted(() => {
  const el = reviewModal.value
  if (!el) return
  const onHidden = () => emit('closed')
  el.addEventListener('hidden.bs.modal', onHidden)
  onBeforeUnmount(() => el.removeEventListener('hidden.bs.modal', onHidden))
})

defineExpose({ open, close })
</script>

<style scoped>
.review-card { border: 1px solid #e5e9f0; border-radius: 10px; overflow: hidden; }
.review-head { background: #f6f8fc; padding: 8px 14px; font-size: 12px; font-weight: 700; letter-spacing: .02em; text-transform: uppercase; color: #6b7280; }
.review-list { padding: 4px 0; }
.review-row { display: flex; gap: 12px; padding: 7px 14px; }
.review-row + .review-row { border-top: 1px dashed #eef1f6; }
.review-row dt { flex: 0 0 38%; margin: 0; color: #6b7280; font-weight: 500; font-size: 13px; }
.review-row dd { flex: 1 1 auto; margin: 0; color: #111827; font-weight: 600; font-size: 13px; word-break: break-word; }

.miss-card { border: 1px solid #fde8c4; background: #fffaf0; border-radius: 10px; padding: 12px 14px; }
.miss-head { font-weight: 700; color: #a15c07; font-size: 13px; margin-bottom: 6px; }
.miss-list { list-style: none; padding: 0; }
.miss-list li { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; padding: 4px 0; }
.miss-label { font-weight: 600; color: #7a4a06; font-size: 13px; }
.miss-why { color: #6b7280; font-size: 12.5px; }
</style>
