<template>
  <!-- Mirrors CustomerPicker's search dropdown (same container, rows, states) -->
  <div
    class="w-100 rounded bg-white border shadow-sm position-absolute start-0 mt-1"
    style="z-index: 1060; max-height: 300px; overflow-y: auto;"
  >
    <div class="p-2">
      <ul class="list-group list-group-flush mb-0">
        <!-- Lead action: keep what was typed as a custom line (like "Register New Customer") -->
        <li
          v-if="query.trim()"
          class="list-group-item list-group-item-action cursor-pointer p-2 rounded mb-1"
          @mousedown.prevent="$emit('custom')"
        >
          <div class="d-flex justify-content-between align-items-center">
            <div class="d-flex align-items-center gap-2 min-w-0">
              <span class="bg-primary-subtle text-primary btn-sm p-1 px-2 rounded flex-shrink-0">
                <i class="mdi mdi-plus fs-5"></i>
              </span>
              <span class="fw-bold font-size-13 text-primary text-truncate">Use “{{ query.trim() }}” as a custom line</span>
            </div>
            <i class="bx bx-chevron-right fs-5 text-muted"></i>
          </div>
        </li>

        <!-- Skeleton loading -->
        <li v-if="loading" class="list-group-item border-0 py-2">
          <div v-for="n in 3" :key="`item-sk-${n}`" class="d-flex align-items-center gap-2 mb-2">
            <SkeletonLoader type="rectangle" width="36px" height="36px" custom-radius="8px" />
            <div class="flex-grow-1">
              <SkeletonLoader type="text" :lines="1" height="12px" width="60%" />
              <SkeletonLoader type="text" :lines="1" height="10px" width="40%" class="mt-1" />
            </div>
          </div>
        </li>

        <!-- Empty -->
        <li
          v-else-if="!results.length && query.trim()"
          class="list-group-item text-center text-muted py-3 border-0 font-size-13"
        >
          No products found for "<strong>{{ query.trim() }}</strong>"
        </li>
        <li
          v-else-if="!results.length"
          class="list-group-item text-center text-muted py-3 border-0 font-size-13"
        >
          Type a product name or scan a barcode
        </li>

        <!-- Products -->
        <li
          v-for="(p, i) in results"
          v-else
          :key="p.id"
          class="list-group-item list-group-item-action border rounded cursor-pointer mb-1 p-2"
          :class="{ 'border-primary border-2 bg-primary-subtle': i === highlight }"
          @mousedown.prevent="$emit('pick', p)"
        >
          <div class="d-flex align-items-center justify-content-between gap-2">
            <div class="d-flex align-items-center gap-2 min-w-0">
              <ProductThumbnail :product="p" size="xs" />
              <div class="min-w-0">
                <p class="m-0 fw-bold text-dark font-size-13 text-truncate">{{ p.name }}</p>
                <small class="text-muted font-size-11 text-truncate d-block">
                  {{ p.size_label || p.unit || 'piece' }}{{ p.barcode ? ` · ${p.barcode}` : '' }}
                </small>
              </div>
            </div>
            <span class="fw-bold text-dark font-size-13 text-nowrap flex-shrink-0 ledger-day-num">
              {{ formatKES(p.selling_price, { decimals: 0 }) }}
            </span>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import ProductThumbnail from '@/components/Products/ProductThumbnail.vue'
import { formatKES } from '@/utils/currency'

defineProps({
  loading: { type: Boolean, default: false },
  results: { type: Array, default: () => [] },
  query: { type: String, default: '' },
  highlight: { type: Number, default: -1 },
})

defineEmits(['pick', 'custom'])
</script>
