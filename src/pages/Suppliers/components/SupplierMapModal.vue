<template>
  <div
    v-if="open && supplier"
    class="modal fade show d-block"
    tabindex="-1"
    style="background-color: rgba(15, 23, 42, 0.55); z-index: 1060;"
    @click.self="$emit('close')"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content rounded-3 overflow-hidden shadow" style="border: 1px solid #e6ebf1;">
        <!-- Header -->
        <div class="modal-header bg-white py-3 px-4" style="border-bottom: 1px solid #edf0f5;">
          <div class="d-flex align-items-center gap-3 min-w-0">
            <div
              class="d-flex align-items-center justify-content-center rounded-circle bg-danger-subtle text-danger flex-shrink-0"
              style="width: 38px; height: 38px;"
            >
              <Icon icon="ri:map-pin-2-fill" class="fs-5" />
            </div>
            <div class="min-w-0">
              <h5 class="modal-title font-size-16 fw-bold mb-0 text-dark text-truncate">{{ supplier.name }}</h5>
              <div class="font-size-12 text-muted text-truncate">
                {{ supplier.address || 'Pinned warehouse / depot location' }}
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
        <div class="modal-body p-0 position-relative bg-light">
          <div ref="mapEl" style="width: 100%; height: 380px;"></div>

          <div
            v-if="loadingMap"
            class="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center bg-white bg-opacity-75"
          >
            <span class="spinner-border text-primary mb-2" role="status"></span>
            <span class="font-size-12 text-muted">Loading map...</span>
          </div>

          <div
            v-else-if="mapError"
            class="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center text-center p-4 bg-light"
          >
            <Icon icon="ri:map-pin-off-line" class="text-muted opacity-50 mb-2" style="font-size: 44px;" />
            <div class="fw-semibold text-dark font-size-14 mb-1">{{ mapError }}</div>
            <div v-if="supplier.address" class="text-muted font-size-12 mb-3">{{ supplier.address }}</div>
            <a
              :href="googleMapsHref"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-sm btn-primary d-inline-flex align-items-center gap-1"
            >
              <Icon icon="ri:external-link-line" />
              <span>Open in Google Maps</span>
            </a>
          </div>
        </div>

        <!-- Coordinates & Actions Footer -->
        <div class="modal-footer bg-white py-3 px-4 d-flex align-items-center justify-content-between flex-wrap gap-2" style="border-top: 1px solid #edf0f5;">
          <div class="font-size-12 text-muted d-flex align-items-center gap-2 min-w-0">
            <span v-if="hasCoordinates" class="font-monospace">
              {{ Number(supplier.latitude).toFixed(5) }}, {{ Number(supplier.longitude).toFixed(5) }}
            </span>
            <span v-else-if="supplier.address" class="text-truncate" style="max-width: 280px;">
              {{ supplier.address }}
            </span>
          </div>
          <div class="d-flex align-items-center gap-2">
            <button
              type="button"
              class="btn btn-sm btn-soft-primary border border-primary-subtle d-inline-flex align-items-center gap-1"
              @click="$emit('edit', supplier)"
            >
              <Icon icon="ri:edit-2-line" />
              <span>Edit Pin</span>
            </button>
            <a
              :href="googleMapsHref"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-sm btn-primary d-inline-flex align-items-center gap-1 fw-semibold"
            >
              <Icon icon="ri:direction-line" class="fs-6" />
              <span>Directions</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { Icon } from "@iconify/vue";
import { loadGoogleMaps } from "@/utils/googleMaps.js";

const props = defineProps({
  open: { type: Boolean, default: false },
  supplier: { type: Object, default: null },
});

defineEmits(["close", "edit"]);

const mapEl = ref(null);
const loadingMap = ref(false);
const mapError = ref("");

const hasCoordinates = computed(
  () => props.supplier?.latitude != null && props.supplier?.longitude != null
);

const googleMapsHref = computed(() => {
  if (hasCoordinates.value) {
    return `https://www.google.com/maps/search/?api=1&query=${props.supplier.latitude},${props.supplier.longitude}`;
  }
  const q = encodeURIComponent(props.supplier?.address || props.supplier?.name || "");
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
});

async function renderMap() {
  if (!props.open || !props.supplier) return;
  await nextTick();
  if (!mapEl.value) return;

  loadingMap.value = true;
  mapError.value = "";

  try {
    const google = await loadGoogleMaps();

    let center = null;
    if (hasCoordinates.value) {
      center = {
        lat: Number(props.supplier.latitude),
        lng: Number(props.supplier.longitude),
      };
    } else if (props.supplier.address) {
      const geocoder = new google.maps.Geocoder();
      center = await new Promise((resolve) => {
        geocoder.geocode({ address: props.supplier.address }, (results, status) => {
          if (status === "OK" && results?.[0]?.geometry?.location) {
            const loc = results[0].geometry.location;
            resolve({ lat: loc.lat(), lng: loc.lng() });
          } else {
            resolve(null);
          }
        });
      });
    }

    if (!center) {
      mapError.value = "Exact map pin not available for this address yet.";
      return;
    }

    const map = new google.maps.Map(mapEl.value, {
      center,
      zoom: 15,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
    });

    new google.maps.Marker({
      position: center,
      map,
      title: props.supplier.name || "Supplier Location",
    });
  } catch (err) {
    console.error("Failed to load supplier map:", err);
    mapError.value = "Could not load Google Maps in this view.";
  } finally {
    loadingMap.value = false;
  }
}

watch(
  () => [props.open, props.supplier?.id],
  ([isOpen]) => {
    if (isOpen) renderMap();
  }
);
</script>
