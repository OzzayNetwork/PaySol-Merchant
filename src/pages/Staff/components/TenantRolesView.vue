<template>
    <!-- Role View: business roles down the left, chosen role capabilities on the right (mirrors Admin Role View) -->
    <div class="row g-3">
        <!-- ===== Role list ===== -->
        <div class="col-xl-4 col-lg-5">
            <div class="card flat-card mb-0 h-100">
                <div class="card-header border-bottom d-flex align-items-center gap-3 bg-white">
                    <h5 class="card-title mb-0 flex-grow-1">Roles</h5>
                    <span class="text-muted font-size-13">{{ roles.length }}</span>
                    <button
                        type="button"
                        title="Refresh roles and permissions"
                        class="btn waves-effect btn-light position-relative p-0 avatar-sm rounded-circle"
                        @click="emit('refresh')"
                    >
                        <span class="avatar-title bg-transparent text-reset">
                            <Icon icon="boxicons:refresh-ccw" class="fs-4" />
                        </span>
                    </button>
                </div>

                <!-- Skeleton while loading -->
                <div v-if="loading" class="p-3 d-flex flex-column gap-3">
                    <div v-for="i in 4" :key="`rl-sk-${i}`" class="d-flex align-items-center gap-2">
                        <SkeletonLoader width="38px" height="38px" />
                        <SkeletonLoader type="text" :lines="2" height="10px" width="160px" />
                    </div>
                </div>

                <div v-else class="list-group list-group-flush" role="listbox" aria-label="Business roles">
                    <button
                        v-for="role in roles"
                        :key="role.name"
                        type="button"
                        role="option"
                        :aria-selected="role.name === selected?.name"
                        class="list-group-item list-group-item-action d-flex align-items-center gap-3 py-3 role-item"
                        :class="{ 'is-selected': role.name === selected?.name }"
                        @click="emit('select', role.name)"
                    >
                        <div class="avatar-sm flex-shrink-0">
                            <span
                                class="avatar-title rounded fw-bold"
                                :class="role.name === selected?.name ? 'bg-primary text-white' : (ROLE_META[role.name]?.tint || 'bg-light text-muted')"
                            >
                                {{ roleInitials(role) }}
                            </span>
                        </div>
                        <div class="flex-grow-1 min-w-0 text-start">
                            <span
                                class="d-block fw-bold text-truncate"
                                :class="role.name === selected?.name ? 'text-primary' : 'text-dark'"
                            >
                                {{ role.display_name }}
                            </span>
                            <span class="text-muted font-size-12">
                                {{ memberText(role) }} · {{ grantedCount(role, permissions) }} of {{ permissions.length }} permissions
                            </span>
                        </div>
                        <Icon icon="ri:arrow-right-s-line" class="fs-4 text-muted flex-shrink-0" />
                    </button>
                </div>

                <div class="card-body border-top mt-auto">
                    <p class="text-muted mb-0 font-size-12">
                        Base roles are fixed by PaySol. Owners can grant extra discount, product, or cost rights per staff member in
                        <button
                            type="button"
                            class="btn btn-link btn-sm p-0 align-baseline text-decoration-underline font-size-12"
                            @click="emit('open-overrides')"
                        >Staff Access</button>.
                    </p>
                </div>
            </div>
        </div>

        <!-- ===== Chosen role ===== -->
        <div class="col-xl-8 col-lg-7">
            <div class="card flat-card mb-0 h-100">
                <!-- Empty: nothing loaded -->
                <div v-if="!loading && !selected" class="card-body text-center p-5">
                    <Icon icon="ri:shield-user-line" class="text-black opacity-25" style="font-size: 96px;" />
                    <h4 class="fw-bold text-dark mt-2 mb-2">No roles to show</h4>
                    <p class="text-muted mb-0">Refresh to load business roles and permissions.</p>
                </div>

                <template v-else>
                    <!-- Header -->
                    <div class="card-body border-bottom d-flex align-items-start gap-3 flex-wrap">
                        <div class="avatar-md flex-shrink-0">
                            <span
                                class="avatar-title rounded fs-4 fw-bold"
                                :class="!loading && ROLE_META[selected?.name]?.tint ? ROLE_META[selected.name].tint : 'bg-primary-subtle text-primary'"
                            >
                                {{ loading ? '' : roleInitials(selected) }}
                            </span>
                        </div>
                        <div class="flex-grow-1 min-w-0">
                            <template v-if="loading">
                                <SkeletonLoader type="text" :lines="2" height="12px" width="220px" />
                            </template>
                            <template v-else>
                                <div class="d-flex align-items-center gap-2 flex-wrap mb-1">
                                    <h4 class="mb-0 font-size-18 fw-bold text-dark">{{ selected.display_name }}</h4>
                                    <span v-if="selected.is_system" class="badge bg-light text-dark border d-inline-flex align-items-center gap-1">
                                        <Icon icon="ri:lock-line" class="font-size-12" /> System role
                                    </span>
                                    <span v-if="selected.sign_in_method" class="badge bg-primary-subtle text-primary d-inline-flex align-items-center gap-1">
                                        <Icon :icon="selected.name === 'cashier' || selected.name === 'waiter' ? 'ri:key-2-line' : 'ri:shield-check-line'" class="font-size-12" />
                                        {{ selected.sign_in_method }}
                                    </span>
                                    <span v-if="selected.branch_access" class="badge bg-light text-muted border d-inline-flex align-items-center gap-1">
                                        <Icon icon="ri:store-2-line" class="font-size-12" /> {{ selected.branch_access }}
                                    </span>
                                </div>
                                <p class="text-muted mb-1 font-size-13">{{ selected.description || '—' }}</p>
                                <code class="font-size-12 text-muted">{{ selected.name }}</code>
                            </template>
                        </div>

                        <div v-if="!loading" class="d-flex align-items-center gap-2 flex-wrap">
                            <button
                                type="button"
                                class="btn btn-white btn-sm d-inline-flex align-items-center gap-2"
                                @click="emit('show-staff', selected.name)"
                            >
                                <Icon icon="ri:team-line" class="fs-5" />
                                <span>View staff ({{ selected.members_count ?? 0 }})</span>
                            </button>
                        </div>
                    </div>

                    <div class="card-body">
                        <!-- Summary strip -->
                        <div class="row g-3 mb-3">
                            <div v-for="card in summaryCards" :key="card.key" class="col-sm-4">
                                <div class="border rounded p-3 h-100">
                                    <p class="text-muted mb-1 font-size-12">{{ card.label }}</p>
                                    <h4 class="mb-1 fw-bold">
                                        {{ loading ? '—' : card.value }}
                                        <small class="text-muted fw-normal font-size-13">{{ card.hint }}</small>
                                    </h4>
                                    <div v-if="card.key === 'granted'" class="progress progress-sm mb-0" style="height: 4px;">
                                        <div class="progress-bar" :style="{ width: card.pct }"></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Role explanation banner -->
                        <div v-if="!loading && isOwner" class="alert alert-primary py-2 mb-3 d-flex align-items-center gap-2 font-size-13" role="note">
                            <Icon icon="ri:vip-crown-2-line" class="fs-5 flex-shrink-0" />
                            <span>Business owners pass every permission check automatically, so every capability is always enabled.</span>
                        </div>
                        <div v-else-if="!loading" class="alert alert-light border py-2 mb-3 d-flex align-items-center justify-content-between gap-2 flex-wrap font-size-13" role="note">
                            <span class="d-flex align-items-center gap-2 text-muted">
                                <Icon icon="ri:lock-line" class="flex-shrink-0" />
                                <span>Default capabilities for {{ selected.display_name }}. Toggle per-person discount, product, or cost rights under Staff Access.</span>
                            </span>
                            <button
                                v-if="selected.configurable_permissions?.length"
                                type="button"
                                class="btn btn-sm btn-soft-primary border border-primary-subtle py-0 px-2 font-size-12"
                                @click="emit('open-overrides', selected.name)"
                            >
                                Manage per-staff overrides
                            </button>
                        </div>

                        <!-- Permissions grouped by section, two columns on wide screens -->
                        <div class="permission-columns">
                            <div v-for="section in sections" :key="section.key" class="border rounded overflow-hidden mb-3 permission-section">
                                <div class="bg-light px-3 py-2 d-flex align-items-center justify-content-between">
                                    <span class="text-uppercase fw-semibold font-size-12 text-dark">{{ section.label }}</span>
                                    <span class="text-muted font-size-12">
                                        {{ loading ? '—' : grantedCount(selected, section.permissions) }} / {{ section.permissions.length }}
                                    </span>
                                </div>
                                <div
                                    v-for="p in section.permissions"
                                    :key="p.name"
                                    class="d-flex align-items-center gap-3 px-3 py-2 border-top"
                                >
                                    <div class="flex-grow-1 min-w-0">
                                        <span class="d-flex align-items-center gap-2 flex-wrap fw-medium text-dark font-size-13">
                                            {{ p.display_name }}
                                            <span
                                                v-if="roleConfigurable(selected, p.name)"
                                                class="badge bg-info-subtle text-info font-size-11"
                                            >
                                                By staff ({{ overrideCountLabel(selected, p) }})
                                            </span>
                                            <span
                                                v-else-if="PERMISSION_NOTES[p.name] || p.note"
                                                class="badge bg-warning-subtle text-warning font-size-11"
                                            >
                                                {{ PERMISSION_NOTES[p.name] || p.note }}
                                            </span>
                                        </span>
                                        <span class="d-block text-muted font-size-12">{{ p.description }}</span>
                                    </div>
                                    <div
                                        class="form-check form-switch form-switch-md ps-switch ps-switch-solo ps-switch-readonly mb-0 flex-shrink-0"
                                        dir="ltr"
                                        :title="switchTitle(p)"
                                    >
                                        <input
                                            class="form-check-input"
                                            type="checkbox"
                                            disabled
                                            :checked="!loading && roleHas(selected, p.name)"
                                            :aria-label="p.display_name"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </template>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue'
import { Icon } from '@iconify/vue'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'

// Helpers
import { ROLE_META } from '../helpers/staffMeta'
import {
    groupPermissions,
    roleHas,
    roleConfigurable,
    grantedCount,
    roleInitials,
    overrideCountLabel,
    PERMISSION_NOTES,
    OWNER_ROLE,
} from '../helpers/rolePermissions'

const props = defineProps({
    roles: { type: Array, default: () => [] },
    permissions: { type: Array, default: () => [] },
    selectedName: { type: String, default: null },
    loading: { type: Boolean, default: false },
})

const emit = defineEmits(['select', 'show-staff', 'open-overrides', 'refresh'])

const selected = computed(() =>
    props.roles.find((r) => r.name === props.selectedName) || props.roles[0] || null
)
const isOwner = computed(() => selected.value?.name === OWNER_ROLE)

const sections = computed(() => groupPermissions(props.permissions))

const summaryCards = computed(() => {
    const total = props.permissions.length
    const granted = selected.value ? grantedCount(selected.value, props.permissions) : 0
    const reached = selected.value
        ? sections.value.filter((s) => grantedCount(selected.value, s.permissions) > 0).length
        : 0

    return [
        { key: 'members', label: 'Members', value: selected.value?.members_count ?? 0, hint: 'team logins' },
        {
            key: 'granted',
            label: 'Permissions',
            value: granted,
            hint: `of ${total}`,
            pct: total ? `${Math.round((granted / total) * 100)}%` : '0%',
        },
        { key: 'sections', label: 'Areas reached', value: reached, hint: `of ${sections.value.length}` },
    ]
})

function memberText(role) {
    const n = role.members_count ?? 0
    return `${n} ${n === 1 ? 'member' : 'members'}`
}

function switchTitle(perm) {
    if (roleHas(selected.value, perm.name)) return 'Granted by default'
    if (roleConfigurable(selected.value, perm.name)) return 'Not granted by default; Owner can enable per staff member'
    return 'Not granted'
}
</script>

<style scoped>
.role-item {
    border-left: 3px solid transparent;
}
.role-item.is-selected {
    border-left-color: #2164f3;
    background: rgba(33, 100, 243, 0.06);
}

@media (min-width: 1400px) {
    .permission-columns {
        columns: 2;
        column-gap: 1rem;
    }
}
.permission-section {
    break-inside: avoid;
}

.form-check-input:disabled {
    opacity: 1;
}
</style>
