<template>
    <div class="card flat-card staff-side-sticky staff-left-sticky mb-3 mb-lg-0">
        <!-- Banner -->
        <div class="staff-profile-banner position-relative">
            <img
                class="card-img-top img-fluid position-absolute"
                style="bottom: -100%;"
                src="@/assets/images/modern-bg/waves.png"
                alt=""
            />
        </div>

        <!-- Compact Header Skeleton: avatar, name, role/branch, status badge -->
        <div v-if="loading && !name" class="card-body text-center pt-0 pb-3 px-3 d-flex flex-column align-items-center">
            <div class="staff-profile-avatar-wrap bg-white rounded-circle p-1 mb-2">
                <SkeletonLoader width="100%" height="100%" custom-radius="50%" />
            </div>
            <SkeletonLoader width="136px" height="16px" custom-radius="6px" class="mb-2" />
            <SkeletonLoader width="164px" height="11px" custom-radius="4px" class="mb-2" />
            <SkeletonLoader width="76px" height="22px" custom-radius="999px" />
        </div>

        <div v-else class="card-body text-center pt-0 pb-3 px-3 d-flex flex-column align-items-center">
            <div class="staff-profile-avatar-wrap bg-white rounded-circle position-relative mb-2">
                <img
                    v-if="photoUrl"
                    :src="photoUrl"
                    :alt="name"
                    class="img-thumbnail rounded-circle object-fit-cover w-100 h-100"
                />
                <div
                    v-else
                    class="img-thumbnail rounded-circle d-flex align-items-center justify-content-center border-4 w-100 h-100 fw-semibold"
                    :class="tintClass"
                    style="font-size: 24px;"
                >
                    {{ initialsOf(name || '') }}
                </div>

                <label
                    v-if="canUploadPhoto"
                    :for="uploadInputId"
                    class="btn btn-sm btn-primary rounded-circle position-absolute bottom-0 end-0 d-flex align-items-center justify-content-center mb-0 cursor-pointer"
                    :class="{ disabled: uploadingPhoto }"
                    style="width: 26px; height: 26px; padding: 0; border: 2px solid #fff;"
                    title="Change &amp; crop profile photo"
                >
                    <span v-if="uploadingPhoto" class="spinner-border spinner-border-sm" style="width: 11px; height: 11px;"></span>
                    <i v-else class="bx bx-camera font-size-12"></i>
                </label>

                <span
                    v-if="isOnline"
                    class="online-indicator"
                    :title="onlineTitle || 'Online now'"
                ></span>

                <ImageUploader
                    v-if="canUploadPhoto"
                    :inputId="uploadInputId"
                    :aspect-ratio="1"
                    @image-selected="(dataUrl) => emit('photo-selected', dataUrl)"
                />
            </div>

            <h5 class="font-size-17 fw-bold text-black mb-1 text-capitalize text-truncate mw-100">
                {{ name || fallbackName }}
                <small v-if="isSelf" class="text-muted fw-normal">(you)</small>
            </h5>

            <p v-if="subtitle" class="text-muted font-size-13 mb-2 text-truncate mw-100">
                {{ subtitle }}
            </p>

            <span
                v-if="statusLabel"
                class="badge rounded-pill font-size-12 px-3 py-1"
                :class="statusBadgeClass"
            >
                {{ statusLabel }}
            </span>
        </div>

        <!-- Google Account-style Left Navigation Links -->
        <nav
            v-if="loading && !name"
            class="staff-side-nav border-top"
            aria-label="Loading profile navigation"
        >
            <div
                v-for="(w, i) in ['54%', '78%', '84%', '82%', '74%', '64%', '72%', '68%', '70%']"
                :key="i"
                class="staff-side-link"
                style="cursor: default;"
            >
                <SkeletonLoader width="18px" height="18px" custom-radius="50%" class="flex-shrink-0" />
                <SkeletonLoader :width="w" height="12px" custom-radius="4px" />
            </div>
        </nav>

        <nav
            v-else-if="navItems.length"
            class="staff-side-nav border-top"
            role="tablist"
            aria-label="Staff profile sections"
        >
            <button
                v-for="item in navItems"
                :key="item.key"
                type="button"
                role="tab"
                class="staff-side-link"
                :class="{ 'is-active': activeKey === item.key }"
                :aria-selected="activeKey === item.key"
                @click="emit('select', item.key)"
            >
                <Icon
                    :icon="activeKey === item.key ? (item.iconFilled || item.iconOutline) : item.iconOutline"
                    class="fs-5 flex-shrink-0"
                />
                <span class="flex-grow-1 text-truncate">{{ item.label }}</span>
                <span
                    v-if="item.badge !== undefined && item.badge !== null && item.badge !== ''"
                    class="badge rounded-pill font-size-12 px-2"
                    :class="activeKey === item.key ? 'bg-primary text-white' : 'bg-light text-muted'"
                >
                    {{ item.badge }}
                </span>
            </button>
        </nav>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// StaffLeftNavCard — Google Account-style compact left header
// (avatar, name, subtitle, status pill) + vertical section links.
// Keeps bulky contact cards, metrics, and actions out of the rail.
// ---------------------------------------------------------------
import { Icon } from '@iconify/vue'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import ImageUploader from '@/components/ImageUploader.vue'
import { initialsOf } from '../helpers/staffMeta'

defineProps({
    name: { type: String, default: '' },
    fallbackName: { type: String, default: 'Team member' },
    subtitle: { type: String, default: '' },
    photoUrl: { type: String, default: null },
    tintClass: { type: String, default: 'bg-secondary bg-soft text-dark' },
    statusLabel: { type: String, default: '' },
    statusBadgeClass: { type: String, default: 'bg-success-subtle text-success' },
    isOnline: { type: Boolean, default: false },
    onlineTitle: { type: String, default: '' },
    isSelf: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
    canUploadPhoto: { type: Boolean, default: false },
    uploadingPhoto: { type: Boolean, default: false },
    uploadInputId: { type: String, default: 'staffRailPhotoUpload' },
    navItems: { type: Array, default: () => [] },
    activeKey: { type: String, default: '' },
})

const emit = defineEmits(['select', 'photo-selected'])
</script>
