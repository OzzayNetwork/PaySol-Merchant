<template>
    <!-- Page title -->
    <div class="row">
        <div class="col-12">
            <div class="page-title-box d-sm-flex align-items-center justify-content-between flex-wrap gap-2">
                <div>
                    <h4 class="mb-sm-0 font-size-18 pb-2">Roles &amp; Permissions</h4>
                    <div class="page-title-right">
                        <ol class="breadcrumb m-0">
                            <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
                            <li class="breadcrumb-item active">People</li>
                            <li class="breadcrumb-item active">Roles &amp; Permissions</li>
                        </ol>
                    </div>
                </div>

                <div class="d-flex gap-2 flex-wrap flex-shrink-0 align-items-center roles-hdr-toolbar">
                    <DataViewToggle
                        v-model:active-view="activeView"
                        :show-stats="false"
                        :show-table="false"
                        :show-roles="true"
                        :show-matrix="true"
                        :show-overrides="true"
                    />

                    <router-link
                        to="/staff"
                        class="btn btn-white d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap roles-hdr-btn"
                    >
                        <Icon icon="ri:team-line" class="fs-5" />
                        <span>Manage Staff</span>
                    </router-link>
                </div>
            </div>
        </div>
    </div>

    <!-- Error banner -->
    <div v-if="loadError" class="card flat-card mb-3">
        <div class="card-body d-flex align-items-center justify-content-between gap-3 flex-wrap">
            <div class="d-flex align-items-center gap-2 text-danger">
                <Icon icon="ri:error-warning-line" class="fs-4 flex-shrink-0" />
                <span>{{ loadError }}</span>
            </div>
            <button type="button" class="btn btn-sm btn-primary" @click="reloadAll">Retry</button>
        </div>
    </div>

    <!-- Role View (default, mirrors Admin Team Role View) -->
    <TenantRolesView
        v-if="activeView === 'roles'"
        :roles="roles"
        :permissions="permissions"
        :selected-name="selectedRole"
        :loading="loadingRoles"
        @select="openRole"
        @show-staff="showRoleStaff"
        @open-overrides="openOverrides"
        @refresh="reloadRoles"
    />

    <!-- Matrix View (mirrors Admin Team Matrix View) -->
    <TenantRolesMatrixView
        v-else-if="activeView === 'matrix'"
        :roles="roles"
        :permissions="permissions"
        :loading="loadingRoles"
        @open-role="openRole"
        @open-overrides="openOverrides"
        @refresh="reloadRoles"
    />

    <!-- Per-Staff Overrides (Owner toggles can_give_discounts / approve / manage_products / see_costs) -->
    <TenantStaffOverridesView
        v-else
        :members="members"
        :loading="loadingMembers"
        :is-owner="isOwner"
        :initial-role="selectedRole || ''"
        :saving-key="savingOverrideKey"
        @toggle-permission="onToggleStaffPermission"
        @refresh="loadMembers"
    />

    <ImageToast
        :status="toastStatus"
        :title="toastTitle"
        :message="toastMessage"
        :image="toastImage"
        :image-height="70"
        @hide="toastStatus = null"
    />
</template>

<script setup>
// ---------------------------------------------------------------
// Roles.List.vue — People › Roles & Permissions (/roles).
// Mirrors the Admin Console's Role View & Matrix View for business
// roles (Owner, Manager, Cashier, Waiter), plus a Staff Access view
// for managing owner-configurable per-person permissions live.
//
// APIs:
//   GET   /api/v1/tenant/roles                  (owner, manager)
//   GET   /api/v1/tenant/permissions            (owner, manager)
//   GET   /api/v1/tenant/staff?per_page=100     (owner, manager)
//   PATCH /api/v1/tenant/staff/{id}/permissions (owner only)
// ---------------------------------------------------------------
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'

// API
import RolesAPI from '@/api/roles'
import StaffAPI from '@/api/staff'

// Components
import DataViewToggle from '@/components/Data-tools/Data.View.Toggle.vue'
import ImageToast from '@/components/ImageToast.vue'
import TenantRolesView from './components/TenantRolesView.vue'
import TenantRolesMatrixView from './components/TenantRolesMatrixView.vue'
import TenantStaffOverridesView from './components/TenantStaffOverridesView.vue'

// Utils
import { useAuthStore } from '@/stores/auth'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const VIEWS = ['roles', 'matrix', 'overrides']
const activeView = computed({
    get: () => (VIEWS.includes(route.query.view) ? route.query.view : 'roles'),
    set: (view) => {
        router.replace({
            path: route.path,
            query: {
                ...route.query,
                view: view === 'roles' ? undefined : view,
            },
        })
    },
})

const selectedRole = computed(() => (route.query.role ? String(route.query.role) : null))
const isOwner = computed(() => authStore.role === 'owner')

const roles = ref([])
const permissions = ref([])
const members = ref([])
const loadingRoles = ref(true)
const loadingMembers = ref(false)
const membersLoaded = ref(false)
const loadError = ref('')
const savingOverrideKey = ref('')

const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')
const toastImage = ref(null)

function showToast(status, title, message) {
    toastStatus.value = status
    toastTitle.value = title
    toastMessage.value = message
    toastImage.value = status === 'success' ? successImage : errorImage
}

async function reloadRoles() {
    loadingRoles.value = true
    loadError.value = ''
    try {
        const [rolesRes, permRes] = await Promise.all([
            RolesAPI.roles(),
            RolesAPI.permissions(),
        ])
        roles.value = rolesRes.data?.data || []
        permissions.value = permRes.data?.data || []
    } catch (err) {
        console.error('Failed to load tenant roles & permissions:', err)
        loadError.value = err.response?.data?.message || 'Could not load roles and permissions.'
    } finally {
        loadingRoles.value = false
    }
}

async function loadMembers() {
    loadingMembers.value = true
    try {
        const { data } = await StaffAPI.list({ per_page: 100 })
        members.value = data?.data || []
        membersLoaded.value = true
    } catch (err) {
        console.error('Failed to load staff members:', err)
        showToast('error', 'Could not load staff', err.response?.data?.message || 'Please try again.')
    } finally {
        loadingMembers.value = false
    }
}

async function reloadAll() {
    await reloadRoles()
    if (activeView.value === 'overrides') {
        await loadMembers()
    }
}

function openRole(roleName) {
    router.replace({
        path: route.path,
        query: { ...route.query, view: undefined, role: roleName },
    })
}

function openOverrides(roleName = '') {
    router.replace({
        path: route.path,
        query: {
            ...route.query,
            view: 'overrides',
            role: roleName || undefined,
        },
    })
}

function showRoleStaff(roleName) {
    router.push({
        path: '/staff',
        query: { tab: 'staff', role: roleName },
    })
}

async function onToggleStaffPermission({ person, key, value, revert }) {
    if (!person || !isOwner.value) {
        revert?.()
        return
    }
    const targetRef = person.encrypted_id || person.id
    savingOverrideKey.value = `${person.id}:${key}`
    try {
        const { data } = await StaffAPI.updatePermissions(targetRef, { [key]: value })
        const updated = data?.data
        if (updated) {
            const idx = members.value.findIndex((m) => m.id === person.id)
            if (idx >= 0) members.value[idx] = updated
        } else {
            person[key] = value
        }
        // Refresh role summary override_counts quietly in the background
        RolesAPI.roles().then(({ data: r }) => {
            if (r?.data) roles.value = r.data
        }).catch(() => {})
        showToast('success', 'Permission updated', `${person.name}'s access was updated.`)
    } catch (err) {
        revert?.()
        console.error('Failed to update staff permission:', err)
        showToast('error', 'Update refused', err.response?.data?.message || 'Could not update permission.')
    } finally {
        savingOverrideKey.value = ''
    }
}

watch(activeView, (view) => {
    if (view === 'overrides' && !membersLoaded.value && !loadingMembers.value) {
        loadMembers()
    }
})

onMounted(async () => {
    await reloadRoles()
    if (activeView.value === 'overrides') {
        await loadMembers()
    }
})
</script>
