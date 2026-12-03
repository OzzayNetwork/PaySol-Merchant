<template>
  <div
    v-if="open && supplier"
    class="modal fade show d-block"
    tabindex="-1"
    style="background-color: rgba(15, 23, 42, 0.55); z-index: 1060;"
    @click.self="$emit('close')"
  >
    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable" style="max-width: 540px;">
      <div class="modal-content rounded-3 overflow-hidden shadow" style="border: 1px solid #e6ebf1;">
        <!-- Header -->
        <div class="modal-header bg-white py-3 px-4" style="border-bottom: 1px solid #edf0f5;">
          <div class="d-flex align-items-center gap-3 min-w-0">
            <div class="avatar-sm flex-shrink-0">
              <span class="avatar-title rounded-circle bg-primary-subtle text-primary fw-bold font-size-14">
                {{ initialsOf(supplier.name) }}
              </span>
            </div>
            <div class="min-w-0">
              <h5 class="modal-title font-size-16 fw-bold mb-0 text-dark text-truncate">{{ supplier.name }}</h5>
              <div class="font-size-12 text-muted">
                All contacts &amp; online channels
              </div>
            </div>
          </div>
          <button
            type="button"
            class="btn p-0 border-0 flex-shrink-0"
            aria-label="Close"
            style="width: 32px; height: 32px; border-radius: 50%; background: rgba(0, 0, 0, .05); display: grid; place-items: center;"
            @click="$emit('close')"
          >
            <i class="bx bx-x text-dark" style="font-size: 20px; line-height: 1;"></i>
          </button>
        </div>

        <!-- Body -->
        <div class="modal-body p-4 d-flex flex-column gap-3">
          <!-- Primary Contact -->
          <div>
            <div class="text-uppercase text-muted font-size-11 fw-bold mb-2" style="letter-spacing: 0.4px;">
              Primary Contact
            </div>
            <div class="p-3 rounded-3 bg-light" style="border: 1px solid #edf0f5;">
              <div class="d-flex align-items-start justify-content-between gap-2">
                <div class="min-w-0">
                  <div class="fw-bold text-dark font-size-14">
                    {{ supplier.contact_person || 'Main Desk' }}
                  </div>
                  <div class="d-flex flex-column gap-1 mt-2 font-size-12 text-muted">
                    <div v-if="supplier.phone" class="d-flex align-items-center gap-2">
                      <Icon icon="ri:phone-line" class="text-primary flex-shrink-0" />
                      <a :href="`tel:${supplier.phone}`" class="text-dark text-decoration-none fw-medium">
                        {{ supplier.phone }}
                      </a>
                    </div>
                    <div v-if="supplier.email" class="d-flex align-items-center gap-2 min-w-0">
                      <Icon icon="ri:mail-line" class="text-primary flex-shrink-0" />
                      <a :href="`mailto:${supplier.email}`" class="text-dark text-decoration-none text-truncate" :title="supplier.email">
                        {{ supplier.email }}
                      </a>
                    </div>
                    <div v-if="supplier.website" class="d-flex align-items-center gap-2 min-w-0">
                      <Icon icon="ri:global-line" class="text-primary flex-shrink-0" />
                      <a
                        :href="supplier.website"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="text-primary text-decoration-none text-truncate"
                        :title="supplier.website"
                      >
                        {{ supplier.website.replace(/^https?:\/\//i, '') }}
                      </a>
                    </div>
                  </div>
                </div>
                <div class="d-flex align-items-center gap-1 flex-shrink-0">
                  <a v-if="supplier.phone" :href="`tel:${supplier.phone}`" class="btn btn-sm btn-white" title="Call">
                    <Icon icon="ri:phone-line" class="font-size-14 text-primary" />
                  </a>
                  <a v-if="supplier.email" :href="`mailto:${supplier.email}`" class="btn btn-sm btn-white" title="Send email">
                    <Icon icon="ri:mail-line" class="font-size-14 text-secondary" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- Additional Contacts -->
          <div>
            <div class="d-flex align-items-center justify-content-between mb-2">
              <span class="text-uppercase text-muted font-size-11 fw-bold" style="letter-spacing: 0.4px;">
                Additional Contacts ({{ additionalContacts.length }})
              </span>
            </div>

            <div v-if="additionalContacts.length === 0" class="p-3 rounded-3 bg-light text-center text-muted font-size-12" style="border: 1px dashed #dde2e9;">
              No additional contacts saved yet. Click <strong>Edit Supplier</strong> to add accounts, dispatch, or backup reps.
            </div>

            <div v-else class="d-flex flex-column gap-2">
              <div
                v-for="(c, idx) in additionalContacts"
                :key="`mc-${idx}`"
                class="p-3 rounded-3 bg-white d-flex align-items-center justify-content-between gap-3"
                style="border: 1px solid #edf0f5;"
              >
                <div class="d-flex align-items-start gap-2 min-w-0">
                  <div class="avatar-xs flex-shrink-0 mt-1">
                    <span
                      style="border-radius: 20% !important;"
                      class="avatar-title bg-info bg-soft text-info fw-bold font-size-12"
                    >
                      {{ idx + 1 }}
                    </span>
                  </div>
                  <div class="min-w-0">
                    <div class="fw-semibold text-dark font-size-13 text-truncate">
                      {{ c.name || c.role || c.phone || c.email || 'Additional Contact' }}
                      <span v-if="c.name && c.role" class="badge bg-light text-muted border fw-normal font-size-10 ms-1">
                        {{ c.role }}
                      </span>
                    </div>
                    <div class="d-flex flex-wrap align-items-center gap-2 font-size-12 text-muted mt-1">
                      <a v-if="c.phone" :href="`tel:${c.phone}`" class="text-muted text-decoration-none">
                        <Icon icon="ri:phone-line" class="align-middle me-1" />{{ c.phone }}
                      </a>
                      <a v-if="c.email" :href="`mailto:${c.email}`" class="text-muted text-decoration-none text-truncate" style="max-width: 220px;" :title="c.email">
                        <Icon icon="ri:mail-line" class="align-middle me-1" />{{ c.email }}
                      </a>
                    </div>
                  </div>
                </div>
                <div class="d-flex align-items-center gap-1 flex-shrink-0">
                  <a v-if="c.phone" :href="`tel:${c.phone}`" class="btn btn-sm btn-white" title="Call">
                    <Icon icon="ri:phone-line" class="font-size-14 text-primary" />
                  </a>
                  <a v-if="c.email" :href="`mailto:${c.email}`" class="btn btn-sm btn-white" title="Send email">
                    <Icon icon="ri:mail-line" class="font-size-14 text-secondary" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- Social & Online Links -->
          <div v-if="socialLinks.length > 0">
            <div class="text-uppercase text-muted font-size-11 fw-bold mb-2" style="letter-spacing: 0.4px;">
              Online &amp; Social Links
            </div>
            <div class="d-flex flex-wrap gap-2">
              <a
                v-for="(link, i) in socialLinks"
                :key="`msl-${i}`"
                :href="formatSocialHref(link)"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-sm btn-white d-inline-flex align-items-center gap-2"
              >
                <Icon :icon="socialIcon(link.platform)" class="fs-6" :class="link.platform === 'whatsapp' ? 'text-success' : 'text-primary'" />
                <span class="text-capitalize">{{ link.label || link.platform }}</span>
              </a>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="modal-footer bg-light bg-opacity-50 py-3 px-4 d-flex justify-content-between" style="border-top: 1px solid #edf0f5;">
          <button type="button" class="btn btn-white" @click="$emit('close')">Close</button>
          <button
            type="button"
            class="btn btn-soft-primary border border-primary-subtle d-inline-flex align-items-center gap-1 fw-semibold"
            @click="$emit('edit', supplier)"
          >
            <Icon icon="ri:edit-2-line" />
            <span>Edit Supplier</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { Icon } from "@iconify/vue";

const props = defineProps({
  open: { type: Boolean, default: false },
  supplier: { type: Object, default: null },
});

defineEmits(["close", "edit"]);

const additionalContacts = computed(() =>
  Array.isArray(props.supplier?.additional_contacts) ? props.supplier.additional_contacts : []
);

const socialLinks = computed(() =>
  Array.isArray(props.supplier?.social_links) ? props.supplier.social_links : []
);

function initialsOf(name) {
  if (!name) return "??";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
}

function socialIcon(platform) {
  const map = {
    whatsapp: "ri:whatsapp-line",
    facebook: "ri:facebook-circle-line",
    instagram: "ri:instagram-line",
    linkedin: "ri:linkedin-box-line",
    twitter: "ri:twitter-x-line",
    tiktok: "ri:tiktok-line",
    catalogue: "ri:book-open-line",
    other: "ri:links-line",
  };
  return map[platform] || "ri:links-line";
}

function formatSocialHref(link) {
  const raw = String(link?.url || "").trim();
  if (!raw) return "#";
  if (/^https?:\/\//i.test(raw)) return raw;
  if (link?.platform === "whatsapp") {
    const digits = raw.replace(/\D/g, "");
    if (digits) return `https://wa.me/${digits.startsWith("0") ? "254" + digits.slice(1) : digits}`;
  }
  return `https://${raw}`;
}
</script>
