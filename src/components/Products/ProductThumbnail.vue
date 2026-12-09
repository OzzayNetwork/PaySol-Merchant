<!--
  ProductThumbnail (7 Dec 2026)

  Renders a product photo when available (with automatic broken-image fallback)
  or a service-aware placeholder tile / goods fallback icon across Counter POS
  (cart rows, grid cards, list rows) and service modals.
-->
<template>
    <div
        class="product-thumb-frame d-flex align-items-center justify-content-center overflow-hidden"
        :class="[
            `is-${size}`,
            placeholder.isService && !showImage ? 'is-service' : 'is-default',
        ]"
        :style="frameStyle"
    >
        <img
            v-if="showImage"
            :src="resolvedSrc"
            :alt="resolvedAlt"
            class="product-thumb-img"
            :class="{ 'is-grid': size === 'lg' }"
            @error="imgFailed = true"
        />
        <template v-else-if="placeholder.isService">
            <Icon
                :icon="placeholder.icon"
                :class="size === 'lg' ? 'service-grid-icon' : 'service-tile-icon'"
                :style="iconStyle"
            />
        </template>
        <img
            v-else
            :src="emptyImage"
            :alt="resolvedAlt"
            class="product-thumb-fallback"
            :class="`is-${size}`"
        />
    </div>
</template>

<script setup>
// Vue
import { computed, ref, watch } from 'vue'

// Components & Assets
import { Icon } from '@iconify/vue'
import emptyImage from '@/assets/images/icons/packaging.svg'

// Utils
import { getProductPlaceholder } from '@/pages/Products/helpers/productMeta'

const props = defineProps({
    product: { type: Object, default: null },
    src: { type: String, default: '' },
    alt: { type: String, default: '' },
    // 'xs' (36x36 list) | 'sm' (38x38 modal) | 'md' (50x50 cart) | 'lg' (160px grid banner)
    size: {
        type: String,
        default: 'md',
        validator: (val) => ['xs', 'sm', 'md', 'lg'].includes(val),
    },
})

const imgFailed = ref(false)
const resolvedSrc = computed(() => props.src || props.product?.image_url || props.product?.image || '')

watch(resolvedSrc, () => {
    imgFailed.value = false
})

const showImage = computed(() => Boolean(resolvedSrc.value) && !imgFailed.value)
const placeholder = computed(() => getProductPlaceholder(props.product))
const resolvedAlt = computed(() => props.alt || props.product?.name || placeholder.value.label || 'Item')

const iconStyle = computed(() => ({
    color: placeholder.value.color,
}))

const frameStyle = computed(() => {
    if (showImage.value || !placeholder.value.isService) return undefined
    if (props.size === 'lg') {
        return { backgroundColor: '#ffffff' }
    }
    return {
        backgroundColor: placeholder.value.bg,
    }
})
</script>

<style scoped>
.product-thumb-frame {
    border-radius: 8px;
    background-color: #f8f9fa;
    flex-shrink: 0;
}

.product-thumb-frame.is-xs {
    width: 36px;
    height: 36px;
}

.product-thumb-frame.is-sm {
    width: 38px;
    height: 38px;
}

.product-thumb-frame.is-md {
    width: 50px;
    height: 50px;
    min-width: 50px;
    max-width: 50px;
}

.product-thumb-frame.is-lg {
    width: 100%;
    height: 160px;
    border-radius: 6px;
    background-color: #ffffff;
}

.product-thumb-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.product-thumb-img.is-grid {
    max-height: 150px;
    object-fit: contain;
}

.product-thumb-frame.is-xs .product-thumb-img,
.product-thumb-frame.is-sm .product-thumb-img {
    object-fit: contain;
    padding: 2px;
}

.product-thumb-fallback {
    object-fit: contain;
}

.product-thumb-fallback.is-xs {
    max-height: 28px;
    max-width: 28px;
}

.product-thumb-fallback.is-sm {
    max-height: 30px;
    max-width: 30px;
}

.product-thumb-fallback.is-md {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.product-thumb-fallback.is-lg {
    width: 100%;
    max-height: 120px;
    opacity: 0.6;
}

.service-tile-icon {
    font-size: 1.25rem;
    line-height: 1;
}

.product-thumb-frame.is-xs .service-tile-icon,
.product-thumb-frame.is-sm .service-tile-icon {
    font-size: 1.1rem;
}

.service-grid-icon {
    font-size: 3.75rem;
    line-height: 1;
    opacity: 0.72;
}
</style>
