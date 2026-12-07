<template>
  <div
    v-if="visible"
    class="modal fade show d-block"
    tabindex="-1"
    style="background-color: rgba(15, 23, 42, 0.55); z-index: 1070;"
    @focusin.stop
    @click.self="close"
  >
    <div class="modal-dialog modal-dialog-centered" style="max-width: 480px;">
      <div class="modal-content border-0 rounded-3 shadow">
        <div class="modal-header bg-white border-bottom py-3 px-4">
          <div class="d-flex align-items-center gap-2">
            <div
              class="d-flex align-items-center justify-content-center rounded-2 bg-primary-subtle text-primary border border-primary-subtle flex-shrink-0"
              style="width: 34px; height: 34px;"
            >
              <Icon icon="ri:e-bike-2-line" class="fs-5" />
            </div>
            <div>
              <h5 class="modal-title font-size-15 fw-bold mb-0 text-dark">
                {{ isEditing ? 'Edit Rider' : 'Register New Rider' }}
              </h5>
              <small class="text-muted font-size-12">
                {{ isEditing ? 'Update rider contact, provider, or branch assignment' : 'Reusable across future delivery orders' }}
              </small>
            </div>
          </div>
          <button type="button" class="btn-close shadow-none" :disabled="saving" @click="close"></button>
        </div>

        <form @submit.prevent="submit">
          <div class="modal-body p-4 d-flex flex-column gap-3">
            <!-- Staff Identification Toggle -->
            <div class="p-3 rounded border" style="background-color: #f8fafc; border-color: #dbe2ea !important;">
              <div class="d-flex align-items-center justify-content-between gap-2">
                <div>
                  <div class="fw-bold font-size-13 text-dark">Business Staff Member?</div>
                  <small class="text-muted font-size-11">Link to an existing employee instead of creating a duplicate.</small>
                </div>
                <div class="form-check form-switch mb-0">
                  <input
                    id="riderIsStaffToggle"
                    v-model="form.is_staff"
                    class="form-check-input"
                    type="checkbox"
                    @change="onIsStaffToggle"
                  />
                </div>
              </div>

              <div v-if="form.is_staff" class="mt-3 pt-2 border-top" style="border-color: #dbe2ea !important;">
                <label class="form-label fw-bold font-size-12 text-dark mb-1">Link Existing Staff Member</label>
                <SelectSearchBox
                  v-model="form.staff_user_id"
                  :options="staffOptions"
                  placeholder="Select employee..."
                  @update:modelValue="onStaffSelected"
                />
              </div>
            </div>

            <!-- Rider Full Name & Phone -->
            <div class="row g-2">
              <div class="col-7">
                <label class="form-label fw-bold font-size-12 text-dark mb-1">
                  Full Name <span class="text-danger">*</span>
                </label>
                <input
                  v-model.trim="form.full_name"
                  type="text"
                  class="form-control"
                  placeholder="e.g. Peter Mwangi"
                  maxlength="150"
                  required
                />
              </div>
              <div class="col-5">
                <label class="form-label fw-bold font-size-12 text-dark mb-1">Phone</label>
                <input
                  v-model.trim="form.phone"
                  type="text"
                  class="form-control"
                  placeholder="0712 345 678"
                  maxlength="40"
                />
              </div>
            </div>

            <div v-if="canVerifyIdentity">
              <label class="form-label fw-bold font-size-12 text-dark mb-1">
                National ID <span class="text-muted fw-normal">(optional · owners &amp; managers only)</span>
              </label>
              <input
                v-model.trim="form.id_number"
                type="text"
                inputmode="numeric"
                class="form-control"
                placeholder="National ID number"
                maxlength="40"
                autocomplete="off"
              />
            </div>

            <!-- Optional Branch assignment (shown when branch list is provided) -->
            <div v-if="branchOptions.length" class="row g-2">
              <div class="col-6">
                <label class="form-label fw-bold font-size-12 text-dark mb-1">Delivery Provider</label>
                <SelectSearchBox
                  v-model="form.delivery_provider_id"
                  :options="providerOptions"
                  :is-taggable="true"
                  placeholder="Select or type provider..."
                  @option-created="onProviderCreated"
                />
              </div>
              <div class="col-6">
                <label class="form-label fw-bold font-size-12 text-dark mb-1">Branch</label>
                <select v-model="form.branch_id" class="form-select">
                  <option value="">All branches</option>
                  <option v-for="b in branchOptions" :key="b.id" :value="String(b.id)">{{ b.name }}</option>
                </select>
              </div>
            </div>

            <!-- Delivery Provider (single column when no branch selector passed) -->
            <div v-else>
              <label class="form-label fw-bold font-size-12 text-dark mb-1">Delivery Provider</label>
              <SelectSearchBox
                v-model="form.delivery_provider_id"
                :options="providerOptions"
                :is-taggable="true"
                placeholder="Select or type delivery provider..."
                @option-created="onProviderCreated"
              />
            </div>

            <!-- Optional Initial Vehicle Registration (Create mode only) -->
            <div v-if="!isEditing" class="row g-2">
              <div class="col-7">
                <label class="form-label fw-bold font-size-12 text-dark mb-1">
                  Vehicle Number Plate <span class="text-muted fw-normal">(Optional)</span>
                </label>
                <input
                  v-model="form.vehicle_registration"
                  type="text"
                  class="form-control text-uppercase font-monospace"
                  placeholder="e.g. KMFQ 123A"
                  maxlength="40"
                  @input="form.vehicle_registration = form.vehicle_registration.toUpperCase()"
                />
              </div>
              <div class="col-5">
                <label class="form-label fw-bold font-size-12 text-dark mb-1">Vehicle Type</label>
                <select v-model="form.vehicle_type" class="form-select">
                  <option value="motorbike">Motorbike</option>
                  <option value="car">Car</option>
                  <option value="van">Van / Pickup</option>
                  <option value="tuk_tuk">Tuk-Tuk</option>
                  <option value="bicycle">Bicycle</option>
                </select>
              </div>
            </div>

            <div v-if="showNotes">
              <label class="form-label fw-bold font-size-12 text-dark mb-1">
                Notes <span class="text-muted fw-normal">(Optional)</span>
              </label>
              <input
                v-model.trim="form.notes"
                type="text"
                class="form-control"
                maxlength="500"
                placeholder="e.g. Covers Westlands & Kilimani routes"
              />
            </div>

            <div v-if="errorMsg" class="alert alert-danger py-2 px-3 font-size-12 mb-0">
              {{ errorMsg }}
            </div>
          </div>

          <div class="modal-footer bg-white border-top py-3 px-4 d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div>
              <button
                v-if="canVerifyIdentity"
                type="button"
                class="btn d-inline-flex align-items-center gap-1"
                :class="verifyBtnMeta.buttonClass"
                :disabled="saving"
                @click="verifyModalOpen = true"
              >
                <Icon :icon="verifyBtnMeta.icon" />
                <span>{{ verifyBtnMeta.buttonLabel }}</span>
              </button>
            </div>
            <div class="d-flex align-items-center gap-2">
              <button type="button" class="btn btn-white" :disabled="saving" @click="close">Cancel</button>
              <button
                type="submit"
                class="btn btn-primary fw-semibold d-inline-flex align-items-center gap-2"
                :disabled="saving || !form.full_name.trim()"
              >
                <span v-if="saving" class="spinner-border spinner-border-sm" role="status"></span>
                <Icon v-else icon="ri:check-line" class="fs-5" />
                <span>{{ saving ? 'Saving...' : (isEditing ? 'Save Changes' : 'Save Rider') }}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>

    <PhoneIdVerifyModal
      :visible="verifyModalOpen"
      :person-name="form.full_name || 'Rider'"
      person-label="rider"
      :phone="form.phone"
      :id-number="form.id_number"
      :verification="localVerification"
      :subject-type="isEditing && form.phone === (rider?.phone || '') && form.id_number === (rider?.id_number || '') ? 'rider' : ''"
      :subject-id="isEditing ? rider?.id : ''"
      :can-edit="canVerifyIdentity"
      @close="verifyModalOpen = false"
      @verified="onPhoneIdVerified"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { Icon } from "@iconify/vue";
import ridersApi from "@/api/riders";
import { getPhoneIdStatusMeta } from "@/api/identity";
import { useAuthStore } from "@/stores/auth";
import SelectSearchBox from "@/components/SelectSearchBox.vue";
import PhoneIdVerifyModal from "@/components/Identity/PhoneIdVerifyModal.vue";

const props = defineProps({
  visible: { type: Boolean, default: false },
  rider: { type: Object, default: null },
  providers: { type: Array, default: () => [] },
  staffList: { type: Array, default: () => [] },
  branches: { type: Array, default: () => [] },
  branchId: { type: [Number, String], default: null },
  showNotes: { type: Boolean, default: false },
});

const emit = defineEmits(["close", "created", "updated", "provider-created"]);

const saving = ref(false);
const errorMsg = ref("");
const localProviders = ref([]);
const authStore = useAuthStore();
const canVerifyIdentity = computed(() => authStore.hasRole(["owner", "manager"]));
const localVerification = ref(null);
const phoneIdVerificationToken = ref("");
const verifyModalOpen = ref(false);
const verifyBtnMeta = computed(() => getPhoneIdStatusMeta(localVerification.value));

const isEditing = computed(() => !!props.rider?.id);
const branchOptions = computed(() => (Array.isArray(props.branches) ? props.branches : []));

const form = ref({
  is_staff: false,
  staff_user_id: null,
  full_name: "",
  phone: "",
  id_number: "",
  branch_id: "",
  delivery_provider_id: null,
  vehicle_registration: "",
  vehicle_type: "motorbike",
  notes: "",
});

watch(
  () => [props.visible, props.providers, props.rider],
  ([vis, provs, editRider]) => {
    localProviders.value = Array.isArray(provs) ? [...provs] : [];
    if (vis) {
      errorMsg.value = "";
      verifyModalOpen.value = false;
      phoneIdVerificationToken.value = "";
      localVerification.value = editRider?.id ? (editRider.phone_id_verification || null) : null;
      const fleet = localProviders.value.find((p) => p.code === "in_house_fleet");
      if (editRider?.id) {
        form.value = {
          is_staff: !!editRider.is_staff,
          staff_user_id: editRider.staff_user_id || null,
          full_name: editRider.full_name || "",
          phone: editRider.phone || "",
          id_number: editRider.id_number || "",
          branch_id: editRider.branch_id != null ? String(editRider.branch_id) : "",
          delivery_provider_id: editRider.delivery_provider_id || fleet?.id || localProviders.value[0]?.id || null,
          vehicle_registration: "",
          vehicle_type: "motorbike",
          notes: editRider.notes || "",
        };
      } else {
        form.value = {
          is_staff: false,
          staff_user_id: null,
          full_name: "",
          phone: "",
          id_number: "",
          branch_id: props.branchId != null ? String(props.branchId) : "",
          delivery_provider_id: fleet?.id || localProviders.value[0]?.id || null,
          vehicle_registration: "",
          vehicle_type: "motorbike",
          notes: "",
        };
      }
    }
  },
  { immediate: true }
);

const providerOptions = computed(() =>
  localProviders.value.map((p) => ({ label: p.name, value: p.id }))
);

const staffOptions = computed(() =>
  (props.staffList || []).map((s) => ({
    label: `${s.name}${s.role ? ` (${s.role})` : ""}`,
    value: s.user_id,
  }))
);

function onIsStaffToggle() {
  if (!form.value.is_staff) {
    form.value.staff_user_id = null;
  } else {
    const fleet = localProviders.value.find((p) => p.code === "in_house_fleet");
    if (fleet) form.value.delivery_provider_id = fleet.id;
  }
}

function onStaffSelected(userId) {
  const emp = (props.staffList || []).find((s) => String(s.user_id) === String(userId));
  if (emp) {
    form.value.full_name = emp.name;
    if (emp.phone) form.value.phone = emp.phone;
  }
}

async function onProviderCreated(newName) {
  const label = typeof newName === "string" ? newName : newName?.label || "";
  if (label.trim().length < 2) return;
  try {
    const { data } = await ridersApi.createProvider(label.trim());
    if (data?.data) {
      if (!localProviders.value.some((p) => p.id === data.data.id)) {
        localProviders.value.push(data.data);
      }
      form.value.delivery_provider_id = data.data.id;
      emit("provider-created", data.data);
    }
  } catch (err) {
    errorMsg.value = err.response?.data?.message || "Could not create delivery provider.";
  }
}

function close() {
  if (saving.value) return;
  emit("close");
}

async function submit() {
  if (saving.value || !form.value.full_name.trim()) return;
  saving.value = true;
  errorMsg.value = "";
  try {
    const resolvedBranchId = branchOptions.value.length
      ? (form.value.branch_id ? Number(form.value.branch_id) : null)
      : (props.branchId ? Number(props.branchId) : null);

    const payload = {
      full_name: form.value.full_name.trim(),
      phone: form.value.phone.trim() || null,
      branch_id: resolvedBranchId,
      delivery_provider_id: form.value.delivery_provider_id || null,
      is_staff: !!form.value.is_staff,
      staff_user_id: form.value.is_staff ? form.value.staff_user_id : null,
      notes: props.showNotes ? (form.value.notes.trim() || null) : undefined,
      ...(canVerifyIdentity.value
        ? {
            id_number: form.value.id_number.trim() || null,
            ...(phoneIdVerificationToken.value
              ? { phone_id_verification_token: phoneIdVerificationToken.value }
              : {}),
          }
        : {}),
    };

    if (isEditing.value) {
      const { data } = await ridersApi.update(props.rider.id, payload);
      if (data?.data) {
        emit("updated", data.data);
      }
    } else {
      const { data } = await ridersApi.create({
        ...payload,
        vehicle_registration: form.value.vehicle_registration.trim() || null,
        vehicle_type: form.value.vehicle_type || "motorbike",
      });
      if (data?.data) {
        emit("created", data.data);
      }
    }
  } catch (err) {
    errorMsg.value =
      err.response?.data?.message ||
      Object.values(err.response?.data?.errors || {})?.[0]?.[0] ||
      (isEditing.value ? "Failed to update rider." : "Failed to register rider.");
  } finally {
    saving.value = false;
  }
}

watch(
  () => [form.value.phone, form.value.id_number],
  () => {
    phoneIdVerificationToken.value = "";
  }
);

function onPhoneIdVerified({ verification, verificationToken, phone, idNumber }) {
  if (phone && !form.value.phone) form.value.phone = phone;
  if (idNumber && !form.value.id_number) form.value.id_number = idNumber;
  localVerification.value = verification || null;
  phoneIdVerificationToken.value = verificationToken || "";
}
</script>
