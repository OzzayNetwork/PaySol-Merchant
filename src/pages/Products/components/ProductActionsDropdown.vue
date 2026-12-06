<template>
    <!-- Product-specific action sections delegating rendering & positioning to shared RowActionsMenu -->
    <RowActionsMenu
        :sections="sections"
        :label="`Actions for ${product.name}`"
        :trigger-variant="variant === 'details' ? 'actions-btn' : 'dots'"
        :min-width="220"
        @select="(key) => $emit('action', { key, product })"
    >
        <template v-if="variant === 'table'" #before>
            <button
                type="button"
                class="btn btn-sm btn-white border d-inline-flex align-items-center gap-1"
                title="View product details"
                @click.stop="$emit('action', { key: 'view', product })"
            >
                <Icon icon="ri:eye-line" class="font-size-14 text-primary" />
                <span>View</span>
            </button>
            <button
                v-if="canManage"
                type="button"
                class="btn btn-sm btn-white border d-inline-flex align-items-center gap-1"
                title="Edit product"
                @click.stop="$emit('action', { key: 'edit', product })"
            >
                <Icon icon="ri:edit-2-line" class="font-size-14" />
                <span class="d-none d-xxl-inline">Edit</span>
            </button>
        </template>
    </RowActionsMenu>
</template>

<script setup>
// ---------------------------------------------------------------
// ProductActionsDropdown — builds product-aware menu sections for
// Products.List.vue (desktop rows + mobile cards) and Products.Details.vue,
// delegating teleported context menu behavior to shared RowActionsMenu.
// ---------------------------------------------------------------
import { Icon } from '@iconify/vue'
import { computed } from 'vue'
import RowActionsMenu from '@/components/Data-tools/RowActionsMenu.vue'

const props = defineProps({
    product: { type: Object, required: true },
    canManage: { type: Boolean, default: false },
    variant: { type: String, default: 'table' }, // 'table' | 'mobile' | 'details'
    activeTab: { type: String, default: '' },
})

defineEmits(['action'])

const sections = computed(() => {
    const p = props.product || {}
    const isStocked = !['service', 'bundle', 'recipe'].includes(p.type)
    const isSellable = p.is_for_sale !== false
    const onDetails = props.variant === 'details'

    const explore = []
    if (!onDetails) {
        explore.push({
            key: 'view',
            label: 'View details',
            icon: 'ri:information-line',
            active: props.activeTab === 'details',
        })
    }
    explore.push(
        {
            key: 'insights',
            label: 'View insights',
            icon: 'ri:bar-chart-2-line',
            active: props.activeTab === 'insights',
        },
        {
            key: 'stock-movement',
            label: 'Stock movement',
            icon: 'ri:archive-2-line',
            active: props.activeTab === 'stock',
        },
        {
            key: 'history',
            label: 'History',
            icon: 'ri:history-line',
            active: props.activeTab === 'history',
        },
    )

    const manage = []
    if (props.canManage && !onDetails) {
        manage.push({ key: 'edit', label: 'Edit product', icon: 'ri:edit-line' })
    }
    if (props.canManage && isStocked) {
        if (!onDetails) {
            manage.push({ key: 'adjust-stock', label: 'Adjust stock', icon: 'ri:scales-3-line' })
        }
        manage.push({ key: 'receive-stock', label: 'Receive delivery', icon: 'ri:truck-line' })
    }
    if (props.canManage && isSellable) {
        manage.push({ key: 'discount-policy', label: 'Discount rules', icon: 'ri:percent-line' })
    }
    if (isSellable && p.type !== 'service') {
        manage.push({ key: 'labels', label: 'Print price label', icon: 'ri:barcode-box-line' })
    }
    if (p.family?.id && !onDetails) {
        manage.push({ key: 'family', label: 'Show family sizes', icon: 'ri:stack-line' })
    }
    if (p.barcode) {
        manage.push({ key: 'copy-barcode', label: 'Copy barcode', icon: 'ri:file-copy-line' })
    }
    if (props.canManage && onDetails) {
        manage.push({
            key: 'change-photo',
            label: p.image_url ? 'Change photo' : 'Add photo',
            icon: 'ri:camera-line',
        })
    }

    const lifecycle = []
    if (props.canManage) {
        lifecycle.push(
            p.is_active
                ? { key: 'toggle-active', label: 'Deactivate (Stop selling)', icon: 'ri:pause-circle-line', className: 'text-danger' }
                : { key: 'toggle-active', label: 'Activate (Start selling)', icon: 'ri:play-circle-line', className: 'text-success' },
        )
        lifecycle.push({
            key: 'delete',
            label: 'Delete product',
            icon: 'ri:delete-bin-line',
            className: 'text-danger',
        })
    }

    return [
        { id: 'explore', items: explore },
        ...(manage.length ? [{ id: 'manage', items: manage }] : []),
        ...(lifecycle.length ? [{ id: 'lifecycle', items: lifecycle }] : []),
    ]
})
</script>
