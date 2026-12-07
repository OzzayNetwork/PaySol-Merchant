<template>
    <!-- Matrix View: every permission (rows, grouped by section) against every business role (columns) -->
    <div class="card flat-card mb-0">
        <div class="card-body border-bottom">
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <div>
                    <h5 class="card-title mb-1">Permissions by Role</h5>
                    <p class="text-muted font-size-13 mb-0">Click a role heading to inspect it in Role View.</p>
                </div>
                <span v-if="roleSearch" class="badge bg-light text-muted border font-size-12">
                    {{ filteredRoles.length }} of {{ roles.length }} roles shown
                </span>
            </div>

            <div class="d-flex gap-2 gap-md-3 align-items-center staff-dash-toolbar">
                <button
                    type="button"
                    title="Refresh roles and permissions"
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
                            <form class="input-group bg-light rounded pb-0 flex-nowrap" role="search" @submit.prevent="roleSearch = roleSearch.trim()">
                                <div class="flex-grow-1">
                                    <input
                                        v-model="roleSearch"
                                        style="border-radius: 0px; padding-right: 35px;"
                                        type="text"
                                        class="form-control bg-light rounded flex-grow-1"
                                        placeholder="Search roles (e.g. Owner, Manager, Cashier, Waiter)..."
                                        aria-label="Search roles in the matrix"
                                    >
                                    <i class="bx bx-search-alt search-icon fs-4"></i>
                                    <i
                                        v-if="roleSearch !== ''"
                                        title="Clear role search"
                                        style="right: 15px; left: unset;"
                                        class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                        @click="roleSearch = ''"
                                    ></i>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="table-responsive matrix-scroll">
            <table class="table verticle-middle mb-0 doc-table matrix-table">
                <thead class="table-light text-nowrap">
                    <tr>
                        <th>Permission</th>
                        <th v-for="role in filteredRoles" :key="role.name" class="text-center role-col">
                            <a href="#" class="fw-bold" @click.prevent="emit('open-role', role.name)">{{ role.display_name }}</a>
                            <span class="d-block text-muted fw-normal font-size-12">
                                {{ grantedCount(role, permissions) }} / {{ permissions.length }}
                            </span>
                        </th>
                    </tr>
                </thead>

                <!-- Skeleton -->
                <tbody v-if="loading">
                    <tr v-for="i in 8" :key="`mx-sk-${i}`">
                        <td><SkeletonLoader type="text" :lines="1" height="10px" width="180px" /></td>
                        <td v-for="j in 4" :key="`mx-skc-${j}`" class="text-center">
                            <SkeletonLoader type="text" :lines="1" height="10px" width="22px" />
                        </td>
                    </tr>
                </tbody>

                <!-- One tbody per section so headings sit cleanly above their permissions -->
                <template v-else-if="filteredRoles.length">
                    <tbody v-for="section in sections" :key="section.key">
                        <tr class="section-row">
                            <td :colspan="filteredRoles.length + 1" class="text-uppercase fw-semibold font-size-12">{{ section.label }}</td>
                        </tr>
                        <tr v-for="p in section.permissions" :key="p.name">
                            <td :title="p.description">
                                <span class="fw-medium text-dark">{{ p.display_name }}</span>
                                <code class="ms-2 font-size-11 text-muted">{{ p.name }}</code>
                                <span
                                    v-if="PERMISSION_NOTES[p.name]"
                                    class="badge bg-warning-subtle text-warning ms-2"
                                >
                                    {{ PERMISSION_NOTES[p.name] }}
                                </span>
                            </td>
                            <td v-for="role in filteredRoles" :key="`${p.name}-${role.name}`" class="text-center">
                                <Icon
                                    v-if="roleHas(role, p.name)"
                                    icon="ri:checkbox-circle-fill"
                                    class="text-success fs-4"
                                    :title="`${role.display_name}: granted by default`"
                                    aria-label="Granted by default"
                                />
                                <button
                                    v-else-if="roleConfigurable(role, p.name)"
                                    type="button"
                                    class="btn btn-sm btn-link text-decoration-none p-0 d-inline-flex align-items-center gap-1"
                                    :title="`${role.display_name}: owner can grant per staff member (${overrideCountLabel(role, p)} active)`"
                                    @click="emit('open-overrides', role.name)"
                                >
                                    <span class="badge bg-info-subtle text-info border border-info-subtle font-size-11">
                                        By staff ({{ overrideCountLabel(role, p) }})
                                    </span>
                                </button>
                                <span
                                    v-else
                                    class="text-muted opacity-50"
                                    :title="`${role.display_name}: not granted`"
                                    aria-label="Not granted"
                                >—</span>
                            </td>
                        </tr>
                    </tbody>
                </template>
                <tbody v-if="!loading && filteredRoles.length === 0">
                    <tr>
                        <td :colspan="1" class="py-4 text-center text-muted">
                            No roles match “{{ roleSearch }}”. Try another name.
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { Icon } from '@iconify/vue'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'

// Helpers
import {
    groupPermissions,
    roleHas,
    roleConfigurable,
    grantedCount,
    overrideCountLabel,
    PERMISSION_NOTES,
} from '../helpers/rolePermissions'

const props = defineProps({
    roles: { type: Array, default: () => [] },
    permissions: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
})

const emit = defineEmits(['open-role', 'open-overrides', 'refresh'])

const roleSearch = ref('')
const filteredRoles = computed(() => {
    const query = roleSearch.value.trim().toLocaleLowerCase()
    if (!query) return props.roles
    return props.roles.filter((role) =>
        `${role.display_name || ''} ${role.name || ''}`.toLocaleLowerCase().includes(query)
    )
})

const sections = computed(() => groupPermissions(props.permissions))
</script>

<style scoped>
th {
    display: table-cell !important;
}

.matrix-scroll {
    max-height: 70vh;
    overflow-y: auto;
}
.matrix-table thead th {
    position: sticky;
    top: 0;
    z-index: 1;
}
.role-col {
    min-width: 120px;
}
.matrix-role-search {
    width: min(100%, 280px);
}

@media (max-width: 575.98px) {
    .matrix-role-search {
        order: 3;
        flex-basis: 100%;
    }
}

.section-row td {
    background: #f3f3f9;
    color: #495057;
    letter-spacing: 0.04em;
}
</style>
