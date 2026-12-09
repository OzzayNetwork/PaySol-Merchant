<template>
  <Teleport to="body">
    <Transition name="ps-modal-fade">
      <div
        v-if="visible"
        class="modal show d-block text-dark"
        tabindex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tableSectionModalTitle"
        style="background: rgba(15, 23, 42, 0.42); z-index: 1065;"
        @click.self="closeModal"
      >
        <div class="modal-dialog modal-dialog-centered" style="max-width: 460px;">
          <div class="modal-content shadow-lg border-0" style="border-radius: 12px;">
            <div class="modal-header border-bottom px-4 py-3">
              <div>
                <h5 id="tableSectionModalTitle" class="modal-title fw-bold text-dark fs-5 mb-0">
                  {{ isEdit ? `Edit Section: ${section?.name || ''}` : 'Add Floor Section' }}
                </h5>
                <small class="text-muted font-size-12">
                  Group nearby tables into rooms or zones like Main Dining, Terrace, or VIP.
                </small>
              </div>
              <button
                type="button"
                class="btn-close shadow-none"
                aria-label="Close"
                :disabled="saving || deleting"
                @click="closeModal"
              ></button>
            </div>

            <form @submit.prevent="submitForm">
              <div class="modal-body p-4">
                <div class="mb-3">
                  <label for="psSectionNameInput" class="form-label fw-semibold text-dark font-size-13 mb-1">
                    Section Name <span class="text-danger">*</span>
                  </label>
                  <input
                    id="psSectionNameInput"
                    ref="nameInputRef"
                    v-model="name"
                    type="text"
                    class="form-control"
                    placeholder="e.g. Main Dining, Garden Terrace, VIP Lounge"
                    maxlength="100"
                    required
                  />
                </div>

                <div class="row g-3 mb-3">
                  <div class="col-7">
                    <label class="form-label fw-semibold text-dark font-size-13 mb-1">
                      Zone Color
                    </label>
                    <div class="d-flex flex-wrap align-items-center gap-2 pt-1">
                      <button
                        v-for="swatch in DEFAULT_SECTION_COLORS"
                        :key="swatch"
                        type="button"
                        class="ps-swatch-btn"
                        :class="{ 'is-picked': color === swatch }"
                        :style="{ backgroundColor: swatch }"
                        :aria-label="`Pick color ${swatch}`"
                        @click="color = swatch"
                      >
                        <Icon v-if="color === swatch" icon="ri:check-line" class="text-white font-size-12" />
                      </button>
                    </div>
                  </div>
                  <div class="col-5">
                    <label for="psSectionOrderInput" class="form-label fw-semibold text-dark font-size-13 mb-1">
                      Display Order
                    </label>
                    <input
                      id="psSectionOrderInput"
                      v-model.number="sortOrder"
                      type="number"
                      class="form-control"
                      min="0"
                      max="999"
                    />
                  </div>
                </div>

                <div v-if="isEdit && confirmDelete" class="alert alert-danger border border-danger-subtle p-3 mb-0 rounded-2">
                  <div class="fw-semibold font-size-13 mb-1">Remove "{{ section?.name }}" section?</div>
                  <p class="font-size-12 text-muted mb-2">
                    Any tables inside this section will remain intact under General Floor.
                  </p>
                  <div class="d-flex gap-2">
                    <button type="button" class="btn btn-sm btn-white" :disabled="deleting" @click="confirmDelete = false">
                      Keep section
                    </button>
                    <button type="button" class="btn btn-sm btn-danger" :disabled="deleting" @click="handleDelete">
                      {{ deleting ? 'Removing...' : 'Confirm remove' }}
                    </button>
                  </div>
                </div>

                <div v-if="errorMsg" class="alert alert-danger py-2 px-3 mt-3 mb-0 font-size-12">
                  {{ errorMsg }}
                </div>
              </div>

              <div class="modal-footer border-top px-4 py-3 d-flex align-items-center justify-content-between gap-2">
                <div>
                  <button
                    v-if="isEdit && !confirmDelete"
                    type="button"
                    class="btn btn-soft-danger border border-danger-subtle btn-sm d-inline-flex align-items-center gap-1"
                    :disabled="saving || deleting"
                    @click="confirmDelete = true"
                  >
                    <Icon icon="ri:delete-bin-line" />
                    <span>Remove</span>
                  </button>
                </div>
                <div class="d-flex align-items-center gap-2 ms-auto">
                  <button type="button" class="btn btn-white" :disabled="saving || deleting" @click="closeModal">
                    Cancel
                  </button>
                  <button type="submit" class="btn btn-primary fw-semibold" :disabled="saving || deleting || !name.trim()">
                    {{ saving ? 'Saving...' : isEdit ? 'Save Section' : 'Create Section' }}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { Icon } from '@iconify/vue';
import tablesApi from '@/api/tables';
import { DEFAULT_SECTION_COLORS } from '@/pages/Sell/helpers/tableMeta';

const props = defineProps({
  visible: { type: Boolean, default: false },
  branchId: { type: [Number, String], default: null },
  section: { type: Object, default: null },
  nextSortOrder: { type: Number, default: 1 },
});

const emit = defineEmits(['close', 'saved', 'deleted']);

const nameInputRef = ref(null);
const name = ref('');
const color = ref(DEFAULT_SECTION_COLORS[0]);
const sortOrder = ref(1);
const saving = ref(false);
const deleting = ref(false);
const confirmDelete = ref(false);
const errorMsg = ref('');

const isEdit = computed(() => Boolean(props.section?.id));

watch(
  () => props.visible,
  async (open) => {
    if (!open) return;
    errorMsg.value = '';
    confirmDelete.value = false;
    if (props.section?.id) {
      name.value = props.section.name || '';
      color.value = props.section.color || DEFAULT_SECTION_COLORS[0];
      sortOrder.value = Number(props.section.sort_order ?? 1);
    } else {
      name.value = '';
      color.value = DEFAULT_SECTION_COLORS[0];
      sortOrder.value = props.nextSortOrder || 1;
    }
    await nextTick();
    nameInputRef.value?.focus();
  }
);

function closeModal() {
  if (saving.value || deleting.value) return;
  emit('close');
}

async function submitForm() {
  if (!name.value.trim()) return;
  if (!isEdit.value && !props.branchId) {
    errorMsg.value = 'Please choose an active branch first.';
    return;
  }

  saving.value = true;
  errorMsg.value = '';
  try {
    const payload = {
      name: name.value.trim(),
      color: color.value || DEFAULT_SECTION_COLORS[0],
      sort_order: Number(sortOrder.value) || 0,
    };

    let res;
    if (isEdit.value) {
      res = await tablesApi.updateSection(props.section.id, payload);
    } else {
      res = await tablesApi.createSection({
        branch_id: Number(props.branchId),
        ...payload,
      });
    }
    emit('saved', {
      mode: isEdit.value ? 'updated' : 'created',
      section: res.data?.data || res.data,
    });
    emit('close');
  } catch (err) {
    errorMsg.value =
      err?.response?.data?.message ||
      Object.values(err?.response?.data?.errors || {}).flat()[0] ||
      'Could not save floor section. Please try again.';
  } finally {
    saving.value = false;
  }
}

async function handleDelete() {
  if (!props.section?.id) return;
  deleting.value = true;
  errorMsg.value = '';
  try {
    await tablesApi.deleteSection(props.section.id);
    emit('deleted', props.section);
    emit('close');
  } catch (err) {
    errorMsg.value = err?.response?.data?.message || 'Could not remove this section right now.';
  } finally {
    deleting.value = false;
  }
}

function onEsc(e) {
  if (e.key === 'Escape' && props.visible) {
    closeModal();
  }
}

onMounted(() => window.addEventListener('keydown', onEsc));
onBeforeUnmount(() => window.removeEventListener('keydown', onEsc));
</script>

<style scoped>
.ps-swatch-btn {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 2px solid transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.14s cubic-bezier(0.23, 1, 0.32, 1), box-shadow 0.14s ease;
}

.ps-swatch-btn.is-picked {
  transform: scale(1.1);
  box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px #0f172a;
}

.ps-modal-fade-enter-active,
.ps-modal-fade-leave-active {
  transition: opacity 0.18s cubic-bezier(0.23, 1, 0.32, 1);
}

.ps-modal-fade-enter-from,
.ps-modal-fade-leave-to {
  opacity: 0;
}
</style>
