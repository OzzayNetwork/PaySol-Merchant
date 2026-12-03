<template>
  <div
    class="modal fade"
    id="supplierFormModal"
    ref="modalEl"
    tabindex="-1"
    aria-labelledby="supplierFormModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-lg modal-dialog-centered modal-fullscreen-sm-down modal-dialog-scrollable">
      <form class="modal-content supplier-form-modal" @submit.prevent="handleSubmit">
        <!-- Modal Header (matches BankForm.modal.vue & BranchForm.modal.vue) -->
        <div class="modal-header border-bottom supplier-border">
          <div>
            <h5 class="modal-title fw-bold text-black fs-4 mb-0" id="supplierFormModalLabel">
              {{ isEdit ? `Edit ${form.name || 'Supplier'}` : 'Add a Supplier' }}
            </h5>
            <p class="text-muted small mb-0">
              {{ isEdit ? 'Update supplier contact details, KRA PIN, and payment terms.' : 'Vendor details, contact information, tax PIN, and payment terms.' }}
            </p>
          </div>
          <button
            type="button"
            class="btn p-0 border-0 flex-shrink-0"
            data-bs-dismiss="modal"
            aria-label="Close"
            :disabled="saving"
            style="width: 34px; height: 34px; border-radius: 50%; background: rgba(0, 0, 0, .05); display: grid; place-items: center;"
          >
            <i class="bx bx-x text-dark" style="font-size: 22px; line-height: 1;"></i>
          </button>
        </div>

        <div class="modal-body">
            <!-- Server Error Alert -->
            <div v-if="errorMessage" class="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 small mb-3" role="alert">
              <Icon icon="ri:error-warning-line" class="fs-5 flex-shrink-0" />
              <div>{{ errorMessage }}</div>
            </div>

            <!-- ===== Identity ===== -->
            <div class="supplier-section">
              <p class="text-uppercase text-muted small fw-semibold mb-2">Identity</p>
              <div class="row g-3">
              <div class="col-12 col-md-8">
                <label class="form-label fw-bold">
                  Supplier / Company name <span class="text-danger">*</span>
                </label>
                <div class="input-group">
                  <span class="input-group-text bg-light text-secondary">
                    <Icon icon="ri:building-2-line" class="fs-5" />
                  </span>
                  <input
                    v-model="form.name"
                    type="text"
                    class="form-control"
                    placeholder="e.g. Brookside Dairies Ltd, EABL Distributor"
                    required
                    maxlength="150"
                    :disabled="saving"
                  />
                </div>
                <div v-if="err('name')" class="text-danger small mt-1">{{ err('name') }}</div>
              </div>

              <div class="col-12 col-md-4">
                <label class="form-label fw-bold">KRA Tax PIN</label>
                <div class="input-group">
                  <span class="input-group-text bg-light text-secondary">
                    <Icon icon="ri:file-text-line" class="fs-5" />
                  </span>
                  <input
                    v-model="form.tax_pin"
                    type="text"
                    class="form-control text-uppercase font-monospace"
                    placeholder="e.g. P051234567Z"
                    maxlength="30"
                    :disabled="saving"
                  />
                </div>
                <div v-if="err('tax_pin')" class="text-danger small mt-1">{{ err('tax_pin') }}</div>
              </div>
              </div>
            </div>

            <!-- ===== Contact ===== -->
            <div class="supplier-section">
            <p class="text-uppercase text-muted small fw-semibold mb-2">Contact details</p>
            <div class="row g-3">
              <div class="col-12 col-md-4">
                <label class="form-label fw-bold">Primary contact person</label>
                <div class="input-group">
                  <span class="input-group-text bg-light text-secondary">
                    <Icon icon="ri:user-line" class="fs-5" />
                  </span>
                  <input
                    v-model="form.contact_person"
                    type="text"
                    class="form-control"
                    placeholder="e.g. John Mwangi"
                    maxlength="120"
                    :disabled="saving"
                  />
                </div>
                <div v-if="err('contact_person')" class="text-danger small mt-1">{{ err('contact_person') }}</div>
              </div>

              <div class="col-12 col-md-4">
                <label class="form-label fw-bold">
                  Phone number <span v-if="!form.email?.trim()" class="text-danger">*</span>
                </label>
                <div class="input-group">
                  <span class="input-group-text bg-light text-secondary">
                    <Icon icon="ri:phone-line" class="fs-5" />
                  </span>
                  <input
                    v-model="form.phone"
                    type="tel"
                    class="form-control"
                    placeholder="e.g. 0712 345 678"
                    maxlength="32"
                    :disabled="saving"
                  />
                </div>
                <div v-if="err('phone')" class="text-danger small mt-1">{{ err('phone') }}</div>
              </div>

              <div class="col-12 col-md-4">
                <label class="form-label fw-bold">
                  Email address <span v-if="!form.phone?.trim()" class="text-danger">*</span>
                </label>
                <div class="input-group">
                  <span class="input-group-text bg-light text-secondary">
                    <Icon icon="ri:mail-line" class="fs-5" />
                  </span>
                  <input
                    v-model="form.email"
                    type="email"
                    class="form-control"
                    placeholder="e.g. orders@supplier.co.ke"
                    maxlength="120"
                    :disabled="saving"
                  />
                </div>
                <div v-if="err('email')" class="text-danger small mt-1">{{ err('email') }}</div>
              </div>
              <div class="col-12 mt-1">
                <small class="text-muted">Provide at least a phone number or an email address so you can reach this supplier.</small>
              </div>
            </div>

            <!-- Additional Contacts (Team.Invite.vue cloned-field pattern) -->
            <div class="mt-3 pt-3 border-top supplier-border">
              <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
                <div>
                  <div class="fw-semibold text-dark font-size-13">
                    Additional Contacts <span class="text-muted fw-normal">(Optional)</span>
                  </div>
                  <p class="text-muted small mb-0">Add accounts, dispatch, or backup sales representatives.</p>
                </div>
                <button
                  v-if="form.additional_contacts.length === 0"
                  type="button"
                  class="btn btn-soft-primary border border-primary-subtle btn-sm waves-effect flex-shrink-0"
                  :disabled="saving"
                  @click="addContact"
                >
                  <i class="bx bx-plus align-middle me-1"></i>Add Contact
                </button>
              </div>

              <!-- Empty state (matches Team.Invite.vue) -->
              <div
                v-if="form.additional_contacts.length === 0"
                class="bg-light p-3 rounded-3 supplier-subcard d-flex align-items-center gap-3"
              >
                <Icon icon="ri:team-line" class="text-muted fs-2 flex-shrink-0" />
                <div>
                  <div class="fw-semibold text-dark font-size-13">No Additional Contacts Added</div>
                  <p class="text-muted small mb-0">Add extra contacts for billing, deliveries, or follow-ups.</p>
                </div>
              </div>

              <!-- Cloned Contact Cards -->
              <template v-else>
                <div
                  v-for="(c, idx) in form.additional_contacts"
                  :key="`extra-contact-${idx}`"
                  class="p-3 bg-light rounded-3 supplier-subcard mb-3"
                >
                  <div class="d-flex align-items-start gap-3 mb-3">
                    <div class="avatar-xs flex-shrink-0">
                      <span
                        style="border-radius: 20% !important;"
                        class="avatar-title bg-info bg-soft text-info fw-bold font-size-14"
                      >
                        <small>{{ idx + 1 }}</small>
                      </span>
                    </div>
                    <div class="flex-grow-1 min-w-0">
                      <div class="text-dark fw-semibold font-size-14 mb-0">Additional Contact</div>
                      <p class="text-muted small mb-0">Person to reach for orders, billing, or dispatch.</p>
                    </div>
                    <button
                      type="button"
                      class="btn btn-soft-danger border border-danger-subtle btn-sm waves-effect flex-shrink-0"
                      :disabled="saving"
                      @click="removeContact(idx)"
                    >
                      <i class="bx bx-trash align-middle me-1"></i>Remove
                    </button>
                  </div>

                  <div class="row g-3">
                    <div class="col-12 col-md-6">
                      <label class="form-label fw-bold">Full name <span class="text-muted fw-normal small">(optional)</span></label>
                      <input
                        v-model="c.name"
                        type="text"
                        class="form-control"
                        placeholder="e.g. Grace Wanjiku (optional)"
                        maxlength="120"
                        :disabled="saving"
                      />
                      <div v-if="err(`additional_contacts.${idx}.name`)" class="text-danger small mt-1">
                        {{ err(`additional_contacts.${idx}.name`) }}
                      </div>
                    </div>
                    <div class="col-12 col-md-6">
                      <label class="form-label fw-bold">Role / department</label>
                      <input
                        v-model="c.role"
                        type="text"
                        class="form-control"
                        placeholder="e.g. Accounts, Dispatch, Sales Rep"
                        maxlength="80"
                        :disabled="saving"
                      />
                    </div>
                    <div class="col-12 col-md-6">
                      <label class="form-label fw-bold">Phone number</label>
                      <input
                        v-model="c.phone"
                        type="tel"
                        class="form-control"
                        placeholder="e.g. 0722 111 222"
                        maxlength="32"
                        :disabled="saving"
                      />
                    </div>
                    <div class="col-12 col-md-6">
                      <label class="form-label fw-bold">Email address</label>
                      <input
                        v-model="c.email"
                        type="email"
                        class="form-control"
                        placeholder="e.g. accounts@supplier.co.ke"
                        maxlength="120"
                        :disabled="saving"
                      />
                      <div v-if="err(`additional_contacts.${idx}.email`)" class="text-danger small mt-1">
                        {{ err(`additional_contacts.${idx}.email`) }}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    class="btn btn-soft-primary border border-primary-subtle btn-sm waves-effect"
                    :disabled="saving || form.additional_contacts.length >= 10"
                    @click="addContact"
                  >
                    <i class="bx bx-plus align-middle me-1"></i>Add Another Contact
                  </button>
                </div>
              </template>
            </div>
            </div>

            <!-- ===== Website & Social Links ===== -->
            <div class="supplier-section">
            <p class="text-uppercase text-muted small fw-semibold mb-2">Website &amp; online links</p>
            <div class="row g-3">
              <div class="col-12">
                <label class="form-label fw-bold">Website</label>
                <div class="input-group">
                  <span class="input-group-text bg-light text-secondary">
                    <Icon icon="ri:global-line" class="fs-5" />
                  </span>
                  <input
                    v-model="form.website"
                    type="text"
                    class="form-control"
                    placeholder="https://www.supplier.co.ke"
                    maxlength="255"
                    :disabled="saving"
                  />
                </div>
                <div v-if="err('website')" class="text-danger small mt-1">{{ err('website') }}</div>
              </div>
            </div>

            <!-- Social & Web Links (Team.Invite.vue cloned-field pattern) -->
            <div class="mt-3 pt-3 border-top supplier-border">
              <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
                <div>
                  <div class="fw-semibold text-dark font-size-13">
                    Social &amp; Catalogue Links <span class="text-muted fw-normal">(Optional)</span>
                  </div>
                  <p class="text-muted small mb-0">Add WhatsApp Business, social pages, or online pricelist links.</p>
                </div>
                <button
                  v-if="form.social_links.length === 0"
                  type="button"
                  class="btn btn-soft-primary border border-primary-subtle btn-sm waves-effect flex-shrink-0"
                  :disabled="saving"
                  @click="addSocialLink"
                >
                  <i class="bx bx-plus align-middle me-1"></i>Add Link
                </button>
              </div>

              <!-- Empty state -->
              <div
                v-if="form.social_links.length === 0"
                class="bg-light p-3 rounded-3 supplier-subcard d-flex align-items-center gap-3"
              >
                <Icon icon="ri:links-line" class="text-muted fs-2 flex-shrink-0" />
                <div>
                  <div class="fw-semibold text-dark font-size-13">No Social or Web Links Added</div>
                  <p class="text-muted small mb-0">Link the supplier's WhatsApp, social media, or online catalogue.</p>
                </div>
              </div>

              <!-- Cloned Link Cards -->
              <template v-else>
                <div
                  v-for="(link, idx) in form.social_links"
                  :key="`social-link-${idx}`"
                  class="p-3 bg-light rounded-3 supplier-subcard mb-3"
                >
                  <div class="d-flex align-items-start gap-3 mb-3">
                    <div class="avatar-xs flex-shrink-0">
                      <span
                        style="border-radius: 20% !important;"
                        class="avatar-title bg-info bg-soft text-info fw-bold font-size-14"
                      >
                        <small>{{ idx + 1 }}</small>
                      </span>
                    </div>
                    <div class="flex-grow-1 min-w-0">
                      <div class="text-dark fw-semibold font-size-14 mb-0">Online Link</div>
                      <p class="text-muted small mb-0">Select the platform and paste the profile or catalogue URL.</p>
                    </div>
                    <button
                      type="button"
                      class="btn btn-soft-danger border border-danger-subtle btn-sm waves-effect flex-shrink-0"
                      :disabled="saving"
                      @click="removeSocialLink(idx)"
                    >
                      <i class="bx bx-trash align-middle me-1"></i>Remove
                    </button>
                  </div>

                  <div class="row g-3">
                    <div class="col-12 col-md-4">
                      <label class="form-label fw-bold">Platform</label>
                      <select v-model="link.platform" class="form-select" :disabled="saving">
                        <option v-for="p in SOCIAL_PLATFORMS" :key="p.value" :value="p.value">{{ p.label }}</option>
                      </select>
                    </div>
                    <div class="col-12 col-md-8">
                      <label class="form-label fw-bold">Link URL / Handle</label>
                      <input
                        v-model="link.url"
                        type="text"
                        class="form-control"
                        :placeholder="socialPlaceholder(link.platform)"
                        maxlength="255"
                        :disabled="saving"
                      />
                      <div v-if="err(`social_links.${idx}.url`)" class="text-danger small mt-1">
                        {{ err(`social_links.${idx}.url`) }}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    class="btn btn-soft-primary border border-primary-subtle btn-sm waves-effect"
                    :disabled="saving || form.social_links.length >= 10"
                    @click="addSocialLink"
                  >
                    <i class="bx bx-plus align-middle me-1"></i>Add Another Link
                  </button>
                </div>
              </template>
            </div>
            </div>

            <!-- ===== Location & Google Map ===== -->
            <div class="supplier-section">
            <div class="card supplier-subcard shadow-none bg-light bg-opacity-25 p-3 mb-0 rounded-3">
              <div class="d-flex align-items-center justify-content-between gap-2 flex-wrap mb-2">
                <div>
                  <p class="text-uppercase text-muted small fw-semibold mb-0">Location &amp; map pin</p>
                  <h6 class="fw-bold text-dark mb-0 font-size-14">Pin Supplier Warehouse / Shop</h6>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <button
                    v-if="hasPoint"
                    type="button"
                    class="btn btn-soft-danger border border-danger-subtle btn-sm d-inline-flex align-items-center gap-1"
                    :disabled="saving"
                    title="Remove coordinates and reset pin"
                    @click="clearPoint"
                  >
                    <Icon icon="ri:delete-bin-line" class="font-size-14" />
                    <span>Clear pin</span>
                  </button>
                  <button
                    type="button"
                    class="btn btn-soft-primary border border-primary-subtle btn-sm d-inline-flex align-items-center gap-1 fw-semibold"
                    :disabled="locating || saving"
                    title="Use your device GPS coordinates"
                    @click="useMyLocation"
                  >
                    <span v-if="locating" class="spinner-border spinner-border-sm" role="status"></span>
                    <Icon v-else icon="ri:crosshair-2-line" class="fs-5" />
                    <span>{{ locating ? 'Reading GPS...' : "I'm at this location" }}</span>
                  </button>
                </div>
              </div>

              <div class="mb-3">
                <label class="form-label fw-bold">Physical address / warehouse</label>
                <GoogleLocationInput
                  ref="locationInput"
                  v-model="form.address"
                  :api-key="GOOGLE_MAPS_API_KEY"
                  placeholder="Search supplier address, road, or building in Kenya (e.g. Enterprise Road, Industrial Area)..."
                  :disabled="saving"
                  @location-selected="onPlaceSelected"
                  @location-cleared="onAddressCleared"
                />
                <small class="text-muted">Search via Google Places or type the physical address directly.</small>
                <div v-if="err('address')" class="text-danger small mt-1">{{ err('address') }}</div>
              </div>

              <!-- Location / GPS warning -->
              <div v-if="locationError" class="alert alert-warning py-2 px-3 small mb-2 d-flex align-items-center justify-content-between">
                <span class="d-inline-flex align-items-center gap-1">
                  <Icon icon="ri:error-warning-line" class="fs-5 flex-shrink-0" />
                  <span>{{ locationError }}</span>
                </span>
                <button type="button" class="btn-close btn-sm" @click="locationError = ''"></button>
              </div>

              <!-- Interactive Google Map (shown only after searching/pinning a location; non-scrollable so modal scroll never traps) -->
              <template v-if="hasPoint">
                <div class="position-relative rounded-3 border overflow-hidden mb-2 bg-white" style="height: 220px;">
                  <div ref="mapEl" class="w-100 h-100"></div>
                  <div
                    v-if="mapError"
                    class="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center text-center text-muted p-3 bg-light bg-opacity-75"
                  >
                    <span>
                      <Icon icon="ri:map-pin-off-line" class="d-block mx-auto fs-2 opacity-50 mb-1" />
                      {{ mapError }}
                    </span>
                  </div>
                </div>
                <small class="text-muted d-block mb-2">
                  Click on the map or drag the pin to fine-tune the supplier's exact location.
                </small>

                <!-- Pinned GPS coordinates bar -->
                <div class="d-flex align-items-center justify-content-between bg-white border rounded px-3 py-2">
                  <div class="d-flex align-items-center gap-2 font-monospace font-size-12 text-muted">
                    <Icon icon="ri:map-pin-2-fill" class="text-danger fs-5" />
                    <span><strong>Pinned GPS:</strong> {{ form.latitude }}, {{ form.longitude }}</span>
                  </div>
                  <button
                    type="button"
                    class="btn btn-link btn-sm text-danger p-0 text-decoration-none font-size-12"
                    @click="clearPoint"
                  >
                    Clear pin
                  </button>
                </div>
              </template>
              <div v-if="err('latitude') || err('longitude')" class="text-danger small mt-1">
                {{ err('latitude') || err('longitude') }}
              </div>
            </div>
            </div>

            <!-- ===== Payment Terms & Notes ===== -->
            <div :class="{ 'supplier-section': isEdit }">
            <p class="text-uppercase text-muted small fw-semibold mb-2">Terms &amp; delivery schedule</p>
            <div class="row g-3">
              <div class="col-12">
                <label class="form-label fw-bold">Payment terms</label>
                <div class="input-group">
                  <span class="input-group-text bg-light text-secondary">
                    <Icon icon="ri:money-dollar-circle-line" class="fs-5" />
                  </span>
                  <input
                    v-model="form.payment_terms"
                    type="text"
                    class="form-control"
                    list="paymentTermsSuggestions"
                    placeholder="e.g. Net 30, COD"
                    maxlength="60"
                    :disabled="saving"
                  />
                  <datalist id="paymentTermsSuggestions">
                    <option value="Cash on Delivery (COD)" />
                    <option value="Net 7 Days" />
                    <option value="Net 14 Days" />
                    <option value="Net 30 Days" />
                    <option value="Net 60 Days" />
                    <option value="Prepaid" />
                    <option value="Consignment" />
                  </datalist>
                </div>
                <div v-if="err('payment_terms')" class="text-danger small mt-1">{{ err('payment_terms') }}</div>
              </div>

              <div class="col-12">
                <label class="form-label fw-bold">Notes / delivery schedule</label>
                <textarea
                  v-model="form.notes"
                  class="form-control"
                  rows="3"
                  placeholder="e.g. Delivers every Tuesday and Thursday at 8:00 AM. Minimum order KES 15,000."
                  maxlength="1000"
                  :disabled="saving"
                ></textarea>
                <div v-if="err('notes')" class="text-danger small mt-1">{{ err('notes') }}</div>
              </div>
            </div>
            </div>

            <!-- ===== Active Status (Edit Mode) ===== -->
            <div
              v-if="isEdit"
              class="card border p-3 mb-0 rounded-3"
              :class="form.is_active ? 'border-success-subtle bg-success bg-opacity-10' : 'bg-light bg-opacity-50'"
            >
              <div class="d-flex align-items-center justify-content-between">
                <div>
                  <div class="d-flex align-items-center gap-2 mb-1">
                    <h6 class="fw-bold text-dark mb-0 font-size-14">Supplier Status</h6>
                    <span
                      class="badge px-2 py-1 font-size-11"
                      :class="form.is_active ? 'bg-success text-white' : 'bg-secondary text-white'"
                    >
                      {{ form.is_active ? 'Active' : 'Inactive' }}
                    </span>
                  </div>
                  <p class="text-muted small mb-0">
                    {{ form.is_active ? 'Active suppliers appear in stock receive dropdowns and quote requests.' : 'Inactive suppliers are hidden from daily stock intake.' }}
                  </p>
                </div>
                <div class="form-check form-switch form-switch-lg mb-0 flex-shrink-0 ms-3" dir="ltr">
                  <input
                    v-model="form.is_active"
                    class="form-check-input cursor-pointer"
                    type="checkbox"
                    role="switch"
                    id="supplierActiveSwitch"
                    :disabled="saving"
                  />
                  <label class="form-check-label" for="supplierActiveSwitch"></label>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer border-top supplier-border bg-light bg-opacity-50">
            <button
              type="button"
              class="btn btn-white"
              data-bs-dismiss="modal"
              :disabled="saving"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="btn btn-primary d-inline-flex align-items-center gap-2 text-white"
              :disabled="saving || !form.name?.trim()"
            >
              <span
                v-if="saving"
                class="spinner-border spinner-border-sm"
                role="status"
                aria-hidden="true"
              ></span>
              <Icon v-else :icon="isEdit ? 'ri:check-line' : 'ri:user-add-line'" class="fs-5" />
              <span>{{ isEdit ? 'Save Changes' : 'Add Supplier' }}</span>
            </button>
          </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from "vue";
import { Icon } from "@iconify/vue";
import SuppliersAPI from "@/api/suppliers";
import GoogleLocationInput from "@/components/GoogleLocationInput.vue";
import { GOOGLE_MAPS_API_KEY, loadGoogleMaps } from "@/utils/googleMaps.js";

const emit = defineEmits(["saved", "error"]);

const DEFAULT_CENTER = { lat: -1.286389, lng: 36.817223 };
const KENYA_BOUNDS = { minLat: -5.5, maxLat: 5.5, minLng: 33.5, maxLng: 42.5 };
const SOCIAL_PLATFORMS = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "facebook", label: "Facebook" },
  { value: "instagram", label: "Instagram" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "twitter", label: "X / Twitter" },
  { value: "tiktok", label: "TikTok" },
  { value: "catalogue", label: "Online Catalogue" },
  { value: "other", label: "Other Link" },
];

const modalEl = ref(null);
const locationInput = ref(null);
const mapEl = ref(null);
const saving = ref(false);
const locating = ref(false);
const errorMessage = ref("");
const locationError = ref("");
const mapError = ref("");
const fieldErrors = ref({});
const supplierId = ref(null);

let googleMap = null;
let googleMarker = null;

const form = ref({
  name: "",
  contact_person: "",
  phone: "",
  email: "",
  website: "",
  additional_contacts: [],
  social_links: [],
  address: "",
  latitude: null,
  longitude: null,
  tax_pin: "",
  payment_terms: "Cash on Delivery (COD)",
  notes: "",
  is_active: true,
});

function addContact() {
  if (form.value.additional_contacts.length >= 10) return;
  form.value.additional_contacts.push({ name: "", role: "", phone: "", email: "" });
}

function removeContact(idx) {
  form.value.additional_contacts.splice(idx, 1);
}

function addSocialLink() {
  if (form.value.social_links.length >= 10) return;
  form.value.social_links.push({ platform: "whatsapp", label: "", url: "" });
}

function removeSocialLink(idx) {
  form.value.social_links.splice(idx, 1);
}

function socialPlaceholder(platform) {
  if (platform === "whatsapp") return "https://wa.me/2547... or phone number";
  if (platform === "catalogue") return "https://supplier.co.ke/pricelist";
  return "https://...";
}

function normalizeWebsiteUrl(raw) {
  const v = (raw || "").trim();
  if (!v) return null;
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

const isEdit = computed(() => Boolean(supplierId.value));
const hasPoint = computed(() => form.value.latitude != null && form.value.longitude != null);
const err = (field) => {
  const val = fieldErrors.value?.[field];
  return Array.isArray(val) ? val[0] : val || "";
};

function inKenya(lat, lng) {
  return lat >= KENYA_BOUNDS.minLat && lat <= KENYA_BOUNDS.maxLat &&
    lng >= KENYA_BOUNDS.minLng && lng <= KENYA_BOUNDS.maxLng;
}

async function initMap() {
  if (!hasPoint.value || !mapEl.value) return;
  mapError.value = "";

  try {
    const google = await loadGoogleMaps();
    if (!mapEl.value) return;

    const startPos = { lat: Number(form.value.latitude), lng: Number(form.value.longitude) };

    if (!googleMap || googleMap.getDiv() !== mapEl.value) {
      googleMarker = null;
      googleMap = new google.maps.Map(mapEl.value, {
        center: startPos,
        zoom: 16,
        scrollwheel: false,
        gestureHandling: "none",
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      });

      googleMap.addListener("click", (event) => {
        if (event.latLng) {
          onPointChanged(event.latLng.lat(), event.latLng.lng(), { pan: false });
        }
      });
    } else {
      googleMap.setCenter(startPos);
      googleMap.setZoom(16);
    }

    placeMarker(form.value.latitude, form.value.longitude, false);
  } catch (e) {
    console.error("Error loading Google Maps in Supplier modal:", e);
    mapError.value = "Google Maps could not load. You can still type the physical address above.";
  }
}

function placeMarker(lat, lng, pan = true) {
  if (!googleMap || !window.google?.maps) return;
  const position = { lat: Number(lat), lng: Number(lng) };

  if (!googleMarker) {
    googleMarker = new window.google.maps.Marker({
      position,
      map: googleMap,
      draggable: true,
      title: form.value.name || "Supplier Location",
    });

    googleMarker.addListener("dragend", (event) => {
      if (event.latLng) {
        onPointChanged(event.latLng.lat(), event.latLng.lng(), { pan: false });
      }
    });
  } else {
    googleMarker.setMap(googleMap);
    googleMarker.setPosition(position);
  }

  if (pan) {
    googleMap.panTo(position);
    if (googleMap.getZoom() < 15) googleMap.setZoom(16);
  }
}

async function onPointChanged(lat, lng, { pan = true, formattedAddress = null } = {}) {
  locationError.value = "";
  if (!inKenya(lat, lng)) {
    locationError.value = "Selected point is outside Kenya boundary coordinates.";
    return;
  }

  const roundedLat = Math.round(Number(lat) * 1e6) / 1e6;
  const roundedLng = Math.round(Number(lng) * 1e6) / 1e6;
  form.value.latitude = roundedLat;
  form.value.longitude = roundedLng;

  if (formattedAddress) {
    form.value.address = formattedAddress;
  }

  await nextTick();
  if (!googleMap || googleMap.getDiv() !== mapEl.value) {
    await initMap();
  } else {
    placeMarker(roundedLat, roundedLng, pan);
  }
}

function onPlaceSelected(placeData) {
  if (!placeData?.latitude || !placeData?.longitude) return;
  onPointChanged(Number(placeData.latitude), Number(placeData.longitude), {
    pan: true,
    formattedAddress: placeData.formattedAddress || placeData.name || form.value.address,
  });
}

function onAddressCleared() {
  form.value.address = "";
}

function clearPoint() {
  form.value.latitude = null;
  form.value.longitude = null;
  locationError.value = "";
  if (googleMarker) {
    googleMarker.setMap(null);
    googleMarker = null;
  }
  googleMap = null;
}

function useMyLocation() {
  if (!navigator.geolocation) {
    locationError.value = "Geolocation is not supported by your browser.";
    return;
  }

  locating.value = true;
  locationError.value = "";

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      locating.value = false;
      onPointChanged(pos.coords.latitude, pos.coords.longitude, { pan: true });
    },
    (geoErr) => {
      locating.value = false;
      locationError.value = "Could not read your device location: " + (geoErr.message || "Permission denied");
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
  );
}

function open(supplier = null) {
  errorMessage.value = "";
  locationError.value = "";
  mapError.value = "";
  fieldErrors.value = {};
  saving.value = false;

  if (supplier && supplier.id) {
    supplierId.value = supplier.id;
    form.value = {
      name: supplier.name || "",
      contact_person: supplier.contact_person || "",
      phone: supplier.phone || "",
      email: supplier.email || "",
      website: supplier.website || "",
      additional_contacts: Array.isArray(supplier.additional_contacts)
        ? supplier.additional_contacts.map((c) => ({
            name: c.name || "",
            role: c.role || "",
            phone: c.phone || "",
            email: c.email || "",
          }))
        : [],
      social_links: Array.isArray(supplier.social_links)
        ? supplier.social_links.map((l) => ({
            platform: l.platform || "other",
            label: l.label || "",
            url: l.url || "",
          }))
        : [],
      address: supplier.address || "",
      latitude: supplier.latitude != null ? Number(supplier.latitude) : null,
      longitude: supplier.longitude != null ? Number(supplier.longitude) : null,
      tax_pin: supplier.tax_pin || "",
      payment_terms: supplier.payment_terms || "Cash on Delivery (COD)",
      notes: supplier.notes || "",
      is_active: supplier.is_active ?? true,
    };
  } else {
    supplierId.value = null;
    form.value = {
      name: typeof supplier === "string" ? supplier : "",
      contact_person: "",
      phone: "",
      email: "",
      website: "",
      additional_contacts: [],
      social_links: [],
      address: "",
      latitude: null,
      longitude: null,
      tax_pin: "",
      payment_terms: "Cash on Delivery (COD)",
      notes: "",
      is_active: true,
    };
  }

  if (window.bootstrap?.Modal && modalEl.value) {
    const onShown = () => {
      modalEl.value?.removeEventListener("shown.bs.modal", onShown);
      initMap();
    };
    modalEl.value.addEventListener("shown.bs.modal", onShown);
    const modal = window.bootstrap.Modal.getOrCreateInstance(modalEl.value);
    modal.show();
  } else {
    nextTick(() => initMap());
  }
}

async function handleSubmit() {
  if (!form.value.name?.trim()) return;

  errorMessage.value = "";
  fieldErrors.value = {};

  const trimmedPhone = form.value.phone?.trim() || "";
  const trimmedEmail = form.value.email?.trim() || "";
  if (!trimmedPhone && !trimmedEmail) {
    const msg = "Please provide at least a phone number or an email address.";
    fieldErrors.value = { phone: [msg], email: [msg] };
    errorMessage.value = msg;
    return;
  }

  saving.value = true;

  const cleanedContacts = (form.value.additional_contacts || [])
    .map((c) => ({
      name: (c.name || "").trim() || null,
      role: (c.role || "").trim() || null,
      phone: (c.phone || "").trim() || null,
      email: (c.email || "").trim() || null,
    }))
    .filter((c) => c.name || c.role || c.phone || c.email);

  const cleanedLinks = (form.value.social_links || [])
    .map((l) => ({
      platform: l.platform || "other",
      label: (l.label || "").trim() || null,
      url: (l.url || "").trim(),
    }))
    .filter((l) => l.url);

  const payload = {
    name: form.value.name.trim(),
    contact_person: form.value.contact_person?.trim() || null,
    phone: form.value.phone?.trim() || null,
    email: form.value.email?.trim() || null,
    website: normalizeWebsiteUrl(form.value.website),
    additional_contacts: cleanedContacts,
    social_links: cleanedLinks,
    address: form.value.address?.trim() || null,
    latitude: form.value.latitude != null ? Number(form.value.latitude) : null,
    longitude: form.value.longitude != null ? Number(form.value.longitude) : null,
    tax_pin: form.value.tax_pin?.trim().toUpperCase() || null,
    payment_terms: form.value.payment_terms?.trim() || null,
    notes: form.value.notes?.trim() || null,
  };

  try {
    let result;
    if (isEdit.value) {
      payload.is_active = form.value.is_active;
      const { data } = await SuppliersAPI.update(supplierId.value, payload);
      result = data.data;
    } else {
      const { data } = await SuppliersAPI.create(payload);
      result = data.data;
    }

    if (window.bootstrap?.Modal) {
      const modal = window.bootstrap.Modal.getInstance(modalEl.value);
      modal?.hide();
    }

    emit("saved", {
      isEdit: isEdit.value,
      supplier: result,
      message: isEdit.value
        ? `Supplier '${result.name}' updated.`
        : `Supplier '${result.name}' added.`,
    });
  } catch (errResponse) {
    console.error("Error saving supplier:", errResponse);
    fieldErrors.value = errResponse.response?.data?.errors || {};
    errorMessage.value =
      errResponse.response?.data?.message ||
      "Unable to save supplier. Please check the highlighted fields.";
    emit("error", errorMessage.value);
  } finally {
    saving.value = false;
  }
}

defineExpose({ open });
</script>

<style scoped>
.form-label {
  margin-bottom: 0.35rem;
}

.supplier-form-modal {
  border: 1px solid #e6ebf1;
}

.supplier-border {
  border-color: #edf0f5 !important;
}

.supplier-section {
  padding-bottom: 1.25rem;
  margin-bottom: 1.25rem;
  border-bottom: 1px solid #edf0f5;
}

.supplier-subcard {
  border: 1px solid #e6ebf1 !important;
}
</style>
