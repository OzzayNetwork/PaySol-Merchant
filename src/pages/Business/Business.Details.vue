<template>
    <div class="container-fluid business-details-page">
        <!-- Page Title & Breadcrumbs -->
        <div class="row">
            <div class="col-12">
                <div class="page-title-box d-flex align-items-center justify-content-between gap-2 py-3">
                    <div class="min-w-0">
                        <h4 class="mb-sm-0 font-size-18 pb-1 text-truncate fw-bold text-dark">Business Details</h4>
                        <div class="page-title-right">
                            <ol class="breadcrumb m-0 flex-nowrap font-size-12">
                                <li class="breadcrumb-item">
                                    <router-link to="/" class="text-decoration-none">Dashboard</router-link>
                                </li>
                                <li class="breadcrumb-item text-muted">Business</li>
                                <li class="breadcrumb-item active text-dark fw-semibold">Business Details</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Representative Loading Skeleton (Header + Google Card) -->
        <div v-if="loading && !business" class="row g-3">
            <div class="col-12">
                <div class="card flat-card p-4 mb-3">
                    <div class="d-flex gap-3 align-items-center">
                        <SkeletonLoader width="64px" height="64px" custom-radius="12px" />
                        <div class="flex-grow-1">
                            <SkeletonLoader width="220px" height="20px" custom-radius="4px" class="mb-2" />
                            <SkeletonLoader width="160px" height="14px" custom-radius="4px" />
                        </div>
                    </div>
                </div>
                <div class="card flat-card mb-0 overflow-hidden" aria-busy="true" aria-label="Loading business details">
                    <div class="google-info-hero d-flex flex-column align-items-center">
                        <SkeletonLoader width="68px" height="68px" custom-radius="50%" class="mb-3" />
                        <SkeletonLoader width="190px" height="22px" custom-radius="6px" class="mb-2" />
                        <SkeletonLoader width="340px" height="14px" custom-radius="4px" />
                    </div>
                    <div class="google-info-section">
                        <div class="google-info-card-head">
                            <SkeletonLoader width="140px" height="16px" custom-radius="4px" class="mb-2" />
                            <SkeletonLoader width="260px" height="13px" custom-radius="4px" />
                        </div>
                        <div class="google-info-list">
                            <div v-for="n in 4" :key="`bdsk-${n}`" class="google-info-row">
                                <span class="google-info-label">
                                    <SkeletonLoader width="34px" height="34px" custom-radius="10px" />
                                    <SkeletonLoader width="116px" height="13px" custom-radius="4px" />
                                </span>
                                <div class="google-info-value-wrap">
                                    <SkeletonLoader width="190px" height="14px" custom-radius="4px" class="mb-2" />
                                    <SkeletonLoader width="270px" height="12px" custom-radius="4px" />
                                </div>
                                <div class="google-info-action">
                                    <SkeletonLoader width="16px" height="16px" custom-radius="4px" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div v-else-if="business" class="tenant-details-content">
            <!-- Header card: brand strip, head logo, identity badges, stats, actions, and v-tab-ink horizontal tabs -->
            <div class="card tenant-head flat-card mb-3">
                <div class="brand-strip" :style="{ background: form.primary_color || '#2b59ff' }"></div>

                <div class="card-body d-flex flex-wrap align-items-center gap-3">
                    <!-- Head Logo with cropper upload trigger -->
                    <div class="position-relative">
                        <img v-if="business.branding?.logo_url" :src="business.branding.logo_url"
                            :alt="`${business.name} logo`" class="head-logo" />
                        <span v-else class="head-logo no-logo d-flex flex-column align-items-center justify-content-center"
                            title="No logo yet">
                            <Icon icon="ri:image-line" class="fs-4" />
                            <small>No logo</small>
                        </span>

                        <label for="tenant-logo-cropper-upload"
                            class="btn btn-sm btn-white border rounded-circle shadow-none position-absolute bottom-0 end-0 p-1 d-flex align-items-center justify-content-center logo-edit-btn mb-0 cursor-pointer"
                            title="Crop &amp; upload business logo">
                            <Icon icon="ri:camera-line" class="font-size-12 text-dark" />
                        </label>
                    </div>

                    <!-- Business Identity Info -->
                    <div class="flex-grow-1 min-w-0">
                        <div class="d-flex flex-wrap align-items-center gap-2">
                            <h4 class="mb-0 text-black text-truncate fw-bold">{{ business.name }}</h4>

                            <span class="text-uppercase badge-alt2 bg-gray-200 text-dark bg-primary-soft w-auto font-size-11">
                                <i class="mdi-record mdi text-success"></i> Active
                            </span>

                            <span class="badge rounded-pill font-size-12 fw-medium px-2 py-1 d-inline-flex align-items-center gap-1 plan-badge bg-primary-subtle text-primary border border-primary-subtle">
                                <Icon icon="ri:vip-crown-2-line" /> {{ business.stats?.plan || 'Standard' }}
                            </span>
                        </div>

                        <p class="text-muted mb-0 mt-1 text-truncate font-size-13">
                            <span class="font-monospace text-dark fw-semibold">{{ business.human_code }}</span> ·
                            <span class="text-primary fw-medium">@{{ business.short_name }}</span> ·
                            <span v-if="business.business_type?.name"><Icon icon="ri:store-2-line" class="align-middle" /> {{ business.business_type.name }} · </span>
                            <span>{{ business.ward?.county || business.city || 'Kenya' }}</span> ·
                            <template v-if="form.kra_pin">
                                <span>KRA: <strong class="text-dark">{{ form.kra_pin }}</strong> · </span>
                            </template>
                            <a :href="`https://paysol.co.ke/s/${business.short_name}`" target="_blank" rel="noopener noreferrer" class="text-primary">
                                paysol.co.ke/s/{{ business.short_name }}
                            </a>
                        </p>
                    </div>

                    <!-- Stats divider -->
                    <div class="d-none d-xl-flex gap-4 px-4 border-start border-end">
                        <div>
                            <small class="text-muted d-block font-size-11">Branches</small>
                            <span class="text-black fw-medium font-size-15">{{ business.stats?.branches_count ?? 0 }}</span>
                        </div>
                        <div>
                            <small class="text-muted d-block font-size-11">Active Staff</small>
                            <span class="text-black fw-medium font-size-15">{{ business.stats?.staff_count ?? 0 }}</span>
                        </div>
                        <div>
                            <small class="text-muted d-block font-size-11">Products</small>
                            <span class="text-black fw-medium font-size-15">{{ business.stats?.products_count ?? 0 }}</span>
                        </div>
                    </div>

                    <!-- Right: Action Buttons -->
                    <div class="d-flex align-items-center gap-2">
                        <button type="button" @click="fetchBusinessDetails" :disabled="loading"
                            title="Reload details"
                            class="btn btn-light waves-effect d-flex align-items-center gap-2 font-size-13">
                            <Icon icon="ri:refresh-line" class="fs-5" :class="{ 'bx-spin': loading }" />
                            <span>Reload</span>
                        </button>

                        <button type="button" @click="saveChanges" :disabled="saving || loading || !isDirty"
                            class="btn btn-primary waves-effect d-flex align-items-center gap-2 text-white font-size-13 shadow-none">
                            <span v-if="saving" class="spinner-border spinner-border-sm" role="status"></span>
                            <Icon v-else icon="ri:check-double-line" class="fs-5" />
                            <span class="fw-semibold">{{ saving ? 'Saving...' : 'Save Changes' }}</span>
                        </button>
                    </div>
                </div>

                <!-- Unsaved Changes Alert Pill -->
                <div v-if="isDirty" class="mx-4 mb-3 alert alert-warning border py-2 px-3 d-flex align-items-center justify-content-between rounded-2 font-size-12">
                    <div class="d-flex align-items-center gap-2">
                        <i class="bx bx-info-circle font-size-16 text-warning"></i>
                        <span>You have unsaved changes. Remember to click <strong>Save Changes</strong> to apply your updates.</span>
                    </div>
                    <button type="button" @click="resetForm" class="btn btn-link btn-sm text-decoration-none p-0 text-muted">
                        Discard Changes
                    </button>
                </div>

                <!-- Horizontal Navigation Tabs -->
                <ul v-tab-ink class="nav nav-tabs nav-tabs-custom nav-tabs-scroll px-3 border-top flex-nowrap border-bottom-0" role="tablist">
                    <li v-for="tab in tabs" :key="tab.key" class="nav-item">
                        <a href="javascript:void(0);" class="nav-link text-nowrap p-3 px-4 font-size-13"
                            :class="{ active: tab.key === activeTab }" @click="setTab(tab.key)">
                            <Icon :icon="tab.icon" class="me-1 fs-5 align-middle" />
                            {{ tab.label }}
                        </a>
                    </li>
                </ul>
            </div>

            <!-- Google-Style Tab Contents (Full Width Below Top Header Tabs) -->
            <div class="row g-3">
                <div class="col-12">
                    <div v-if="activeTab === 'identity'" class="card flat-card mb-0 google-info-card">
                        <div class="google-info-hero">
                            <div class="google-info-hero-icon" aria-hidden="true">
                                <Icon icon="ri:building-2-line" />
                            </div>
                            <h4 class="fw-bold text-black mb-1">Business identity &amp; legal</h4>
                            <p class="google-info-hero-subtitle">
                                Official trade name, logo, handle, and tax registration shown on receipts and invoices.
                            </p>
                        </div>

                        <div class="google-info-section">
                            <div class="google-info-card-head">
                                <h5 class="fw-semibold text-black mb-1 font-size-16">Identity &amp; registration</h5>
                                <p class="text-muted font-size-13 mb-0">
                                    Click any field to update how your business appears on receipts, invoices, and customer displays.
                                </p>
                            </div>

                            <div class="google-info-list">
                                <!-- Business Logo Row -->
                                <div
                                    role="button"
                                    :tabindex="uploadingLogo ? -1 : 0"
                                    class="google-info-row is-clickable"
                                    :class="{ 'is-disabled': uploadingLogo }"
                                    :aria-disabled="uploadingLogo ? 'true' : undefined"
                                    @click="!uploadingLogo && triggerLogoUpload()"
                                    @keydown.enter.prevent="!uploadingLogo && triggerLogoUpload()"
                                    @keydown.space.self.prevent="!uploadingLogo && triggerLogoUpload()"
                                >
                                    <span class="google-info-label">
                                        <span class="google-info-label-icon is-blue" aria-hidden="true">
                                            <Icon icon="ri:image-edit-line" />
                                        </span>
                                        <span class="google-info-label-text">
                                            <span>Business logo</span>
                                            <FieldHelpTip
                                                title="Business logo"
                                                clue="Square 1:1"
                                                text="Printed on top of thermal receipts, A4 invoices, and customer displays. Click this row to upload and crop a clean square logo."
                                                example="Use a high-contrast mark or transparent PNG on white."
                                            />
                                        </span>
                                    </span>
                                    <div class="google-info-value-wrap">
                                        <div class="google-info-value">
                                            {{ business.branding?.logo_url ? 'Logo uploaded' : 'Add a business logo' }}
                                        </div>
                                        <div class="google-info-hint">
                                            Shown on receipts, A4 invoices, and customer displays.
                                        </div>
                                    </div>
                                    <span class="google-info-action">
                                        <img
                                            v-if="business.branding?.logo_url"
                                            :src="business.branding.logo_url"
                                            :alt="business.name || 'Logo'"
                                            class="google-info-avatar"
                                        />
                                        <span v-else class="google-info-avatar-fallback bg-primary bg-soft text-primary">
                                            {{ (business.name || 'B').slice(0, 2).toUpperCase() }}
                                        </span>
                                        <span v-if="uploadingLogo" class="spinner-border spinner-border-sm text-primary"></span>
                                        <Icon v-else icon="ri:camera-line" class="font-size-18" />
                                    </span>
                                </div>

                                <!-- Dynamic Identity Click-to-Edit Rows -->
                                <template v-for="row in identityRows" :key="row.key">
                                    <div
                                        v-if="!row.locked"
                                        role="button"
                                        tabindex="0"
                                        class="google-info-row is-clickable"
                                        @click="openFieldEditor(row)"
                                        @keydown.enter.prevent="openFieldEditor(row)"
                                        @keydown.space.self.prevent="openFieldEditor(row)"
                                    >
                                        <span class="google-info-label">
                                            <span class="google-info-label-icon" :class="row.iconTone || 'is-blue'" aria-hidden="true">
                                                <Icon :icon="row.icon" />
                                            </span>
                                            <span class="google-info-label-text">
                                                <span>{{ row.label }}</span>
                                                <FieldHelpTip
                                                    v-if="row.helpTip"
                                                    :title="row.helpTip.title"
                                                    :clue="row.helpTip.clue"
                                                    :text="row.helpTip.text"
                                                    :example="row.helpTip.example"
                                                />
                                            </span>
                                        </span>
                                        <div class="google-info-value-wrap">
                                            <div class="google-info-value" :class="{ 'text-muted': !row.displayValue }">
                                                {{ row.displayValue || row.emptyText || 'Not set' }}
                                            </div>
                                            <div v-if="row.hint" class="google-info-hint">{{ row.hint }}</div>
                                        </div>
                                        <span class="google-info-action">
                                            <Icon icon="ri:arrow-right-s-line" class="font-size-20" />
                                        </span>
                                    </div>
                                    <div v-else class="google-info-row">
                                        <span class="google-info-label">
                                            <span class="google-info-label-icon" :class="row.iconTone || 'is-slate'" aria-hidden="true">
                                                <Icon :icon="row.icon" />
                                            </span>
                                            <span class="google-info-label-text">
                                                <span>{{ row.label }}</span>
                                                <FieldHelpTip
                                                    v-if="row.helpTip"
                                                    :title="row.helpTip.title"
                                                    :clue="row.helpTip.clue"
                                                    :text="row.helpTip.text"
                                                    :example="row.helpTip.example"
                                                />
                                            </span>
                                        </span>
                                        <div class="google-info-value-wrap">
                                            <div class="google-info-value font-monospace">
                                                {{ row.displayValue || '—' }}
                                            </div>
                                            <div v-if="row.hint" class="google-info-hint">{{ row.hint }}</div>
                                        </div>
                                        <span class="google-info-action">
                                            <Icon icon="ri:lock-line" class="font-size-16 text-muted" />
                                        </span>
                                    </div>
                                </template>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 2: CONTACT & HEADQUARTERS -->
                    <div v-else-if="activeTab === 'contact'" class="card flat-card mb-0 google-info-card">
                        <div class="google-info-hero">
                            <div class="google-info-hero-icon" aria-hidden="true">
                                <Icon icon="ri:map-pin-2-line" />
                            </div>
                            <h4 class="fw-bold text-black mb-1">Contact &amp; headquarters</h4>
                            <p class="google-info-hero-subtitle">
                                Customer contact channels, Kenyan administrative address, and branch GPS map pins.
                            </p>
                        </div>

                        <div class="google-info-section p-3 p-md-4">
                            <div class="row g-3">
                                <!-- Left: Google-Style Contact & Physical Address Rows -->
                                <div class="col-lg-7">
                                    <div class="card border rounded-2 bg-white h-100 google-info-card contact-split-google mb-0">
                                        <!-- Group 1: Contact Channels -->
                                        <div class="google-info-section">
                                            <div class="google-info-card-head">
                                                <h5 class="fw-semibold text-black mb-1 font-size-16">Contact &amp; channels</h5>
                                                <p class="text-muted font-size-13 mb-0">
                                                    Click any field to update official phone, email, or online links shown on receipts and invoices.
                                                </p>
                                            </div>

                                            <div class="google-info-list">
                                                <div
                                                    v-for="row in contactChannelRows"
                                                    :key="row.key"
                                                    role="button"
                                                    tabindex="0"
                                                    class="google-info-row is-clickable"
                                                    @click="openFieldEditor(row)"
                                                    @keydown.enter.prevent="openFieldEditor(row)"
                                                    @keydown.space.self.prevent="openFieldEditor(row)"
                                                >
                                                    <span class="google-info-label">
                                                        <span class="google-info-label-icon" :class="row.iconTone || 'is-blue'" aria-hidden="true">
                                                            <Icon :icon="row.icon" />
                                                        </span>
                                                        <span class="google-info-label-text">
                                                            <span>{{ row.label }}</span>
                                                            <FieldHelpTip
                                                                v-if="row.helpTip"
                                                                :title="row.helpTip.title"
                                                                :clue="row.helpTip.clue"
                                                                :text="row.helpTip.text"
                                                                :example="row.helpTip.example"
                                                            />
                                                        </span>
                                                    </span>
                                                    <div class="google-info-value-wrap">
                                                        <div class="google-info-value" :class="{ 'text-muted': !row.displayValue }">
                                                            {{ row.displayValue || row.emptyText || 'Not set' }}
                                                        </div>
                                                        <div v-if="row.hint" class="google-info-hint">{{ row.hint }}</div>
                                                    </div>
                                                    <span class="google-info-action">
                                                        <Icon icon="ri:arrow-right-s-line" class="font-size-20" />
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- Group 2: Physical & Postal Address -->
                                        <div class="google-info-section">
                                            <div class="google-info-card-head d-flex flex-wrap align-items-center justify-content-between gap-2">
                                                <div>
                                                    <h5 class="fw-semibold text-black mb-1 font-size-16">Physical &amp; postal address</h5>
                                                    <p class="text-muted font-size-13 mb-0">
                                                        Street address, city, postal box, and Kenyan county/ward jurisdiction.
                                                    </p>
                                                </div>
                                                <span
                                                    v-if="mainBranchRecord"
                                                    class="badge bg-primary-subtle text-primary border border-primary-subtle font-size-11 fw-semibold d-inline-flex align-items-center gap-1"
                                                >
                                                    <Icon icon="ri:store-2-line" />
                                                    <span>Main Branch: {{ mainBranchRecord.name }}</span>
                                                </span>
                                            </div>

                                            <div class="google-info-list">
                                                <div
                                                    v-for="row in addressRows"
                                                    :key="row.key"
                                                    role="button"
                                                    tabindex="0"
                                                    class="google-info-row is-clickable"
                                                    @click="openFieldEditor(row)"
                                                    @keydown.enter.prevent="openFieldEditor(row)"
                                                    @keydown.space.self.prevent="openFieldEditor(row)"
                                                >
                                                    <span class="google-info-label">
                                                        <span class="google-info-label-icon" :class="row.iconTone || 'is-amber'" aria-hidden="true">
                                                            <Icon :icon="row.icon" />
                                                        </span>
                                                        <span class="google-info-label-text">
                                                            <span>{{ row.label }}</span>
                                                            <FieldHelpTip
                                                                v-if="row.helpTip"
                                                                :title="row.helpTip.title"
                                                                :clue="row.helpTip.clue"
                                                                :text="row.helpTip.text"
                                                                :example="row.helpTip.example"
                                                            />
                                                        </span>
                                                    </span>
                                                    <div class="google-info-value-wrap">
                                                        <div class="google-info-value" :class="{ 'text-muted': !row.displayValue }">
                                                            {{ row.displayValue || row.emptyText || 'Not set' }}
                                                        </div>
                                                        <div v-if="row.hint" class="google-info-hint">{{ row.hint }}</div>
                                                    </div>
                                                    <span class="google-info-action">
                                                        <Icon icon="ri:arrow-right-s-line" class="font-size-20" />
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- Right: Branch Physical Location Map Card (Always Visible) -->
                                <div class="col-lg-5">
                                    <div class="card border rounded-2 bg-white p-4 h-100 d-flex flex-column mb-0">
                                        <div class="d-flex align-items-center justify-content-between gap-2 mb-3 pb-2 border-bottom">
                                            <div class="d-flex align-items-center gap-2 min-w-0">
                                                <Icon icon="ri:map-2-line" class="fs-4 text-primary flex-shrink-0" />
                                                <div class="min-w-0">
                                                    <h5 class="fw-bold text-dark mb-0 font-size-15 text-truncate">Branch Physical Location</h5>
                                                    <p class="text-muted font-size-12 mb-0 text-truncate">Map pin used for delivery distance &amp; ETA.</p>
                                                </div>
                                            </div>
                                            <router-link
                                                to="/branches"
                                                class="btn btn-white btn-sm font-size-11 fw-semibold text-nowrap d-inline-flex align-items-center gap-1"
                                            >
                                                <span>Branches</span>
                                                <Icon icon="ri:arrow-right-up-line" class="fs-6" />
                                            </router-link>
                                        </div>

                                        <!-- Loading branches -->
                                        <div v-if="loadingBranches" class="py-2">
                                            <SkeletonLoader variant="card" :count="1" />
                                        </div>

                                        <template v-else-if="activeMapBranch">
                                            <!-- Branch selector (multi-branch) or branch pill (single-branch) -->
                                            <div class="mb-3">
                                                <div v-if="branchesList.length > 1">
                                                    <label class="form-label fw-bold font-size-12 mb-1">Viewing Branch</label>
                                                    <select
                                                        v-model="selectedMapBranchId"
                                                        class="form-select form-select-sm"
                                                        @change="onMapBranchChanged"
                                                    >
                                                        <option v-for="b in branchesList" :key="b.id" :value="b.id">
                                                            {{ b.name }}{{ b.is_main ? ' (Main Branch)' : '' }}
                                                        </option>
                                                    </select>
                                                </div>
                                                <div
                                                    v-else
                                                    class="d-flex align-items-center justify-content-between gap-2 p-2 rounded border"
                                                    style="background-color: #f8fafc;"
                                                >
                                                    <div class="d-flex align-items-center gap-2 min-w-0">
                                                        <Icon icon="ri:store-2-line" class="fs-5 text-primary flex-shrink-0" />
                                                        <span class="fw-bold font-size-13 text-dark text-truncate">{{ activeMapBranch.name }}</span>
                                                    </div>
                                                    <span v-if="activeMapBranch.is_main" class="badge bg-primary-subtle text-primary font-size-11">
                                                        Main Branch
                                                    </span>
                                                </div>
                                            </div>

                                            <!-- Map Preview or Empty Pin State -->
                                            <div v-if="mapPreviewCoords" class="mb-3">
                                                <GoogleMapPreview
                                                    :latitude="mapPreviewCoords.latitude"
                                                    :longitude="mapPreviewCoords.longitude"
                                                    :label="mapPreviewLabel"
                                                    height="240"
                                                    :zoom="16"
                                                />

                                                <div class="d-flex align-items-center justify-content-between gap-2 mt-2 flex-wrap">
                                                    <span class="font-monospace font-size-11 text-muted">
                                                        {{ Number(mapPreviewCoords.latitude).toFixed(5) }}, {{ Number(mapPreviewCoords.longitude).toFixed(5) }}
                                                    </span>
                                                    <a
                                                        :href="`https://www.google.com/maps?q=${mapPreviewCoords.latitude},${mapPreviewCoords.longitude}`"
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        class="font-size-11 fw-semibold text-primary text-decoration-none d-inline-flex align-items-center gap-1"
                                                    >
                                                        <span>Open in Google Maps</span>
                                                        <Icon icon="ri:external-link-line" />
                                                    </a>
                                                </div>
                                            </div>

                                            <div
                                                v-else
                                                class="rounded border d-flex flex-column align-items-center justify-content-center text-center p-4 mb-3"
                                                style="background-color: #f8fafc; min-height: 200px;"
                                            >
                                                <Icon icon="ri:map-pin-off-line" class="fs-1 text-muted mb-2" />
                                                <div class="fw-bold font-size-13 text-dark mb-1">No map pin set yet</div>
                                                <p class="text-muted font-size-12 mb-0" style="max-width: 260px;">
                                                    Search for <strong>{{ activeMapBranch.name }}</strong> below to pin its physical GPS location on the map.
                                                </p>
                                            </div>

                                            <!-- Quick Location Search & Pin Update -->
                                            <div class="mt-auto pt-3 border-top">
                                                <label class="form-label fw-bold font-size-12 mb-1 d-inline-flex align-items-center">
                                                    <span>{{ mapPreviewCoords ? 'Update Branch Map Pin' : 'Pin Branch Location' }}</span>
                                                    <FieldHelpTip
                                                        title="Branch GPS pin"
                                                        clue="Delivery ETA"
                                                        text="Sets the exact map pin for this branch so delivery riders get accurate coordinates and distance fees."
                                                        example="Search a building or landmark, pick a result, then click <code>Save Location Pin</code>."
                                                    />
                                                </label>
                                                <GoogleLocationInput
                                                    v-model="branchLocationQuery"
                                                    placeholder="Search building, street or landmark..."
                                                    @location-selected="onBranchMapPinSelected"
                                                    @location-cleared="onBranchMapPinCleared"
                                                />

                                                <div
                                                    v-if="pendingBranchPin"
                                                    class="d-flex align-items-center justify-content-between gap-2 mt-2 pt-1"
                                                >
                                                    <button
                                                        type="button"
                                                        class="btn btn-white btn-sm font-size-12"
                                                        :disabled="savingBranchPin"
                                                        @click="onBranchMapPinCleared"
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        type="button"
                                                        class="btn btn-primary btn-sm font-size-12 fw-semibold d-inline-flex align-items-center gap-1"
                                                        :disabled="savingBranchPin"
                                                        @click="saveBranchLocationPin"
                                                    >
                                                        <span v-if="savingBranchPin" class="spinner-border spinner-border-sm" role="status"></span>
                                                        <Icon v-else icon="ri:map-pin-add-line" class="fs-6" />
                                                        <span>{{ savingBranchPin ? 'Saving Pin...' : 'Save Location Pin' }}</span>
                                                    </button>
                                                </div>
                                                <div v-else class="text-muted font-size-11 mt-1">
                                                    Used as the starting point for POS delivery distance and ETA estimates.
                                                </div>
                                            </div>
                                        </template>

                                        <div
                                            v-else
                                            class="rounded border d-flex flex-column align-items-center justify-content-center text-center p-4 flex-grow-1"
                                            style="background-color: #f8fafc;"
                                        >
                                            <Icon icon="ri:store-2-line" class="fs-1 text-muted mb-2" />
                                            <div class="fw-bold font-size-13 text-dark mb-1">No branches found</div>
                                            <p class="text-muted font-size-12 mb-3">Create a branch to set its physical location on the map.</p>
                                            <router-link to="/branches" class="btn btn-primary btn-sm font-size-12">
                                                Go to Branches
                                            </router-link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 3: BRANDING & COLORS -->
                    <div v-else-if="activeTab === 'branding'" class="card flat-card mb-0 google-info-card">
                        <div class="google-info-hero">
                            <!-- Centered Interactive Business Logo Uploader -->
                            <div class="position-relative d-inline-block mb-3">
                                <button
                                    type="button"
                                    class="rounded-circle border bg-white p-1 d-inline-flex align-items-center justify-content-center overflow-hidden"
                                    style="width: 88px; height: 88px; border-color: #dbeafe !important;"
                                    :disabled="uploadingLogo"
                                    :title="business.branding?.logo_url ? 'Change & crop business logo' : 'Upload & crop business logo'"
                                    @click="triggerLogoUpload"
                                >
                                    <img
                                        v-if="business.branding?.logo_url"
                                        :src="business.branding.logo_url"
                                        :alt="business.name || 'Business logo'"
                                        class="w-100 h-100 rounded-circle object-fit-contain"
                                    />
                                    <span
                                        v-else
                                        class="w-100 h-100 rounded-circle d-inline-flex align-items-center justify-content-center"
                                        style="background-color: #eff6ff; color: #2b5aed; font-size: 32px;"
                                    >
                                        <Icon icon="ri:palette-line" />
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    class="btn btn-white border rounded-circle p-0 position-absolute bottom-0 end-0 d-flex align-items-center justify-content-center"
                                    style="width: 28px; height: 28px; border-color: #cbd5e1 !important;"
                                    :disabled="uploadingLogo"
                                    title="Upload & crop logo"
                                    @click="triggerLogoUpload"
                                >
                                    <span v-if="uploadingLogo" class="spinner-border spinner-border-sm text-primary" style="width: 12px; height: 12px;"></span>
                                    <Icon v-else icon="ri:camera-line" class="font-size-13 text-dark" />
                                </button>
                            </div>

                            <h4 class="fw-bold text-black mb-1 d-flex align-items-center justify-content-center gap-1">
                                <span>Branding &amp; colors</span>
                                <FieldHelpTip
                                    title="Business logo"
                                    clue="Square 1:1"
                                    text="Accepts PNG, JPG, or WebP. Clicking the centered emblem opens an interactive square cropper for receipts, A4 headers, and customer displays."
                                    example="Use a transparent PNG logo for crisp headers."
                                />
                            </h4>
                            <p class="google-info-hero-subtitle mb-3">
                                Business logo and brand color palette applied across POS tills, customer displays, and receipts.
                            </p>

                            <div class="d-flex align-items-center justify-content-center gap-2 flex-wrap">
                                <button
                                    type="button"
                                    class="btn btn-white border btn-sm font-size-12 d-inline-flex align-items-center gap-1"
                                    :disabled="uploadingLogo"
                                    @click="triggerLogoUpload"
                                >
                                    <span v-if="uploadingLogo" class="spinner-border spinner-border-sm"></span>
                                    <Icon v-else icon="ri:crop-line" />
                                    <span>{{ uploadingLogo ? 'Saving...' : (business.branding?.logo_url ? 'Change & crop logo' : 'Upload & crop logo') }}</span>
                                </button>

                                <button
                                    v-if="business.branding?.logo_url"
                                    type="button"
                                    class="btn btn-soft-danger border border-danger-subtle btn-sm font-size-12 d-inline-flex align-items-center gap-1"
                                    :disabled="uploadingLogo"
                                    @click="removeLogo"
                                >
                                    <Icon icon="ri:delete-bin-line" />
                                    <span>Remove logo</span>
                                </button>
                            </div>
                        </div>

                        <div class="google-info-section p-3 p-md-4">
                            <div class="row g-3">
                                <!-- Left: Google-Style Brand Colors -->
                                <div class="col-lg-7">
                                    <div class="card border rounded-2 bg-white h-100 google-info-card contact-split-google mb-0">
                                        <!-- Brand Colors -->
                                        <div class="google-info-section">
                                            <div class="google-info-card-head">
                                                <h5 class="fw-semibold text-black mb-1 font-size-16">Brand colors</h5>
                                                <p class="text-muted font-size-13 mb-0">
                                                    Click any color setting to customize primary buttons, badges, or pick a curated palette pair.
                                                </p>
                                            </div>

                                            <div class="google-info-list">
                                                <div
                                                    v-for="row in brandingColorRows"
                                                    :key="row.key"
                                                    role="button"
                                                    tabindex="0"
                                                    class="google-info-row is-clickable"
                                                    @click="openFieldEditor(row)"
                                                    @keydown.enter.prevent="openFieldEditor(row)"
                                                    @keydown.space.self.prevent="openFieldEditor(row)"
                                                >
                                                    <span class="google-info-label">
                                                        <span class="google-info-label-icon" :class="row.iconTone || 'is-indigo'" aria-hidden="true">
                                                            <Icon :icon="row.icon" />
                                                        </span>
                                                        <span class="google-info-label-text">
                                                            <span>{{ row.label }}</span>
                                                            <FieldHelpTip
                                                                v-if="row.helpTip"
                                                                :title="row.helpTip.title"
                                                                :clue="row.helpTip.clue"
                                                                :text="row.helpTip.text"
                                                                :example="row.helpTip.example"
                                                            />
                                                        </span>
                                                    </span>
                                                    <div class="google-info-value-wrap">
                                                        <div class="google-info-value d-flex align-items-center gap-2 flex-wrap">
                                                            <span v-if="row.swatches?.length" class="d-inline-flex align-items-center gap-1">
                                                                <span
                                                                    v-for="(hex, sIdx) in row.swatches"
                                                                    :key="`${row.key}-sw-${sIdx}`"
                                                                    class="rounded-circle border d-inline-block"
                                                                    :style="{ width: '16px', height: '16px', backgroundColor: hex }"
                                                                ></span>
                                                            </span>
                                                            <span :class="{ 'font-monospace': row.control === 'color' }">{{ row.displayValue }}</span>
                                                        </div>
                                                        <div v-if="row.hint" class="google-info-hint">{{ row.hint }}</div>
                                                    </div>
                                                    <span class="google-info-action">
                                                        <Icon icon="ri:arrow-right-s-line" class="font-size-20" />
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- Right: Live Document Header Preview (Always Visible) -->
                                <div class="col-lg-5">
                                    <div class="card border rounded-2 bg-white p-4 h-100 d-flex flex-column mb-0">
                                        <div class="d-flex align-items-center justify-content-between gap-2 mb-3 pb-2 border-bottom">
                                            <div class="d-flex align-items-center gap-2 min-w-0">
                                                <Icon icon="ri:eye-line" class="fs-5 text-primary flex-shrink-0" />
                                                <h6 class="fw-bold text-dark font-size-14 mb-0 text-truncate">Live Document Header Preview</h6>
                                            </div>
                                            <button
                                                type="button"
                                                class="btn btn-white border btn-sm font-size-11 py-1 px-2 text-nowrap d-inline-flex align-items-center gap-1"
                                                @click="showReportPreviewModal = true"
                                            >
                                                <Icon icon="ri:layout-top-2-line" />
                                                <span>Designer</span>
                                            </button>
                                        </div>

                                        <!-- Live Scaled Document Letterhead & Accent Ribbon -->
                                        <div
                                            class="rounded-2 border bg-light p-2 mb-3 overflow-hidden d-flex justify-content-center align-items-start"
                                            style="height: 225px; user-select: none;"
                                        >
                                            <div
                                                class="border bg-white"
                                                style="zoom: 0.44; width: 794px; pointer-events: none; transform-origin: top center;"
                                            >
                                                <ReportDocumentPreview
                                                    :full-size="true"
                                                    :header-style="form.report_header_style || 'angled_ribbon'"
                                                    :font-pairing="form.report_font_pairing || 'corporate'"
                                                    :font-scale="form.report_font_scale || 'standard'"
                                                    palette-id="brand_primary"
                                                    :logo-position="form.report_logo_position || 'left'"
                                                    :show-branch="form.report_show_branch"
                                                    :show-kra-pin="form.report_show_kra_pin"
                                                    :show-tagline="form.report_show_tagline"
                                                    :show-signature="form.report_show_signature"
                                                    :signature-labels="form.report_signature_labels"
                                                    :primary-color="form.primary_color || '#2b59ff'"
                                                    :accent-color="form.accent_color || '#10b981'"
                                                    :business-name="form.name || 'YOUR BUSINESS NAME'"
                                                    :branch-name="business.main_branch?.name || ''"
                                                    :logo-url="business.branding?.logo_url || ''"
                                                    :address="form.address_line || ''"
                                                    :phone="form.phone || ''"
                                                    :email="form.email || ''"
                                                    :kra-pin="form.kra_pin || ''"
                                                    :footer-label="form.report_footer_label || 'Confidential · Internal Management Report'"
                                                    :disclaimer="form.report_disclaimer || 'The amounts shown on this report reflect recorded POS transactions as at this report generation date.'"
                                                    :prepared-by="authStore.user?.name || 'Business Owner'"
                                                />
                                            </div>
                                        </div>

                                        <!-- Active Palette Summary & Shortcut Bar -->
                                        <div class="mt-auto pt-2 border-top d-flex align-items-center justify-content-between gap-2 flex-wrap">
                                            <div class="d-flex align-items-center gap-3">
                                                <div class="d-flex align-items-center gap-2">
                                                    <span
                                                        class="rounded-2 border d-inline-block"
                                                        :style="{ width: '20px', height: '20px', backgroundColor: form.primary_color || '#2b59ff' }"
                                                    ></span>
                                                    <div>
                                                        <small class="text-muted d-block font-size-10 lh-1">Primary</small>
                                                        <span class="font-monospace fw-semibold font-size-11 text-dark">{{ form.primary_color || '#2b59ff' }}</span>
                                                    </div>
                                                </div>
                                                <div class="d-flex align-items-center gap-2">
                                                    <span
                                                        class="rounded-2 border d-inline-block"
                                                        :style="{ width: '20px', height: '20px', backgroundColor: form.accent_color || '#10b981' }"
                                                    ></span>
                                                    <div>
                                                        <small class="text-muted d-block font-size-10 lh-1">Accent</small>
                                                        <span class="font-monospace fw-semibold font-size-11 text-dark">{{ form.accent_color || '#10b981' }}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                class="btn btn-link btn-sm p-0 font-size-11 fw-semibold text-decoration-none d-inline-flex align-items-center gap-1"
                                                @click="setTab('documents'); activeDocType = 'reports'"
                                            >
                                                <span>More layouts</span>
                                                <Icon icon="ri:arrow-right-line" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 4: DOCUMENTS, INVOICES & PRINTING -->
                    <div v-else-if="activeTab === 'documents'" class="card flat-card mb-0 google-info-card">
                        <div class="google-info-hero">
                            <div class="google-info-hero-icon" aria-hidden="true">
                                <Icon icon="ri:file-list-3-line" />
                            </div>
                            <h4 class="fw-bold text-black mb-1">Documents &amp; printing</h4>
                            <p class="google-info-hero-subtitle">
                                POS thermal receipts, A4 commercial invoice templates, report headers, and bank remittance details.
                            </p>
                        </div>

                        <div class="google-info-section p-3 p-md-4">
                            <div class="row g-3">
                        <!-- Left: Vertical Sub-Navigation Menu -->
                        <div class="col-lg-3 col-md-4">
                            <div class="card border rounded-2 bg-white overflow-hidden mb-3">
                                <div class="p-3 border-bottom bg-light">
                                    <h6 class="fw-bold text-dark mb-0 font-size-13 d-flex align-items-center gap-2">
                                        <Icon icon="ri:file-list-3-line" class="fs-5 text-primary" />
                                        <span>Document Layouts</span>
                                    </h6>
                                    <small class="text-muted font-size-11">Configure prints &amp; templates</small>
                                </div>

                                <div class="p-2 d-flex flex-column gap-1">
                                    <button v-for="doc in docTypes" :key="doc.key" type="button"
                                        class="doc-menu-btn text-start p-2 px-3 rounded-2 border-0 bg-transparent d-flex align-items-center justify-content-between"
                                        :class="{ active: activeDocType === doc.key }"
                                        @click="activeDocType = doc.key">
                                        <div class="d-flex align-items-center gap-2 min-w-0">
                                            <div class="doc-menu-icon-box rounded-2 d-flex align-items-center justify-content-center"
                                                :class="activeDocType === doc.key ? 'bg-primary text-white' : 'bg-light text-muted'">
                                                <Icon :icon="doc.icon" class="fs-5" />
                                            </div>
                                            <div class="min-w-0">
                                                <div class="fw-semibold font-size-12 text-dark text-truncate doc-title">{{ doc.label }}</div>
                                                <small class="text-muted font-size-10 text-truncate d-block">{{ doc.desc }}</small>
                                            </div>
                                        </div>
                                        <span class="badge font-size-9 px-1 py-0 border flex-shrink-0"
                                            :class="activeDocType === doc.key ? 'bg-primary-subtle text-primary border-primary-subtle' : 'bg-light text-muted'">
                                            {{ doc.badge }}
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- Right: Document Content Pane -->
                        <div class="col-lg-9 col-md-8">
                            <!-- 1. POS Thermal Receipts (58mm / 80mm) -->
                            <div v-show="activeDocType === 'thermal'" class="row g-3">
                                <div class="col-lg-7">
                                    <div class="card border rounded-2 bg-white p-4 h-100">
                                        <div class="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                                            <Icon icon="ri:printer-line" class="fs-4 text-primary" />
                                            <div>
                                                <h5 class="fw-bold text-dark mb-0 font-size-15">POS Thermal Receipts</h5>
                                                <p class="text-muted font-size-12 mb-0">Roll printer width, logo mode, KRA PIN display, and footer notes.</p>
                                            </div>
                                        </div>

                                        <!-- Default POS Printer Type (58mm / 80mm / A4) -->
                                        <div class="mb-3">
                                            <label class="form-label fw-bold font-size-12 d-inline-flex align-items-center">
                                                <span>Default POS Printer &amp; Receipt Format</span>
                                                <FieldHelpTip
                                                    title="POS printer paper size"
                                                    clue="Counter print"
                                                    text="Choose the roll width matching your counter thermal printer so itemized columns wrap cleanly without clipping text."
                                                    example="Small desk printers use <code>58mm</code>; wide restaurant printers use <code>80mm</code>."
                                                />
                                            </label>
                                            <div class="row g-2">
                                                <div class="col-md-4">
                                                    <div class="paper-width-card p-3 rounded-2 border cursor-pointer h-100"
                                                        :class="{ 'border-primary bg-primary-subtle': form.receipt_printer_type === 'thermal_58' }"
                                                        @click="form.receipt_printer_type = 'thermal_58'; form.receipt_paper_width = '58mm'">
                                                        <div class="d-flex align-items-center justify-content-between mb-1">
                                                            <span class="fw-bold font-size-13 text-dark">58mm Thermal</span>
                                                            <Icon class="fs-5"
                                                                :icon="form.receipt_printer_type === 'thermal_58' ? 'ri:checkbox-circle-fill' : 'ri:checkbox-blank-circle-line'"
                                                                :class="form.receipt_printer_type === 'thermal_58' ? 'text-primary' : 'text-muted'" />
                                                        </div>
                                                        <p class="text-muted font-size-11 mb-0">2-inch handheld / bluetooth roll printers.</p>
                                                    </div>
                                                </div>

                                                <div class="col-md-4">
                                                    <div class="paper-width-card p-3 rounded-2 border cursor-pointer h-100"
                                                        :class="{ 'border-primary bg-primary-subtle': form.receipt_printer_type === 'thermal_80' }"
                                                        @click="form.receipt_printer_type = 'thermal_80'; form.receipt_paper_width = '80mm'">
                                                        <div class="d-flex align-items-center justify-content-between mb-1">
                                                            <span class="fw-bold font-size-13 text-dark">80mm Thermal</span>
                                                            <Icon class="fs-5"
                                                                :icon="form.receipt_printer_type === 'thermal_80' ? 'ri:checkbox-circle-fill' : 'ri:checkbox-blank-circle-line'"
                                                                :class="form.receipt_printer_type === 'thermal_80' ? 'text-primary' : 'text-muted'" />
                                                        </div>
                                                        <p class="text-muted font-size-11 mb-0">3-inch desktop thermal receipt printers.</p>
                                                    </div>
                                                </div>

                                                <div class="col-md-4">
                                                    <div class="paper-width-card p-3 rounded-2 border cursor-pointer h-100"
                                                        :class="{ 'border-primary bg-primary-subtle': form.receipt_printer_type === 'a4' }"
                                                        @click="form.receipt_printer_type = 'a4'">
                                                        <div class="d-flex align-items-center justify-content-between mb-1">
                                                            <span class="fw-bold font-size-13 text-dark">A4 Sheet</span>
                                                            <Icon class="fs-5"
                                                                :icon="form.receipt_printer_type === 'a4' ? 'ri:checkbox-circle-fill' : 'ri:checkbox-blank-circle-line'"
                                                                :class="form.receipt_printer_type === 'a4' ? 'text-primary' : 'text-muted'" />
                                                        </div>
                                                        <p class="text-muted font-size-11 mb-0">Standard laser / inkjet office printers.</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- Logo Display Mode -->
                                        <div class="mb-3">
                                            <label class="form-label fw-bold font-size-12">Receipt Logo Rendering</label>
                                            <div class="d-flex align-items-center gap-3">
                                                <div class="form-check">
                                                    <input class="form-check-input" type="radio" value="mono" v-model="form.receipt_logo" id="r_logo_mono" />
                                                    <label class="form-check-label font-size-12" for="r_logo_mono">
                                                        Monochrome (Recommended)
                                                    </label>
                                                </div>
                                                <div class="form-check">
                                                    <input class="form-check-input" type="radio" value="full" v-model="form.receipt_logo" id="r_logo_full" />
                                                    <label class="form-check-label font-size-12" for="r_logo_full">
                                                        Full Color
                                                    </label>
                                                </div>
                                                <div class="form-check">
                                                    <input class="form-check-input" type="radio" value="none" v-model="form.receipt_logo" id="r_logo_none" />
                                                    <label class="form-check-label font-size-12" for="r_logo_none">
                                                        No Logo (Text Only)
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- Show KRA PIN toggle -->
                                        <div class="mb-3 d-flex align-items-center justify-content-between p-3 rounded-2 border bg-light">
                                            <div>
                                                <div class="fw-bold text-dark font-size-12">Print KRA PIN on Receipts</div>
                                                <div class="text-muted font-size-11">Prints the business KRA PIN on customer receipts for tax records.</div>
                                            </div>
                                            <div class="form-check form-switch design-switch m-0">
                                                <input class="form-check-input" type="checkbox" role="switch" v-model="form.receipt_show_kra_pin" />
                                            </div>
                                        </div>

                                        <!-- Printed Copies -->
                                        <div class="mb-3">
                                            <label class="form-label fw-bold font-size-12">Default Printed Copies</label>
                                            <div class="d-flex align-items-center gap-2">
                                                <button v-for="num in [1, 2, 3]" :key="num" type="button"
                                                    @click="form.receipt_copies = num"
                                                    class="btn btn-sm px-3 py-1 font-size-12 border"
                                                    :class="form.receipt_copies === num ? 'btn-primary text-white' : 'btn-light'">
                                                    {{ num }} {{ num === 1 ? 'Copy (Customer)' : (num === 2 ? 'Copies (Customer + Kitchen)' : 'Copies') }}
                                                </button>
                                            </div>
                                        </div>

                                        <!-- Footer Note -->
                                        <div class="mb-0">
                                            <label class="form-label fw-bold font-size-12">Custom Footer Message</label>
                                            <textarea v-model="form.receipt_footer" class="form-control" rows="3"
                                                placeholder="Thank you for your business! Karibu tena." maxlength="500"></textarea>
                                        </div>
                                    </div>
                                </div>

                                <!-- Right: Thermal Receipt Preview -->
                                <div class="col-lg-5">
                                    <div class="card border rounded-2 bg-white p-4 h-100 d-flex flex-column align-items-center">
                                        <h6 class="fw-bold text-dark font-size-13 mb-3 align-self-start d-flex align-items-center gap-2">
                                            <Icon icon="ri:printer-line" class="fs-5 text-primary" />
                                            <span>Thermal Paper Live Preview</span>
                                        </h6>

                                        <div class="thermal-receipt-sheet p-3 rounded-1 border shadow-none"
                                            :style="{ width: form.receipt_paper_width === '80mm' ? '300px' : '250px' }">
                                            <div class="text-center mb-2">
                                                <div v-if="form.receipt_logo !== 'none' && business.branding?.logo_url" class="mb-1">
                                                    <img :src="business.branding.logo_url" alt="Receipt Logo" class="img-fluid"
                                                        :style="{
                                                            maxHeight: '44px',
                                                            filter: form.receipt_logo === 'mono' ? 'grayscale(100%) contrast(150%)' : 'none'
                                                        }" />
                                                </div>
                                                <div class="fw-bold font-size-14 text-dark text-uppercase tracking-wider lh-1">
                                                    {{ form.name || 'YOUR BUSINESS NAME' }}
                                                </div>
                                                <div class="font-size-10 text-muted mt-1">
                                                    {{ form.address_line || 'Main Branch, Nairobi' }}
                                                </div>
                                                <div v-if="form.phone" class="font-size-10 text-muted">
                                                    Tel: {{ form.phone }}
                                                </div>
                                                <div v-if="form.receipt_show_kra_pin && form.kra_pin" class="font-size-10 text-dark fw-bold mt-1">
                                                    KRA PIN: {{ form.kra_pin }}
                                                </div>
                                            </div>

                                            <div class="receipt-divider border-top border-dashed my-2"></div>

                                            <div class="font-size-10 text-muted d-flex justify-content-between">
                                                <span>Rcpt #10492</span>
                                                <span>20/11/2026 14:32</span>
                                            </div>
                                            <div class="font-size-10 text-muted d-flex justify-content-between">
                                                <span>Cashier: Jane</span>
                                                <span>Till: Counter 1</span>
                                            </div>

                                            <div class="receipt-divider border-top border-dashed my-2"></div>

                                            <div class="receipt-items font-size-11">
                                                <div class="d-flex justify-content-between mb-1">
                                                    <span class="text-truncate" style="max-width: 65%;">1x Tusker Lager 500ml</span>
                                                    <span class="fw-bold">KES 300.00</span>
                                                </div>
                                                <div class="d-flex justify-content-between mb-1">
                                                    <span class="text-truncate" style="max-width: 65%;">2x White Cap 500ml</span>
                                                    <span class="fw-bold">KES 600.00</span>
                                                </div>
                                                <div class="d-flex justify-content-between">
                                                    <span class="text-truncate" style="max-width: 65%;">1x Mineral Water 500ml</span>
                                                    <span class="fw-bold">KES 100.00</span>
                                                </div>
                                            </div>

                                            <div class="receipt-divider border-top border-dashed my-2"></div>

                                            <div class="receipt-totals font-size-11">
                                                <div class="d-flex justify-content-between text-muted font-size-10">
                                                    <span>Subtotal</span>
                                                    <span>KES 862.07</span>
                                                </div>
                                                <div class="d-flex justify-content-between text-muted font-size-10">
                                                    <span>VAT (16% Included)</span>
                                                    <span>KES 137.93</span>
                                                </div>
                                                <div class="d-flex justify-content-between fw-bold font-size-13 text-dark mt-1 pt-1 border-top">
                                                    <span>TOTAL</span>
                                                    <span>KES 1,000.00</span>
                                                </div>
                                                <div class="d-flex justify-content-between text-muted font-size-10 mt-1">
                                                    <span>Paid: M-PESA</span>
                                                    <span>KES 1,000.00</span>
                                                </div>
                                            </div>

                                            <div class="receipt-divider border-top border-dashed my-2"></div>

                                            <div class="text-center font-size-10 text-muted mt-2">
                                                {{ form.receipt_footer || 'Thank you for shopping with us! Karibu tena.' }}
                                            </div>

                                            <div class="text-center mt-2 opacity-75">
                                                <div class="font-monospace font-size-8 text-muted">|||| | | ||| |||| | ||| ||</div>
                                                <div class="font-size-8 text-muted">PAY-{{ business.human_code }}-10492</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 2. Commercial Tax Invoices (A4) with Template Selection -->
                            <div v-show="activeDocType === 'invoice'" class="row g-3">
                                <div class="col-12">
                                    <div class="card border rounded-2 bg-white p-4">
                                        <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                                            <div class="d-flex align-items-center gap-2">
                                                <Icon icon="ri:file-text-line" class="fs-4 text-primary" />
                                                <div>
                                                    <h5 class="fw-bold text-dark mb-0 font-size-15">Commercial Tax Invoice (A4)</h5>
                                                    <p class="text-muted font-size-12 mb-0">Select an A4 invoice design template and configure corporate billing rules.</p>
                                                </div>
                                            </div>
                                            <span class="badge bg-primary-subtle text-primary border border-primary-subtle font-size-11 px-2 py-1">
                                                A4 Standard Format
                                            </span>
                                        </div>

                                        <!-- A4 Invoice Template Grid -->
                                        <label class="form-label fw-bold font-size-12 mb-2">Choose Invoice Layout Template</label>
                                        <div class="row g-3 mb-4">
                                            <div v-for="tpl in a4Templates" :key="tpl.id" class="col-md-3 col-sm-6">
                                                <div class="template-card p-2 rounded-2 border cursor-pointer h-100 position-relative transition-all"
                                                    :class="{ 'active-template border-primary': form.invoice_template === tpl.id }"
                                                    @click="form.invoice_template = tpl.id">
                                                    <div class="d-flex align-items-center justify-content-between mb-2">
                                                        <span class="badge font-size-10 px-2 py-1"
                                                            :class="form.invoice_template === tpl.id ? 'bg-primary text-white' : 'bg-light text-muted'">
                                                            {{ tpl.badge }}
                                                        </span>
                                                        <Icon class="fs-5"
                                                            :icon="form.invoice_template === tpl.id ? 'ri:checkbox-circle-fill' : 'ri:checkbox-blank-circle-line'"
                                                            :class="form.invoice_template === tpl.id ? 'text-primary' : 'text-muted'" />
                                                    </div>

                                                    <!-- Live Appropriate Document Rendered in the Select Button at 0.15 micro-scale -->
                                                    <div class="template-thumbnail-box rounded border bg-light mb-2 d-flex align-items-start justify-content-center position-relative overflow-hidden"
                                                        style="height: 145px; cursor: pointer; user-select: none;">
                                                        <div class="micro-doc-preview w-100 d-flex justify-content-center"
                                                            style="zoom: 0.145; width: 794px; pointer-events: none; transform-origin: top center;">
                                                            <component :is="templateComponentMap[tpl.id] || InvoiceTwo"
                                                                :business="liveBusinessData" :items="invoiceItems" />
                                                        </div>
                                                    </div>

                                                    <div class="fw-bold font-size-12 text-dark">{{ tpl.name }}</div>
                                                    <p class="text-muted font-size-11 mb-0 mt-1 lh-sm">{{ tpl.desc }}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- Invoice Parameters -->
                                        <div class="row g-3">
                                            <div class="col-md-4">
                                                <label class="form-label fw-bold font-size-12">Invoice Number Prefix</label>
                                                <input type="text" v-model="form.invoice_prefix" class="form-control"
                                                    placeholder="INV-" maxlength="20" />
                                                <small class="text-muted font-size-11">e.g. INV-2026-0001</small>
                                            </div>

                                            <div class="col-md-4">
                                                <label class="form-label fw-bold font-size-12">Default Payment Terms</label>
                                                <select v-model="form.invoice_payment_terms" class="form-select font-size-12">
                                                    <option value="Due on Receipt">Due on Receipt</option>
                                                    <option value="Net 7 days">Net 7 days</option>
                                                    <option value="Net 14 days">Net 14 days</option>
                                                    <option value="Net 30 days">Net 30 days</option>
                                                    <option value="Net 60 days">Net 60 days</option>
                                                </select>
                                            </div>

                                            <div class="col-md-4">
                                                <label class="form-label fw-bold font-size-12">Bank &amp; M-Pesa Remittance</label>
                                                <div class="d-flex align-items-center justify-content-between p-2 rounded border bg-light">
                                                    <span class="font-size-12 text-dark">Print Bank Accounts</span>
                                                    <div class="form-check form-switch design-switch m-0">
                                                        <input class="form-check-input" type="checkbox" role="switch" v-model="form.invoice_show_bank" />
                                                    </div>
                                                </div>
                                            </div>

                                            <div class="col-12">
                                                <label class="form-label fw-bold font-size-12">Invoice Terms &amp; Conditions Note</label>
                                                <textarea v-model="form.invoice_terms" class="form-control font-size-12" rows="3"
                                                    placeholder="e.g. Payment is due within 14 days. Goods remain property of the seller until paid in full."></textarea>
                                            </div>
                                        </div>

                                        <!-- A4 Interactive Live Preview Box with the Project Invoices Designs -->
                                        <div class="mt-4 pt-3 border-top">
                                            <div class="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                                                <div>
                                                    <h6 class="fw-bold text-dark font-size-13 mb-0 d-flex align-items-center gap-2">
                                                        <Icon icon="ri:eye-line" class="fs-5 text-primary" />
                                                        <span>Live Template Render: {{ currentTemplateName }}</span>
                                                    </h6>
                                                    <small class="text-muted font-size-11">Direct rendering of the actual invoice template component from the project</small>
                                                </div>

                                                <div class="d-flex align-items-center gap-2 flex-wrap">
                                                    <button type="button" @click="showDocPreviewModal = true"
                                                        class="btn btn-sm btn-primary d-flex align-items-center gap-1 font-size-12 shadow-none px-3">
                                                        <Icon icon="ri:file-text-line" class="fs-5" />
                                                        <span>Preview as Document</span>
                                                    </button>
                                                    <button type="button" @click="showItemEditor = !showItemEditor"
                                                        class="btn btn-sm btn-white border d-flex align-items-center gap-1 font-size-12 shadow-none">
                                                        <Icon icon="ri:list-settings-line" class="text-primary" />
                                                        <span>{{ showItemEditor ? 'Hide Line Items' : 'Customize Line Items' }}</span>
                                                    </button>
                                                    <router-link to="/invoices/templates" target="_blank"
                                                        class="btn btn-sm btn-white border d-flex align-items-center gap-1 font-size-12 shadow-none">
                                                        <Icon icon="ri:external-link-line" class="text-primary" />
                                                        <span>Templates Center</span>
                                                    </router-link>
                                                    <span class="badge bg-light text-muted border font-size-11">210mm × 297mm (A4)</span>
                                                </div>
                                            </div>

                                            <!-- Optional Live Line Items Editor for Realistic Dynamic Invoices -->
                                            <div v-if="showItemEditor" class="mb-3 p-3 bg-light rounded-2 border">
                                                <div class="d-flex align-items-center justify-content-between mb-2">
                                                    <div>
                                                        <div class="fw-bold font-size-12 text-dark">Dynamic Invoice Line Items</div>
                                                        <small class="text-muted font-size-11">Add or adjust items to see dynamic totals, taxes, and layouts adapt in real time</small>
                                                    </div>
                                                    <button type="button" class="btn btn-sm btn-white border font-size-11 shadow-none" @click="addItem">
                                                        <Icon icon="ri:add-line" class="text-primary me-1" /> Add Item
                                                    </button>
                                                </div>
                                                <div class="table-responsive">
                                                    <table class="table table-sm border bg-white mb-0 font-size-12 align-middle">
                                                        <thead class="table-light">
                                                            <tr>
                                                                <th>Item Name / Title</th>
                                                                <th>Description</th>
                                                                <th class="text-center" style="width: 80px;">Qty</th>
                                                                <th class="text-end" style="width: 140px;">Price (KES)</th>
                                                                <th class="text-end" style="width: 140px;">Total (KES)</th>
                                                                <th style="width: 40px;"></th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            <tr v-for="(it, idx) in invoiceItems" :key="it.id">
                                                                <td>
                                                                    <input type="text" v-model="it.name" class="form-control form-control-sm font-size-12" placeholder="Item name" />
                                                                </td>
                                                                <td>
                                                                    <input type="text" v-model="it.description" class="form-control form-control-sm font-size-12" placeholder="Item description" />
                                                                </td>
                                                                <td>
                                                                    <input type="number" v-model.number="it.qty" min="1" class="form-control form-control-sm font-size-12 text-center" />
                                                                </td>
                                                                <td>
                                                                    <input type="number" v-model.number="it.price" step="100" class="form-control form-control-sm font-size-12 text-end" />
                                                                </td>
                                                                <td class="text-end fw-semibold text-dark">
                                                                    {{ (it.qty * it.price).toLocaleString('en-US', { minimumFractionDigits: 2 }) }}
                                                                </td>
                                                                <td class="text-center">
                                                                    <button type="button" class="btn btn-sm btn-link text-danger p-0" @click="removeItem(idx)" :disabled="invoiceItems.length <= 1">
                                                                        <Icon icon="ri:delete-bin-line" />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>

                                            <!-- Scaled A4 Preview Container with the Actual Imported Vue Template Components -->
                                            <div class="a4-preview-viewport p-4 rounded-2 border bg-light overflow-auto d-flex justify-content-center">
                                                <div class="user-template-canvas w-100 d-flex justify-content-center" style="zoom: 0.9;">
                                                    <component :is="templateComponentMap[form.invoice_template] || InvoiceTwo"
                                                        :business="liveBusinessData" :items="invoiceItems" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 3. Official Payment Receipts (A4) -->
                            <div v-show="activeDocType === 'receipt'" class="row g-3">
                                <div class="col-12">
                                    <div class="card border rounded-2 bg-white p-4">
                                        <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                                            <div class="d-flex align-items-center gap-2">
                                                <Icon icon="ri:file-shield-2-line" class="fs-4 text-primary" />
                                                <div>
                                                    <h5 class="fw-bold text-dark mb-0 font-size-15">Official Payment Receipts (A4)</h5>
                                                    <p class="text-muted font-size-12 mb-0">Formal stamped receipts for cash, cheque, bank transfer (EFT/RTGS), and bulk settlements.</p>
                                                </div>
                                            </div>
                                            <span class="badge bg-primary-subtle text-primary border border-primary-subtle font-size-11 px-2 py-1">
                                                A4 Stamped Voucher
                                            </span>
                                        </div>

                                        <div class="row g-3 mb-4">
                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12">Receipt Number Prefix</label>
                                                <input type="text" v-model="form.receipt_prefix" class="form-control"
                                                    placeholder="RCT-" maxlength="20" />
                                                <small class="text-muted font-size-11">e.g. RCT-2026-0001</small>
                                            </div>
                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12">Supported Payment Instruments</label>
                                                <div class="d-flex align-items-center gap-2 flex-wrap pt-1">
                                                    <span class="badge bg-light text-dark border font-size-11 py-1 px-2"><Icon icon="ri:money-dollar-circle-line" class="me-1 text-success" /> Cash</span>
                                                    <span class="badge bg-light text-dark border font-size-11 py-1 px-2"><Icon icon="ri:smartphone-line" class="me-1 text-success" /> M-Pesa</span>
                                                    <span class="badge bg-light text-dark border font-size-11 py-1 px-2"><Icon icon="ri:bank-line" class="me-1 text-primary" /> EFT / RTGS</span>
                                                    <span class="badge bg-light text-dark border font-size-11 py-1 px-2"><Icon icon="ri:file-paper-2-line" class="me-1 text-secondary" /> Cheque</span>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- Live A4 Official Receipt Mockup -->
                                        <div class="a4-preview-viewport p-4 rounded-2 border bg-light overflow-auto d-flex justify-content-center">
                                            <div class="a4-paper-sheet bg-white p-5 rounded-1 border shadow-none"
                                                :style="{ borderColor: form.primary_color || '#2b59ff' }">
                                                <div class="d-flex justify-content-between align-items-start pb-3 border-bottom mb-4">
                                                    <div class="d-flex align-items-center gap-3">
                                                        <img v-if="business.branding?.logo_url" :src="business.branding.logo_url"
                                                            alt="Logo" class="img-fluid" style="max-height: 52px;" />
                                                        <div v-else class="rounded-2 p-2 bg-light border text-primary">
                                                            <Icon icon="ri:building-2-line" class="fs-2" />
                                                        </div>
                                                        <div>
                                                            <h4 class="fw-bold text-dark mb-0">{{ form.name || 'YOUR BUSINESS NAME' }}</h4>
                                                            <div class="text-muted font-size-12">{{ form.address_line || 'Main Headquarters, Nairobi, Kenya' }}</div>
                                                            <div class="text-muted font-size-11">Tel: {{ form.phone || '+254 700 000 000' }}</div>
                                                            <div v-if="form.kra_pin" class="text-dark font-size-11 fw-bold mt-1">KRA PIN: {{ form.kra_pin }}</div>
                                                        </div>
                                                    </div>
                                                    <div class="text-end">
                                                        <h3 class="fw-bold text-uppercase tracking-wider mb-0 text-success">OFFICIAL RECEIPT</h3>
                                                        <div class="font-size-13 fw-semibold text-dark mt-1">{{ form.receipt_prefix || 'RCT-' }}2026-0819</div>
                                                        <div class="text-muted font-size-11">Date: 20 Nov 2026</div>
                                                    </div>
                                                </div>

                                                <div class="bg-light p-3 rounded-2 border mb-4 font-size-12">
                                                    <div class="row g-2">
                                                        <div class="col-8">
                                                            <div class="text-muted font-size-11">Received with thanks from:</div>
                                                            <div class="fw-bold text-dark font-size-13">Highland Logistics Ltd</div>
                                                            <div class="text-muted font-size-11">PIN: P051239870B · P.O. Box 4500-00100 Nairobi</div>
                                                        </div>
                                                        <div class="col-4 text-end">
                                                            <div class="text-muted font-size-11">Payment Method:</div>
                                                            <div class="fw-bold text-dark font-size-13">M-PESA / Bank EFT</div>
                                                            <small class="text-muted">Ref: QBG78912301</small>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div class="p-3 border rounded-2 mb-4 font-size-12 bg-white">
                                                    <div class="d-flex justify-content-between pb-2 border-bottom mb-2">
                                                        <span class="text-muted">Payment For / Allocation:</span>
                                                        <span class="fw-bold text-dark">Invoice #INV-2026-0042 (Full Settlement)</span>
                                                    </div>
                                                    <div class="d-flex justify-content-between pb-2 border-bottom mb-2">
                                                        <span class="text-muted">Amount in Words:</span>
                                                        <span class="fst-italic text-dark fw-semibold">Fifty-One Thousand Kenyan Shillings Only</span>
                                                    </div>
                                                    <div class="d-flex justify-content-between align-items-center pt-2">
                                                        <span class="fw-bold font-size-14 text-dark">Total Amount Received:</span>
                                                        <span class="fw-bold font-size-16 text-success">KES 51,000.00</span>
                                                    </div>
                                                </div>

                                                <div class="d-flex justify-content-between align-items-end pt-4 mt-4 border-top">
                                                    <div class="text-center" style="width: 180px;">
                                                        <div class="border-top border-dark pt-1 font-size-11 text-muted">Received By</div>
                                                    </div>
                                                    <div class="text-center p-2 rounded border border-success border-2 bg-success-subtle" style="width: 160px; transform: rotate(-5deg);">
                                                        <div class="fw-bold text-success font-size-13 text-uppercase">PAID &amp; RECEIVED</div>
                                                        <div class="font-size-9 text-success opacity-75">OFFICIAL CASH OFFICE</div>
                                                    </div>
                                                    <div class="text-center" style="width: 180px;">
                                                        <div class="border-top border-dark pt-1 font-size-11 text-muted">Cashier Signature</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 4. Quotations & Estimates (A4) -->
                            <div v-show="activeDocType === 'quote'" class="row g-3">
                                <div class="col-12">
                                    <div class="card border rounded-2 bg-white p-4">
                                        <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                                            <div class="d-flex align-items-center gap-2">
                                                <Icon icon="ri:file-list-3-line" class="fs-4 text-primary" />
                                                <div>
                                                    <h5 class="fw-bold text-dark mb-0 font-size-15">Price Quotations &amp; Proforma Estimates (A4)</h5>
                                                    <p class="text-muted font-size-12 mb-0">Pre-sale pricing quotations, tender bids, event packages, and customer proposals.</p>
                                                </div>
                                            </div>
                                            <span class="badge bg-primary-subtle text-primary border border-primary-subtle font-size-11 px-2 py-1">
                                                A4 Quotation Format
                                            </span>
                                        </div>

                                        <div class="row g-3">
                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12">Quotation Number Prefix</label>
                                                <input type="text" v-model="form.quote_prefix" class="form-control"
                                                    placeholder="QT-" maxlength="20" />
                                                <small class="text-muted font-size-11">e.g. QT-2026-0001</small>
                                            </div>

                                            <!-- Quotation defaults (9 Dec 2026): what a new quote starts with, and what prints -->
                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12">A new quote stays valid for</label>
                                                <div class="input-group">
                                                    <input v-model.number="form.quote_validity_days" type="number" min="1" max="365" class="form-control font-size-12" />
                                                    <span class="input-group-text font-size-12">days</span>
                                                </div>
                                                <div class="d-flex flex-wrap gap-1 mt-2">
                                                    <button
                                                        v-for="d in [7, 14, 30, 60]"
                                                        :key="d"
                                                        type="button"
                                                        class="btn btn-sm font-size-11 py-0 px-2"
                                                        :class="Number(form.quote_validity_days) === d ? 'btn-primary' : 'btn-white border'"
                                                        @click="form.quote_validity_days = d"
                                                    >
                                                        {{ d }} days
                                                    </button>
                                                </div>
                                                <small class="text-muted font-size-11">Sets "Valid until" on new quotes; it can still be changed on each quote.</small>
                                            </div>

                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12">Footer message</label>
                                                <input v-model="form.quote_footer" type="text" maxlength="200" class="form-control font-size-12" placeholder="Quotation · Thank you for considering us" />
                                                <small class="text-muted font-size-11">Printed at the bottom of every quotation.</small>
                                            </div>

                                            <div class="col-12">
                                                <label class="form-label fw-bold font-size-12">Default terms</label>
                                                <textarea v-model="form.quote_terms" class="form-control font-size-12" rows="3" maxlength="5000"
                                                    placeholder="e.g. 50% deposit confirms the order. Prices hold until the valid-until date."></textarea>
                                                <small class="text-muted font-size-11">New quotes start with these terms. Left empty, the invoice terms are used.</small>
                                            </div>

                                            <div class="col-12">
                                                <label class="form-label fw-bold font-size-12">Default notes</label>
                                                <textarea v-model="form.quote_notes" class="form-control font-size-12" rows="2" maxlength="5000"
                                                    placeholder="e.g. Delivery within Nairobi is free."></textarea>
                                            </div>

                                            <div class="col-12">
                                                <label class="form-label fw-bold font-size-12 mb-2">On the printed quotation</label>
                                                <div class="d-flex flex-wrap gap-3">
                                                    <label class="form-check form-switch design-switch mb-0 cursor-pointer">
                                                        <input v-model="form.quote_show_line_details" class="form-check-input mt-0" type="checkbox" role="switch" />
                                                        <span class="font-size-12 text-dark">Type and VAT under each item</span>
                                                    </label>
                                                    <label class="form-check form-switch design-switch mb-0 cursor-pointer">
                                                        <input v-model="form.quote_show_descriptions" class="form-check-input mt-0" type="checkbox" role="switch" />
                                                        <span class="font-size-12 text-dark">Item descriptions</span>
                                                    </label>
                                                    <label class="form-check form-switch design-switch mb-0 cursor-pointer">
                                                        <input v-model="form.quote_show_discounts" class="form-check-input mt-0" type="checkbox" role="switch" />
                                                        <span class="font-size-12 text-dark">Discount on each line</span>
                                                    </label>
                                                    <label class="form-check form-switch design-switch mb-0 cursor-pointer">
                                                        <input v-model="form.report_show_signature" class="form-check-input mt-0" type="checkbox" role="switch" />
                                                        <span class="font-size-12 text-dark">Signature lines (every document)</span>
                                                    </label>
                                                </div>
                                                <small class="text-muted font-size-11 d-block mt-1">
                                                    The header design, fonts and colours are the ones in Report headers above; on a quotation, Customise opens the Design Studio.
                                                </small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 5. Delivery Notes & Waybills (A4) -->
                            <div v-show="activeDocType === 'delivery'" class="row g-3">
                                <div class="col-12">
                                    <div class="card border rounded-2 bg-white p-4">
                                        <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                                            <div class="d-flex align-items-center gap-2">
                                                <Icon icon="ri:truck-line" class="fs-4 text-primary" />
                                                <div>
                                                    <h5 class="fw-bold text-dark mb-0 font-size-15">Delivery Notes &amp; Dispatch Waybills (A4)</h5>
                                                    <p class="text-muted font-size-12 mb-0">Merchandise transit documents with vehicle registration, driver details, and received-by signature.</p>
                                                </div>
                                            </div>
                                            <span class="badge bg-primary-subtle text-primary border border-primary-subtle font-size-11 px-2 py-1">
                                                A4 Dispatch Slips
                                            </span>
                                        </div>

                                        <div class="row g-3">
                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12">Delivery Note Prefix</label>
                                                <input type="text" v-model="form.delivery_prefix" class="form-control"
                                                    placeholder="DN-" maxlength="20" />
                                                <small class="text-muted font-size-11">e.g. DN-2026-0001</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 6. Credit Notes & Returns (A4) -->
                            <div v-show="activeDocType === 'credit_note'" class="row g-3">
                                <div class="col-12">
                                    <div class="card border rounded-2 bg-white p-4">
                                        <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                                            <div class="d-flex align-items-center gap-2">
                                                <Icon icon="ri:refund-2-line" class="fs-4 text-primary" />
                                                <div>
                                                    <h5 class="fw-bold text-dark mb-0 font-size-15">Credit Notes &amp; Sales Returns (A4)</h5>
                                                    <p class="text-muted font-size-12 mb-0">Issued against previous invoices for returned goods, damaged inventory, or billing price adjustments.</p>
                                                </div>
                                            </div>
                                            <span class="badge bg-danger-subtle text-danger border border-danger-subtle font-size-11 px-2 py-1">
                                                A4 Credit Adjustment
                                            </span>
                                        </div>

                                        <div class="row g-3">
                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12">Credit Note Prefix</label>
                                                <input type="text" v-model="form.credit_note_prefix" class="form-control"
                                                    placeholder="CN-" maxlength="20" />
                                                <small class="text-muted font-size-11">e.g. CN-2026-0001</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 7. Purchase Orders (LPO - A4) -->
                            <div v-show="activeDocType === 'purchase_order'" class="row g-3">
                                <div class="col-12">
                                    <div class="card border rounded-2 bg-white p-4">
                                        <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                                            <div class="d-flex align-items-center gap-2">
                                                <Icon icon="ri:shopping-bag-3-line" class="fs-4 text-primary" />
                                                <div>
                                                    <h5 class="fw-bold text-dark mb-0 font-size-15">Local Purchase Orders (LPO - A4)</h5>
                                                    <p class="text-muted font-size-12 mb-0">Official procurement purchase orders sent to beverage, food, and inventory suppliers.</p>
                                                </div>
                                            </div>
                                            <span class="badge bg-primary-subtle text-primary border border-primary-subtle font-size-11 px-2 py-1">
                                                A4 Purchase Order
                                            </span>
                                        </div>

                                        <div class="row g-3">
                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12">Purchase Order (LPO) Prefix</label>
                                                <input type="text" v-model="form.purchase_order_prefix" class="form-control"
                                                    placeholder="LPO-" maxlength="20" />
                                                <small class="text-muted font-size-11">e.g. LPO-2026-0001</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 8. Bank & Remittance Accounts -->
                            <div v-show="activeDocType === 'banking'" class="row g-3">
                                <div class="col-12">
                                    <div class="card border rounded-2 bg-white p-4">
                                        <div class="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                                            <Icon icon="ri:bank-card-line" class="fs-4 text-primary" />
                                            <div>
                                                <h5 class="fw-bold text-dark mb-0 font-size-15">Bank Accounts &amp; M-Pesa Remittance</h5>
                                                <p class="text-muted font-size-12 mb-0">Official payment accounts printed on A4 invoices and quotations for direct customer EFT and M-Pesa transfers.</p>
                                            </div>
                                        </div>

                                        <div class="row g-3">
                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12">Bank Name</label>
                                                <input type="text" v-model="form.bank_name" class="form-control"
                                                    placeholder="e.g. KCB Bank Kenya Ltd" maxlength="100" />
                                            </div>

                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12">Bank Branch</label>
                                                <input type="text" v-model="form.bank_branch" class="form-control"
                                                    placeholder="e.g. Sarit Centre Branch, Westlands" maxlength="100" />
                                            </div>

                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12">Account Name</label>
                                                <input type="text" v-model="form.bank_account_name" class="form-control"
                                                    placeholder="e.g. Arsenal Sports Bar Ltd" maxlength="120" />
                                            </div>

                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12">Account Number</label>
                                                <input type="text" v-model="form.bank_account_number" class="form-control font-monospace"
                                                    placeholder="e.g. 1234567890" maxlength="50" />
                                            </div>

                                            <div class="col-md-4">
                                                <label class="form-label fw-bold font-size-12">SWIFT / BIC Code</label>
                                                <input type="text" v-model="form.bank_swift" class="form-control font-monospace"
                                                    placeholder="e.g. KCBLKENX" maxlength="30" />
                                            </div>

                                            <div class="col-md-4">
                                                <label class="form-label fw-bold font-size-12 d-inline-flex align-items-center">
                                                    <span>M-Pesa Buy Goods Till No</span>
                                                    <FieldHelpTip
                                                        title="M-Pesa Buy Goods Till"
                                                        clue="Customer print"
                                                        text="Printed in the payment instructions block of your A4 invoices &amp; quotes so corporate buyers pay straight into your Till."
                                                        example="e.g. <code>543210</code>"
                                                    />
                                                </label>
                                                <input type="text" v-model="form.bank_mpesa_till" class="form-control font-monospace"
                                                    placeholder="e.g. 543210" maxlength="30" />
                                            </div>

                                            <div class="col-md-4">
                                                <label class="form-label fw-bold font-size-12 d-inline-flex align-items-center">
                                                    <span>M-Pesa Paybill &amp; Account</span>
                                                    <FieldHelpTip
                                                        title="M-Pesa Paybill &amp; Account"
                                                        clue="Remittance"
                                                        text="Displayed alongside bank details on A4 invoices. Leave Account as an invoice hint or fixed company account reference."
                                                        example="Paybill <code>400200</code> · Account <code>Invoice #</code>"
                                                    />
                                                </label>
                                                <div class="input-group">
                                                    <input type="text" v-model="form.bank_mpesa_paybill" class="form-control font-monospace"
                                                        placeholder="Paybill No" style="max-width: 45%;" maxlength="30" />
                                                    <input type="text" v-model="form.bank_mpesa_account" class="form-control font-monospace"
                                                        placeholder="Account No / Invoice #" maxlength="60" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- 9. Report Headers & Exported PDFs -->
                            <div v-show="activeDocType === 'reports'" class="row g-3">
                                <div class="col-12">
                                    <div class="card border rounded-2 bg-white p-4">
                                        <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3 pb-2 border-bottom">
                                            <div class="d-flex align-items-center gap-2">
                                                <Icon icon="ri:file-chart-line" class="fs-4 text-primary" />
                                                <div>
                                                    <h5 class="fw-bold text-dark mb-0 font-size-15">Report &amp; Document Headers</h5>
                                                    <p class="text-muted font-size-12 mb-0">
                                                        Choose how exported PDF reports (Receipts, Sales, Stock, Shifts) look across your organisation.
                                                    </p>
                                                </div>
                                            </div>
                                            <span class="badge bg-primary-subtle text-primary border border-primary-subtle font-size-11 px-2 py-1">
                                                Uses your Brand Colors &amp; Logo
                                            </span>
                                        </div>

                                        <!-- Header Layout Style Picker (matches A4 Invoice Template Grid with live micro-thumbnails) -->
                                        <div class="mb-4">
                                            <label class="form-label fw-bold font-size-12 mb-2">Choose Report Header Layout Template</label>
                                            <div class="row g-3">
                                                <div v-for="(st, idx) in reportHeaderStyles" :key="st.id" class="col-md-3 col-sm-6">
                                                    <div
                                                        class="template-card p-2 rounded-2 border cursor-pointer h-100 position-relative transition-all"
                                                        :class="{ 'active-template border-primary': form.report_header_style === st.id }"
                                                        @click="form.report_header_style = st.id"
                                                    >
                                                        <div class="d-flex align-items-center justify-content-between mb-2">
                                                            <span
                                                                class="badge font-size-10 px-2 py-1"
                                                                :class="form.report_header_style === st.id ? 'bg-primary text-white' : 'bg-light text-muted'"
                                                            >
                                                                Template {{ idx + 1 }}
                                                            </span>
                                                            <Icon
                                                                class="fs-5 flex-shrink-0"
                                                                :icon="form.report_header_style === st.id ? 'ri:checkbox-circle-fill' : 'ri:checkbox-blank-circle-line'"
                                                                :class="form.report_header_style === st.id ? 'text-primary' : 'text-muted'"
                                                            />
                                                        </div>

                                                        <!-- Live micro-scaled A4 Report rendered inside the select card (same as Invoices) -->
                                                        <div
                                                            class="template-thumbnail-box rounded border bg-light mb-2 d-flex align-items-start justify-content-center position-relative overflow-hidden"
                                                            style="height: 155px; cursor: pointer; user-select: none;"
                                                        >
                                                            <div
                                                                class="micro-doc-preview w-100 d-flex justify-content-center"
                                                                style="zoom: 0.145; width: 794px; pointer-events: none; transform-origin: top center;"
                                                            >
                                                                <ReportDocumentPreview
                                                                    :full-size="true"
                                                                    :header-style="st.id"
                                                                    :logo-position="form.report_logo_position"
                                                                    :show-branch="form.report_show_branch"
                                                                    :show-kra-pin="form.report_show_kra_pin"
                                                                    :show-tagline="form.report_show_tagline"
                                                    :show-signature="form.report_show_signature"
                                                    :signature-labels="form.report_signature_labels"
                                                                    :primary-color="form.primary_color || '#1e56a0'"
                                                                    :accent-color="form.accent_color || '#0f172a'"
                                                                    :business-name="form.name || 'YOUR BUSINESS NAME'"
                                                                    :branch-name="business.main_branch?.name || ''"
                                                                    :logo-url="business.branding?.logo_url || ''"
                                                                    :address="form.address_line || ''"
                                                                    :phone="form.phone || ''"
                                                                    :email="form.email || ''"
                                                                    :kra-pin="form.kra_pin || ''"
                                                                    :footer-label="form.report_footer_label || 'Confidential · Internal Management Report'"
                                                                    :disclaimer="form.report_disclaimer || 'The amounts shown on this report reflect recorded POS transactions as at this report generation date.'"
                                                                    :prepared-by="authStore.user?.name || 'Business Owner'"
                                                                />
                                                            </div>
                                                        </div>

                                                        <div class="fw-bold font-size-12 text-dark">{{ st.name }}</div>
                                                        <p class="text-muted font-size-11 mb-0 mt-1 lh-sm">{{ st.desc }}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- Logo Placement + Toggles -->
                                        <div class="row g-3 mb-4">
                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12 mb-2">Organisation Logo Placement</label>
                                                <div class="d-flex flex-wrap gap-2">
                                                    <button
                                                        v-for="pos in reportLogoPositions"
                                                        :key="pos.value"
                                                        type="button"
                                                        class="btn btn-sm border d-inline-flex align-items-center gap-1 font-size-12"
                                                        :class="form.report_logo_position === pos.value ? 'btn-primary text-white' : 'btn-light text-dark'"
                                                        @click="form.report_logo_position = pos.value"
                                                    >
                                                        <Icon :icon="pos.icon" class="font-size-14" />
                                                        <span>{{ pos.label }}</span>
                                                    </button>
                                                </div>
                                            </div>

                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12 mb-2">Header Details</label>
                                                <div class="d-flex flex-wrap gap-3 pt-1">
                                                    <label class="form-check form-switch design-switch mb-0 cursor-pointer">
                                                        <input v-model="form.report_show_branch" class="form-check-input mt-0" type="checkbox" role="switch" />
                                                        <span class="font-size-12 text-dark">Show Branch</span>
                                                    </label>
                                                    <label class="form-check form-switch design-switch mb-0 cursor-pointer">
                                                        <input v-model="form.report_show_kra_pin" class="form-check-input mt-0" type="checkbox" role="switch" />
                                                        <span class="font-size-12 text-dark">Show KRA PIN</span>
                                                    </label>
                                                    <label class="form-check form-switch design-switch mb-0 cursor-pointer">
                                                        <input v-model="form.report_show_tagline" class="form-check-input mt-0" type="checkbox" role="switch" />
                                                        <span class="font-size-12 text-dark">Show Tagline</span>
                                                    </label>
                                                    <!-- One tick for every printed document (9 Dec 2026) -->
                                                    <label class="form-check form-switch design-switch mb-0 cursor-pointer" title="Name, signature and date lines at the bottom of every printed document">
                                                        <input v-model="form.report_show_signature" class="form-check-input mt-0" type="checkbox" role="switch" />
                                                        <span class="font-size-12 text-dark">Show signature lines</span>
                                                    </label>
                                                </div>
                                            </div>
                                            <!-- Signature boxes: who signs is the business's choice (Kelvin, 9 Dec 2026) -->
                                            <div v-if="form.report_show_signature" class="col-12">
                                                <label class="form-label fw-bold font-size-12 mb-1">Signature boxes</label>
                                                <div class="d-flex flex-wrap align-items-center gap-2">
                                                    <div v-for="(label, i) in form.report_signature_labels" :key="i" class="input-group input-group-sm" style="max-width: 240px;">
                                                        <input
                                                            v-model="form.report_signature_labels[i]"
                                                            type="text"
                                                            maxlength="40"
                                                            class="form-control font-size-12"
                                                            placeholder="e.g. Approved by"
                                                            :aria-label="`Signature box ${i + 1} name`"
                                                        />
                                                        <button
                                                            v-if="form.report_signature_labels.length > 1"
                                                            type="button"
                                                            class="btn btn-white border"
                                                            :aria-label="`Remove signature box ${i + 1}`"
                                                            @click="form.report_signature_labels.splice(i, 1)"
                                                        >
                                                            <Icon icon="ri:close-line" />
                                                        </button>
                                                    </div>
                                                    <button
                                                        v-if="form.report_signature_labels.length < 3"
                                                        type="button"
                                                        class="btn btn-sm btn-white border font-size-12 d-inline-flex align-items-center gap-1"
                                                        @click="form.report_signature_labels.push('')"
                                                    >
                                                        <Icon icon="ri:add-line" /> Add a box
                                                    </button>
                                                </div>
                                                <small class="text-muted font-size-11">Name each box for whoever signs (Approved by, Received by, Customer…). Each gets Name, Signature and Date lines, on every printed document.</small>
                                            </div>
                                        </div>

                                        <!-- Footer Classification & Disclaimer -->
                                        <div class="row g-3 mb-4">
                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12 mb-1">Footer Classification Label</label>
                                                <input
                                                    v-model="form.report_footer_label"
                                                    type="text"
                                                    class="form-control font-size-12"
                                                    maxlength="120"
                                                    placeholder="e.g. Confidential · Internal Management Report"
                                                />
                                                <div class="d-flex flex-wrap gap-1 mt-2">
                                                    <button
                                                        v-for="preset in reportFooterPresets"
                                                        :key="preset"
                                                        type="button"
                                                        class="btn btn-sm btn-light border font-size-10 py-0 px-2"
                                                        @click="form.report_footer_label = preset"
                                                    >
                                                        {{ preset }}
                                                    </button>
                                                </div>
                                            </div>
                                            <div class="col-md-6">
                                                <label class="form-label fw-bold font-size-12 mb-1">Report Disclaimer</label>
                                                <textarea
                                                    v-model="form.report_disclaimer"
                                                    class="form-control font-size-12"
                                                    rows="2"
                                                    maxlength="500"
                                                    placeholder="The amounts shown on this report reflect recorded POS transactions..."
                                                ></textarea>
                                            </div>
                                        </div>

                                        <!-- Live Corporate Header & Footer Preview -->
                                        <div class="pt-3 border-top">
                                            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
                                                <h6 class="fw-bold text-dark font-size-13 mb-0 d-flex align-items-center gap-2">
                                                    <Icon icon="ri:eye-line" class="text-primary fs-5" />
                                                    <span>Live A4 Report Document Preview</span>
                                                </h6>
                                                <div class="d-flex align-items-center gap-2">
                                                    <span class="font-size-11 text-muted d-none d-sm-inline">A4 Portrait · Montserrat + Open Sans</span>
                                                    <button
                                                        type="button"
                                                        class="btn btn-sm btn-primary d-inline-flex align-items-center gap-1 font-size-12"
                                                        @click="showReportPreviewModal = true"
                                                    >
                                                        <Icon icon="ri:fullscreen-line" class="font-size-14" />
                                                        <span>View Full Size</span>
                                                    </button>
                                                </div>
                                            </div>

                                            <!-- Desk Backdrop + Live Scaled A4 Sheet -->
                                            <div class="p-3 p-md-4 rounded-2 border" style="background-color: #eef2f7;">
                                                <div class="mx-auto shadow-sm rounded-1 overflow-hidden" style="max-width: 720px;">
                                                    <ReportDocumentPreview
                                                        :header-style="form.report_header_style"
                                                        :font-pairing="form.report_font_pairing"
                                                        :font-scale="form.report_font_scale"
                                                        :palette-id="form.report_palette_id"
                                                        :logo-position="form.report_logo_position"
                                                        :show-branch="form.report_show_branch"
                                                        :show-kra-pin="form.report_show_kra_pin"
                                                        :show-tagline="form.report_show_tagline"
                                                    :show-signature="form.report_show_signature"
                                                    :signature-labels="form.report_signature_labels"
                                                        :primary-color="form.primary_color || '#1e56a0'"
                                                        :accent-color="form.accent_color || '#0f172a'"
                                                        :business-name="form.name || 'YOUR BUSINESS NAME'"
                                                        :branch-name="business.main_branch?.name || ''"
                                                        :logo-url="business.branding?.logo_url || ''"
                                                        :address="form.address_line || ''"
                                                        :phone="form.phone || ''"
                                                        :email="form.email || ''"
                                                        :kra-pin="form.kra_pin || ''"
                                                        :footer-label="form.report_footer_label || 'Confidential · Internal Management Report'"
                                                        :disclaimer="form.report_disclaimer || 'The amounts shown on this report reflect recorded POS transactions as at this report generation date.'"
                                                        :prepared-by="authStore.user?.name || 'Business Owner'"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                            </div>
                        </div>

                        <div class="google-info-section px-4 py-3 bg-light d-flex flex-wrap align-items-center justify-content-between gap-2">
                            <span class="text-muted font-size-12">
                                {{ isDirty ? 'Unsaved document & bank settings ready to apply.' : 'All document and printing templates are saved.' }}
                            </span>
                            <div class="d-flex align-items-center gap-2">
                                <button v-if="isDirty" type="button" class="btn btn-white border btn-sm" :disabled="saving" @click="resetForm">Discard</button>
                                <button type="button" class="btn btn-primary btn-sm" :disabled="saving || loading || !isDirty" @click="saveChanges">
                                    <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
                                    {{ saving ? 'Saving…' : 'Save changes' }}
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 5: TABS & CREDIT SECURITY RULES -->
                    <div v-else-if="activeTab === 'tabs_rules'" class="card flat-card mb-0 google-info-card">
                        <div class="google-info-hero">
                            <div class="google-info-hero-icon" aria-hidden="true">
                                <Icon icon="ri:shield-check-line" />
                            </div>
                            <h4 class="fw-bold text-black mb-1">Tabs &amp; credit rules</h4>
                            <p class="google-info-hero-subtitle">
                                Running bar bills, unpaid exposure limits, cashier quotas, and hospitality settlement timing.
                            </p>
                        </div>

                        <div class="google-info-section">
                            <div class="google-info-card-head">
                                <h5 class="fw-semibold text-black mb-1 font-size-16">Open bill controls</h5>
                                <p class="text-muted font-size-13 mb-0">
                                    Click any rule below to update how cashiers manage unpaid customer tabs at the counter.
                                </p>
                            </div>

                            <div class="px-4 pb-3">
                                <div class="alert alert-info border-0 rounded-2 p-3 mb-0 d-flex align-items-start gap-3" style="background-color: #f0f9ff; border-left: 4px solid #0284c7 !important;">
                                    <div class="flex-shrink-0 mt-0.5">
                                        <Icon icon="ri:beer-line" class="fs-4 text-primary" />
                                    </div>
                                    <div class="flex-grow-1 font-size-12" style="color: #0369a1;">
                                        <strong class="d-block mb-1 font-size-13">Sensible Hospitality &amp; Bar Timing</strong>
                                        In bars, lounges, and restaurants, patrons often run up orders over an entire evening. The <strong>Settlement Window</strong> (e.g. 12 hours) keeps tabs open smoothly across night shifts.
                                    </div>
                                </div>
                            </div>

                            <div class="google-info-list">
                                <div
                                    v-for="row in tabRuleRows"
                                    :key="row.key"
                                    role="button"
                                    tabindex="0"
                                    class="google-info-row is-clickable"
                                    :class="{ 'opacity-50': row.disabledWhenOff && !form.tabs_enabled }"
                                    @click="openFieldEditor(row)"
                                    @keydown.enter.prevent="openFieldEditor(row)"
                                    @keydown.space.self.prevent="openFieldEditor(row)"
                                >
                                    <span class="google-info-label">
                                        <span class="google-info-label-icon" :class="row.iconTone || 'is-blue'" aria-hidden="true">
                                            <Icon :icon="row.icon" />
                                        </span>
                                        <span class="google-info-label-text">
                                            <span>{{ row.label }}</span>
                                            <FieldHelpTip
                                                v-if="row.helpTip"
                                                :title="row.helpTip.title"
                                                :clue="row.helpTip.clue"
                                                :text="row.helpTip.text"
                                                :example="row.helpTip.example"
                                            />
                                        </span>
                                    </span>
                                    <div class="google-info-value-wrap">
                                        <div class="google-info-value">{{ row.displayValue }}</div>
                                        <div v-if="row.hint" class="google-info-hint">{{ row.hint }}</div>
                                    </div>
                                    <span class="google-info-action">
                                        <Icon icon="ri:arrow-right-s-line" class="font-size-20" />
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div class="google-info-section">
                            <div class="google-info-card-head">
                                <h5 class="fw-semibold text-black mb-1 font-size-16">Returns &amp; credit note limits</h5>
                                <p class="text-muted font-size-13 mb-0">
                                    Control how long after a sale items can be returned or credited, and whether owners may approve late exceptions.
                                </p>
                            </div>

                            <div class="google-info-list">
                                <div
                                    v-for="row in returnRuleRows"
                                    :key="row.key"
                                    role="button"
                                    tabindex="0"
                                    class="google-info-row is-clickable"
                                    @click="openFieldEditor(row)"
                                    @keydown.enter.prevent="openFieldEditor(row)"
                                    @keydown.space.self.prevent="openFieldEditor(row)"
                                >
                                    <span class="google-info-label">
                                        <span class="google-info-label-icon" :class="row.iconTone || 'is-blue'" aria-hidden="true">
                                            <Icon :icon="row.icon" />
                                        </span>
                                        <span class="google-info-label-text">
                                            <span>{{ row.label }}</span>
                                            <FieldHelpTip
                                                v-if="row.helpTip"
                                                :title="row.helpTip.title"
                                                :clue="row.helpTip.clue"
                                                :text="row.helpTip.text"
                                                :example="row.helpTip.example"
                                            />
                                        </span>
                                    </span>
                                    <div class="google-info-value-wrap">
                                        <div class="google-info-value">{{ row.displayValue }}</div>
                                        <div v-if="row.hint" class="google-info-hint">{{ row.hint }}</div>
                                    </div>
                                    <span class="google-info-action">
                                        <Icon icon="ri:arrow-right-s-line" class="font-size-20" />
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 6: WORK WEEK & REGIONAL -->
                    <div v-else-if="activeTab === 'locale'" class="card flat-card mb-0 google-info-card">
                        <div class="google-info-hero">
                            <div class="google-info-hero-icon" aria-hidden="true">
                                <Icon icon="ri:global-line" />
                            </div>
                            <h4 class="fw-bold text-black mb-1">Work week &amp; regional</h4>
                            <p class="google-info-hero-subtitle">
                                Currency, timezone, date display formatting, and commission payout schedule used across PaySol.
                            </p>
                        </div>

                        <!-- Regional Formatting Group -->
                        <div class="google-info-section">
                            <div class="google-info-card-head">
                                <h5 class="fw-semibold text-black mb-1 font-size-16">Currency &amp; regional formatting</h5>
                                <p class="text-muted font-size-13 mb-0">
                                    Click any setting to update billing currency, cutoff timezone, or timestamp display.
                                </p>
                            </div>

                            <div class="google-info-list">
                                <div
                                    v-for="row in regionalRows"
                                    :key="row.key"
                                    role="button"
                                    tabindex="0"
                                    class="google-info-row is-clickable"
                                    @click="openFieldEditor(row)"
                                    @keydown.enter.prevent="openFieldEditor(row)"
                                    @keydown.space.self.prevent="openFieldEditor(row)"
                                >
                                    <span class="google-info-label">
                                        <span class="google-info-label-icon" :class="row.iconTone || 'is-blue'" aria-hidden="true">
                                            <Icon :icon="row.icon" />
                                        </span>
                                        <span class="google-info-label-text">
                                            <span>{{ row.label }}</span>
                                            <FieldHelpTip
                                                v-if="row.helpTip"
                                                :title="row.helpTip.title"
                                                :clue="row.helpTip.clue"
                                                :text="row.helpTip.text"
                                                :example="row.helpTip.example"
                                            />
                                        </span>
                                    </span>
                                    <div class="google-info-value-wrap">
                                        <div class="google-info-value">{{ row.displayValue }}</div>
                                        <div v-if="row.hint" class="google-info-hint">{{ row.hint }}</div>
                                    </div>
                                    <span class="google-info-action">
                                        <Icon icon="ri:arrow-right-s-line" class="font-size-20" />
                                    </span>
                                </div>
                            </div>
                        </div>

                        <!-- Work Week & Commission Pay Schedule Group -->
                        <div id="pay-cycle" class="google-info-section">
                            <div class="google-info-card-head">
                                <h5 class="fw-semibold text-black mb-1 font-size-16">Work week &amp; commission pay schedule</h5>
                                <p class="text-muted font-size-13 mb-0">
                                    Click any option to define what "This week", "Last week", and default commission payout periods mean across PaySol.
                                </p>
                            </div>

                            <div class="google-info-list">
                                <template v-for="row in scheduleRows" :key="row.key">
                                    <div
                                        v-if="!row.locked"
                                        role="button"
                                        tabindex="0"
                                        class="google-info-row is-clickable"
                                        @click="openFieldEditor(row)"
                                        @keydown.enter.prevent="openFieldEditor(row)"
                                        @keydown.space.self.prevent="openFieldEditor(row)"
                                    >
                                        <span class="google-info-label">
                                            <span class="google-info-label-icon" :class="row.iconTone || 'is-blue'" aria-hidden="true">
                                                <Icon :icon="row.icon" />
                                            </span>
                                            <span class="google-info-label-text">
                                                <span>{{ row.label }}</span>
                                                <FieldHelpTip
                                                    v-if="row.helpTip"
                                                    :title="row.helpTip.title"
                                                    :clue="row.helpTip.clue"
                                                    :text="row.helpTip.text"
                                                    :example="row.helpTip.example"
                                                />
                                            </span>
                                        </span>
                                        <div class="google-info-value-wrap">
                                            <div class="google-info-value">{{ row.displayValue }}</div>
                                            <div v-if="row.hint" class="google-info-hint">{{ row.hint }}</div>
                                        </div>
                                        <span class="google-info-action">
                                            <Icon icon="ri:arrow-right-s-line" class="font-size-20" />
                                        </span>
                                    </div>
                                    <div v-else class="google-info-row">
                                        <span class="google-info-label">
                                            <span class="google-info-label-icon" :class="row.iconTone || 'is-emerald'" aria-hidden="true">
                                                <Icon :icon="row.icon" />
                                            </span>
                                            <span class="google-info-label-text">
                                                <span>{{ row.label }}</span>
                                                <FieldHelpTip
                                                    v-if="row.helpTip"
                                                    :title="row.helpTip.title"
                                                    :clue="row.helpTip.clue"
                                                    :text="row.helpTip.text"
                                                    :example="row.helpTip.example"
                                                />
                                            </span>
                                        </span>
                                        <div class="google-info-value-wrap">
                                            <div class="google-info-value">{{ row.displayValue }}</div>
                                            <div v-if="row.hint" class="google-info-hint">{{ row.hint }}</div>
                                        </div>
                                        <span class="google-info-action">
                                            <Icon icon="ri:lock-line" class="font-size-16 text-muted" />
                                        </span>
                                    </div>
                                </template>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Fallback if business data is not yet loaded or request failed -->
        <div v-else class="card flat-card p-5 text-center my-4">
            <div class="mb-3">
                <Icon icon="ri:building-2-line" class="fs-1 text-primary opacity-50" />
            </div>
            <h5 class="fw-bold text-dark">Business Profile Unavailable</h5>
            <p class="text-muted font-size-13 mb-3">We couldn't retrieve your business details. Please ensure you are logged into an active business session.</p>
            <div>
                <button type="button" class="btn btn-primary btn-sm px-3" @click="fetchBusinessDetails" :disabled="loading">
                    <Icon icon="ri:refresh-line" class="me-1" :class="{ 'bx-spin': loading }" /> Reload Details
                </button>
            </div>
        </div>

        <!-- Hidden ImageUploader component for interactive picture cropping -->
        <ImageUploader
            inputId="tenant-logo-cropper-upload"
            :aspect-ratio="1"
            @image-selected="onCroppedLogoSelected"
        />

        <!-- Feedback Image Toast -->
        <ImageToast :status="toastStatus" :title="toastTitle" :message="toastMessage" :image="toastImage"
            :imageHeight="70" @hide="toastStatus = null" />

        <!-- Full Document Preview Modal (A4 Standard Document Viewer) -->
        <div v-if="showDocPreviewModal"
                class="doc-preview-modal-backdrop position-fixed top-0 start-0 w-100 h-100 d-flex flex-column"
                style="z-index: 99999; background-color: rgba(15, 23, 42, 0.85); backdrop-filter: blur(4px);">
                
                <!-- Modal Top Navigation Bar -->
                <div class="doc-modal-topbar bg-white px-4 py-2 border-bottom d-flex align-items-center justify-content-between flex-wrap gap-2 shadow-sm">
                    <div class="d-flex align-items-center gap-3">
                        <div class="d-flex align-items-center gap-2">
                            <Icon icon="ri:file-text-line" class="fs-4 text-primary" />
                            <div>
                                <h6 class="fw-bold text-dark mb-0 font-size-14">{{ currentTemplateName }} · Document View</h6>
                                <small class="text-muted font-size-11">A4 Standard Format (210mm × 297mm) · {{ (docModalZoom * 100).toFixed(0) }}% Scale</small>
                            </div>
                        </div>

                        <div class="d-flex align-items-center gap-2 ms-2">
                            <span class="text-muted font-size-12">Template:</span>
                            <select v-model="form.invoice_template" class="form-select form-select-sm font-size-12" style="width: 220px;">
                                <option v-for="tpl in a4Templates" :key="tpl.id" :value="tpl.id">{{ tpl.name }}</option>
                            </select>
                        </div>
                    </div>

                    <div class="d-flex align-items-center gap-2">
                        <!-- Zoom Controls -->
                        <div class="btn-group btn-group-sm border rounded bg-light">
                            <button type="button" class="btn btn-light font-size-12 px-2"
                                @click="docModalZoom = Math.max(0.4, Number((docModalZoom - 0.1).toFixed(1)))" title="Zoom Out">
                                <Icon icon="ri:zoom-out-line" />
                            </button>
                            <button type="button" class="btn btn-light font-size-12 px-2 fw-semibold"
                                @click="docModalZoom = 1.0" title="100% Original Size">
                                {{ (docModalZoom * 100).toFixed(0) }}%
                            </button>
                            <button type="button" class="btn btn-light font-size-12 px-2"
                                @click="docModalZoom = Math.min(2.0, Number((docModalZoom + 0.1).toFixed(1)))" title="Zoom In">
                                <Icon icon="ri:zoom-in-line" />
                            </button>
                            <button type="button" class="btn btn-light font-size-12 px-2"
                                @click="docModalZoom = 0.85" title="Fit to Window">
                                Fit
                            </button>
                        </div>

                        <!-- Print Action -->
                        <button type="button" class="btn btn-sm btn-primary d-flex align-items-center gap-1 font-size-12 shadow-none px-3"
                            @click="printActiveDoc">
                            <Icon icon="ri:printer-line" class="fs-5" />
                            <span>Print Document</span>
                        </button>

                        <!-- Close Action -->
                        <button type="button" class="btn btn-sm btn-white border d-flex align-items-center gap-1 font-size-12 shadow-none"
                            @click="showDocPreviewModal = false">
                            <Icon icon="ri:close-line" class="fs-5" />
                            <span>Close</span>
                        </button>
                    </div>
                </div>

                <!-- Document Canvas Area (Document Viewer with floating A4 Paper) -->
                <div class="doc-canvas-container flex-grow-1 overflow-auto d-flex justify-content-center p-4"
                    style="background-color: #334155;">
                    <div class="doc-paper-sheet-holder d-flex justify-content-center my-auto transition-all"
                        :style="{ zoom: docModalZoom }">
                        <div class="printable-invoice-wrapper bg-white shadow-lg rounded-1 overflow-hidden"
                            style="width: 210mm; min-height: 297mm;">
                            <component :is="templateComponentMap[form.invoice_template] || InvoiceTwo"
                                :business="liveBusinessData" :items="invoiceItems" />
                        </div>
                    </div>
                </div>
            </div>

        <!-- Unified 3-Panel Document Designer Modal (replaces single-panel report preview) -->
        <DocumentDesignerModal
            :open="showReportPreviewModal"
            :branding="liveReportBranding"
            :entitlements="business?.document_entitlements || null"
            report-title="POS RECEIPTS REPORT"
            report-subtitle="For The Period 1st Nov 2026 To 26th Nov 2026"
            :prepared-by="authStore.user?.name || 'Business Owner'"
            prepared-on="26 Nov 2026 1:10 PM"
            @close="showReportPreviewModal = false"
            @style-change="onReportDesignerStyleChange"
            @preferences-saved="onReportDesignerSaved"
        />

        <!-- Focused Single-Field Edit Modal (Google Personal Info Style) -->
        <Teleport to="body">
            <div
                ref="bizFieldModalEl"
                class="modal fade"
                tabindex="-1"
                aria-labelledby="bizFieldModalTitle"
                aria-hidden="true"
            >
                <div class="modal-dialog modal-dialog-centered" :class="{ 'modal-lg': activeField?.control === 'jurisdiction' }">
                    <form class="modal-content" @submit.prevent="saveActiveField" novalidate>
                        <div class="modal-header">
                            <div class="d-flex align-items-center gap-2 min-w-0">
                                <span
                                    v-if="activeField?.icon"
                                    class="google-info-label-icon"
                                    :class="activeField.iconTone || 'is-blue'"
                                    aria-hidden="true"
                                >
                                    <Icon :icon="activeField.icon" />
                                </span>
                                <h5 id="bizFieldModalTitle" class="modal-title fw-semibold text-black mb-0 text-truncate">
                                    {{ activeField?.modalTitle || 'Edit setting' }}
                                </h5>
                            </div>
                            <button
                                type="button"
                                class="btn-close"
                                :disabled="savingField"
                                data-bs-dismiss="modal"
                                aria-label="Close"
                            ></button>
                        </div>

                        <div v-if="activeField" class="modal-body">
                            <p v-if="activeField.modalHelp" class="text-muted font-size-13 mb-3">
                                {{ activeField.modalHelp }}
                            </p>

                            <label
                                v-if="activeField.control !== 'jurisdiction' && activeField.control !== 'theme_pair'"
                                for="bizFieldInput"
                                class="form-label d-inline-flex align-items-center gap-1"
                            >
                                <span>{{ activeField.label }}</span>
                                <FieldHelpTip
                                    v-if="activeField.helpTip"
                                    :title="activeField.helpTip.title"
                                    :clue="activeField.helpTip.clue"
                                    :text="activeField.helpTip.text"
                                    :example="activeField.helpTip.example"
                                />
                            </label>

                            <!-- Kenya Administrative Jurisdiction cascader control (each on its own row) -->
                            <div v-if="activeField.control === 'jurisdiction'" class="row g-3">
                                <div class="col-12">
                                    <label class="form-label fw-semibold font-size-12">County</label>
                                    <SelectSearchBox
                                        :model-value="selectedCountyId"
                                        :options="countyOptions"
                                        :placeholder="loadingCounties ? 'Loading counties...' : 'Select County'"
                                        @update:model-value="onCountySelect"
                                    />
                                </div>
                                <div class="col-12">
                                    <label class="form-label fw-semibold font-size-12">Constituency</label>
                                    <SelectSearchBox
                                        :model-value="selectedConstituencyId"
                                        :options="constituencyOptions"
                                        :placeholder="!selectedCountyId ? 'Select county first' : (loadingConstituencies ? 'Loading...' : 'Select Constituency')"
                                        :disabled="!selectedCountyId"
                                        @update:model-value="onConstituencySelect"
                                    />
                                </div>
                                <div class="col-12">
                                    <label class="form-label fw-semibold font-size-12">Ward</label>
                                    <SelectSearchBox
                                        :model-value="form.ward_id"
                                        :options="wardOptions"
                                        :placeholder="!selectedConstituencyId ? 'Select constituency first' : (loadingWards ? 'Loading...' : 'Select Ward')"
                                        :disabled="!selectedConstituencyId"
                                        @update:model-value="onWardSelect"
                                    />
                                </div>
                                <div class="col-12">
                                    <label class="form-label fw-semibold font-size-12">Area / Estate <span class="text-muted fw-normal">(Optional)</span></label>
                                    <SelectSearchBox
                                        :model-value="form.area_id"
                                        :options="areaOptions"
                                        :placeholder="!form.ward_id ? 'Select ward first' : (areasList.length ? 'Select Area' : 'No areas listed for this ward')"
                                        :disabled="!form.ward_id || !areasList.length"
                                        @update:model-value="(val) => form.area_id = val"
                                    />
                                </div>
                            </div>

                            <!-- Brand Color Picker & Hex control -->
                            <div v-else-if="activeField.control === 'color'">
                                <div class="input-group">
                                    <input
                                        type="color"
                                        v-model="draftFieldValue"
                                        class="form-control form-control-color border flex-grow-0"
                                        style="width: 48px; height: 40px; padding: 3px;"
                                        :disabled="savingField"
                                    />
                                    <input
                                        id="bizFieldInput"
                                        ref="bizFieldInputEl"
                                        v-model="draftFieldValue"
                                        type="text"
                                        maxlength="7"
                                        class="form-control font-monospace"
                                        :class="{ 'is-invalid': !!bizFieldError }"
                                        style="height: 40px;"
                                        placeholder="#2b59ff"
                                        :disabled="savingField"
                                    />
                                </div>
                                <div v-if="activeField.presets?.length" class="d-flex align-items-center justify-content-between gap-2 mt-3 flex-wrap">
                                    <span class="text-muted font-size-12 fw-medium">Quick presets</span>
                                    <div class="d-flex align-items-center gap-2 flex-wrap">
                                        <button
                                            v-for="p in activeField.presets"
                                            :key="String(p.value)"
                                            type="button"
                                            class="rounded-circle border p-0"
                                            :class="{ 'border-dark border-2': String(draftFieldValue).toLowerCase() === String(p.value).toLowerCase() }"
                                            :style="{ width: '28px', height: '28px', backgroundColor: p.value, cursor: 'pointer' }"
                                            :title="`${p.label} (${p.value})`"
                                            @click="draftFieldValue = p.value"
                                        ></button>
                                    </div>
                                </div>
                            </div>

                            <!-- Dual Brand Theme Preset cards -->
                            <div v-else-if="activeField.control === 'theme_pair'" class="d-flex flex-column gap-2">
                                <div
                                    v-for="preset in BRAND_THEME_PRESETS"
                                    :key="preset.id"
                                    class="border rounded-2 p-3 cursor-pointer d-flex align-items-center justify-content-between gap-3"
                                    :class="draftFieldValue === preset.id ? 'border-primary bg-primary-subtle' : 'bg-light'"
                                    @click="draftFieldValue = preset.id"
                                >
                                    <div class="d-flex align-items-center gap-3 min-w-0">
                                        <div class="d-inline-flex align-items-center gap-1 flex-shrink-0">
                                            <span
                                                class="rounded-circle border d-inline-block"
                                                :style="{ width: '22px', height: '22px', backgroundColor: preset.primary }"
                                            ></span>
                                            <span
                                                class="rounded-circle border d-inline-block"
                                                :style="{ width: '22px', height: '22px', backgroundColor: preset.accent }"
                                            ></span>
                                        </div>
                                        <div class="min-w-0">
                                            <div class="fw-semibold text-dark font-size-13">{{ preset.name }}</div>
                                            <div class="text-muted font-size-12 text-truncate">{{ preset.desc }}</div>
                                        </div>
                                    </div>
                                    <span class="font-monospace font-size-11 text-muted flex-shrink-0">
                                        {{ preset.primary }} · {{ preset.accent }}
                                    </span>
                                </div>
                            </div>

                            <!-- Select control -->
                            <select
                                v-else-if="activeField.control === 'select'"
                                id="bizFieldInput"
                                ref="bizFieldInputEl"
                                v-model="draftFieldValue"
                                class="form-select"
                                :class="{ 'is-invalid': !!bizFieldError }"
                                :disabled="savingField"
                            >
                                <option v-for="opt in activeField.options" :key="String(opt.value)" :value="opt.value">
                                    {{ opt.label }}
                                </option>
                            </select>

                            <!-- Radio / Toggle card choices -->
                            <div v-else-if="activeField.control === 'radio'" class="d-flex flex-column gap-2">
                                <div
                                    v-for="opt in activeField.options"
                                    :key="String(opt.value)"
                                    class="border rounded-2 p-3 cursor-pointer"
                                    :class="draftFieldValue === opt.value ? 'border-primary bg-primary-subtle' : 'bg-light'"
                                    @click="draftFieldValue = opt.value"
                                >
                                    <div class="form-check mb-0">
                                        <input
                                            :id="`biz-opt-${String(opt.value)}`"
                                            v-model="draftFieldValue"
                                            class="form-check-input"
                                            type="radio"
                                            :value="opt.value"
                                            :disabled="savingField"
                                        >
                                        <label :for="`biz-opt-${String(opt.value)}`" class="form-check-label fw-semibold text-dark font-size-13 cursor-pointer">
                                            {{ opt.label }}
                                        </label>
                                    </div>
                                    <p v-if="opt.desc" class="text-muted font-size-12 mb-0 ps-4 mt-1">
                                        {{ opt.desc }}
                                    </p>
                                </div>
                            </div>

                            <!-- Input control (text, number, date) -->
                            <template v-else>
                                <div class="input-group">
                                    <span v-if="activeField.prefix" class="input-group-text bg-light text-muted">
                                        {{ activeField.prefix }}
                                    </span>
                                    <input
                                        id="bizFieldInput"
                                        ref="bizFieldInputEl"
                                        v-model="draftFieldValue"
                                        :type="activeField.inputType || 'text'"
                                        :min="activeField.min"
                                        :max="activeField.max"
                                        :step="activeField.step"
                                        :maxlength="activeField.maxLength || 120"
                                        :placeholder="activeField.placeholder || ''"
                                        class="form-control"
                                        :class="[activeField.inputClass, { 'is-invalid': !!bizFieldError }]"
                                        :disabled="savingField"
                                    />
                                    <span v-if="activeField.suffix" class="input-group-text bg-light font-size-12">
                                        {{ activeField.suffix }}
                                    </span>
                                </div>

                                <div v-if="activeField.presets?.length" class="d-flex gap-2 mt-2 flex-wrap">
                                    <button
                                        v-for="p in activeField.presets"
                                        :key="String(p.value)"
                                        type="button"
                                        class="btn btn-white border btn-sm py-0 px-2 font-size-12"
                                        @click="draftFieldValue = p.value"
                                    >
                                        {{ p.label }}
                                    </button>
                                </div>
                            </template>

                            <div v-if="bizFieldError" class="text-danger font-size-12 mt-2">
                                {{ bizFieldError }}
                            </div>
                        </div>

                        <div class="modal-footer">
                            <button
                                type="button"
                                class="btn btn-white border"
                                :disabled="savingField"
                                data-bs-dismiss="modal"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                class="btn btn-primary"
                                :disabled="savingField"
                            >
                                <span v-if="savingField" class="spinner-border spinner-border-sm me-1"></span>
                                <span>Save</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </Teleport>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// PaySol Tenant Business Details View (§5.1).
// Top navigation styled exactly like [Arsenal Sports Bar · Tenants] (route /tenants/:id).
// Includes vertical side-menu for Document Types:
//   - POS Thermal Receipts (58mm / 80mm)
//   - Commercial Tax Invoices (A4) with 4 selectable templates
//   - Price Quotations & Proformas (A4)
//   - Delivery Notes & Waybills (A4)
//   - Bank & Remittance Accounts
// ---------------------------------------------------------------
import { Icon } from "@iconify/vue";
import { ref, reactive, computed, nextTick, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { useShiftStore } from "@/stores/shift";
import businessApi from "@/api/business";
import branchesApi from "@/api/branches";
import geoApi from "@/api/geography";
import SelectSearchBox from "@/components/SelectSearchBox.vue";
import GoogleLocationInput from "@/components/GoogleLocationInput.vue";
import GoogleMapPreview from "@/components/GoogleMapPreview.vue";
import SkeletonLoader from "@/components/Loaders/SkeletonLoader.vue";
import ImageUploader from "@/components/ImageUploader.vue";
import ImageToast from "@/components/ImageToast.vue";
import ReportDocumentPreview from "@/components/Reports/ReportDocumentPreview.vue";
import DocumentDesignerModal from "@/components/Documents/DocumentDesignerModal.vue";
import FieldHelpTip from "@/components/Guidance/FieldHelpTip.vue";
import { WEEK_START_OPTIONS, PAY_CYCLE_OPTIONS, describeSchedule, getPayCycleRanges } from "@/utils/payCycles";
import { applyTenantLocale } from "@/utils/dates";
import successImage from "@/assets/images/icons/check.png";
import errorImage from "@/assets/images/icons/error.png";
import paysolLogoUrl from "@/assets/images/color-log0.svg";

// User's actual Invoice Templates from src/pages/Invoices/sigleInvoicesTemplates
import InvoiceOne from "@/pages/Invoices/sigleInvoicesTemplates/Invoice.one.vue";
import InvoiceTwo from "@/pages/Invoices/sigleInvoicesTemplates/Invoice.two.vue";
import InvoiceThree from "@/pages/Invoices/sigleInvoicesTemplates/Invoice.three.vue";
import InvoiceFour from "@/pages/Invoices/sigleInvoicesTemplates/Invoice.four.vue";
import InvoiceFive from "@/components/Invoices/templates/Invoice.five.vue";
import InvoiceSix from "@/components/Invoices/templates/Invoice.six.vue";

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const shiftStore = useShiftStore();
const logoPreview = ref("");

// Branch physical location map state
const branchesList = ref([]);
const loadingBranches = ref(false);
const selectedMapBranchId = ref(null);
const branchLocationQuery = ref("");
const pendingBranchPin = ref(null);
const savingBranchPin = ref(false);

const mainBranchRecord = computed(() => {
    if (branchesList.value.length) {
        return branchesList.value.find((b) => b.is_main) || branchesList.value[0];
    }
    return business.value?.main_branch || null;
});

const activeMapBranch = computed(() => {
    if (!branchesList.value.length) return null;
    return (
        branchesList.value.find((b) => b.id === selectedMapBranchId.value) ||
        branchesList.value.find((b) => b.is_main) ||
        branchesList.value[0]
    );
});

const mapPreviewCoords = computed(() => {
    if (pendingBranchPin.value?.latitude && pendingBranchPin.value?.longitude) {
        return {
            latitude: pendingBranchPin.value.latitude,
            longitude: pendingBranchPin.value.longitude,
        };
    }
    const b = activeMapBranch.value;
    if (b?.latitude != null && b?.longitude != null && Number(b.latitude) && Number(b.longitude)) {
        return {
            latitude: Number(b.latitude),
            longitude: Number(b.longitude),
        };
    }
    return null;
});

const mapPreviewLabel = computed(() => {
    if (pendingBranchPin.value?.formatted_address) {
        return pendingBranchPin.value.formatted_address;
    }
    const b = activeMapBranch.value;
    if (!b) return "";
    return b.address_line || b.premises_name || b.name || "";
});

async function fetchBranchesForMap() {
    loadingBranches.value = true;
    try {
        const res = await branchesApi.list();
        const list = res.data?.data || res.data || [];
        branchesList.value = Array.isArray(list) ? list : [];
        if (branchesList.value.length && !selectedMapBranchId.value) {
            const preferred =
                branchesList.value.find((b) => b.is_main) ||
                branchesList.value[0];
            selectedMapBranchId.value = preferred?.id || null;
            branchLocationQuery.value = preferred?.address_line || "";
        }
    } catch (err) {
        console.warn("Could not load branches for map preview:", err);
    } finally {
        loadingBranches.value = false;
    }
}

function onMapBranchChanged() {
    pendingBranchPin.value = null;
    branchLocationQuery.value = activeMapBranch.value?.address_line || "";
}

function onBranchMapPinSelected(data) {
    if (data?.latitude && data?.longitude) {
        pendingBranchPin.value = data;
        if (data.formatted_address) {
            branchLocationQuery.value = data.formatted_address;
        }
    }
}

function onBranchMapPinCleared() {
    pendingBranchPin.value = null;
    branchLocationQuery.value = activeMapBranch.value?.address_line || "";
}

async function saveBranchLocationPin() {
    if (!activeMapBranch.value || !pendingBranchPin.value) return;
    savingBranchPin.value = true;
    try {
        const payload = {
            latitude: Number(pendingBranchPin.value.latitude),
            longitude: Number(pendingBranchPin.value.longitude),
        };
        if (pendingBranchPin.value.formatted_address) {
            payload.address_line = pendingBranchPin.value.formatted_address;
        }
        const res = await branchesApi.update(activeMapBranch.value.id, payload);
        const updated = res.data?.data;
        if (updated) {
            const idx = branchesList.value.findIndex((b) => b.id === updated.id);
            if (idx !== -1) branchesList.value[idx] = updated;
        }
        pendingBranchPin.value = null;
        // Refresh shift store branches so POS delivery distance/ETA immediately sees the new pin
        shiftStore.fetchBranches?.(true).catch(() => {});
        showToast("Location Pin Saved", `Updated map coordinates for ${activeMapBranch.value.name}.`);
    } catch (err) {
        console.error("Failed to save branch map pin:", err);
        showErrorToast(
            "Save Failed",
            err.response?.data?.message || "Could not update branch GPS coordinates."
        );
    } finally {
        savingBranchPin.value = false;
    }
}

// Top Horizontal Tabs
const tabs = [
    { key: "identity", label: "Identity & Legal", icon: "ri:building-2-line" },
    { key: "contact", label: "Contact & Headquarters", icon: "ri:map-pin-2-line" },
    { key: "branding", label: "Branding & Colors", icon: "ri:palette-line" },
    { key: "documents", label: "Documents & Printing", icon: "ri:file-list-3-line" },
    { key: "tabs_rules", label: "Tabs & Credit Rules", icon: "ri:shield-check-line" },
    { key: "locale", label: "Work Week & Regional", icon: "ri:global-line" },
];

const VALID_TABS = tabs.map((t) => t.key);
const activeTab = computed(() => (VALID_TABS.includes(route.query.tab) ? route.query.tab : "identity"));

function setTab(key) {
    router.replace({
        query: {
            ...route.query,
            tab: key === "identity" ? undefined : key,
        },
    });
}

// Vertical Side Menu for Document Types
const docTypes = [
    { key: "thermal", label: "POS Thermal Receipts", desc: "Roll receipts (58mm / 80mm)", icon: "ri:printer-line", badge: "Roll" },
    { key: "invoice", label: "Commercial Invoices", desc: "A4 Tax & corporate invoices", icon: "ri:file-text-line", badge: "A4" },
    { key: "receipt", label: "Official Receipts", desc: "A4 Cash & payment vouchers", icon: "ri:file-shield-2-line", badge: "A4" },
    { key: "quote", label: "Quotations & Estimates", desc: "A4 Price quotes & tenders", icon: "ri:file-list-3-line", badge: "A4" },
    { key: "delivery", label: "Delivery Notes", desc: "A4 Dispatch transit slips", icon: "ri:truck-line", badge: "A4" },
    { key: "credit_note", label: "Credit Notes & Returns", desc: "A4 Return vouchers & credits", icon: "ri:refund-2-line", badge: "A4" },
    { key: "purchase_order", label: "Purchase Orders (LPO)", desc: "A4 Official orders to suppliers", icon: "ri:shopping-bag-3-line", badge: "A4" },
    { key: "reports", label: "Report Headers & PDFs", desc: "A4 exported report headers", icon: "ri:file-chart-line", badge: "PDF" },
    { key: "banking", label: "Bank & Remittance", desc: "Bank accounts & M-Pesa", icon: "ri:bank-card-line", badge: "Accounts" },
];
const activeDocType = ref("thermal");

const reportHeaderStyles = [
    { id: "angled_ribbon", name: "Corporate Angled Ribbon", desc: "Centered letterhead with decorative top-right brand ribbon." },
    { id: "modern_bar", name: "Modern Slash Bar", desc: "Left brand identity paired with diagonal accent bar & two-tone footer." },
    { id: "left_ribbon", name: "Left Vertical Ribbon", desc: "Folded top-left geometric corner flowing down the left page margin." },
    { id: "dual_chevron", name: "Executive Dual Chevron", desc: "Bold dark & brand-color chevron bars framing top and bottom edges." },
    { id: "classic_centered", name: "Classic Centered", desc: "Clean institutional letterhead with bold brand divider." },
    { id: "left_executive", name: "Executive Split", desc: "Logo & company details on left, report title & period on right." },
    { id: "solid_banner", name: "Solid Brand Banner", desc: "Full-width brand-colored banner header with crisp white text." },
];

const reportLogoPositions = [
    { value: "left", label: "Left", icon: "ri:align-left" },
    { value: "center", label: "Center", icon: "ri:align-center" },
    { value: "right", label: "Right", icon: "ri:align-right" },
    { value: "none", label: "Hide Logo", icon: "ri:eye-off-line" },
];

const reportFooterPresets = [
    "Confidential · Internal Management Report",
    "Official System-Generated Report",
    "Audited POS Financial Record",
];

function reportBrandTint(alpha) {
    let h = String(form.primary_color || "#1e56a0").replace("#", "").trim();
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const r = parseInt(h.slice(0, 2), 16) || 30;
    const g = parseInt(h.slice(2, 4), 16) || 86;
    const b = parseInt(h.slice(4, 6), 16) || 160;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Available A4 Templates (including designs from graphics/invoices folder)
const templateComponentMap = {
    "invoice-two": InvoiceTwo,
    "invoice-three": InvoiceThree,
    "invoice-four": InvoiceFour,
    "invoice-one": InvoiceOne,
    "invoice-odpc": InvoiceFive,
    "invoice-paysol-319": InvoiceSix,
    "invoice-lsk-sacco": InvoiceSix,
};

const a4Templates = [
    { id: "invoice-two", name: "Modern Minimalist", desc: "Gold/primary accent with circular contact icons and clean ledger lines.", badge: "Template 1" },
    { id: "invoice-three", name: "Brand Sidebar Accent", desc: "Full-height colored left banner with client details & remittance notes.", badge: "Template 2" },
    { id: "invoice-four", name: "Corporate Top Bar", desc: "Icon header strip, agreement box, and structured total-due box.", badge: "Template 3" },
    { id: "invoice-one", name: "Institutional / County", desc: "Official seal header with dual logos and QR verification code block.", badge: "Template 4" },
    { id: "invoice-odpc", name: "Tech & Corporate Cyan (222222)", desc: "Solid top-right INVOICE block, clean column breakdown, and prominent Total block.", badge: "Template 5" },
    { id: "invoice-paysol-319", name: "Paysol Commercial (319)", desc: "Paysol signature design with multi-line item scope, annual note, and SBM/Bank remittance.", badge: "Template 6" },
    { id: "invoice-lsk-sacco", name: "Sacco & Financial Billing", desc: "LSK & Kanisa Sacco format with multi-currency banking, phone/email header, and allocation lines.", badge: "Template 7" },
];

const currentTemplateName = computed(() => {
    return a4Templates.find((t) => t.id === form.invoice_template)?.name || "Modern Minimalist";
});

// Loading states
const loading = ref(false);
const saving = ref(false);
const uploadingLogo = ref(false);
const checkingShortName = ref(false);

// Document Preview Modal State
const showDocPreviewModal = ref(false);
const docModalZoom = ref(0.9);
const showReportPreviewModal = ref(false);

const liveReportBranding = computed(() => ({
    business_name: form.name || "YOUR BUSINESS NAME",
    branch_name: business.value.main_branch?.name || "",
    logo_url: business.value.branding?.logo_url || "",
    primary_color: form.primary_color || "#1e56a0",
    accent_color: form.accent_color || "#0f172a",
    address: form.address_line || "",
    phone: form.phone || "",
    email: form.email || "",
    kra_pin: form.kra_pin || "",
    report: {
        header_style: form.report_header_style,
        font_pairing: form.report_font_pairing,
        font_scale: form.report_font_scale,
        palette_id: form.report_palette_id,
        logo_position: form.report_logo_position,
        show_branch: form.report_show_branch,
        show_kra_pin: form.report_show_kra_pin,
        show_tagline: form.report_show_tagline,
        show_signature: form.report_show_signature,
        signature_labels: form.report_signature_labels,
        footer_label: form.report_footer_label,
        disclaimer: form.report_disclaimer,
    },
}));

function onReportDesignerStyleChange(st) {
    form.report_header_style = st.headerStyle;
    form.report_font_pairing = st.fontPairing;
    form.report_font_scale = st.fontScale;
    form.report_palette_id = st.paletteId;
    form.report_logo_position = st.logoPosition;
    form.report_show_branch = st.showBranch;
    form.report_show_kra_pin = st.showKraPin;
    form.report_show_tagline = st.showTagline;
    if (typeof st.showSignature === "boolean") form.report_show_signature = st.showSignature;
    if (Array.isArray(st.signatureLabels)) form.report_signature_labels = [...st.signatureLabels];
    form.report_footer_label = st.footerLabel;
    form.report_disclaimer = st.disclaimer;
}

function onReportDesignerSaved() {
    originalFormSnapshot.value = JSON.stringify(form);
    showSuccessToast("Defaults Saved", "Your document design, font, palette, and footer preferences were saved.");
}
const showItemEditor = ref(false);

// Dynamic sample items for realistic A4 preview
const invoiceItems = ref([
    { id: 1, name: "Enterprise Cloud POS Subscription", description: "Monthly seat tier with dedicated cloud sync node", qty: 1, price: 10000 },
    { id: 2, name: "Fiscal Device Integration (TIMS / eTIMS)", description: "Standard KRA compliance API gateway license", qty: 1, price: 2500 },
    { id: 3, name: "Thermal Receipt Rolls & Accessories", description: "80mm BPA-free high density rolls (Box of 50)", qty: 2, price: 1200 },
]);

function addItem() {
    const nextId = invoiceItems.value.length ? Math.max(...invoiceItems.value.map((i) => i.id)) + 1 : 1;
    invoiceItems.value.push({
        id: nextId,
        name: `Service / Merchandise Item #${nextId}`,
        description: "Standard retail or commercial line item",
        qty: 1,
        price: 1500,
    });
}

function removeItem(index) {
    if (invoiceItems.value.length > 1) {
        invoiceItems.value.splice(index, 1);
    }
}

function printActiveDoc() {
    window.print();
}

// Reactive business details for dynamic invoice rendering
const liveBusinessData = computed(() => ({
    name: form.name || business.value?.name || "YOUR BUSINESS NAME",
    logo: business.value?.branding?.logo_url || logoPreview.value || "",
    address_line: form.address_line || business.value?.address_line || "Main Headquarters, Nairobi, Kenya",
    phone: form.phone || business.value?.phone || "+254 700 000 000",
    email: form.email || business.value?.email || "billing@business.co.ke",
    kra_pin: form.kra_pin || business.value?.kra_pin || "",
    primary_color: form.primary_color || "#2b59ff",
    invoice_prefix: form.invoice_prefix || "INV-",
    invoice_terms: form.invoice_terms || "Payment is due within agreed terms. Direct bank transfer is preferred.",
    invoice_payment_terms: form.invoice_payment_terms || "Due on Receipt",
    invoice_show_bank: form.invoice_show_bank ?? true,
    bank_name: form.bank_name || business.value?.settings?.banking?.bank_name || "",
    bank_account_no: form.bank_account_number || business.value?.settings?.banking?.bank_account_no || "",
    mpesa_paybill: form.bank_mpesa_paybill || business.value?.settings?.banking?.mpesa_paybill || "",
    mpesa_account_no: form.bank_mpesa_account || business.value?.settings?.banking?.mpesa_account_no || "",
}));

// Master business data from API (with instant initial fallback from auth session)
const business = ref(
    authStore.tenant
        ? {
              ...authStore.tenant,
              branding: { primary_color: "#2b59ff" },
              stats: { plan: authStore.tenant?.plan || "Standard", branches_count: 0, staff_count: 0, products_count: 0 },
          }
        : null
);

// Form state
const form = reactive({
    name: authStore.tenant?.name || "",
    short_name: authStore.tenant?.short_name || "",
    kra_pin: "",
    phone: "",
    email: "",
    website: "",
    address_line: "",
    po_box: "",
    city: "",
    ward_id: null,
    area_id: null,
    primary_color: "#2b59ff",
    accent_color: "#10b981",

    // Receipts
    receipt_printer_type: "thermal_58",
    receipt_paper_width: "58mm",
    receipt_logo: "mono",
    receipt_footer: "Thank you for shopping with us! Karibu tena.",
    receipt_show_kra_pin: true,
    receipt_copies: 1,

    // A4 Invoices & Documents
    invoice_template: "invoice-two",
    invoice_prefix: "INV-",
    invoice_payment_terms: "Net 14 days",
    invoice_show_bank: true,
    invoice_terms: "Payment is due within 14 days from date of invoice. Goods remain property of the seller until paid in full.",
    receipt_prefix: "RCT-",
    quote_prefix: "QT-",
    quote_validity: "30 days",
    quote_validity_days: 30,
    quote_terms: "",
    quote_notes: "",
    quote_footer: "",
    quote_show_descriptions: true,
    quote_show_discounts: true,
    quote_show_line_details: true,
    delivery_prefix: "DN-",
    credit_note_prefix: "CN-",
    purchase_order_prefix: "LPO-",

    // Report Headers & Exported PDFs
    report_header_style: "angled_ribbon",
    report_font_pairing: "corporate",
    report_font_scale: "standard",
    report_palette_id: "brand_primary",
    report_logo_position: "left",
    report_show_branch: true,
    report_show_kra_pin: true,
    report_show_tagline: true,
    report_show_signature: false,
    report_signature_labels: ["Authorised by", "Received by"],
    report_footer_label: "Confidential · Internal Management Report",
    report_disclaimer: "The amounts shown on this report reflect recorded POS transactions as at this report generation date.",

    // Bank Accounts & Remittance
    bank_name: "",
    bank_branch: "",
    bank_account_name: "",
    bank_account_number: "",
    bank_swift: "",
    bank_mpesa_paybill: "",
    bank_mpesa_account: "",
    bank_mpesa_till: "",

    // Locale & Pay Schedule
    currency: "KES",
    timezone: "Africa/Nairobi",
    date_format: "d M Y",
    time_format: "12h",
    week_starts_on: "monday",
    commission_pay_cycle: "weekly",
    commission_cutoff_day: "last",
    commission_biweekly_anchor: "",

    // Tab & Credit Security Rules
    tabs_enabled: true,
    tab_limit: 10000,
    tab_payment_window_hours: 12,
    max_open_tabs_per_customer: 2,
    max_unpaid_tabs_per_cashier: 15,
    tab_limit_action: "warn",

    // Return / Credit Note Policy
    return_window_days: 7,
    return_allow_owner_override: true,
});

// Dirty checking
const scheduleInput = computed(() => ({
    week_starts_on: form.week_starts_on,
    pay_cycle: form.commission_pay_cycle,
    cutoff_day: form.commission_cutoff_day,
    biweekly_anchor: form.commission_biweekly_anchor || null,
}));
const scheduleSummary = computed(() => describeSchedule(scheduleInput.value));
const schedulePreview = computed(() => getPayCycleRanges(scheduleInput.value));

// Snapshot for dirty checking
const originalFormSnapshot = ref("");

// Toast notification state
const toastStatus = ref(null);
const toastTitle = ref("");
const toastMessage = ref("");
const toastImage = ref(null);

// Short-name live validation state
const shortNameStatus = reactive({
    checked: false,
    available: true,
    message: "",
});
let shortNameDebounceTimer = null;

// Geographic cascaders
const countiesList = ref([]);
const constituenciesList = ref([]);
const wardsList = ref([]);
const areasList = ref([]);
const selectedCountyId = ref(null);
const selectedConstituencyId = ref(null);
const loadingCounties = ref(false);
const loadingConstituencies = ref(false);
const loadingWards = ref(false);

// Computed options for SelectSearchBox
const countyOptions = computed(() =>
    countiesList.value.map((c) => ({ value: c.id, label: `${c.code} - ${c.name}` }))
);
const constituencyOptions = computed(() =>
    constituenciesList.value.map((c) => ({ value: c.id, label: c.name }))
);
const wardOptions = computed(() =>
    wardsList.value.map((w) => ({ value: w.id, label: w.name }))
);
const areaOptions = computed(() =>
    areasList.value.map((a) => ({ value: a.id, label: a.name }))
);

const isDirty = computed(() => {
    return originalFormSnapshot.value && JSON.stringify(form) !== originalFormSnapshot.value;
});

// ---- Fetch Data ----
async function fetchBusinessDetails() {
    loading.value = true;
    try {
        const response = await businessApi.get();
        const data = response.data?.data || {};
        business.value = data;

        // Populate form
        form.name = data.name || "";
        form.short_name = data.short_name || "";
        form.kra_pin = data.kra_pin || "";
        form.phone = data.phone || "";
        form.email = data.email || "";
        form.website = data.website || "";
        form.address_line = data.address_line || "";
        form.po_box = data.po_box || "";
        form.city = data.city || "";
        form.ward_id = data.ward_id || null;
        form.area_id = data.area_id || null;

        // Branding
        form.primary_color = data.branding?.primary_color || "#2b59ff";
        form.accent_color = data.branding?.accent_color || "#10b981";

        // Receipts
        form.receipt_paper_width = data.receipt?.paper_width || "58mm";
        form.receipt_printer_type = data.receipt?.printer_type || (form.receipt_paper_width === "80mm" ? "thermal_80" : "thermal_58");
        form.receipt_logo = data.receipt?.logo || "mono";
        form.receipt_footer = data.receipt?.footer || "Thank you for shopping with us! Karibu tena.";
        form.receipt_show_kra_pin = data.receipt?.show_kra_pin ?? true;
        form.receipt_copies = data.receipt?.copies || 1;

        // A4 Invoices & Documents
        form.invoice_template = data.documents?.invoice_template || "invoice-two";
        form.invoice_prefix = data.documents?.invoice_prefix || "INV-";
        form.invoice_payment_terms = data.documents?.invoice_payment_terms || "Net 14 days";
        form.invoice_show_bank = data.documents?.invoice_show_bank ?? true;
        form.invoice_terms = data.documents?.invoice_terms || "Payment is due within 14 days from date of invoice. Goods remain property of the seller until paid in full.";
        form.receipt_prefix = data.documents?.receipt_prefix || "RCT-";
        form.quote_prefix = data.documents?.quote_prefix || "QT-";
        form.quote_validity = data.documents?.quote_validity || "30 days";
        form.quote_validity_days = data.quotation_settings?.validity_days ?? 30;
        form.quote_terms = data.quotation_settings?.terms || "";
        form.quote_notes = data.quotation_settings?.notes || "";
        form.quote_footer = data.quotation_settings?.footer || "";
        form.quote_show_descriptions = data.quotation_settings?.show_descriptions ?? true;
        form.quote_show_discounts = data.quotation_settings?.show_discounts ?? true;
        form.quote_show_line_details = data.quotation_settings?.show_line_details ?? true;
        form.delivery_prefix = data.documents?.delivery_prefix || "DN-";
        form.credit_note_prefix = data.documents?.credit_note_prefix || "CN-";
        form.purchase_order_prefix = data.documents?.purchase_order_prefix || "LPO-";

        // Report Headers & Exported PDFs
        form.report_header_style = data.report?.header_style || "angled_ribbon";
        form.report_font_pairing = data.report?.font_pairing || "corporate";
        form.report_font_scale = data.report?.font_scale || "standard";
        form.report_palette_id = data.report?.palette_id || "brand_primary";
        form.report_logo_position = data.report?.logo_position || "left";
        form.report_show_branch = data.report?.show_branch ?? true;
        form.report_show_kra_pin = data.report?.show_kra_pin ?? true;
        form.report_show_tagline = data.report?.show_tagline ?? true;
        form.report_show_signature = data.report?.show_signature ?? false;
        form.report_signature_labels = Array.isArray(data.report?.signature_labels) && data.report.signature_labels.length
            ? [...data.report.signature_labels]
            : ["Authorised by", "Received by"];
        form.report_footer_label = data.report?.footer_label || "Confidential · Internal Management Report";
        form.report_disclaimer = data.report?.disclaimer || "The amounts shown on this report reflect recorded POS transactions as at this report generation date.";

        // Bank Accounts & Remittance
        form.bank_name = data.bank?.name || "";
        form.bank_branch = data.bank?.branch || "";
        form.bank_account_name = data.bank?.account_name || data.name || "";
        form.bank_account_number = data.bank?.account_number || "";
        form.bank_swift = data.bank?.swift || "";
        form.bank_mpesa_paybill = data.bank?.mpesa_paybill || "";
        form.bank_mpesa_account = data.bank?.mpesa_account || "";
        form.bank_mpesa_till = data.bank?.mpesa_till || "";

        // Locale & Pay Schedule
        form.currency = data.locale?.currency || "KES";
        form.timezone = data.locale?.timezone || "Africa/Nairobi";
        form.date_format = data.locale?.date_format || "d M Y";
        form.time_format = data.locale?.time_format || "12h";
        // Apply this tenant's chosen date/time format app-wide for the session
        applyTenantLocale(data.locale);
        form.week_starts_on = data.locale?.week_starts_on || data.schedule?.week_starts_on || "monday";
        form.commission_pay_cycle = data.schedule?.pay_cycle || "weekly";
        form.commission_cutoff_day = data.schedule?.cutoff_day || "last";
        form.commission_biweekly_anchor = data.schedule?.biweekly_anchor || "";
        if (data.schedule) {
            authStore.setSchedule(data.schedule);
        }

        // Tab & Credit Security Rules
        form.tabs_enabled = data.tab_settings?.tabs_enabled ?? true;
        form.tab_limit = data.tab_settings?.tab_limit ?? 10000;
        form.tab_payment_window_hours = data.tab_settings?.tab_payment_window_hours ?? 12;
        form.max_open_tabs_per_customer = data.tab_settings?.max_open_tabs_per_customer ?? 2;
        form.max_unpaid_tabs_per_cashier = data.tab_settings?.max_unpaid_tabs_per_cashier ?? 15;
        form.tab_limit_action = data.tab_settings?.tab_limit_action || "warn";

        // Return / Credit Note Policy
        form.return_window_days = data.return_settings?.return_window_days ?? 7;
        form.return_allow_owner_override = data.return_settings?.return_allow_owner_override ?? true;

        originalFormSnapshot.value = JSON.stringify(form);

        if (form.ward_id) {
            initJurisdictionFromWard(form.ward_id);
        }
    } catch (err) {
        console.error("Failed to fetch business details:", err);
        showErrorToast("Load Failed", err.response?.data?.message || "Could not retrieve business details.");
    } finally {
        loading.value = false;
    }
}

function resetForm() {
    if (originalFormSnapshot.value) {
        Object.assign(form, JSON.parse(originalFormSnapshot.value));
    }
}

// ---- Save Changes ----
async function saveChanges() {
    saving.value = true;
    try {
        const payload = {
            ...form,
            commission_biweekly_anchor: form.commission_biweekly_anchor || null,
            // The older text setting follows the number (9 Dec 2026)
            quote_validity: form.quote_validity_days ? `${form.quote_validity_days} days` : form.quote_validity,
            report_signature_labels: (form.report_signature_labels || []).map((l) => String(l || "").trim()).filter(Boolean),
        };
        const response = await businessApi.update(payload);
        const updated = response.data?.data || {};

        business.value = updated;
        authStore.setSchedule(updated.schedule || scheduleInput.value);
        originalFormSnapshot.value = JSON.stringify(form);
        fetchBranchesForMap();
        showToast("Details Saved", "Business details, document settings, and bank accounts updated successfully.");
    } catch (err) {
        console.error("Failed to update business details:", err);
        showErrorToast("Save Failed", err.response?.data?.message || "Could not update business details.");
    } finally {
        saving.value = false;
    }
}

// ---- Crop & Logo Handling with ImageUploader ----
const MIME_EXTENSIONS = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
};

function dataUrlToFile(dataUrl, filename = "business-logo") {
    const [header, base64] = dataUrl.split(",");
    const mime = header.match(/:(.*?);/)?.[1] ?? "image/png";
    const binary = atob(base64);
    const buffer = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        buffer[i] = binary.charCodeAt(i);
    }
    const ext = MIME_EXTENSIONS[mime] || "png";
    return new File([buffer], `${filename}.${ext}`, { type: mime });
}

async function onCroppedLogoSelected(croppedDataUrl) {
    if (!croppedDataUrl) return;

    uploadingLogo.value = true;
    try {
        const logoFile = dataUrlToFile(croppedDataUrl, `logo-${Date.now()}`);
        const formData = new FormData();
        formData.append("file", logoFile);

        const response = await businessApi.uploadLogo(formData);
        const data = response.data?.data || {};

        if (business.value) {
            if (!business.value.branding) business.value.branding = {};
            business.value.branding.logo_url = data.logo_url;
        }

        showToast("Logo Updated", "Your cropped business logo has been saved.");
    } catch (err) {
        console.error("Failed to upload cropped logo:", err);
        showErrorToast("Upload Failed", err.response?.data?.message || "Invalid logo image format.");
    } finally {
        uploadingLogo.value = false;
    }
}

async function removeLogo() {
    if (!confirm("Are you sure you want to remove the business logo?")) return;

    uploadingLogo.value = true;
    try {
        await businessApi.deleteLogo();
        if (business.value?.branding) {
            business.value.branding.logo_url = null;
        }
        showToast("Logo Removed", "The business logo has been cleared.");
    } catch (err) {
        console.error("Failed to remove logo:", err);
        showErrorToast("Removal Failed", err.response?.data?.message || "Could not remove logo.");
    } finally {
        uploadingLogo.value = false;
    }
}

// ---- Short Name Check ----
function onShortNameInput() {
    if (shortNameDebounceTimer) clearTimeout(shortNameDebounceTimer);

    const val = form.short_name?.trim();
    if (!val || val.length < 3) {
        shortNameStatus.checked = false;
        return;
    }

    if (business.value && val === business.value.short_name) {
        shortNameStatus.checked = true;
        shortNameStatus.available = true;
        shortNameStatus.message = "Current Handle";
        return;
    }

    checkingShortName.value = true;
    shortNameDebounceTimer = setTimeout(async () => {
        try {
            const res = await businessApi.checkShortName(val);
            const checkData = res.data?.data || {};
            shortNameStatus.checked = true;
            shortNameStatus.available = checkData.available;
            shortNameStatus.message = checkData.available ? "Available" : (checkData.reason || "Not available");
        } catch (err) {
            shortNameStatus.checked = true;
            shortNameStatus.available = false;
            shortNameStatus.message = "Unavailable";
        } finally {
            checkingShortName.value = false;
        }
    }, 400);
}

// ---- Geography Helpers ----
async function loadCounties() {
    loadingCounties.value = true;
    try {
        const res = await geoApi.counties();
        countiesList.value = res.data?.data || res.data || [];
    } catch (err) {
        console.error("Failed to load counties:", err);
    } finally {
        loadingCounties.value = false;
    }
}

async function onCountySelect(countyId) {
    selectedCountyId.value = countyId;
    selectedConstituencyId.value = null;
    form.ward_id = null;
    form.area_id = null;
    constituenciesList.value = [];
    wardsList.value = [];
    areasList.value = [];

    if (!countyId) return;

    loadingConstituencies.value = true;
    try {
        const res = await geoApi.constituencies(countyId);
        constituenciesList.value = res.data?.data || res.data || [];
    } catch (err) {
        console.error("Failed to load constituencies:", err);
    } finally {
        loadingConstituencies.value = false;
    }
}

async function onConstituencySelect(constituencyId) {
    selectedConstituencyId.value = constituencyId;
    form.ward_id = null;
    form.area_id = null;
    wardsList.value = [];
    areasList.value = [];

    if (!constituencyId) return;

    loadingWards.value = true;
    try {
        const res = await geoApi.wards(constituencyId);
        wardsList.value = res.data?.data || res.data || [];
    } catch (err) {
        console.error("Failed to load wards:", err);
    } finally {
        loadingWards.value = false;
    }
}

async function onWardSelect(wardId) {
    form.ward_id = wardId;
    form.area_id = null;
    areasList.value = [];

    if (!wardId) return;

    try {
        const res = await geoApi.wardAreas(wardId);
        areasList.value = res.data?.data || res.data || [];
    } catch (err) {
        console.error("Failed to load areas:", err);
    }
}

async function initJurisdictionFromWard(wardId) {
    if (!wardId) return;
    try {
        // The business's own ward carries its constituency and county ids (GET /tenant/business).
        // This used /geo/locate with a ward id, which only takes a map point (422). 27 Nov 2026.
        const w = business.value?.ward;
        const loc = w && Number(w.id) === Number(wardId) ? { county_id: w.county_id, constituency_id: w.constituency_id } : null;
        if (loc?.county_id) {
            selectedCountyId.value = loc.county_id;
            const constRes = await geoApi.constituencies(loc.county_id);
            constituenciesList.value = constRes.data?.data || constRes.data || [];
        }
        if (loc?.constituency_id) {
            selectedConstituencyId.value = loc.constituency_id;
            const wardRes = await geoApi.wards(loc.constituency_id);
            wardsList.value = wardRes.data?.data || wardRes.data || [];
        }
        if (wardId) {
            const areaRes = await geoApi.wardAreas(wardId);
            areasList.value = areaRes.data?.data || areaRes.data || [];
        }
    } catch (err) {
        console.warn("Could not auto-populate jurisdiction chain:", err);
    }
}

// ---- Toast Helpers ----
function showToast(title, message) {
    toastStatus.value = "success";
    toastTitle.value = title;
    toastMessage.value = message;
    toastImage.value = successImage;
}

function showErrorToast(title, message) {
    toastStatus.value = "danger";
    toastTitle.value = title;
    toastMessage.value = message;
    toastImage.value = errorImage;
}

// ---- Google-Style Click-to-Edit Rows & Focused Single-Field Modal ----
const CURRENCY_OPTIONS = [
    { value: "KES", label: "KES - Kenyan Shilling (Ksh)" },
    { value: "USD", label: "USD - US Dollar ($)" },
    { value: "EUR", label: "EUR - Euro (€)" },
    { value: "GBP", label: "GBP - British Pound (£)" },
    { value: "UGX", label: "UGX - Ugandan Shilling" },
    { value: "TZS", label: "TZS - Tanzanian Shilling" },
];

const TIMEZONE_OPTIONS = [
    { value: "Africa/Nairobi", label: "Africa/Nairobi (EAT, UTC+03:00)" },
    { value: "Africa/Kampala", label: "Africa/Kampala (EAT, UTC+03:00)" },
    { value: "Africa/Dar_es_Salaam", label: "Africa/Dar_es_Salaam (EAT, UTC+03:00)" },
    { value: "UTC", label: "UTC (Coordinated Universal Time)" },
];

const DATE_FORMAT_OPTIONS = [
    { value: "d M Y", label: "20 Nov 2026 (d M Y)" },
    { value: "d/m/Y", label: "20/11/2026 (d/m/Y)" },
    { value: "Y-m-d", label: "2026-11-20 (ISO standard)" },
    { value: "M d, Y", label: "Nov 20, 2026 (M d, Y)" },
];

const TIME_FORMAT_OPTIONS = [
    { value: "12h", label: "12-hour clock (e.g. 02:30 PM)" },
    { value: "24h", label: "24-hour clock (e.g. 14:30)" },
];

const CUTOFF_DAY_OPTIONS = [
    { value: "last", label: "Calendar month (1st – End of month)" },
    ...Array.from({ length: 28 }, (_, i) => ({
        value: String(i + 1),
        label: `Day ${i + 1} cutoff (from the ${i + 1}th)`,
    })),
];

const identityRows = computed(() => [
    {
        key: "name",
        label: "Trade name",
        icon: "ri:store-3-line",
        iconTone: "is-indigo",
        displayValue: form.name,
        hint: "Appears on receipt headers, invoices, customer displays, and notifications.",
        helpTip: {
            title: "Trade name",
            clue: "Public name",
            text: "The trading name your customers see on printed receipts, quotations, M-Pesa prompts, and exported reports.",
            example: "<code>Kileleshwa Barber &amp; Spa</code> or <code>Savannah Bistro</code>",
        },
        control: "text",
        inputType: "text",
        maxLength: 120,
        modalTitle: "Edit business trade name",
        modalHelp: "Used across printed receipts, invoices, and customer-facing screens.",
        placeholder: "e.g. Arsenal Sports Bar",
    },
    {
        key: "short_name",
        label: "Handle / Short name",
        icon: "ri:at-line",
        iconTone: "is-teal",
        displayValue: form.short_name ? `@${form.short_name}` : "",
        rawValue: form.short_name,
        hint: `paysol.co.ke/s/${form.short_name || "your-business"}`,
        helpTip: {
            title: "Store handle",
            clue: "URL slug",
            text: "Short web handle for your public storefront link and QR menus. Use lowercase letters, numbers, and hyphens only.",
            example: "Handle <code>savannah-bistro</code> creates <code>paysol.co.ke/s/savannah-bistro</code>",
        },
        control: "text",
        inputType: "text",
        prefix: "@",
        maxLength: 63,
        modalTitle: "Edit store handle",
        modalHelp: "Lowercase letters, numbers, and hyphens used for your custom URL.",
        placeholder: "e.g. arsenal-sports-bar",
    },
    {
        key: "kra_pin",
        label: "KRA Tax PIN",
        icon: "ri:government-line",
        iconTone: "is-amber",
        displayValue: form.kra_pin,
        emptyText: "Optional · Not provided",
        hint: "Printed on receipts and tax invoices for KRA compliance.",
        helpTip: {
            title: "KRA Tax PIN",
            clue: "Compliance",
            text: "Your business KRA PIN printed automatically on customer tax receipts and A4 invoices so corporate buyers can claim VAT.",
            example: "Leave blank if unregistered, or enter e.g. <code>P051234567Z</code>",
        },
        control: "text",
        inputType: "text",
        inputClass: "font-monospace text-uppercase",
        maxLength: 20,
        modalTitle: "Edit KRA Tax PIN",
        modalHelp: "Optional tax identification PIN displayed on customer receipts and A4 invoices.",
        placeholder: "e.g. P051234567Z",
    },
    {
        key: "human_code",
        label: "PaySol reference code",
        icon: "ri:barcode-box-line",
        iconTone: "is-slate",
        displayValue: business.value?.human_code || "",
        locked: true,
        hint: "Unique immutable PaySol account identifier for billing and support.",
        helpTip: {
            title: "PaySol reference code",
            clue: "Read-only",
            text: "Permanent tenant ID assigned when your account was created. Quote this code when contacting PaySol support or reconciling billing.",
            example: "Immutable code — e.g. <code>PAY-1042</code>",
        },
    },
]);

const tabRuleRows = computed(() => {
    const actionLabels = {
        warn: "Warn Cashier Only",
        require_manager_pin: "Require Manager PIN",
        block: "Strict Block",
    };
    return [
        {
            key: "tabs_enabled",
            label: "Open tabs",
            icon: "ri:cup-line",
            iconTone: "is-amber",
            displayValue: form.tabs_enabled ? "Enabled · Cashiers can keep unpaid bills open" : "Disabled · All bills settle immediately",
            hint: "Turn open customer bills on or off for bars, salons, and lounges.",
            helpTip: {
                title: "Open customer tabs",
                clue: "Pay later",
                text: "Lets waiters or bartenders keep an unpaid running bill open while a guest orders across the evening, then settle once at the end.",
                example: "Keep <code>Enabled</code> for bars &amp; lounges; switch to <code>Disabled</code> for fast-checkout retail counters.",
            },
            control: "radio",
            modalTitle: "Open customer tabs",
            modalHelp: "Choose whether counter staff may open running tabs before taking payment.",
            options: [
                { value: true, label: "Open tabs enabled", desc: "Staff can keep bills open and settle later in the shift." },
                { value: false, label: "Open tabs disabled", desc: "Every sale must be paid at checkout immediately." },
            ],
        },
        {
            key: "tab_payment_window_hours",
            label: "Settlement window",
            icon: "ri:hourglass-2-line",
            iconTone: "is-blue",
            displayValue: `${form.tab_payment_window_hours || 12} hours`,
            hint: "How long a tab remains active before being flagged overdue.",
            helpTip: {
                title: "Settlement window",
                clue: "Overdue timer",
                text: "How many hours a tab can stay open before PaySol flags it overdue for supervisors. It alerts your team without deleting the bill.",
                example: "Set <code>12 hours</code> so an evening shift starting at 5 PM stays normal until 5 AM.",
            },
            disabledWhenOff: true,
            control: "number",
            inputType: "number",
            min: 1,
            max: 72,
            suffix: "Hours",
            modalTitle: "Edit settlement window",
            modalHelp: "In bars and lounges, 12 hours covers a full evening or night shift smoothly.",
            presets: [
                { value: 6, label: "6h (Short)" },
                { value: 12, label: "12h (Night shift)" },
                { value: 24, label: "24h (Full day)" },
                { value: 48, label: "48h (Weekend)" },
            ],
        },
        {
            key: "tab_limit",
            label: "Default tab limit",
            icon: "ri:wallet-3-line",
            iconTone: "is-emerald",
            displayValue: `KES ${Number(form.tab_limit || 0).toLocaleString()}`,
            hint: "Maximum unpaid balance per open tab before enforcement triggers.",
            helpTip: {
                title: "Default tab limit",
                clue: "Credit cap",
                text: "Maximum unpaid bill total allowed per open tab before your Limit rule triggers. Individual VIP customers can override this limit.",
                example: "At <code>KES 10,000</code>, adding items above 10,000 shows a warning or asks for a Manager PIN.",
            },
            disabledWhenOff: true,
            control: "number",
            inputType: "number",
            min: 0,
            step: 500,
            prefix: "KES",
            modalTitle: "Edit default tab balance limit",
            modalHelp: "Individual customers can still have custom credit limits if needed.",
            presets: [
                { value: 5000, label: "5,000" },
                { value: 10000, label: "10,000" },
                { value: 25000, label: "25,000" },
                { value: 50000, label: "50,000" },
            ],
        },
        {
            key: "max_open_tabs_per_customer",
            label: "Max tabs per customer",
            icon: "ri:user-follow-line",
            iconTone: "is-indigo",
            displayValue: `${form.max_open_tabs_per_customer || 2} tabs`,
            hint: "Prevents opening endless simultaneous unpaid tabs for one patron.",
            helpTip: {
                title: "Max tabs per customer",
                clue: "Per patron",
                text: "Caps how many separate unpaid tabs one patron profile can hold open at once so prior bills are cleared first.",
                example: "Set <code>2 tabs</code> so a guest can hold e.g. Bar + Pool Table without leaving five unpaid bills.",
            },
            disabledWhenOff: true,
            control: "number",
            inputType: "number",
            min: 1,
            max: 20,
            suffix: "Tabs",
            modalTitle: "Edit max open tabs per customer",
        },
        {
            key: "max_unpaid_tabs_per_cashier",
            label: "Max tabs per cashier",
            icon: "ri:computer-line",
            iconTone: "is-teal",
            displayValue: `${form.max_unpaid_tabs_per_cashier || 15} tabs`,
            hint: "Keeps abandoned unpaid tabs under control during busy shifts.",
            helpTip: {
                title: "Max tabs per cashier",
                clue: "Shift hygiene",
                text: "Limits how many open unpaid bills one waiter or cashier can carry simultaneously so idle bills don't go forgotten.",
                example: "<code>15 tabs</code> lets one server manage 15 active tables comfortably.",
            },
            disabledWhenOff: true,
            control: "number",
            inputType: "number",
            min: 1,
            max: 100,
            suffix: "Tabs",
            modalTitle: "Edit max open tabs per cashier",
        },
        {
            key: "tab_limit_action",
            label: "Limit enforcement",
            icon: "ri:lock-password-line",
            iconTone: "is-violet",
            displayValue: actionLabels[form.tab_limit_action] || "Warn Cashier Only",
            hint: "What happens at the till when tab balance or quota limits are reached.",
            helpTip: {
                title: "Limit enforcement",
                clue: "PIN or Block",
                text: "Controls how the POS till responds once a customer hits their balance cap or max open tab quota.",
                example: "<code>Warn Cashier Only</code> alerts quietly; <code>Require Manager PIN</code> requests supervisor approval.",
            },
            disabledWhenOff: true,
            control: "radio",
            modalTitle: "Limit enforcement action",
            options: [
                { value: "warn", label: "Warn Cashier Only (Default)", desc: "Shows a soft warning at the counter while allowing checkout." },
                { value: "require_manager_pin", label: "Require Manager PIN", desc: "Requires a manager or owner PIN to exceed tab limits." },
                { value: "block", label: "Strict Block", desc: "Stops additions until prior open bills are settled." },
            ],
        },
    ];
});

const returnRuleRows = computed(() => [
    {
        key: "return_window_days",
        label: "Return time limit",
        icon: "ri:calendar-check-line",
        iconTone: "is-rose",
        displayValue: Number(form.return_window_days) > 0 ? `${form.return_window_days} days from sale` : "Unlimited (no age limit)",
        hint: "How many days after checkout a receipt remains open for returns and credit notes.",
        helpTip: {
            title: "Return time limit",
            clue: "Prevents old returns",
            text: "Sets the maximum days after a sale when items can be returned. Set 7 days for minimarts/bars, 14–30 days for electronics/clothing, or 0 for unlimited.",
            example: "Default <code>7 days</code>: receipts older than a week cannot be returned by managers.",
        },
        control: "number",
        inputType: "number",
        min: 0,
        max: 365,
        suffix: "Days",
        modalTitle: "Edit return time limit",
        modalHelp: "Protects your shop from accidental or fraudulent returns on old receipts. Enter 0 to remove the limit.",
        presets: [
            { value: 1, label: "1 day (Same/next day)" },
            { value: 7, label: "7 days (Default)" },
            { value: 14, label: "14 days" },
            { value: 30, label: "30 days" },
            { value: 0, label: "No limit" },
        ],
    },
    {
        key: "return_allow_owner_override",
        label: "Late return exceptions",
        icon: "ri:user-star-line",
        iconTone: "is-amber",
        displayValue: form.return_allow_owner_override ? "Owner can override with note" : "Strict lock for everyone",
        hint: "Controls whether the business owner can approve a credit note after the return limit.",
        helpTip: {
            title: "Late return exceptions",
            clue: "Owner override",
            text: "When enabled, managers are still blocked cleanly after the return window, while the business owner can tick an override with a mandatory written reason.",
            example: "Keep <code>Enabled</code> so you can still handle VIP or warranty exceptions safely.",
        },
        control: "radio",
        modalTitle: "Late return exceptions",
        options: [
            { value: true, label: "Owner can override with note (Default)", desc: "Managers stay blocked; owners can approve with a mandatory explanation." },
            { value: false, label: "Strict lock for everyone", desc: "Blocks all returns once the time window closes." },
        ],
    },
]);

const regionalRows = computed(() => [
    {
        key: "currency",
        label: "Base currency",
        icon: "ri:coins-line",
        iconTone: "is-emerald",
        displayValue: CURRENCY_OPTIONS.find((o) => o.value === form.currency)?.label || form.currency,
        hint: "Default billing and pricing currency used across products, reports, and tills.",
        helpTip: {
            title: "Base currency",
            clue: "Pricing",
            text: "Primary currency code displayed alongside product prices, till checkouts, commission payouts, and financial exports.",
            example: "Keep <code>KES</code> for Kenya Shillings or switch to <code>UGX</code> / <code>TZS</code> / <code>USD</code>.",
        },
        control: "select",
        options: CURRENCY_OPTIONS,
        modalTitle: "Change base currency",
        modalHelp: "Used for pricing, checkout totals, and financial reports.",
    },
    {
        key: "timezone",
        label: "Business timezone",
        icon: "ri:earth-line",
        iconTone: "is-blue",
        displayValue: TIMEZONE_OPTIONS.find((o) => o.value === form.timezone)?.label || form.timezone,
        hint: "Calculates midnight end-of-day sales cutoffs and audit log timestamps.",
        helpTip: {
            title: "Business timezone",
            clue: "Daily cutoff",
            text: "Sets when 'Today' resets at midnight and keeps receipts, shift summaries, and audit logs aligned with local wall clock time.",
            example: "Kenyan businesses should keep <code>Africa/Nairobi (UTC+3)</code>.",
        },
        control: "select",
        options: TIMEZONE_OPTIONS,
        modalTitle: "Change business timezone",
    },
    {
        key: "date_format",
        label: "Date format",
        icon: "ri:calendar-event-line",
        iconTone: "is-indigo",
        displayValue: DATE_FORMAT_OPTIONS.find((o) => o.value === form.date_format)?.label || form.date_format,
        hint: "Controls how dates appear across receipts, ledgers, and activity logs.",
        helpTip: {
            title: "Date format",
            clue: "Display",
            text: "Changes how dates render across tables, receipts, reports, and staff ledgers so owners & cashiers avoid day/month confusion.",
            example: "<code>d M Y</code> renders today cleanly as <code>06 Dec 2026</code>.",
        },
        control: "select",
        options: DATE_FORMAT_OPTIONS,
        modalTitle: "Change date display format",
    },
    {
        key: "time_format",
        label: "Time format",
        icon: "ri:time-line",
        iconTone: "is-teal",
        displayValue: TIME_FORMAT_OPTIONS.find((o) => o.value === form.time_format)?.label || form.time_format,
        hint: "Applies to receipt and dashboard timestamps.",
        helpTip: {
            title: "Time format",
            clue: "Clock",
            text: "Switch between familiar 12-hour AM/PM clocks or compact 24-hour clocks on printed receipts and shift logs.",
            example: "<code>12h</code> shows <code>2:30 PM</code>; <code>24h</code> shows <code>14:30</code>.",
        },
        control: "select",
        options: TIME_FORMAT_OPTIONS,
        modalTitle: "Change time display format",
    },
]);

const scheduleRows = computed(() => {
    const rows = [
        {
            key: "week_starts_on",
            label: "Work week starts on",
            icon: "ri:calendar-2-line",
            iconTone: "is-blue",
            displayValue: WEEK_START_OPTIONS.find((w) => w.value === form.week_starts_on)?.label || "Monday (Mon – Sun)",
            hint: 'Updates "This week" and "Last week" date presets globally across PaySol.',
            helpTip: {
                title: "Work week start day",
                clue: "Global presets",
                text: "Defines the first day of 'This week' and 'Last week' across every date picker in Sales, Shifts, and Commissions.",
                example: "Pay staff Sunday evening? Set <code>Sunday</code> so Sunday–Saturday commissions group together cleanly.",
            },
            control: "select",
            options: WEEK_START_OPTIONS.map((w) => ({ value: w.value, label: w.label })),
            modalTitle: "Work week start day",
            modalHelp: "Choose the day your business week starts (e.g. Sunday if you pay staff Saturday evening or Sunday).",
        },
        {
            key: "commission_pay_cycle",
            label: "Commission pay cycle",
            icon: "ri:repeat-2-line",
            iconTone: "is-violet",
            displayValue: PAY_CYCLE_OPTIONS.find((c) => c.value === form.commission_pay_cycle)?.label || "Weekly",
            hint: PAY_CYCLE_OPTIONS.find((c) => c.value === form.commission_pay_cycle)?.desc || "",
            helpTip: {
                title: "Commission pay cycle",
                clue: "Smart defaults",
                text: "Sets the default payout window loaded automatically when opening Reports → Commissions or a staff member's Completed jobs ledger.",
                example: "Switch between <code>Current cycle</code> and <code>Last completed cycle</code> in one click on any commission screen.",
            },
            control: "select",
            options: PAY_CYCLE_OPTIONS.map((c) => ({ value: c.value, label: c.label })),
            modalTitle: "Commission pay cycle",
            modalHelp: "Sets the default cycle shown on Reports > Commissions and Completed jobs ledgers.",
        },
    ];

    if (form.commission_pay_cycle === "monthly") {
        rows.push({
            key: "commission_cutoff_day",
            label: "Monthly cycle cutoff",
            icon: "ri:scissors-cut-line",
            iconTone: "is-amber",
            displayValue: CUTOFF_DAY_OPTIONS.find((c) => c.value === String(form.commission_cutoff_day))?.label || "Calendar month (1st – End of month)",
            hint: "Pick calendar month or a fixed monthly closing day (e.g. 25th).",
            helpTip: {
                title: "Monthly cycle cutoff",
                clue: "Closing day",
                text: "Chooses which day closes each monthly commission period if your payroll cuts off mid-month instead of the 1st–31st.",
                example: "<code>Day 25 cutoff</code> computes each cycle from the <code>26th</code> of last month through the <code>25th</code>.",
            },
            control: "select",
            options: CUTOFF_DAY_OPTIONS,
            modalTitle: "Monthly cycle cutoff day",
        });
    } else if (form.commission_pay_cycle === "biweekly") {
        rows.push({
            key: "commission_biweekly_anchor",
            label: "Cycle anchor date",
            icon: "ri:anchor-line",
            iconTone: "is-indigo",
            displayValue: form.commission_biweekly_anchor || "Auto-aligned to work week",
            hint: "Optional start date inside an active 2-week commission cycle.",
            helpTip: {
                title: "Bi-weekly anchor date",
                clue: "Every 14 days",
                text: "Tells PaySol which two-week pair is your active fortnight when paying staff every two weeks.",
                example: "Pick any date inside a known pay fortnight, or clear to auto-align to your Work week.",
            },
            control: "input",
            inputType: "date",
            modalTitle: "Bi-weekly cycle anchor date",
            modalHelp: "Leave blank to auto-align every 14 days, or pick a date inside a known pay fortnight.",
            presets: [{ value: "", label: "Reset to auto-align" }],
        });
    }

    rows.push({
        key: "schedule_preview",
        label: "Active schedule",
        icon: "ri:calendar-check-line",
        iconTone: "is-emerald",
        displayValue: scheduleSummary.value,
        locked: true,
        hint: `Current window: ${schedulePreview.value.current.shortRange} · Last closed: ${schedulePreview.value.previous.shortRange}`,
        helpTip: {
            title: "Active pay schedule",
            clue: "Live preview",
            text: "Shows the exact dates currently computed for Current cycle and Last completed cycle based on your Work week, Cycle, and Cutoff above.",
            example: `Current: <code>${schedulePreview.value.current.shortRange}</code>`,
        },
    });

    return rows;
});

const jurisdictionDisplay = computed(() => {
    const countyName =
        countiesList.value.find((c) => Number(c.id) === Number(selectedCountyId.value))?.name ||
        business.value?.ward?.county ||
        "";
    const constName =
        constituenciesList.value.find((c) => Number(c.id) === Number(selectedConstituencyId.value))?.name ||
        business.value?.ward?.constituency ||
        "";
    const wardName =
        wardsList.value.find((w) => Number(w.id) === Number(form.ward_id))?.name ||
        business.value?.ward?.name ||
        "";
    const areaName =
        areasList.value.find((a) => Number(a.id) === Number(form.area_id))?.name ||
        business.value?.area?.name ||
        "";
    return [countyName, constName, wardName, areaName].filter(Boolean).join(" › ");
});

const contactChannelRows = computed(() => [
    {
        key: "phone",
        label: "Business phone",
        icon: "ri:phone-line",
        iconTone: "is-teal",
        displayValue: form.phone,
        emptyText: "Optional · Not set",
        hint: "Customer support line printed on receipts, quotes, and invoices.",
        helpTip: {
            title: "Business phone",
            clue: "Customer care",
            text: "Printed at the top or footer of printed receipts and A4 invoices so customers can call your front desk directly.",
            example: "<code>+254 712 345 678</code>",
        },
        control: "input",
        inputType: "tel",
        maxLength: 30,
        modalTitle: "Edit business phone number",
        modalHelp: "Used for customer support on printed receipts and statements.",
        placeholder: "e.g. +254 712 345 678",
    },
    {
        key: "email",
        label: "Business email",
        icon: "ri:mail-line",
        iconTone: "is-blue",
        displayValue: form.email,
        emptyText: "Optional · Not set",
        hint: "Receives daily summaries, corporate invoice replies, and billing notices.",
        helpTip: {
            title: "Business email",
            clue: "Inbox & prints",
            text: "Displayed on formal PDF invoices & quotations and receives business-level billing & report notifications.",
            example: "<code>contact@mybusiness.co.ke</code>",
        },
        control: "input",
        inputType: "email",
        maxLength: 120,
        modalTitle: "Edit business email address",
        modalHelp: "Official inbox printed on A4 invoices and billing receipts.",
        placeholder: "e.g. contact@business.co.ke",
    },
    {
        key: "website",
        label: "Website / catalog",
        icon: "ri:links-line",
        iconTone: "is-indigo",
        displayValue: form.website,
        emptyText: "Optional · Not set",
        hint: "Printed on receipts, social headers, and QR menu / checkout links.",
        helpTip: {
            title: "Website / online catalog",
            clue: "QR & receipts",
            text: "Shown on customer receipts and A4 invoices to link buyers to your site, Instagram catalog, or online ordering page.",
            example: "<code>https://mybusiness.co.ke</code>",
        },
        control: "input",
        inputType: "url",
        maxLength: 255,
        modalTitle: "Edit website or catalog link",
        modalHelp: "Optional web address displayed on receipts and invoices.",
        placeholder: "e.g. https://mybusiness.co.ke",
    },
]);

const addressRows = computed(() => [
    {
        key: "address_line",
        label: "Street / building address",
        icon: "ri:signpost-line",
        iconTone: "is-amber",
        displayValue: form.address_line,
        emptyText: "Optional · Not set",
        hint: "Headquarters floor, building name, and street shown on invoices & statements.",
        helpTip: {
            title: "Physical street address",
            clue: "Receipts & A4",
            text: "Printed directly under your business name on receipts, quotations, delivery notes, and tax invoices.",
            example: "<code>3rd Floor, Sarit Centre, Karuna Road</code>",
        },
        control: "input",
        inputType: "text",
        maxLength: 255,
        modalTitle: "Edit physical street address",
        modalHelp: "Include building name, floor, and road so walk-ins and couriers find you fast.",
        placeholder: "e.g. 3rd Floor, Sarit Centre, Karuna Road",
    },
    {
        key: "city",
        label: "City / Town",
        icon: "ri:community-line",
        iconTone: "is-emerald",
        displayValue: form.city,
        emptyText: "Optional · Not set",
        hint: "Town or city paired with your street address in document headers.",
        helpTip: {
            title: "City / Town",
            clue: "Location header",
            text: "Appended to your headquarters address on A4 headers and shown in your Business Details summary banner.",
            example: "<code>Nairobi</code>, <code>Mombasa</code>, or <code>Nakuru</code>",
        },
        control: "input",
        inputType: "text",
        maxLength: 100,
        modalTitle: "Edit city or town",
        placeholder: "e.g. Nairobi",
    },
    {
        key: "po_box",
        label: "P.O. Box & postal code",
        icon: "ri:inbox-archive-line",
        iconTone: "is-slate",
        displayValue: form.po_box,
        emptyText: "Optional · Not set",
        hint: "Formal postal address printed on A4 invoices, LPOs, and supplier statements.",
        helpTip: {
            title: "P.O. Box & postal code",
            clue: "Formal mail",
            text: "Appears on corporate A4 invoices, credit notes, and Purchase Orders for official Kenya postal correspondence.",
            example: "<code>P.O. Box 45678-00100</code>",
        },
        control: "input",
        inputType: "text",
        maxLength: 100,
        modalTitle: "Edit P.O. Box & postal code",
        placeholder: "e.g. P.O. Box 45678-00100",
    },
    {
        key: "jurisdiction",
        label: "Kenyan jurisdiction",
        icon: "ri:compass-3-line",
        iconTone: "is-violet",
        displayValue: jurisdictionDisplay.value,
        emptyText: "Not set · Pick county, constituency & ward",
        hint: "County, constituency, ward, and local estate/area for regional reporting.",
        helpTip: {
            title: "Kenyan administrative area",
            clue: "County → Ward",
            text: "Links your business headquarters to Kenya's official County, Constituency, Ward, and Area directory.",
            example: "<code>Nairobi › Westlands › Parklands/Highridge</code>",
        },
        control: "jurisdiction",
        modalTitle: "Edit Kenyan administrative jurisdiction",
        modalHelp: "Select County, Constituency, Ward, and optional Area / Estate.",
    },
]);

const BRAND_THEME_PRESETS = [
    { id: "paysol_royal", name: "PaySol Royal Blue", desc: "Crisp fintech blue paired with fresh mint highlights.", primary: "#2b59ff", accent: "#10b981" },
    { id: "savannah_emerald", name: "Savannah Emerald", desc: "Organic emerald & warm amber for salons, spas, and grocers.", primary: "#059669", accent: "#f59e0b" },
    { id: "warm_gold", name: "Amber Reserve", desc: "Bold hospitality gold paired with slate blue controls.", primary: "#d97706", accent: "#3b82f6" },
    { id: "midnight_lounge", name: "Midnight Lounge", desc: "Deep charcoal contrast for bars, lounges, and boutiques.", primary: "#0f172a", accent: "#10b981" },
    { id: "ruby_bistro", name: "Ruby Bistro", desc: "Warm crimson paired with sunny gold accents.", primary: "#dc2626", accent: "#f59e0b" },
    { id: "plum_studio", name: "Plum Studio", desc: "Modern violet with coral highlights for creative studios.", primary: "#7c3aed", accent: "#ec4899" },
];

const activeBrandPreset = computed(() => {
    const p = String(form.primary_color || "").toLowerCase();
    const a = String(form.accent_color || "").toLowerCase();
    return BRAND_THEME_PRESETS.find((t) => t.primary.toLowerCase() === p && t.accent.toLowerCase() === a) || null;
});

const brandingColorRows = computed(() => [
    {
        key: "primary_color",
        label: "Primary brand color",
        icon: "ri:paint-fill",
        iconTone: "is-indigo",
        displayValue: form.primary_color || "#2b59ff",
        swatches: [form.primary_color || "#2b59ff"],
        hint: "Main color for page headers, top brand strips, buttons, and A4 headers.",
        helpTip: {
            title: "Primary brand color",
            clue: "Theme & prints",
            text: "Applied to your business strip, action buttons, and default PDF/A4 invoice banners across PaySol.",
            example: "Pick a preset dot or enter a 6-digit hex like <code>#2b59ff</code>.",
        },
        control: "color",
        modalTitle: "Edit primary brand color",
        modalHelp: "Used on action buttons, headers, customer displays, and A4 document accents.",
        presets: [
            { value: "#2b59ff", label: "PaySol Blue" },
            { value: "#059669", label: "Emerald" },
            { value: "#d97706", label: "Amber Gold" },
            { value: "#dc2626", label: "Crimson" },
            { value: "#7c3aed", label: "Violet" },
            { value: "#0f172a", label: "Midnight" },
        ],
    },
    {
        key: "accent_color",
        label: "Accent brand color",
        icon: "ri:contrast-drop-2-line",
        iconTone: "is-emerald",
        displayValue: form.accent_color || "#10b981",
        swatches: [form.accent_color || "#10b981"],
        hint: "Secondary highlight color for status badges, verified tags, and chips.",
        helpTip: {
            title: "Accent brand color",
            clue: "Badges & states",
            text: "Pairs with your Primary color for Verified pills, customer display tags, and positive highlights.",
            example: "Mint <code>#10b981</code> or Gold <code>#f59e0b</code>",
        },
        control: "color",
        modalTitle: "Edit accent brand color",
        modalHelp: "Secondary color for badges, verified pills, and quick action highlights.",
        presets: [
            { value: "#10b981", label: "Mint" },
            { value: "#3b82f6", label: "Sky Blue" },
            { value: "#f59e0b", label: "Amber" },
            { value: "#ec4899", label: "Rose" },
            { value: "#6366f1", label: "Indigo" },
        ],
    },
    {
        key: "brand_theme_preset",
        label: "Curated theme pair",
        icon: "ri:brush-3-line",
        iconTone: "is-amber",
        displayValue: activeBrandPreset.value ? activeBrandPreset.value.name : "Custom palette pair",
        swatches: [form.primary_color || "#2b59ff", form.accent_color || "#10b981"],
        hint: "One-click matched Primary + Accent color pairs tailored for storefronts.",
        helpTip: {
            title: "Curated theme pair",
            clue: "Matched pair",
            text: "Updates both Primary and Accent colors together with tested high-contrast combinations.",
            example: "<code>PaySol Royal Blue</code> or <code>Midnight Lounge</code>",
        },
        control: "theme_pair",
        modalTitle: "Choose a curated color theme",
        modalHelp: "Pick any matched palette pair to update both Primary and Accent colors together.",
    },
]);

const bizFieldModalEl = ref(null);
const bizFieldInputEl = ref(null);
const activeField = ref(null);
const draftFieldValue = ref("");
const bizFieldError = ref("");
const savingField = ref(false);
let bizBsModal = null;
let geoSnapshot = null;
let geoSavedInModal = false;

function triggerLogoUpload() {
    document.getElementById("tenant-logo-cropper-upload")?.click();
}

function attachFieldModalHiddenHook() {
    if (!bizFieldModalEl.value || bizFieldModalEl.value.dataset.geoHooked) return;
    bizFieldModalEl.value.dataset.geoHooked = "1";
    bizFieldModalEl.value.addEventListener("hidden.bs.modal", () => {
        if (geoSnapshot && !geoSavedInModal) {
            selectedCountyId.value = geoSnapshot.countyId;
            selectedConstituencyId.value = geoSnapshot.constituencyId;
            form.ward_id = geoSnapshot.wardId;
            form.area_id = geoSnapshot.areaId;
            if (geoSnapshot.wardId) {
                initJurisdictionFromWard(geoSnapshot.wardId);
            }
        }
        geoSnapshot = null;
        geoSavedInModal = false;
    });
}

async function openFieldEditor(row) {
    if (!row || row.locked) return;
    activeField.value = row;
    bizFieldError.value = "";
    if (row.control === "jurisdiction") {
        geoSnapshot = {
            countyId: selectedCountyId.value,
            constituencyId: selectedConstituencyId.value,
            wardId: form.ward_id,
            areaId: form.area_id,
        };
        geoSavedInModal = false;
    } else if (row.control === "theme_pair") {
        draftFieldValue.value = activeBrandPreset.value?.id || BRAND_THEME_PRESETS[0].id;
    } else {
        draftFieldValue.value = row.rawValue !== undefined ? row.rawValue : form[row.key];
    }
    await nextTick();
    if (bizFieldModalEl.value && window.bootstrap?.Modal) {
        attachFieldModalHiddenHook();
        bizBsModal = window.bootstrap.Modal.getOrCreateInstance(bizFieldModalEl.value);
        bizBsModal.show();
        setTimeout(() => bizFieldInputEl.value?.focus?.(), 150);
    }
}

async function saveActiveField() {
    if (!activeField.value) return;

    if (activeField.value.control === "jurisdiction") {
        savingField.value = true;
        bizFieldError.value = "";
        try {
            const response = await businessApi.update({
                ward_id: form.ward_id || null,
                area_id: form.area_id || null,
            });
            business.value = response.data?.data || business.value;
            originalFormSnapshot.value = JSON.stringify(form);
            geoSavedInModal = true;
            bizBsModal?.hide();
            showToast("Saved", "Kenyan administrative jurisdiction updated.");
        } catch (err) {
            bizFieldError.value = err.response?.data?.message || "Could not save jurisdiction.";
        } finally {
            savingField.value = false;
        }
        return;
    }

    if (activeField.value.control === "theme_pair") {
        const preset = BRAND_THEME_PRESETS.find((t) => t.id === draftFieldValue.value);
        if (!preset) {
            bizFieldError.value = "Please select a theme palette.";
            return;
        }
        savingField.value = true;
        bizFieldError.value = "";
        try {
            const response = await businessApi.update({
                primary_color: preset.primary,
                accent_color: preset.accent,
            });
            business.value = response.data?.data || business.value;
            form.primary_color = preset.primary;
            form.accent_color = preset.accent;
            originalFormSnapshot.value = JSON.stringify(form);
            bizBsModal?.hide();
            showToast("Saved", `Applied ${preset.name} palette.`);
        } catch (err) {
            bizFieldError.value = err.response?.data?.message || "Could not apply palette.";
        } finally {
            savingField.value = false;
        }
        return;
    }

    const key = activeField.value.key;
    let val = draftFieldValue.value;

    if (typeof val === "string" && activeField.value.control !== "radio") {
        val = val.trim();
    }
    if (activeField.value.control === "color" && !/^#[0-9A-Fa-f]{6}$/.test(String(val || ""))) {
        bizFieldError.value = "Enter a valid 6-digit hex color like #2b59ff.";
        return;
    }
    if (key === "name" && !val) {
        bizFieldError.value = "Please enter the business trade name.";
        return;
    }
    if (key === "short_name" && !val) {
        bizFieldError.value = "Please enter a handle / short name.";
        return;
    }
    if (key === "email" && val && !/^\S+@\S+\.\S+$/.test(val)) {
        bizFieldError.value = "Please enter a valid email address.";
        return;
    }
    if (key === "kra_pin" && typeof val === "string") {
        val = val.toUpperCase();
    }
    if (["commission_biweekly_anchor", "kra_pin", "phone", "email", "website", "address_line", "city", "po_box"].includes(key)) {
        val = val || null;
    }

    savingField.value = true;
    bizFieldError.value = "";
    try {
        const response = await businessApi.update({ [key]: val });
        const updated = response.data?.data || {};
        business.value = updated;
        form[key] = val === null ? "" : val;
        originalFormSnapshot.value = JSON.stringify(form);
        if (updated.schedule) {
            authStore.setSchedule(updated.schedule);
        } else {
            authStore.setSchedule(scheduleInput.value);
        }
        bizBsModal?.hide();
        showToast("Saved", `${activeField.value.label} updated.`);
    } catch (err) {
        bizFieldError.value = err.response?.data?.message || "Could not save change.";
    } finally {
        savingField.value = false;
    }
}

onBeforeUnmount(() => {
    bizBsModal?.dispose?.();
});

onMounted(() => {
    fetchBusinessDetails();
    loadCounties();
    fetchBranchesForMap();
});
</script>

<style scoped>
/* Switches sized as on the design board (Kelvin, 28 Nov 2026; here 9 Dec 2026): a 44 x 24 track,
   fully rounded, an 18px white knob 3px in; blue #2164F3 on, grey #CED4DA off.
   Same block as Products.Add.vue (scoped styles, so each component carries its own copy). */
.design-switch {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 24px;
    padding-left: 0;
}
.design-switch .form-check-input {
    flex-shrink: 0;
    float: none;
    width: 44px;
    height: 24px;
    margin: 0;
    cursor: pointer;
    background-color: #ced4da;
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='4' fill='%23fff'/%3e%3c/svg%3e");
    background-repeat: no-repeat;
    background-size: 18px 18px;
    background-position: left 3px center;
    border: 0;
    border-radius: 12px;
    transition: background-color 0.15s ease, background-position 0.15s ease;
}
.design-switch .form-check-input:checked,
.design-switch .form-check-input:focus {
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='4' fill='%23fff'/%3e%3c/svg%3e");
}
.design-switch .form-check-input:checked {
    background-color: #2164f3;
    background-position: right 3px center;
}
.design-switch .form-check-input:focus {
    border: 0;
    box-shadow: 0 0 0 3px rgba(33, 100, 243, 0.2);
}
.design-switch .form-check-input:disabled {
    cursor: not-allowed;
    opacity: 0.5;
}

.business-details-page {
    padding-bottom: 3rem;
}

/* Zero drop shadows */
.card,
.btn,
.badge,
.thermal-receipt-sheet,
.paper-width-card,
.template-card,
.a4-paper-sheet {
    box-shadow: none !important;
}

.card,
.border {
    border-color: #eef0f4 !important;
}

/* Header Card & Brand Strip from [Arsenal Sports Bar · Tenants] */
.tenant-head {
    overflow: hidden;
    background: #fff;
    border-radius: 12px;
}

.brand-strip {
    height: 6px;
    width: 100%;
}

.head-logo {
    width: 64px;
    height: 64px;
    border-radius: 12px;
    border: 1px solid var(--bs-border-color);
    background: #fff;
    object-fit: contain;
    padding: 6px;
    flex-shrink: 0;
}

.head-logo.no-logo {
    border: 1.5px dashed #c3c8d2;
    background: var(--bs-light);
    color: #8a93a5;
    font-size: 11px;
}

.logo-edit-btn {
    width: 24px;
    height: 24px;
    border-color: #cbd5e1 !important;
    background: #fff;
    cursor: pointer;
}

/* Custom Nav Tabs from [Arsenal Sports Bar · Tenants] */
.nav-tabs-custom {
    border-bottom: 2px solid var(--bs-gray-300);
}

.nav-tabs-custom .nav-item {
    position: relative;
    color: var(--bs-dark);
}

.nav-tabs-custom .nav-item .nav-link {
    border: none;
    color: #495057;
    font-weight: 500;
    transition: all 0.2s ease;
}

.nav-tabs-custom .nav-item .nav-link:hover {
    color: #2b59ff;
}

.nav-tabs-custom .nav-item .nav-link::after {
    content: "";
    background: #2b59ff;
    height: 2px;
    position: absolute;
    width: 100%;
    left: 0;
    bottom: -1px;
    transition: all 250ms ease 0s;
    transform: scale(0);
}

.nav-tabs-custom .nav-item .nav-link.active {
    color: #2b59ff;
    font-weight: 600;
}

.nav-tabs-custom .nav-item .nav-link.active::after {
    transform: scale(1);
}

/* Vertical Side Menu */
.doc-menu-btn {
    transition: all 0.15s ease;
    border-radius: 6px;
}

.doc-menu-btn:hover {
    background-color: #f8fafc !important;
}

.doc-menu-btn.active {
    background-color: #eff6ff !important;
    border-left: 3px solid #2b59ff !important;
}

.doc-menu-btn.active .doc-title {
    color: #2b59ff !important;
}

.doc-menu-icon-box {
    width: 32px;
    height: 32px;
}

/* Template Cards */
.template-card {
    transition: border-color 0.2s ease;
}

.template-card:hover {
    border-color: #93c5fd !important;
}

.template-card.active-template {
    border-color: #2b59ff !important;
    background-color: #fafcff;
}

/* Color Swatches */
.color-swatch-btn {
    width: 22px;
    height: 22px;
    padding: 0;
    cursor: pointer;
    transition: transform 0.1s ease;
}

.color-swatch-btn:hover {
    transform: scale(1.15);
}

/* Paper width cards */
.paper-width-card {
    transition: all 0.15s ease;
}

.paper-width-card:hover {
    border-color: #93c5fd !important;
}

/* Thermal receipt mockup */
.thermal-receipt-sheet {
    background-color: #fdfdfd;
    border: 1px solid #e2e8f0;
    font-family: 'Courier New', Courier, monospace;
    color: #1e293b;
    box-shadow: none !important;
}

.receipt-divider {
    border-top: 1px dashed #cbd5e1 !important;
}

/* A4 Paper Sheet Live Preview */
.a4-preview-viewport {
    min-height: 480px;
    max-height: 680px;
}

.a4-paper-sheet {
    width: 100%;
    max-width: 780px;
    min-height: 980px;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    border-top: 5px solid #2b59ff !important;
}

/* Skeleton loader */
.skeleton-box {
    background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
    background-size: 200% 100%;
    animation: skeleton-loading 1.4s infinite;
}

@keyframes skeleton-loading {
    0% {
        background-position: 200% 0;
    }
    100% {
        background-position: -200% 0;
    }
}
</style>
