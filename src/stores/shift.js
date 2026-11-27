import { defineStore } from "pinia";
import shiftsApi from "@/api/shifts";
import branchesApi from "@/api/branches";
import { useAuthStore } from "@/stores/auth";

let pendingShiftCheck = null;

export const useShiftStore = defineStore("shift", {
  state: () => ({
    activeShift: null,
    hasActiveShift: false,
    isJoined: false,
    isLead: false,
    myRole: null,
    joinedAt: null,

    branches: [],
    selectedBranchId: null,

    isLoading: false,
    isModalOpen: false,
    lastCheckedAt: null,
  }),

  getters: {
    isOnDuty: (state) => state.hasActiveShift && state.isJoined,
    activeShiftId: (state) => state.activeShift?.id ?? null,
    activeShiftNumber: (state) => state.activeShift?.shift_number ?? "",
    openingFloat: (state) => state.activeShift?.opening_float ?? 0,
    // Sales so far on this shift (GET /shifts/current: total_sales_amount / _count), 27 Nov 2026
    salesTotal: (state) => Number(state.activeShift?.total_sales_amount ?? 0),
    salesCount: (state) => Number(state.activeShift?.total_sales_count ?? 0),
    activeMembersCount: (state) => state.activeShift?.active_members_count ?? 0,
    activeMembers: (state) => state.activeShift?.active_members ?? [],
  },

  actions: {
    async fetchBranches(force = false) {
      if (!force && this.branches.length > 0) return;
      try {
        const authStore = useAuthStore();
        const res = await branchesApi.list();
        const all = res.data?.data || res.data || [];
        // Only branches this person may work in (/auth/me branches): the API answers 403
        // for any other branch_id (27 Nov 2026). Owners and managers get them all.
        const allowed = (authStore.accessibleBranches || []).map((b) => Number(b.id));
        this.branches = allowed.length ? all.filter((b) => allowed.includes(Number(b.id))) : all;
        if (authStore.activeBranchId && this.branches.some((b) => Number(b.id) === Number(authStore.activeBranchId))) {
          this.selectedBranchId = Number(authStore.activeBranchId);
        } else if (!this.selectedBranchId && this.branches.length > 0) {
          const mainBranch = this.branches.find((b) => b.is_main) || this.branches[0];
          this.selectedBranchId = mainBranch?.id ?? null;
        }
      } catch (e) {
        console.warn("Could not load branches for shift store:", e);
      }
    },

    async checkCurrentShift(branchId = null) {
      // Reuse in-flight request when HeaderShiftWidget and Counter mount simultaneously
      if (pendingShiftCheck && !branchId) {
        return pendingShiftCheck;
      }

      this.isLoading = true;
      const run = (async () => {
        try {
          const authStore = useAuthStore();
          const targetBranch = branchId || authStore.activeBranchId || this.selectedBranchId;
          const [, res] = await Promise.all([
            this.fetchBranches(),
            shiftsApi.current({ branch_id: targetBranch || undefined }),
          ]);
          const data = res.data || {};

          this.hasActiveShift = !!data.has_active_shift;
          this.isJoined = !!data.is_joined;
          this.isLead = !!data.is_lead;
          this.myRole = data.my_role || null;
          this.joinedAt = data.joined_at || null;
          this.activeShift = data.shift || null;
          this.lastCheckedAt = new Date().toISOString();

          if (targetBranch) {
            this.selectedBranchId = Number(targetBranch);
          } else if (this.activeShift?.branch?.id) {
            this.selectedBranchId = Number(this.activeShift.branch.id);
          }

          return data;
        } catch (err) {
          console.error("Failed to check active shift:", err);
          return null;
        } finally {
          this.isLoading = false;
          pendingShiftCheck = null;
        }
      })();

      if (!branchId) {
        pendingShiftCheck = run;
      }
      return run;
    },

    async openShift(payload) {
      this.isLoading = true;
      try {
        const res = await shiftsApi.open(payload);
        const data = res.data || {};
        this.activeShift = data.shift || null;
        this.hasActiveShift = true;
        this.isJoined = true;
        this.isLead = true;
        this.myRole = "lead";
        if (payload.branch_id) {
          this.selectedBranchId = payload.branch_id;
        } else if (data.shift?.branch?.id) {
          this.selectedBranchId = data.shift.branch.id;
        }
        this.isModalOpen = false;
        await this.checkCurrentShift(this.selectedBranchId);
        return { success: true, data };
      } catch (err) {
        const msg =
          err.response?.data?.message ||
          err.response?.data?.errors?.branch_id?.[0] ||
          err.response?.data?.errors?.user?.[0] ||
          "Could not open shift.";
        return { success: false, error: msg };
      } finally {
        this.isLoading = false;
      }
    },

    async joinActiveShift(shiftId) {
      this.isLoading = true;
      try {
        const targetId = shiftId || this.activeShift?.id;
        const res = await shiftsApi.join(targetId);
        const data = res.data || {};
        this.activeShift = data.shift || this.activeShift;
        this.hasActiveShift = true;
        this.isJoined = true;
        this.myRole = "member";
        if (this.activeShift?.branch?.id) {
          this.selectedBranchId = this.activeShift.branch.id;
        }
        this.isModalOpen = false;
        await this.checkCurrentShift(this.selectedBranchId);
        return { success: true, data };
      } catch (err) {
        const msg =
          err.response?.data?.message ||
          err.response?.data?.errors?.shift?.[0] ||
          "Could not join shift.";
        return { success: false, error: msg };
      } finally {
        this.isLoading = false;
      }
    },

    openModal() {
      this.isModalOpen = true;
      this.checkCurrentShift();
    },

    closeModal() {
      this.isModalOpen = false;
    },
  },
});
