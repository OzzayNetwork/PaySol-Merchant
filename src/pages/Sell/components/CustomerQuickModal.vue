<template>
  <div
    class="modal fade"
    id="addCustomerModal"
    tabindex="-1"
    aria-labelledby="addCustomerModalLabel"
    aria-hidden="true"
    ref="modalRef"
  >
    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable" style="max-width: 580px;">
      <div class="modal-content border-0 shadow-lg" style="border-radius: 8px;">
        <!-- Header -->
        <div class="modal-header border-bottom px-4 py-3 d-flex align-items-center justify-content-between">
          <div class="d-flex align-items-center gap-2">
            <div class="avatar-xs d-flex align-items-center justify-content-center rounded-circle bg-primary-subtle text-primary">
              <i class="bx bx-user-plus font-size-18"></i>
            </div>
            <div>
              <h5 class="modal-title font-size-16 fw-bold mb-0" id="addCustomerModalLabel">
                {{ editingId ? 'Edit customer' : 'Register Customer' }}
              </h5>
              <p class="text-muted font-size-12 mb-0">
                {{ editingId ? 'Update their details. Balances and points stay as they are.' : 'Quick add customer without losing active cart' }}
              </p>
            </div>
          </div>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="Close"
            :disabled="isSubmitting"
          ></button>
        </div>

        <!-- Body -->
        <div class="modal-body p-4">
          <form id="quickCustomerForm" @submit.prevent="handleSubmit">
            <!-- Customer Type -->
            <div class="mb-3">
              <label class="form-label font-size-13 fw-semibold text-dark mb-1">
                Customer Type <span class="text-danger">*</span>
              </label>
              <div class="btn-group w-100" role="group">
                <button
                  type="button"
                  class="btn py-2 fw-semibold font-size-13"
                  :class="form.customer_type === 'individual' ? 'btn-primary shadow-sm' : 'btn-white border text-secondary'"
                  @click="form.customer_type = 'individual'"
                >
                  <i class="bx bx-user me-1"></i> Individual
                </button>
                <button
                  type="button"
                  class="btn py-2 fw-semibold font-size-13"
                  :class="form.customer_type === 'business' ? 'btn-primary shadow-sm' : 'btn-white border text-secondary'"
                  @click="form.customer_type = 'business'"
                >
                  <i class="bx bx-buildings me-1"></i> Business / Corporate
                </button>
              </div>
            </div>

            <!-- Name -->
            <div class="mb-3">
              <label class="form-label font-size-13 fw-semibold text-dark mb-1">
                {{ form.customer_type === 'business' ? 'Business / Account Name' : 'Full Name' }}
                <span class="text-danger">*</span>
              </label>
              <input
                v-model="form.name"
                type="text"
                class="form-control"
                :placeholder="form.customer_type === 'business' ? 'e.g. Kamau Supplies Ltd' : 'e.g. Wanjiku Kimani'"
                required
                autocomplete="off"
              />
            </div>

            <!-- Phone & Email -->
            <div class="row g-3 mb-3">
              <div class="col-sm-6">
                <label class="form-label font-size-13 fw-semibold text-dark mb-1 d-flex align-items-center justify-content-between">
                  <span>Phone Number <span class="text-danger">*</span></span>
                  <span v-if="isCheckingPhone" class="spinner-border spinner-border-sm text-primary" role="status"></span>
                </label>
                <div class="input-group">
                  <span class="input-group-text bg-light text-muted font-size-12">+254</span>
                  <input
                    v-model="form.phone"
                    type="tel"
                    class="form-control"
                    :class="{ 'is-invalid': phoneError }"
                    placeholder="712 345 678"
                    maxlength="15"
                    required
                    @input="handlePhoneInput"
                    autocomplete="off"
                  />
                </div>
                <small v-if="phoneError" class="text-danger font-size-11 d-block mt-1">{{ phoneError }}</small>

                <!-- Existing Customer Warning Alert -->
                <div
                  v-if="existingCustomer"
                  class="alert alert-warning border border-warning-subtle d-flex align-items-center justify-content-between p-2 mt-2 mb-0 rounded"
                >
                  <small class="text-dark"><strong>{{ existingCustomer.name }}</strong> is registered.</small>
                  <button
                    type="button"
                    class="btn btn-warning btn-sm py-0 px-2 font-size-11 fw-bold text-dark"
                    @click="useExistingCustomer(existingCustomer)"
                  >
                    Use Existing
                  </button>
                </div>
              </div>

              <div class="col-sm-6">
                <label class="form-label font-size-13 fw-semibold text-dark mb-1">Email</label>
                <input
                  v-model="form.email"
                  type="email"
                  class="form-control"
                  placeholder="name@example.com"
                  autocomplete="off"
                />
              </div>
            </div>

            <!-- Gender (individuals, optional; tap again to clear) -->
            <div v-if="form.customer_type === 'individual'" class="mb-3">
              <label class="form-label font-size-13 fw-semibold text-dark mb-1">
                Gender <span class="text-muted fw-normal font-size-12">— optional</span>
              </label>
              <div class="d-flex flex-wrap gap-2">
                <button
                  v-for="g in GENDERS"
                  :key="g.value"
                  type="button"
                  class="btn btn-sm px-3 py-2 fw-semibold font-size-13 cq-chip"
                  :class="form.gender === g.value ? 'btn-soft-primary is-on' : 'btn-white border text-secondary'"
                  :aria-pressed="form.gender === g.value"
                  @click="form.gender = form.gender === g.value ? null : g.value"
                >
                  {{ g.label }}
                </button>
              </div>
            </div>

            <!-- Organisation details (business customers) -->
            <div v-if="form.customer_type === 'business'" class="border rounded-3 p-3 mb-3 bg-light-subtle">
              <h6 class="font-size-13 fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                <i class="bx bx-id-card text-primary font-size-16"></i> Who we deal with
              </h6>
              <div class="row g-2 mb-3">
                <div class="col-sm-6">
                  <label class="form-label font-size-12 text-muted mb-1">Contact person</label>
                  <input v-model="form.contact_person_name" type="text" class="form-control" placeholder="e.g. Peter Njoroge" maxlength="150" />
                </div>
                <div class="col-sm-6">
                  <label class="form-label font-size-12 text-muted mb-1">Their role</label>
                  <input v-model="form.contact_person_role" type="text" class="form-control" placeholder="e.g. Procurement officer" maxlength="100" />
                </div>
                <div class="col-sm-6">
                  <label class="form-label font-size-12 text-muted mb-1">Their phone</label>
                  <input v-model="form.contact_person_phone" type="tel" class="form-control" placeholder="0712 345 678" maxlength="30" />
                </div>
                <div class="col-sm-6">
                  <label class="form-label font-size-12 text-muted mb-1">Industry</label>
                  <select v-model="form.industry" class="form-select">
                    <option :value="null">Choose…</option>
                    <option v-for="ind in industryOptions" :key="ind" :value="ind">{{ ind }}</option>
                  </select>
                </div>
              </div>
              <h6 class="font-size-13 fw-bold text-dark mb-2 d-flex align-items-center gap-2">
                <i class="bx bx-wallet text-primary font-size-16"></i> Credit
              </h6>
              <div class="row g-2">
                <div class="col-sm-6">
                  <label class="form-label font-size-12 text-muted mb-1">Payment terms</label>
                  <select v-model="form.payment_terms_days" class="form-select">
                    <option v-for="t in termOptions" :key="String(t.value)" :value="t.value">{{ t.label }}</option>
                  </select>
                </div>
                <div class="col-sm-6">
                  <label class="form-label font-size-12 text-muted mb-1">Credit limit</label>
                  <div class="input-group">
                    <span class="input-group-text bg-light text-muted font-size-12">KES</span>
                    <input
                      :value="form.credit_limit"
                      type="text"
                      inputmode="numeric"
                      class="form-control"
                      placeholder="0 = no credit"
                      @input="form.credit_limit = $event.target.value.replace(/[^\d]/g, '')"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- Birthday (individuals): month + day only, for birthday promotions -->
            <div v-if="form.customer_type === 'individual'" class="mb-3">
              <label class="form-label font-size-13 fw-semibold text-dark mb-1 d-flex align-items-center gap-1">
                <i class="bx bx-cake text-primary font-size-15"></i>
                <span>Birthday</span>
                <span class="text-muted fw-normal font-size-12">— for birthday offers, no year needed</span>
              </label>
              <BirthdayInput v-model:month="form.birth_month" v-model:day="form.birth_day" />
              <small v-if="form.birth_month && !form.birth_day" class="text-warning font-size-11 d-block mt-1">Type the day too, or clear the month.</small>
              <small v-else-if="!form.birth_month && form.birth_day" class="text-warning font-size-11 d-block mt-1">Pick the month too, or clear the day.</small>
            </div>

            <!-- KRA PIN -->
            <div class="mb-3">
              <label class="form-label font-size-13 fw-semibold text-dark mb-1">
                KRA Tax PIN <span class="text-muted fw-normal font-size-12">— optional</span>
              </label>
              <input
                v-model="form.tax_pin"
                type="text"
                class="form-control text-uppercase font-monospace"
                placeholder="e.g. P051234567X"
                maxlength="11"
                @input="form.tax_pin = form.tax_pin.toUpperCase().trim()"
              />
            </div>

            <!-- Delivery Address Toggle Card (new customers; addresses are managed elsewhere) -->
            <div
              v-if="!editingId"
              class="border rounded-3 mb-3 overflow-hidden"
              :class="showAddressFields ? 'border-primary' : 'border-light-subtle'"
            >
              <!-- Toggle Bar -->
              <div
                class="p-3 cursor-pointer d-flex align-items-center justify-content-between user-select-none"
                :class="showAddressFields ? 'bg-primary-subtle bg-opacity-10 border-bottom border-primary-subtle' : 'bg-light'"
                @click="showAddressFields = !showAddressFields"
                role="button"
                tabindex="0"
                style="cursor: pointer;"
              >
                <div class="d-flex align-items-center gap-3">
                  <div class="avatar-xs flex-shrink-0">
                    <span
                      class="avatar-title rounded-circle font-size-16"
                      :class="showAddressFields ? 'bg-primary text-white shadow-sm' : 'bg-white text-primary border'"
                    >
                      <i class="bx bx-map-pin"></i>
                    </span>
                  </div>
                  <div>
                    <div class="d-flex align-items-center gap-2">
                      <h6 class="mb-0 fw-bold font-size-13 text-dark">Add Delivery Address</h6>
                      <span
                        v-if="showAddressFields"
                        class="badge bg-primary text-white font-size-10 px-2 py-0.5 rounded-pill"
                      >
                        Active
                      </span>
                    </div>
                    <small class="text-muted font-size-11 d-block mt-0.5">
                      Google Maps location, GPS coordinates &amp; directions
                    </small>
                  </div>
                </div>

                <div class="form-check form-switch form-switch-md mb-0 ms-2" @click.stop>
                  <input
                    class="form-check-input cursor-pointer"
                    type="checkbox"
                    id="includeAddress"
                    v-model="showAddressFields"
                    role="switch"
                  />
                  <label class="form-check-label visually-hidden" for="includeAddress">Add Delivery Address</label>
                </div>
              </div>

              <!-- Collapsible Address Body -->
              <div v-if="showAddressFields" class="p-3 bg-white">
                <div class="mb-2">
                  <label class="form-label font-size-12 fw-semibold text-dark d-flex align-items-center justify-content-between mb-1">
                    <span>Search Google Maps</span>
                    <span v-if="form.address.latitude && form.address.longitude" class="badge bg-soft-success text-success font-size-11">
                      <i class="mdi mdi-crosshairs-gps me-1"></i>GPS Locked
                    </span>
                  </label>
                  <GoogleLocationInput
                    v-model="mapSearchQuery"
                    placeholder="Search address, landmark, building, or road..."
                    @location-selected="onLocationSelected"
                    @location-cleared="onLocationCleared"
                  />
                </div>

                <!-- 🗺️ Google Maps Pin Preview (Non-zoomable matching gallery.add.vue) -->
                <GoogleMapPreview
                  v-if="form.address.latitude && form.address.longitude"
                  :latitude="form.address.latitude"
                  :longitude="form.address.longitude"
                  :label="form.address.estate_area || form.address.town_city || form.address.building || ''"
                  height="180"
                />

                <div class="row g-2 mb-2">
                  <div class="col-6">
                    <label class="form-label font-size-12 text-muted mb-1">Town / City</label>
                    <input v-model="form.address.town_city" type="text" class="form-control form-control-sm" placeholder="e.g. Nairobi" />
                  </div>
                  <div class="col-6">
                    <label class="form-label font-size-12 text-muted mb-1">Estate / Neighborhood</label>
                    <input v-model="form.address.estate_area" type="text" class="form-control form-control-sm" placeholder="e.g. Kilimani" />
                  </div>
                </div>

                <div class="row g-2 mb-2">
                  <div class="col-7">
                    <label class="form-label font-size-12 text-muted mb-1">Building / Apt No.</label>
                    <input v-model="form.address.building" type="text" class="form-control form-control-sm" placeholder="e.g. Green Towers, Apt 4B" />
                  </div>
                  <div class="col-5">
                    <label class="form-label font-size-12 text-muted mb-1">Street / Road</label>
                    <input v-model="form.address.street" type="text" class="form-control form-control-sm" placeholder="e.g. Wood Avenue" />
                  </div>
                </div>

                <div>
                  <label class="form-label font-size-12 text-muted mb-1">Rider Instructions</label>
                  <input v-model="form.address.additional_directions" type="text" class="form-control form-control-sm" placeholder="e.g. Gate opposite Quickmart, call on arrival" />
                </div>
              </div>
            </div>

            <!-- Notes -->
            <div class="mb-0">
              <label class="form-label font-size-13 fw-semibold text-dark mb-1">Notes</label>
              <textarea
                v-model="form.notes"
                class="form-control"
                rows="2"
                placeholder="Optional customer notes..."
              ></textarea>
            </div>
          </form>
        </div>

        <!-- Footer -->
        <div class="modal-footer border-top px-4 py-3 d-flex justify-content-between">
          <button
            type="button"
            class="btn btn-white font-size-13 px-3"
            data-bs-dismiss="modal"
            @click="resetForm"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="quickCustomerForm"
            class="btn btn-primary d-inline-flex align-items-center gap-2 px-4 font-size-13 fw-semibold shadow-sm"
            :disabled="isSubmitting || !canSubmit"
          >
            <span v-if="isSubmitting" class="spinner-border spinner-border-sm" role="status"></span>
            <i v-else class="bx bx-check-circle font-size-16"></i>
            <span v-if="editingId">{{ isSubmitting ? 'Saving...' : 'Save changes' }}</span>
            <span v-else>{{ isSubmitting ? 'Registering...' : 'Save & Attach Customer' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue';
import customersApi from '@/api/customers';
import GoogleLocationInput from '@/components/GoogleLocationInput.vue';
import GoogleMapPreview from '@/components/GoogleMapPreview.vue';
import BirthdayInput from '@/components/BirthdayInput.vue';
import { GENDERS, INDUSTRIES, PAYMENT_TERMS } from '@/pages/Customers/helpers/customerMeta';

// customer-updated (8 Dec 2026): emitted after openEdit() + save
const emit = defineEmits(['customer-created', 'customer-updated']);

// Set by openEdit(): the form then PATCHes this customer instead of registering a new one
const editingId = ref(null);

const isSubmitting = ref(false);
const isCheckingPhone = ref(false);
const existingCustomer = ref(null);
const phoneError = ref('');
const showAddressFields = ref(false);
const mapSearchQuery = ref('');
const modalRef = ref(null);

let phoneSearchTimeout = null;

const form = reactive({
  name: '',
  phone: '',
  email: '',
  customer_type: 'individual',
  tax_pin: '',
  birth_month: null,
  birth_day: null,
  notes: '',
  // Individuals
  gender: null,
  // Organisations (business customers)
  contact_person_name: '',
  contact_person_phone: '',
  contact_person_role: '',
  industry: null,
  payment_terms_days: null,
  credit_limit: '',
  address: {
    town_city: '',
    estate_area: '',
    county: '',
    street: '',
    building: '',
    additional_directions: '',
    latitude: null,
    longitude: null,
  },
});

const phoneDigits = computed(() => form.phone.replace(/\D/g, ''));

// Keep a stored value listed even if it isn't one of the presets
const industryOptions = computed(() =>
  form.industry && !INDUSTRIES.includes(form.industry) ? [form.industry, ...INDUSTRIES] : INDUSTRIES
);
const termOptions = computed(() =>
  form.payment_terms_days !== null && !PAYMENT_TERMS.some((t) => t.value === form.payment_terms_days)
    ? [...PAYMENT_TERMS, { value: form.payment_terms_days, label: `Within ${form.payment_terms_days} days` }]
    : PAYMENT_TERMS
);

// Name + a real phone (9+ digits), no duplicate number, and a complete birthday if one was started
const canSubmit = computed(() =>
  form.name.trim() !== ''
  && phoneDigits.value.length >= 9
  && !existingCustomer.value
  // Birthday is optional, but month and day go together
  && (!!form.birth_month === !!form.birth_day)
);

const handlePhoneInput = () => {
  const raw = form.phone.replace(/\D/g, '');
  existingCustomer.value = null;
  phoneError.value = '';

  if (raw.length < 9) return;

  if (phoneSearchTimeout) clearTimeout(phoneSearchTimeout);
  phoneSearchTimeout = setTimeout(async () => {
    isCheckingPhone.value = true;
    try {
      const searchVal = raw.startsWith('0') ? raw : `0${raw}`;
      const res = await customersApi.list({ search: searchVal });
      const items = res.data?.data || res.data || [];
      const match = items.find((c) => {
        const cPhone = (c.phone || '').replace(/\D/g, '');
        // When editing, the customer's own number isn't a duplicate
        return c.id !== editingId.value && cPhone.endsWith(raw.slice(-9));
      });
      if (match) {
        existingCustomer.value = match;
      }
    } catch {
      // Ignore background search error
    } finally {
      isCheckingPhone.value = false;
    }
  }, 400);
};

const useExistingCustomer = (customer) => {
  emit('customer-created', customer);
  resetForm();
  closeModal();
};

const onLocationSelected = (data) => {
  if (!data) return;
  const comps = data.address_components || [];
  let city = '';
  let estate = '';
  let street = '';
  let county = '';

  for (const c of comps) {
    const types = c.types || [];
    if (types.includes('locality')) {
      city = c.long_name;
    } else if (types.includes('administrative_area_level_2') && !city) {
      city = c.long_name;
    }
    if (types.includes('administrative_area_level_1')) {
      county = c.long_name;
    }
    if (types.includes('sublocality') || types.includes('neighborhood')) {
      estate = c.long_name;
    }
    if (types.includes('route')) {
      street = c.long_name;
    }
  }

  form.address.town_city = city || form.address.town_city || 'Nairobi';
  form.address.estate_area = estate || data.name || form.address.estate_area;
  form.address.county = county || form.address.county;
  form.address.street = street || form.address.street;
  if (!form.address.building && data.name && data.name !== data.formatted_address) {
    form.address.building = data.name;
  }
  form.address.latitude = data.latitude || null;
  form.address.longitude = data.longitude || null;
};

const onLocationCleared = () => {
  form.address.latitude = null;
  form.address.longitude = null;
};

const resetForm = () => {
  editingId.value = null;
  form.name = '';
  form.gender = null;
  form.contact_person_name = '';
  form.contact_person_phone = '';
  form.contact_person_role = '';
  form.industry = null;
  form.payment_terms_days = null;
  form.credit_limit = '';
  form.phone = '';
  form.email = '';
  form.customer_type = 'individual';
  form.tax_pin = '';
  form.birth_month = null;
  form.birth_day = null;
  form.notes = '';
  phoneError.value = '';
  form.address.town_city = '';
  form.address.estate_area = '';
  form.address.county = '';
  form.address.street = '';
  form.address.building = '';
  form.address.additional_directions = '';
  form.address.latitude = null;
  form.address.longitude = null;
  mapSearchQuery.value = '';
  showAddressFields.value = false;
  existingCustomer.value = null;
};

const closeModal = () => {
  if (window.bootstrap && modalRef.value) {
    const modal = window.bootstrap.Modal.getInstance(modalRef.value);
    if (modal) modal.hide();
  }
};

const handleSubmit = async () => {
  if (!form.name.trim()) return;
  if (phoneDigits.value.length < 9) {
    phoneError.value = 'A phone number is required.';
    return;
  }
  if (!canSubmit.value) return;

  isSubmitting.value = true;
  try {
    const cleanPhone = form.phone.trim();
    const formattedPhone = cleanPhone
      ? (cleanPhone.startsWith('0') ? cleanPhone : cleanPhone.startsWith('254') ? `0${cleanPhone.slice(3)}` : `0${cleanPhone}`)
      : null;

    const isIndividual = form.customer_type === 'individual';
    const isBusiness = !isIndividual;
    const payload = {
      name: form.name.trim(),
      phone: formattedPhone,
      email: form.email.trim() || null,
      customer_type: form.customer_type,
      tax_pin: form.tax_pin.trim() ? form.tax_pin.trim().toUpperCase() : null,
      birth_month: isIndividual && form.birth_month && form.birth_day ? form.birth_month : null,
      birth_day: isIndividual && form.birth_month && form.birth_day ? form.birth_day : null,
      notes: form.notes ? form.notes.trim() : null,
      // Individuals
      gender: isIndividual ? form.gender : null,
      // Organisations
      contact_person_name: isBusiness ? (form.contact_person_name.trim() || null) : null,
      contact_person_phone: isBusiness ? (form.contact_person_phone.trim() || null) : null,
      contact_person_role: isBusiness ? (form.contact_person_role.trim() || null) : null,
      industry: isBusiness ? form.industry : null,
      payment_terms_days: isBusiness ? form.payment_terms_days : null,
    };
    if (isBusiness && form.credit_limit !== '') payload.credit_limit = Number(form.credit_limit);

    if (!editingId.value && showAddressFields.value && (form.address.town_city || form.address.building || form.address.estate_area || mapSearchQuery.value)) {
      payload.address = {
        ...form.address,
        building: form.address.building || mapSearchQuery.value || null,
      };
    }

    if (editingId.value) {
      const res = await customersApi.update(editingId.value, payload);
      emit('customer-updated', res.data?.customer || res.data);
    } else {
      const res = await customersApi.create(payload);
      emit('customer-created', res.data?.customer || res.data);
    }
    resetForm();
    closeModal();
  } catch (error) {
    console.error('Error creating customer:', error);
    const errs = error.response?.data?.errors || {};
    if (errs.phone?.length) {
      // e.g. "This number is already registered to …" — show it on the field
      phoneError.value = errs.phone[0];
    } else {
      alert(error.response?.data?.message || 'Failed to register customer. Please try again.');
    }
  } finally {
    isSubmitting.value = false;
  }
};

// ---- Edit an existing customer (8 Dec 2026) ----
// Prefills the form and opens the modal; Save then PATCHes and emits customer-updated.
function openEdit(c) {
  if (!c?.id) return;
  resetForm();
  editingId.value = c.id;
  form.customer_type = c.customer_type === 'business' ? 'business' : 'individual';
  form.name = c.name || '';
  // The field shows +254 in front, so drop a leading 0 / 254
  form.phone = String(c.phone || '').replace(/\s+/g, '').replace(/^\+?254/, '').replace(/^0/, '');
  form.email = c.email || '';
  form.tax_pin = c.tax_pin || '';
  form.birth_month = c.birth_month || null;
  form.birth_day = c.birth_day || null;
  form.notes = c.notes || '';
  form.gender = c.gender || null;
  form.contact_person_name = c.contact_person_name || '';
  form.contact_person_phone = c.contact_person_phone || '';
  form.contact_person_role = c.contact_person_role || '';
  form.industry = c.industry || null;
  form.payment_terms_days = c.payment_terms_days ?? null;
  form.credit_limit = Number(c.credit_limit) > 0 ? String(Math.round(Number(c.credit_limit))) : '';
  if (window.bootstrap && modalRef.value) {
    window.bootstrap.Modal.getOrCreateInstance(modalRef.value).show();
  }
}

// Closing an edit (X, backdrop, Esc) drops it, so the next "Add customer" opens blank.
// A half-typed NEW customer is kept, as before, so a slip doesn't lose the work.
const onHidden = () => { if (editingId.value && !isSubmitting.value) resetForm(); };
onMounted(() => modalRef.value?.addEventListener('hidden.bs.modal', onHidden));
onBeforeUnmount(() => modalRef.value?.removeEventListener('hidden.bs.modal', onHidden));

defineExpose({ openEdit, resetForm });
</script>

<style scoped>
.cq-chip.is-on {
  outline: 1px solid #2164f3;
}
</style>
