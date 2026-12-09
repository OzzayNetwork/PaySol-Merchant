<template>
  <Teleport to="body">
    <Transition name="ps-modal-fade">
      <div
        v-if="visible"
        class="modal show d-block text-dark"
        tabindex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="transferTableModalTitle"
        style="background: rgba(15, 23, 42, 0.42); z-index: 1065;"
        @click.self="closeModal"
      >
        <div class="modal-dialog modal-dialog-centered" style="max-width: 460px;">
          <div class="modal-content shadow-lg border-0" style="border-radius: 12px;">
            <div class="modal-header border-bottom px-4 py-3">
              <div>
                <h5 id="transferTableModalTitle" class="modal-title fw-bold text-dark fs-5 mb-0">
                  Transfer Table {{ sourceTable?.table_number || '' }}
                </h5>
                <small class="text-muted font-size-12">
                  Move open bills and active guest orders to another table without losing items.
                </small>
              </div>
              <button
                type="button"
                class="btn-close shadow-none"
                aria-label="Close"
                :disabled="submitting"
                @click="closeModal"
              ></button>
            </div>

            <form @submit.prevent="submitTransfer">
              <div class="modal-body p-4">
                <div class="mb-3">
                  <label for="psTransferTargetSelect" class="form-label fw-semibold text-dark font-size-13 mb-1">
                    Destination Table <span class="text-danger">*</span>
                  </label>
                  <select
                    id="psTransferTargetSelect"
                    v-model="targetId"
                    class="form-select"
                    required
                  >
                    <option value="">Choose destination table...</option>
                    <option
                      v-for="t in targetOptions"
                      :key="t.id"
                      :value="t.id"
                    >
                      Table {{ t.table_number }}
                      {{ t.section?.name ? `· ${t.section.name}` : '' }}
                      ({{ t.capacity }} seats — {{ t.status === 'available' ? 'Available' : t.status }})
                    </option>
                  </select>
                  <small class="text-muted font-size-12 d-block mt-1">
                    Waiter assignment moves automatically unless the destination table already has a server.
                  </small>
                </div>

                <div v-if="errorMsg" class="alert alert-danger py-2 px-3 mb-0 font-size-12">
                  {{ errorMsg }}
                </div>
              </div>

              <div class="modal-footer border-top px-4 py-3 d-flex justify-content-end gap-2">
                <button type="button" class="btn btn-white" :disabled="submitting" @click="closeModal">
                  Cancel
                </button>
                <button
                  type="submit"
                  class="btn btn-primary fw-semibold d-inline-flex align-items-center gap-1"
                  :disabled="!targetId || submitting"
                >
                  <span v-if="submitting" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                  <Icon v-else icon="ri:arrow-left-right-line" />
                  <span>{{ submitting ? 'Transferring...' : 'Transfer Table' }}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { Icon } from '@iconify/vue';
import tablesApi from '@/api/tables';

const props = defineProps({
  visible: { type: Boolean, default: false },
  sourceTable: { type: Object, default: null },
  tables: { type: Array, default: () => [] },
});

const emit = defineEmits(['close', 'transferred']);

const targetId = ref('');
const submitting = ref(false);
const errorMsg = ref('');

const targetOptions = computed(() => {
  if (!props.sourceTable) return [];
  return props.tables.filter(
    (t) => String(t.id) !== String(props.sourceTable.id) && t.is_active !== false
  );
});

watch(
  () => props.visible,
  (open) => {
    if (open) {
      targetId.value = '';
      errorMsg.value = '';
    }
  }
);

function closeModal() {
  if (submitting.value) return;
  emit('close');
}

async function submitTransfer() {
  if (!props.sourceTable?.id || !targetId.value) return;
  submitting.value = true;
  errorMsg.value = '';
  try {
    const res = await tablesApi.transfer(props.sourceTable.id, targetId.value);
    emit('transferred', {
      from: props.sourceTable,
      to: res.data?.data || res.data,
    });
    emit('close');
  } catch (err) {
    errorMsg.value = err?.response?.data?.message || 'Could not transfer table right now.';
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.ps-modal-fade-enter-active,
.ps-modal-fade-leave-active {
  transition: opacity 0.18s cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-modal-fade-enter-from,
.ps-modal-fade-leave-to {
  opacity: 0;
}
</style>
