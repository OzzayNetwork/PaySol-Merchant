<template>
    <!-- Per-staff permission overrides: Manage owner-configurable discount, product & cost access per member -->
    <div class="card flat-card mb-0">
        <!-- Context header -->
        <div class="card-body border-bottom py-3 d-flex align-items-center justify-content-between gap-2 flex-wrap">
            <div class="min-w-0">
                <h5 class="card-title mb-1">Per-Staff Permission Overrides</h5>
                <p class="text-muted font-size-13 mb-0">
                    Adjust individual rights beyond each person’s base role. Business owners always keep every permission locked ON.
                </p>
            </div>
            <div class="d-flex align-items-center gap-2 flex-wrap">
                <span class="badge bg-light text-dark border font-size-12 px-2 py-1">
                    {{ activeStaffCount }} {{ activeStaffCount === 1 ? 'person' : 'people' }}
                </span>
                <span v-if="!isOwner" class="badge bg-warning-subtle text-warning border border-warning-subtle font-size-12 d-inline-flex align-items-center gap-1 px-2 py-1">
                    <Icon icon="ri:lock-line" class="font-size-12" /> View-only (Owner edits)
                </span>
            </div>
        </div>

        <!-- Unified PaySol single-row toolbar -->
        <div class="card-body border-bottom">
            <div class="d-flex gap-2 gap-md-3 align-items-center staff-dash-toolbar">
                <button
                    type="button"
                    title="Refresh staff permissions"
                    class="btn waves-effect btn-lg btn-light position-relative p-0 avatar-sm rounded-circle flex-shrink-0"
                    @click="emit('refresh')"
                >
                    <span class="avatar-title bg-transparent text-reset">
                        <Icon icon="boxicons:refresh-ccw" class="fs-4" />
                    </span>
                </button>

                <div class="flex-grow-1" style="min-width: 0;">
                    <div class="search-box mb-0 me-0">
                        <div class="position-relative">
                            <form class="input-group bg-light rounded pb-0 flex-nowrap" @submit.prevent>
                                <div class="flex-grow-1">
                                    <input
                                        v-model="searchQuery"
                                        style="border-radius: 0px; padding-right: 35px;"
                                        type="text"
                                        class="form-control bg-light rounded flex-grow-1"
                                        placeholder="Search by staff name, phone, email or role..."
                                        spellcheck="false"
                                        aria-label="Filter staff permissions"
                                    >
                                    <i class="bx bx-search-alt search-icon fs-4"></i>
                                    <i
                                        v-if="searchQuery !== ''"
                                        title="Clear search"
                                        style="right: 15px; left: unset;"
                                        class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                        @click="searchQuery = ''"
                                    ></i>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                <!-- Mobile filter menu (< lg) -->
                <div class="position-relative d-flex d-lg-none">
                    <button
                        type="button"
                        title="Filter staff"
                        class="btn btn-light waves-effect position-relative p-0 avatar-sm rounded-circle"
                        data-bs-toggle="dropdown"
                        data-bs-auto-close="outside"
                        aria-expanded="false"
                    >
                        <span class="avatar-title bg-transparent text-reset"><i class="mdi mdi-filter-variant fs-4"></i></span>
                        <span v-if="roleFilter || overridesOnly" class="filter-dot"></span>
                    </button>
                    <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 220px;">
                        <h6 class="dropdown-header">System role</h6>
                        <a
                            href="javascript:void(0);"
                            class="dropdown-item"
                            :class="{ active: roleFilter === '' }"
                            @click="roleFilter = ''"
                        >All roles</a>
                        <a
                            v-for="r in ROLE_OPTIONS"
                            :key="`m-ro-${r.value}`"
                            href="javascript:void(0);"
                            class="dropdown-item"
                            :class="{ active: roleFilter === r.value }"
                            @click="roleFilter = r.value"
                        >{{ r.label }}</a>
                        <div class="dropdown-divider"></div>
                        <h6 class="dropdown-header">Access filter</h6>
                        <a
                            href="javascript:void(0);"
                            class="dropdown-item"
                            :class="{ active: !overridesOnly }"
                            @click="overridesOnly = false"
                        >All active staff</a>
                        <a
                            href="javascript:void(0);"
                            class="dropdown-item"
                            :class="{ active: overridesOnly }"
                            @click="overridesOnly = true"
                        >Has custom rights</a>
                    </div>
                </div>

                <!-- Desktop: System role filter -->
                <div class="dropdown position-relative d-none d-lg-flex">
                    <button
                        type="button"
                        class="d-flex align-items-center fw-bold btn waves-effect gap-2"
                        :class="roleFilter ? 'btn-soft-primary' : 'btn-light'"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                        <Icon icon="ri:shield-user-line" class="fs-5" />
                        <span>{{ activeRoleLabel }}</span>
                        <i class="mdi mdi-chevron-down fs-5"></i>
                    </button>
                    <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 190px;">
                        <a
                            href="javascript:void(0);"
                            class="dropdown-item rounded py-2"
                            :class="{ active: roleFilter === '' }"
                            @click="roleFilter = ''"
                        >All roles</a>
                        <a
                            v-for="r in ROLE_OPTIONS"
                            :key="`d-ro-${r.value}`"
                            href="javascript:void(0);"
                            class="dropdown-item rounded py-2"
                            :class="{ active: roleFilter === r.value }"
                            @click="roleFilter = r.value"
                        >{{ r.label }}</a>
                    </div>
                </div>

                <!-- Desktop: Overrides quick filter -->
                <button
                    type="button"
                    class="d-none d-lg-inline-flex align-items-center fw-bold btn waves-effect gap-2"
                    :class="overridesOnly ? 'btn-soft-primary border border-primary-subtle' : 'btn-light'"
                    @click="overridesOnly = !overridesOnly"
                >
                    <Icon :icon="overridesOnly ? 'ri:toggle-fill' : 'ri:toggle-line'" class="fs-5" />
                    <span>Extra rights only</span>
                </button>
            </div>

            <!-- Active filter chips -->
            <div v-if="filterChips.length" class="d-flex align-items-center flex-wrap gap-2 mt-2">
                <span class="text-muted font-size-12">Filters:</span>
                <span
                    v-for="c in filterChips"
                    :key="c.key"
                    class="badge bg-light text-dark border d-inline-flex align-items-center gap-1 px-2 py-1 font-size-12"
                >
                    <span>{{ c.label }}</span>
                    <button
                        type="button"
                        class="btn btn-link p-0 border-0 text-muted lh-1"
                        :aria-label="`Clear ${c.label}`"
                        @click="c.clear()"
                    >
                        <Icon icon="ri:close-line" class="font-size-13" />
                    </button>
                </span>
                <button
                    v-if="filterChips.length > 1"
                    type="button"
                    class="btn btn-link btn-sm p-0 font-size-12"
                    @click="clearFilters"
                >Clear all</button>
            </div>
        </div>

        <!-- Desktop table -->
        <div class="table-responsive d-none d-md-block">
            <table class="table verticle-middle mb-0 doc-table">
                <thead class="table-light text-nowrap">
                    <tr>
                        <th>Staff Member</th>
                        <th>Role</th>
                        <th v-for="col in OVERRIDE_COLUMNS" :key="col.key" class="text-center">
                            <span class="d-inline-flex align-items-center justify-content-center gap-1">
                                <span>{{ col.label }}</span>
                                <FieldHelpTip :title="col.label" :text="col.help" />
                            </span>
                        </th>
                    </tr>
                </thead>
                <tbody v-if="loading">
                    <tr v-for="i in 5" :key="`ov-sk-${i}`">
                        <td><SkeletonLoader type="text" width="160px" height="12px" /></td>
                        <td><SkeletonLoader type="text" width="70px" height="12px" /></td>
                        <td v-for="j in 4" :key="`ov-skc-${j}`" class="text-center">
                            <SkeletonLoader type="text" width="38px" height="20px" />
                        </td>
                    </tr>
                </tbody>
                <tbody v-else-if="filteredMembers.length">
                    <tr v-for="person in filteredMembers" :key="person.id">
                        <td>
                            <div class="d-flex align-items-center gap-2">
                                <span class="avatar-xs flex-shrink-0">
                                    <img
                                        v-if="person.profile_photo_url"
                                        :src="person.profile_photo_url"
                                        :alt="person.name"
                                        class="rounded-circle object-fit-cover w-100 h-100"
                                    />
                                    <span
                                        v-else
                                        class="avatar-title rounded-circle font-size-12 fw-semibold"
                                        :class="ROLE_META[person.role]?.tint || 'bg-light text-muted'"
                                    >{{ initialsOf(person.name) }}</span>
                                </span>
                                <div class="min-w-0">
                                    <router-link :to="`/staff/${person.encrypted_id || person.id}`" class="fw-semibold text-dark text-decoration-none d-block text-truncate">
                                        {{ person.name }}
                                    </router-link>
                                    <small class="text-muted d-block text-truncate">{{ person.phone || person.email || '—' }}</small>
                                </div>
                            </div>
                        </td>
                        <td>
                            <div class="d-flex align-items-center gap-1 flex-wrap">
                                <span class="badge font-size-11" :class="ROLE_META[person.role]?.tint || 'bg-light text-dark'">
                                    {{ person.role_label || roleLabel(person.role) }}
                                </span>
                                <span v-if="person.role === 'owner'" class="text-muted font-size-11 d-inline-flex align-items-center gap-1" title="Business owners always keep all permissions">
                                    <Icon icon="ri:lock-line" class="font-size-11" /> Always on
                                </span>
                            </div>
                        </td>
                        <td v-for="col in OVERRIDE_COLUMNS" :key="`${person.id}-${col.key}`" class="text-center">
                            <div class="d-inline-flex align-items-center justify-content-center gap-1">
                                <div class="form-check form-switch form-switch-md ps-switch ps-switch-solo mb-0" dir="ltr">
                                    <input
                                        class="form-check-input"
                                        type="checkbox"
                                        :checked="!!person[col.key]"
                                        :disabled="!isOwner || person.role === 'owner' || isSaving(person.id, col.key)"
                                        :aria-label="`${col.label} for ${person.name}`"
                                        :title="person.role === 'owner' ? 'Owners always have this permission' : (isOwner ? `Toggle ${col.label.toLowerCase()}` : 'Owner only')"
                                        @change="onToggle(person, col.key, $event)"
                                    />
                                </div>
                                <span
                                    v-if="isSaving(person.id, col.key)"
                                    class="spinner-border spinner-border-sm text-primary"
                                    style="width: 0.75rem; height: 0.75rem;"
                                    aria-hidden="true"
                                ></span>
                            </div>
                        </td>
                    </tr>
                </tbody>
                <tbody v-else>
                    <tr>
                        <td colspan="6" class="text-center py-4 text-muted">
                            No matching staff logins found.
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- Mobile cards (375px safe) -->
        <div class="d-md-none">
            <template v-if="loading">
                <div v-for="i in 3" :key="`ovm-sk-${i}`" class="p-3 border-bottom">
                    <SkeletonLoader type="text" :lines="2" height="12px" />
                </div>
            </template>
            <div v-else-if="!filteredMembers.length" class="p-4 text-center text-muted">
                No matching staff logins found.
            </div>
            <div v-else v-for="person in filteredMembers" :key="`ovm-${person.id}`" class="p-3 border-bottom">
                <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                    <div class="min-w-0">
                        <router-link :to="`/staff/${person.encrypted_id || person.id}`" class="fw-semibold text-dark text-decoration-none d-block text-truncate">
                            {{ person.name }}
                        </router-link>
                        <small class="text-muted">{{ person.phone || person.email || '—' }}</small>
                    </div>
                    <div class="d-flex flex-column align-items-end gap-1 flex-shrink-0">
                        <span class="badge font-size-11" :class="ROLE_META[person.role]?.tint || 'bg-light text-dark'">
                            {{ person.role_label || roleLabel(person.role) }}
                        </span>
                        <span v-if="person.role === 'owner'" class="text-muted font-size-11">Always on</span>
                    </div>
                </div>
                <div class="d-flex flex-column gap-2 pt-1">
                    <div
                        v-for="col in OVERRIDE_COLUMNS"
                        :key="`ovm-${person.id}-${col.key}`"
                        class="d-flex align-items-center justify-content-between"
                    >
                        <span class="font-size-13 text-dark">{{ col.label }}</span>
                        <div class="form-check form-switch form-switch-md ps-switch ps-switch-solo mb-0" dir="ltr">
                            <input
                                class="form-check-input"
                                type="checkbox"
                                :checked="!!person[col.key]"
                                :disabled="!isOwner || person.role === 'owner' || isSaving(person.id, col.key)"
                                :aria-label="`${col.label} for ${person.name}`"
                                @change="onToggle(person, col.key, $event)"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { Icon } from '@iconify/vue'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import FieldHelpTip from '@/components/Guidance/FieldHelpTip.vue'

// Helpers
import { ROLE_META, roleLabel, initialsOf } from '../helpers/staffMeta'
import { OVERRIDE_COLUMNS } from '../helpers/rolePermissions'

const ROLE_OPTIONS = [
    { value: 'owner', label: 'Owner' },
    { value: 'manager', label: 'Manager' },
    { value: 'cashier', label: 'Cashier' },
    { value: 'waiter', label: 'Waiter' },
]

const props = defineProps({
    members: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    isOwner: { type: Boolean, default: false },
    initialRole: { type: String, default: '' },
    savingKey: { type: String, default: '' },
})

const emit = defineEmits(['toggle-permission', 'refresh'])

const searchQuery = ref('')
const roleFilter = ref(props.initialRole || '')
const overridesOnly = ref(false)

watch(() => props.initialRole, (val) => {
    if (val !== undefined && val !== null) roleFilter.value = val
})

const activeStaffCount = computed(() =>
    props.members.filter((m) => m.membership_status !== 'suspended').length
)

const activeRoleLabel = computed(() => {
    if (!roleFilter.value) return 'All roles'
    return ROLE_OPTIONS.find((r) => r.value === roleFilter.value)?.label || 'Role'
})

const filterChips = computed(() => {
    const out = []
    if (roleFilter.value) {
        out.push({ key: 'role', label: `Role: ${activeRoleLabel.value}`, clear: () => { roleFilter.value = '' } })
    }
    if (overridesOnly.value) {
        out.push({ key: 'ov', label: 'Extra rights only', clear: () => { overridesOnly.value = false } })
    }
    if (searchQuery.value.trim()) {
        out.push({ key: 'q', label: `"${searchQuery.value.trim()}"`, clear: () => { searchQuery.value = '' } })
    }
    return out
})

function hasAnyExtraRight(m) {
    if (m.role === 'owner') return false
    if (m.role === 'manager') {
        return !!(m.can_give_discounts || m.can_approve_discounts || !m.can_manage_products || !m.can_see_costs)
    }
    return !!(m.can_give_discounts || m.can_approve_discounts || m.can_manage_products || m.can_see_costs)
}

const filteredMembers = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    return props.members.filter((m) => {
        if (m.membership_status === 'suspended') return false
        if (roleFilter.value && m.role !== roleFilter.value) return false
        if (overridesOnly.value && !hasAnyExtraRight(m)) return false
        if (!q) return true
        return `${m.name || ''} ${m.phone || ''} ${m.email || ''} ${m.role_label || ''}`.toLowerCase().includes(q)
    })
})

function clearFilters() {
    searchQuery.value = ''
    roleFilter.value = ''
    overridesOnly.value = false
}

function isSaving(memberId, key) {
    return props.savingKey === `${memberId}:${key}`
}

function onToggle(person, key, event) {
    const nextVal = !!event.target.checked
    emit('toggle-permission', {
        person,
        key,
        value: nextVal,
        revert: () => {
            event.target.checked = !nextVal
        },
    })
}
</script>
