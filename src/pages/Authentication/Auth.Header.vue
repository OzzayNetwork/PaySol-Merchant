<template>
    <div class="mb-4 mb-md-5 mt-">
        <router-link to="/" class="d-block auth-logo">
            <img
                :src="platformBranding.logoLight"
                :alt="platformBranding.appName"
                height="30"
                class="auth-logo-dark"
                @error="platformBranding.markBroken(platformBranding.logoLight)"
            >
            <img
                :src="platformBranding.logoDark"
                :alt="platformBranding.appName"
                height="30"
                class="auth-logo-light"
                @error="platformBranding.markBroken(platformBranding.logoDark)"
            >
        </router-link>
    </div>
</template>
<script setup>
import { usePlatformBrandingStore } from "@/stores/platformBranding";

const platformBranding = usePlatformBrandingStore();
</script>
<style lang="scss" scoped></style>