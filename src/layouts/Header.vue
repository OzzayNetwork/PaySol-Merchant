<template>
    <header id="page-topbar">
        <div class="navbar-header">
            <!-- No align-items-center here: the logo box must stretch the full header height (as in the console) -->
            <div class="d-flex flex-grow-1" style="min-width: 0;">
                <!-- LOGO -->
                <!-- PaySol platform logo & mark resolved dynamically from the Admin Console
                     (Settings -> Logo Assets & Usage) via GET /api/v1/branding, with bundled
                     static fallbacks when offline or a slot is not uploaded. -->
                <div class="navbar-brand-box">
                    <router-link to="/" class="logo logo-dark">
                        <span class="logo-sm">
                            <img
                                :src="platformBranding.markLight"
                                :alt="platformBranding.appName"
                                height="30"
                                @error="platformBranding.markBroken(platformBranding.markLight)"
                            >
                        </span>
                        <span class="logo-lg">
                            <img
                                :src="platformBranding.logoLight"
                                :alt="platformBranding.appName"
                                height="34"
                                @error="platformBranding.markBroken(platformBranding.logoLight)"
                            >
                        </span>
                    </router-link>

                    <router-link to="/" class="logo logo-light">
                        <span class="logo-sm">
                            <img
                                :src="platformBranding.markDark"
                                :alt="platformBranding.appName"
                                height="30"
                                @error="platformBranding.markBroken(platformBranding.markDark)"
                            >
                        </span>
                        <span class="logo-lg">
                            <img
                                :src="platformBranding.logoDark"
                                :alt="platformBranding.appName"
                                height="34"
                                @error="platformBranding.markBroken(platformBranding.logoDark)"
                            >
                        </span>
                    </router-link>
                </div>

                <!-- Menu toggle -->
                <button type="button" class="btn btn-sm px-3 font-size-16 header-item waves-effect"
                    id="vertical-menu-btn" aria-label="Show or hide the menu">
                    <i class="fa fa-fw fa-bars"></i>
                </button>
                <!-- logo small -->
                <router-link to="/" class="phone-logo d-md-none d-sm-flex text-decoration-none">
                    <img
                        :src="platformBranding.mobileLogo"
                        :alt="platformBranding.appName"
                        class="img"
                        @error="platformBranding.markBroken(platformBranding.mobileLogo)"
                    >
                </router-link>

                <!-- Universal search (desktop): widens to fill the bar while in use; results open on Enter at /search -->
                <GlobalSearch v-if="auth.isAuthenticated" class="d-none d-lg-flex" />
            </div>

            <div class="d-flex align-items-center">
                <!-- Universal search (phones and tablets): button that opens search over top bar -->
                <div v-if="auth.isAuthenticated" class="d-inline-flex d-lg-none ms-2">
                    <GlobalSearch :mobile="true" />
                </div>
                <!-- Full screen -->
                <div class="dropdown d-none d-lg-inline-block ms-1">
                    <button type="button" class="btn header-item noti-icon waves-effect" data-bs-toggle="fullscreen" aria-label="Full screen">
                        <i class="bx bx-fullscreen" title="Full Screen"></i>
                    </button>
                </div>

                <!-- Live POS Shift Status Widget -->
                <HeaderShiftWidget v-if="auth.isAuthenticated" />

                <!-- The signed-in person -->
                <div v-if="auth.isAuthenticated" class="dropdown d-inline-block">
                    <button type="button" class="btn header-item waves-effect d-flex align-items-center"
                        id="page-header-user-dropdown" data-bs-toggle="dropdown" aria-haspopup="true"
                        aria-expanded="false">
                        <!-- Initials avatar (skeleton until the session is restored) -->
                        <div v-if="user" class="avatar-sm header-profile-user d-flex">
                            <span class="avatar-title rounded-circle bg-primary font-size-14 bg-loader">
                                <strong class="text-uppercase">{{ initials }}</strong>
                            </span>
                        </div>
                        <div v-else class="avatar-sm placeholder-glow">
                            <span class="avatar-title rounded-circle bg-dark-muted bg-loader font-size-16 placeholder"><strong class="opacity-25">?</strong></span>
                        </div>
                        <h5 class="text-left mb-0 mx-3 d-none d-md-flex flex-column text-capitalize">
                            <div class="d-flex align-items-center gap-1">
                                <span v-if="user" class="d-inline-block">{{ user.name }}</span>
                                <span v-else class="d-inline-block placeholder-glow overflow-hidden" style="height: 15px; width: 150px;">
                                    <span class="placeholder col-8 me-1"></span><span class="placeholder col-3"></span>
                                </span>
                                <i class="mdi mdi-chevron-down d-inline-block"></i>
                            </div>
                            <p v-if="user" class="fs-12 mb-0 text-muted d-flex align-items-center gap-1">
                                <span class="text-lowercase">{{ user.phone || user.email }}</span>
                                <template v-if="auth.activeBranch">
                                    <span class="opacity-50">·</span>
                                    <span class="text-primary fw-semibold text-truncate" style="max-width: 110px;">
                                        {{ auth.activeBranch.name }}
                                    </span>
                                </template>
                            </p>
                        </h5>
                    </button>
                    <div class="dropdown-menu dropdown-menu-end p-0 header-user-dropdown">
                        <!-- Who and where -->
                        <div class="p-3 d-flex align-items-center gap-2">
                            <div class="avatar-sm header-profile-user d-flex flex-shrink-0">
                                <span class="avatar-title rounded-circle bg-primary font-size-14"><strong class="text-uppercase">{{ initials }}</strong></span>
                            </div>
                            <div class="d-flex flex-column min-w-0">
                                <span class="text-capitalize text-black fw-semibold text-truncate">{{ user?.name }}</span>
                                <span class="small text-muted text-truncate">{{ user?.phone || user?.email }}</span>
                                <span class="small text-muted text-truncate">{{ auth.roleLabel }} at {{ auth.tenant?.name }}</span>
                            </div>
                        </div>

                        <!-- Branch Switcher (only for select users: owners, managers, or multi-branch staff) -->
                        <div v-if="auth.canSwitchBranch" class="p-2 border-top">
                            <div class="d-flex align-items-center justify-content-between px-2 py-1">
                                <span class="text-muted font-size-11 text-uppercase fw-semibold d-inline-flex align-items-center gap-1">
                                    <Icon icon="ri:store-2-line" class="font-size-13 text-primary" />
                                    <span>Switch Branch</span>
                                </span>
                                <span class="badge bg-primary-subtle text-primary font-size-10">
                                    {{ auth.accessibleBranches.length }} branches
                                </span>
                            </div>
                            <div class="d-flex flex-column gap-1 header-branch-list">
                                <button
                                    v-for="branch in auth.accessibleBranches"
                                    :key="branch.id"
                                    type="button"
                                    class="dropdown-item px-2 py-2 rounded d-flex align-items-center gap-2"
                                    :class="{ 'header-branch-active': Number(auth.activeBranch?.id) === Number(branch.id) }"
                                    :disabled="switchingBranchId === branch.id"
                                    @click="handleSwitchBranch(branch)"
                                >
                                    <span
                                        class="avatar-xs rounded-circle d-inline-flex align-items-center justify-content-center flex-shrink-0"
                                        :class="Number(auth.activeBranch?.id) === Number(branch.id) ? 'bg-primary text-white' : 'bg-light text-muted'"
                                    >
                                        <span
                                            v-if="switchingBranchId === branch.id"
                                            class="spinner-border spinner-border-sm"
                                            style="width: 12px; height: 12px;"
                                            role="status"
                                        ></span>
                                        <Icon v-else icon="ri:building-2-line" class="font-size-13" />
                                    </span>
                                    <div class="min-w-0 flex-grow-1 text-start">
                                        <div class="d-flex align-items-center gap-1">
                                            <span class="fw-semibold text-dark font-size-13 text-truncate">{{ branch.name }}</span>
                                            <span v-if="branch.is_main" class="badge bg-light text-muted border font-size-10">Main</span>
                                        </div>
                                        <div v-if="branch.location || branch.address_line" class="font-size-11 text-muted text-truncate">
                                            {{ branch.location || branch.address_line }}
                                        </div>
                                    </div>
                                    <Icon
                                        v-if="Number(auth.activeBranch?.id) === Number(branch.id)"
                                        icon="ri:checkbox-circle-fill"
                                        class="text-primary font-size-16 flex-shrink-0"
                                    />
                                </button>
                            </div>
                        </div>

                        <!-- Read-only current branch for single-branch staff -->
                        <div v-else-if="auth.activeBranch" class="px-3 py-2 border-top bg-light d-flex align-items-center gap-2">
                            <Icon icon="ri:store-2-line" class="font-size-14 text-muted flex-shrink-0" />
                            <span class="font-size-12 text-muted text-truncate">
                                Branch: <strong class="text-dark">{{ auth.activeBranch.name }}</strong>
                            </span>
                        </div>

                        <!-- Links the role may open -->
                        <div v-if="auth.hasRole(['owner', 'manager'])" class="p-2 border-top d-flex flex-column gap-2">
                            <router-link class="dropdown-item px-3" to="/activity-log">
                                <i class="mdi mdi-chart-timeline-variant align-middle me-2 fs-4"></i>
                                <span>Activity Log</span>
                            </router-link>
                        </div>
                        <div class="dropdown-divider m-0"></div>
                        <!-- Sign out -->
                        <div class="p-2">
                            <a class="dropdown-item px-3" href="javascript:void(0)" @click="handleLogout">
                                <i class="mdi mdi-logout align-middle me-2 fs-4"></i>
                                <span>Sign out</span>
                            </a>
                        </div>
                    </div>
                </div>
                <div v-else class="d-flex align-items-center justify-content-center px-3">
                    <router-link class="btn btn-primary waves-effect waves-light" to="/login">
                        <i class="bx bx-log-in font-size-16 me-1"></i> Sign in
                    </router-link>
                </div>
            </div>
        </div>

        <!-- Live Shift Modal -->
        <ShiftActionModal v-if="auth.isAuthenticated" @shift-updated="onShiftUpdated" />
    </header>

    <ScrollUp />
    <ImageToast :status="toastStatus" :title="toastTitle" :message="toastMessage" :image="toastImage"
        :imageHeight="70" @hide="toastStatus = null" />

    <!-- Active Cart Logout Warning Modal -->
    <Teleport to="body">
        <div
            v-if="showLogoutCartWarning"
            class="modal fade show d-block"
            tabindex="-1"
            style="background-color: rgba(15, 23, 42, 0.55); z-index: 1080;"
            @click.self="showLogoutCartWarning = false"
        >
            <div class="modal-dialog modal-dialog-centered" style="max-width: 440px;">
                <div class="modal-content border-0 rounded-3 overflow-hidden shadow">
                    <div class="modal-header bg-white border-bottom py-3 px-4">
                        <div class="d-flex align-items-center gap-2">
                            <span class="avatar-xs rounded-circle bg-warning-subtle text-warning d-inline-flex align-items-center justify-content-center">
                                <Icon icon="ri:alert-line" class="fs-5" />
                            </span>
                            <h5 class="modal-title font-size-16 fw-bold mb-0 text-dark">Active Cart Unsaved</h5>
                        </div>
                        <button type="button" class="btn-close shadow-none" @click="showLogoutCartWarning = false"></button>
                    </div>
                    <div class="modal-body p-4">
                        <p class="text-dark font-size-13 mb-0">
                            You have <strong>{{ cartStore.isEditingTab ? cartStore.pendingTabItemsCount : cartStore.itemCount }} unsaved item{{ (cartStore.isEditingTab ? cartStore.pendingTabItemsCount : cartStore.itemCount) === 1 ? '' : 's' }}</strong> in your active cart.
                            {{ pendingBranchSwitch ? `Switching to ${pendingBranchSwitch.name} will discard them.` : 'Signing out now will discard them.' }} Do you want to continue?
                        </p>
                    </div>
                    <div class="modal-footer bg-white border-top py-3 px-4 d-flex justify-content-end gap-2">
                        <button type="button" class="btn btn-white" @click="cancelCartWarning">
                            Cancel
                        </button>
                        <button type="button" class="btn btn-outline-muted-danger" @click="confirmCartWarning">
                            {{ pendingBranchSwitch ? 'Discard & Switch Branch' : 'Discard & Sign Out' }}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<script setup>
// ---------------------------------------------------------------
// The business app's top bar: the logo and menu toggle, the BUSINESS this
// session is for (with "Switch to" for the person's other businesses), full
// screen, and the signed-in person (role, Activity Log for owners/managers,
// Sign out). Modelled on the admin console's Header.vue, without its global
// search, notifications bell and AI menu (admin endpoints).
//
// Writes POST /auth/switch-tenant { tenant_id } (a new token for that business,
// then GET /auth/me) and POST /auth/logout. Any signed-in role.
// ---------------------------------------------------------------

// Vue
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { Icon } from "@iconify/vue";

// API
import authApi from "@/api/auth";

// Components
import ScrollUp from "@/layouts/ScrollUp.vue";
import ImageToast from "@/components/ImageToast.vue";
import GlobalSearch from "@/components/search/GlobalSearch.vue";

// Utils
import { useAuthStore } from "@/stores/auth";
import { usePlatformBrandingStore } from "@/stores/platformBranding";
import { useShiftStore } from "@/stores/shift";
import { useCartStore } from "@/stores/cart";
import { useSessionStart } from "@/composables/useSessionStart";
import errorImage from "@/assets/images/icons/error.png";
import successImage from "@/assets/images/icons/check.png";
import HeaderShiftWidget from "@/components/Shifts/HeaderShiftWidget.vue";
import ShiftActionModal from "@/components/Shifts/ShiftActionModal.vue";

const auth = useAuthStore();
const platformBranding = usePlatformBrandingStore();
const shiftStore = useShiftStore();
const cartStore = useCartStore();
const router = useRouter();
const showLogoutCartWarning = ref(false);
const pendingBranchSwitch = ref(null);
const switchingBranchId = ref(null);
const { startSession } = useSessionStart();

onMounted(async () => {
    // Hydrate accessibleBranches (and structured branch locations) on already-signed-in sessions
    const needsBranchRefresh =
        auth.accessibleBranches.length === 0 ||
        auth.accessibleBranches.some((b) => b.location === undefined);
    if (auth.isAuthenticated && needsBranchRefresh) {
        try {
            const me = await authApi.me();
            auth.applyMe(me.data?.data ?? {});
        } catch (err) {
            console.warn("Could not refresh session branches:", err?.message || err);
        }
    }
});

function onShiftUpdated() {
  shiftStore.checkCurrentShift();
}

// Page state
const switching = ref(null);   // tenant_id being switched to

// Toast
const toastStatus = ref(null);
const toastTitle = ref("");
const toastMessage = ref("");
const toastImage = ref(null);

const user = computed(() => auth.user);

// "Maina Kamau" -> "MK"
const initials = computed(() =>
    String(user.value?.name || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("")
);

// ---- Toast helpers ----
function showError(title, message) {
    toastStatus.value = "error";
    toastTitle.value = title;
    toastMessage.value = message;
    toastImage.value = errorImage;
}

function showSuccess(title, message) {
    toastStatus.value = "success";
    toastTitle.value = title;
    toastMessage.value = message;
    toastImage.value = successImage;
}

// ---- Switch branch (select users only: owners, managers, multi-branch staff) ----
async function handleSwitchBranch(branch) {
    if (!auth.canSwitchBranch || !branch) return;
    if (Number(auth.activeBranch?.id) === Number(branch.id)) return;

    if (cartStore.hasUnsavedCart) {
        pendingBranchSwitch.value = branch;
        showLogoutCartWarning.value = true;
        return;
    }

    await performBranchSwitch(branch);
}

async function performBranchSwitch(branch) {
    switchingBranchId.value = branch.id;
    try {
        const ok = auth.setActiveBranch(branch.id);
        if (!ok) {
            showError("Branch unavailable", "You do not have access to that branch.");
            return;
        }
        shiftStore.selectedBranchId = Number(branch.id);
        await shiftStore.checkCurrentShift(Number(branch.id));
        window.dispatchEvent(
            new CustomEvent("paysol:branch-changed", {
                detail: { branchId: Number(branch.id), branch },
            })
        );
        showSuccess("Branch switched", `Now operating in ${branch.name}.`);
    } catch (err) {
        console.error("Failed to switch branch:", err);
        showError("Switch failed", "Could not switch branch. Please try again.");
    } finally {
        switchingBranchId.value = null;
    }
}

function cancelCartWarning() {
    showLogoutCartWarning.value = false;
    pendingBranchSwitch.value = null;
}

async function confirmCartWarning() {
    showLogoutCartWarning.value = false;
    cartStore.clearCart();
    if (pendingBranchSwitch.value) {
        const target = pendingBranchSwitch.value;
        pendingBranchSwitch.value = null;
        await performBranchSwitch(target);
        return;
    }
    await performLogout();
}

// ---- Switch business ----
// A new token for the other business; data is never mixed on one screen, so
// the app reloads at Home for that business.
async function switchTo(business) {
    switching.value = business.tenant_id;
    try {
        const response = await authApi.switchTenant(business.tenant_id);
        await startSession(response.data.data, { remember: !!localStorage.getItem("psBizToken") });
        await router.push("/");
        window.location.reload();
    } catch (error) {
        console.error("Error switching business:", error.response?.data || error.message);
        showError("Can't switch", error.response?.data?.message || "Please try again.");
    } finally {
        switching.value = null;
    }
}

// ---- Sign out ----
// Warn if an active cart has unsaved items before signing out.
async function handleLogout() {
    pendingBranchSwitch.value = null;
    if (cartStore.hasUnsavedCart) {
        showLogoutCartWarning.value = true;
        return;
    }
    await performLogout();
}

async function performLogout() {
    try {
        await authApi.logout();
    } catch (err) {
        console.warn("Server sign-out skipped or already expired:", err?.message || err);
    } finally {
        cartStore.clearCart();
        auth.clearAuth();
        router.push("/login");
    }
}
</script>

<style lang="scss" scoped>
.header-user-dropdown {
    min-width: 280px;
}

.header-branch-list {
    max-height: 220px;
    overflow-y: auto;
}

.header-branch-active {
    background-color: rgba(33, 100, 243, 0.08);
}
</style>
