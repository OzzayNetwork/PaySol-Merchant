<template>
    <div
        v-if="open"
        class="doc-designer-root position-fixed top-0 start-0 w-100 h-100 d-flex flex-column"
        style="z-index: 1095; background-color: #e9edf2;"
        @click="closeRibbonMenus"
    >
        <!-- PAYSOL DESIGN STUDIO LOADING OVERLAY -->
        <transition name="dd-fade">
            <div
                v-if="isStudioLoading"
                class="dd-studio-loader position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center"
            >
                <div class="dd-studio-loader-card text-center p-4">
                    <div class="d-flex align-items-center justify-content-center gap-3 mb-3">
                        <img
                            v-if="logoUrl"
                            :src="logoUrl"
                            :alt="businessName"
                            class="dd-loader-biz-logo"
                        />
                        <div v-if="logoUrl" class="dd-loader-sep"></div>
                        <img :src="paysolLogoUrl" alt="PaySol" class="dd-loader-paysol-logo" />
                    </div>
                    <div class="fw-bold font-size-18 text-dark" style="letter-spacing: -0.2px;">
                        PaySol Design Studio
                    </div>
                    <div class="font-size-12 text-muted mt-1">
                        Preparing {{ businessName }} · {{ editableTitle }}...
                    </div>
                    <div class="dd-loader-bar mx-auto mt-3">
                        <div class="dd-loader-bar-fill"></div>
                    </div>
                </div>
            </div>
        </transition>

        <!-- HEADER ROW 1: Studio Brand + DB Logo + Hover-to-Edit Document Name + Primary Actions -->
        <header class="dd-titlebar bg-white border-bottom px-2 px-md-4 py-2 d-flex align-items-center justify-content-between gap-2 gap-md-3">
            <!-- Left Corner: PaySol Design Studio + DB Logo + Editable Document Title -->
            <div class="d-flex align-items-center gap-2 gap-md-3 min-w-0 flex-grow-1">
                <div class="dd-studio-badge d-inline-flex align-items-center gap-2 flex-shrink-0">
                    <img
                        v-if="logoUrl"
                        :src="logoUrl"
                        :alt="businessName"
                        class="dd-titlebar-logo"
                    />
                    <img
                        v-else
                        :src="paysolLogoUrl"
                        alt="PaySol"
                        class="dd-titlebar-logo"
                    />
                    <span class="d-none d-lg-inline fw-bold font-size-14 text-primary" style="letter-spacing: -0.2px;">
                        PaySol Design Studio
                    </span>
                </div>

                <span class="dd-vsep d-none d-sm-inline-block"></span>

                <!-- Hover-to-Edit Document Name (Word Web style) -->
                <div class="dd-docname-wrap min-w-0 flex-grow-1 flex-md-grow-0">
                    <input
                        v-if="isEditingTitle"
                        ref="titleInputRef"
                        v-model="editableTitle"
                        type="text"
                        class="form-control dd-docname-input fw-semibold font-size-14"
                        maxlength="180"
                        @blur="finishEditingTitle"
                        @keydown.enter="finishEditingTitle"
                        @keydown.esc="cancelEditingTitle"
                    />
                    <button
                        v-else
                        type="button"
                        class="dd-docname-btn d-inline-flex align-items-center gap-2 text-start"
                        title="Click to rename document"
                        @click="startEditingTitle"
                    >
                        <span class="fw-semibold text-dark font-size-14 text-truncate">{{ editableTitle }}</span>
                        <Icon icon="ri:edit-line" class="dd-docname-edit-icon font-size-15 text-primary flex-shrink-0" />
                    </button>
                </div>

                <span class="badge bg-light text-muted border px-2 py-1 font-size-11 d-none d-xl-inline-flex align-items-center gap-1 flex-shrink-0">
                    <Icon icon="ri:check-double-line" class="text-success font-size-13" />
                    <span>{{ totalPages }} {{ totalPages === 1 ? 'page' : 'pages' }} · {{ detailRows.length }} rows</span>
                </span>
            </div>

            <!-- Right Corner: Default PaySol Buttons (Save Defaults + Print / PDF + Close) -->
            <div class="d-flex align-items-center gap-2 flex-shrink-0">
                <button
                    v-if="canSave"
                    type="button"
                    class="btn btn-white border waves-effect d-inline-flex align-items-center gap-2"
                    :disabled="isSaving"
                    title="Save design, font, palette & footer as business defaults"
                    @click="handleSavePreferences"
                >
                    <span v-if="isSaving" class="spinner-border spinner-border-sm" role="status"></span>
                    <Icon v-else-if="justSaved" icon="ri:check-line" class="text-success font-size-16" />
                    <Icon v-else icon="ri:save-3-line" class="font-size-16 text-primary" />
                    <span class="d-none d-md-inline">{{ justSaved ? 'Saved' : 'Save Defaults' }}</span>
                </button>

                <button
                    type="button"
                    class="btn btn-primary waves-effect d-inline-flex align-items-center gap-2"
                    @click="handlePrintPdf"
                >
                    <Icon icon="ri:printer-line" class="font-size-16" />
                    <span>Print<span class="d-none d-sm-inline"> / PDF</span></span>
                </button>

                <button
                    type="button"
                    class="btn btn-light border waves-effect d-inline-flex align-items-center justify-content-center px-2"
                    title="Close PaySol Design Studio"
                    @click="$emit('close')"
                >
                    <Icon icon="ri:close-line" class="fs-5" />
                </button>
            </div>
        </header>

        <!-- HEADER ROW 2: Floating Office / WPS-Style Ribbon with Default PaySol Buttons -->
        <div class="dd-ribbon-shell">
            <div class="dd-ribbon-bar d-flex align-items-center gap-2 gap-xl-3">
                <!-- Group 1: Pages & Page Orientation -->
                <div class="dd-ribbon-group d-flex align-items-center gap-2 flex-shrink-0">
                    <button
                        type="button"
                        class="btn waves-effect d-inline-flex align-items-center gap-2"
                        :class="showLeftPanel ? 'btn-primary' : 'btn-white border'"
                        title="Toggle page thumbnails"
                        @click="toggleLeftPanel"
                    >
                        <Icon icon="ri:layout-left-2-line" class="font-size-16" />
                        <span class="d-none d-xxl-inline">Pages</span>
                    </button>

                    <div class="btn-group" role="group" aria-label="Page navigation">
                        <button
                            type="button"
                            class="btn btn-white border px-2 d-inline-flex align-items-center"
                            :disabled="activePage <= 1"
                            title="Previous page"
                            @click="goToPage(activePage - 1)"
                        >
                            <Icon icon="ri:arrow-left-s-line" class="font-size-17" />
                        </button>
                        <span class="btn btn-white border disabled opacity-100 text-dark fw-semibold dd-num px-2">
                            {{ activePage }} / {{ totalPages }}
                        </span>
                        <button
                            type="button"
                            class="btn btn-white border px-2 d-inline-flex align-items-center"
                            :disabled="activePage >= totalPages"
                            title="Next page"
                            @click="goToPage(activePage + 1)"
                        >
                            <Icon icon="ri:arrow-right-s-line" class="font-size-17" />
                        </button>
                    </div>

                    <div class="btn-group d-none d-md-inline-flex" role="group" aria-label="Page orientation">
                        <button
                            type="button"
                            class="btn px-2 d-inline-flex align-items-center"
                            :class="activeOrientation === 'portrait' ? 'btn-primary' : 'btn-white border'"
                            title="Portrait"
                            @click="activeOrientation = 'portrait'"
                        >
                            <Icon icon="ri:file-text-line" class="font-size-16" />
                        </button>
                        <button
                            type="button"
                            class="btn px-2 d-inline-flex align-items-center"
                            :class="activeOrientation === 'landscape' ? 'btn-primary' : 'btn-white border'"
                            :disabled="!activePaperObj.supportsLandscape"
                            title="Landscape"
                            @click="activePaperObj.supportsLandscape && (activeOrientation = 'landscape')"
                        >
                            <Icon icon="ri:landscape-line" class="font-size-16" />
                        </button>
                    </div>

                    <!-- Paper Size Selector (for Price Lists, Menus & Posters) -->
                    <div v-if="menuMode" class="position-relative" @click.stop>
                        <button
                            type="button"
                            class="btn btn-white border waves-effect d-inline-flex align-items-center gap-1 px-2"
                            title="Choose paper or poster size"
                            @click="togglePaperMenu"
                        >
                            <Icon icon="ri:aspect-ratio-line" class="font-size-16 text-primary" />
                            <span class="fw-semibold">{{ activePaperObj.shortLabel }}</span>
                            <Icon icon="ri:arrow-down-s-line" class="font-size-15 text-muted" />
                        </button>
                        <div v-if="showPaperMenu" class="dropdown-menu show shadow-sm mt-1 dd-ribbon-menu" style="min-width: 225px;">
                            <h6 class="dropdown-header font-size-11 text-uppercase">Paper &amp; Poster Size</h6>
                            <button
                                v-for="ps in PAPER_SIZES"
                                :key="ps.id"
                                type="button"
                                class="dropdown-item d-flex align-items-center justify-content-between gap-2 py-2"
                                :class="{ active: styleState.paperSize === ps.id }"
                                @click="selectPaperSize(ps.id); showPaperMenu = false"
                            >
                                <span>
                                    <span class="d-block fw-semibold font-size-12">{{ ps.label }}</span>
                                    <small :class="styleState.paperSize === ps.id ? 'text-white-50' : 'text-muted'">{{ ps.dimsText }}</small>
                                </span>
                                <span
                                    class="badge font-size-9"
                                    :class="styleState.paperSize === ps.id ? 'bg-white text-primary' : 'bg-light text-muted'"
                                >
                                    {{ ps.badge }}
                                </span>
                            </button>
                        </div>
                    </div>
                </div>

                <span class="dd-ribbon-divider d-none d-xl-inline-block"></span>

                <!-- Group 2: Zoom & Fit Controls -->
                <div class="dd-ribbon-group d-flex align-items-center gap-2 flex-shrink-0">
                    <div class="btn-group d-none d-sm-inline-flex" role="group" aria-label="Zoom controls">
                        <button
                            type="button"
                            class="btn btn-white border px-2 d-inline-flex align-items-center"
                            title="Zoom Out"
                            @click="stepZoom(-0.1)"
                        >
                            <Icon icon="ri:zoom-out-line" class="font-size-16" />
                        </button>
                        <button
                            type="button"
                            class="btn btn-white border fw-semibold dd-num px-2"
                            title="Reset zoom to 100%"
                            @click="zoom = 1.0"
                        >
                            {{ Math.round(zoom * 100) }}%
                        </button>
                        <button
                            type="button"
                            class="btn btn-white border px-2 d-inline-flex align-items-center"
                            title="Zoom In"
                            @click="stepZoom(0.1)"
                        >
                            <Icon icon="ri:zoom-in-line" class="font-size-16" />
                        </button>
                    </div>

                    <div class="position-relative" @click.stop>
                        <button
                            type="button"
                            class="btn btn-white border waves-effect d-inline-flex align-items-center gap-1"
                            title="Fit document view"
                            @click="toggleFitMenu"
                        >
                            <Icon icon="ri:fullscreen-line" class="font-size-16" />
                            <span class="d-none d-xxl-inline">Fit</span>
                            <Icon icon="ri:arrow-down-s-line" class="font-size-15 text-muted" />
                        </button>
                        <div v-if="showFitMenu" class="dropdown-menu show shadow-sm mt-1 dd-ribbon-menu">
                            <button type="button" class="dropdown-item d-flex align-items-center gap-2 py-2" @click="fitToWidth(); showFitMenu = false">
                                <Icon icon="ri:expand-left-right-line" class="font-size-16 text-primary" />
                                <span>Fit to Width</span>
                            </button>
                            <button type="button" class="dropdown-item d-flex align-items-center gap-2 py-2" @click="fitToPage(); showFitMenu = false">
                                <Icon icon="ri:fullscreen-exit-line" class="font-size-16 text-primary" />
                                <span>Fit Whole Page</span>
                            </button>
                            <div class="dropdown-divider my-1"></div>
                            <button type="button" class="dropdown-item d-flex align-items-center gap-2 py-2" @click="zoom = 1.0; showFitMenu = false">
                                <Icon icon="ri:aspect-ratio-line" class="font-size-16 text-muted" />
                                <span>Actual Size (100%)</span>
                            </button>
                        </div>
                    </div>
                </div>

                <span class="dd-ribbon-divider d-none d-xl-inline-block"></span>

                <!-- Group 3: Horizontal Scrollable Font Pairings Gallery (Larger, Full-Width on Mobile/Tablet) -->
                <div class="dd-font-gallery flex-grow-1 min-w-0 d-flex align-items-center gap-2">
                    <button
                        type="button"
                        class="btn btn-white border dd-scroll-arrow flex-shrink-0 p-0 d-none d-sm-inline-flex align-items-center justify-content-center"
                        title="Scroll fonts left"
                        @click="scrollFonts(-260)"
                    >
                        <Icon icon="ri:arrow-left-s-line" class="fs-5" />
                    </button>

                    <div ref="fontStripRef" class="dd-font-strip d-flex align-items-center gap-2 flex-grow-1 min-w-0">
                        <button
                            v-for="fp in DOCUMENT_FONT_PAIRINGS"
                            :key="fp.id"
                            type="button"
                            class="dd-font-pill flex-shrink-0 text-start"
                            :class="{
                                'is-active': styleState.fontPairing === fp.id,
                                'is-locked': !isFontAllowed(fp.id),
                            }"
                            :title="`${fp.name} (${fp.headingFont} + ${fp.bodyFont}) — ${fp.character}`"
                            @click="selectFontPairing(fp.id)"
                        >
                            <div class="d-flex align-items-center justify-content-between gap-2">
                                <span class="dd-font-sample-aa" :style="{ fontFamily: fp.headingStack }">Aa</span>
                                <Icon
                                    v-if="!isFontAllowed(fp.id)"
                                    icon="ri:lock-line"
                                    class="text-warning font-size-14"
                                />
                                <Icon
                                    v-else-if="styleState.fontPairing === fp.id"
                                    icon="ri:checkbox-circle-fill"
                                    class="text-primary font-size-15"
                                />
                            </div>
                            <div class="dd-font-pill-name text-truncate" :style="{ fontFamily: fp.headingStack }">
                                {{ fp.name }}
                            </div>
                            <div class="dd-font-pill-meta text-truncate" :style="{ fontFamily: fp.bodyStack }">
                                {{ fp.headingFont }} · {{ fp.bodyFont }}
                            </div>
                        </button>
                    </div>

                    <button
                        type="button"
                        class="btn btn-white border dd-scroll-arrow flex-shrink-0 p-0 d-none d-sm-inline-flex align-items-center justify-content-center"
                        title="Scroll fonts right"
                        @click="scrollFonts(260)"
                    >
                        <Icon icon="ri:arrow-right-s-line" class="fs-5" />
                    </button>
                </div>

                <span class="dd-ribbon-divider d-none d-xl-inline-block flex-shrink-0"></span>

                <!-- Group 4: Row Spacing + Studio Panels (Default PaySol Buttons) -->
                <div class="dd-ribbon-group dd-ribbon-actions d-flex align-items-center gap-2 flex-shrink-0">
                    <!-- Row Spacing Dropdown -->
                    <div class="position-relative" @click.stop>
                        <button
                            type="button"
                            class="btn btn-white border waves-effect d-inline-flex align-items-center gap-1"
                            title="Adjust document text size & row spacing"
                            @click="toggleSpacingMenu"
                        >
                            <Icon icon="ri:font-size" class="font-size-16 text-primary" />
                            <span class="d-none d-xxl-inline">{{ activeFontScaleLabel }}</span>
                            <Icon icon="ri:arrow-down-s-line" class="font-size-15 text-muted" />
                        </button>
                        <div v-if="showSpacingMenu" class="dropdown-menu dropdown-menu-end show shadow-sm mt-1 dd-ribbon-menu">
                            <h6 class="dropdown-header font-size-11 text-uppercase">Text Size &amp; Spacing</h6>
                            <button
                                v-for="sc in fontScaleList"
                                :key="sc.id"
                                type="button"
                                class="dropdown-item d-flex align-items-center justify-content-between gap-3 py-2"
                                :class="{ active: styleState.fontScale === sc.id }"
                                :disabled="!canCustomizeFontScale && sc.id !== 'standard'"
                                @click="styleState.fontScale = sc.id; showSpacingMenu = false"
                            >
                                <span class="d-inline-flex align-items-center gap-2">
                                    <Icon
                                        :icon="sc.id === 'compact' ? 'ri:font-size-2' : sc.id === 'comfortable' ? 'ri:font-size' : 'ri:text'"
                                        class="font-size-15"
                                    />
                                    <span>{{ sc.label }}</span>
                                </span>
                                <Icon
                                    v-if="styleState.fontScale === sc.id"
                                    icon="ri:check-line"
                                    class="font-size-15"
                                />
                            </button>
                        </div>
                    </div>

                    <button
                        type="button"
                        class="btn waves-effect d-inline-flex align-items-center gap-2"
                        :class="showRightPanel && rightTab === 'designs' ? 'btn-primary' : 'btn-white border'"
                        title="Choose predefined document design"
                        @click="openRightTab('designs')"
                    >
                        <Icon icon="ri:layout-grid-line" class="font-size-16" />
                        <span class="d-none d-xxl-inline">Designs</span>
                    </button>

                    <button
                        type="button"
                        class="btn waves-effect d-inline-flex align-items-center gap-2"
                        :class="showRightPanel && rightTab === 'customize' ? 'btn-primary' : 'btn-white border'"
                        title="Brand colours & footer message"
                        @click="openRightTab('customize')"
                    >
                        <Icon icon="ri:palette-line" class="font-size-16" />
                        <span class="d-none d-xxl-inline">Colours</span>
                    </button>

                    <button
                        type="button"
                        class="btn btn-light border waves-effect d-none d-xxl-inline-flex align-items-center justify-content-center px-2"
                        title="Reset styling to defaults"
                        @click="resetToDefaults"
                    >
                        <Icon icon="ri:restart-line" class="font-size-16" />
                    </button>
                </div>
            </div>
        </div>

        <!-- THREE-PANEL WORKSPACE -->
        <div class="dd-workspace flex-grow-1 d-flex min-h-0 overflow-hidden position-relative">
            <!-- Mobile / Tablet Drawer Backdrop -->
            <div
                v-if="showLeftPanel || showRightPanel"
                class="dd-mobile-backdrop d-lg-none"
                @click="showLeftPanel = false; showRightPanel = false"
            ></div>

            <!-- A. LEFT PANEL: Page Navigation Thumbnails -->
            <aside
                v-if="showLeftPanel"
                class="dd-left-panel bg-white border-end d-flex flex-column flex-shrink-0"
            >
                <div class="px-3 py-2 border-bottom d-flex align-items-center justify-content-between">
                    <span class="font-size-11 fw-bold text-uppercase text-muted" style="letter-spacing: 0.4px;">
                        Pages ({{ totalPages }})
                    </span>
                    <button
                        type="button"
                        class="btn btn-link btn-sm p-0 text-muted"
                        title="Collapse pages panel"
                        @click="showLeftPanel = false"
                    >
                        <Icon icon="ri:arrow-left-double-line" class="fs-5" />
                    </button>
                </div>

                <div class="flex-grow-1 overflow-auto p-3 d-flex flex-column gap-3">
                    <button
                        v-for="p in pages"
                        :key="`thumb-${p.pageNumber}`"
                        type="button"
                        class="dd-thumb-btn p-0 border-0 bg-transparent text-center"
                        @click="goToPage(p.pageNumber)"
                    >
                        <div
                            class="dd-thumb-frame mx-auto rounded-1 overflow-hidden bg-white"
                            :class="{ 'is-active': activePage === p.pageNumber }"
                            :style="{
                                width: thumbFrameWidth,
                                height: thumbFrameHeight,
                            }"
                        >
                            <div
                                class="d-flex justify-content-center"
                                :style="{
                                    zoom: thumbZoomScale,
                                    width: `${activePaperDims.widthPx}px`,
                                    pointerEvents: 'none',
                                }"
                            >
                                <ReportDocumentPreview
                                    :full-size="true"
                                    :orientation="activeOrientation"
                                    :paper-size="styleState.paperSize"
                                    :menu-mode="menuMode"
                                    :menu-layout="styleState.menuLayout"
                                    :menu-options="effectiveMenuOptions"
                                    :page-number="p.pageNumber"
                                    :total-pages="totalPages"
                                    :row-start-index="p.rowStartIndex"
                                    :total-rows-count="detailRows.length"
                                    :header-style="styleState.headerStyle"
                                    :font-pairing="styleState.fontPairing"
                                    :font-scale="styleState.fontScale"
                                    :palette-id="styleState.paletteId"
                                    :logo-position="styleState.logoPosition"
                                    :show-branch="styleState.showBranch"
                                    :show-kra-pin="styleState.showKraPin"
                                    :show-tagline="styleState.showTagline"
                                    :primary-color="brandingPrimary"
                                    :accent-color="brandingAccent"
                                    :business-name="businessName"
                                    :branch-name="branchName"
                                    :logo-url="logoUrl"
                                    :address="address"
                                    :phone="phone"
                                    :email="email"
                                    :kra-pin="kraPin"
                                    :tagline="tagline"
                                    :report-title="editableTitle"
                                    :report-subtitle="reportSubtitle"
                                    :footer-label="styleState.footerLabel"
                                    :disclaimer="styleState.disclaimer"
                                    :prepared-by="preparedBy"
                                    :prepared-on="preparedOn"
                                    :summary-rows="summaryRows"
                                    :detail-columns="detailColumns"
                                    :detail-rows="p.rows"
                                    :detail-total-amount="detailTotalAmount"
                                    :detail-total-label="detailTotalLabel"
                                    :document-mode="documentMode"
                                    :detail-heading="detailHeading"
                                    :before-detail-html="beforeDetailHtml"
                                    :after-detail-html="afterDetailHtml"
                                    :detail-total-row="detailTotalRow"
                                    :show-signature="styleState.showSignature"
                                    :signature-labels="styleState.signatureLabels"
                                />
                            </div>
                        </div>
                        <div
                            class="font-size-11 mt-1 dd-num"
                            :class="activePage === p.pageNumber ? 'fw-bold text-primary' : 'text-muted'"
                        >
                            {{ p.pageNumber }}
                        </div>
                    </button>
                </div>
            </aside>

            <!-- B. CENTRE PANEL: Multi-Page Document Canvas -->
            <main
                ref="canvasRef"
                class="dd-centre-canvas flex-grow-1 overflow-auto p-2 p-md-4"
                @scroll="onCanvasScroll"
            >
                <div class="d-flex flex-column align-items-center gap-4 pb-4">
                    <div
                        v-for="p in pages"
                        :key="`page-${p.pageNumber}`"
                        :ref="(el) => setPageRef(p.pageNumber, el)"
                        class="dd-page-wrapper"
                        :style="{ zoom }"
                    >
                        <div class="bg-white shadow rounded-1 overflow-hidden dd-paper-border">
                            <ReportDocumentPreview
                                :full-size="true"
                                :orientation="activeOrientation"
                                :paper-size="styleState.paperSize"
                                :menu-mode="menuMode"
                                :menu-layout="styleState.menuLayout"
                                :menu-options="effectiveMenuOptions"
                                :page-number="p.pageNumber"
                                :total-pages="totalPages"
                                :row-start-index="p.rowStartIndex"
                                :total-rows-count="detailRows.length"
                                :header-style="styleState.headerStyle"
                                :font-pairing="styleState.fontPairing"
                                :font-scale="styleState.fontScale"
                                :palette-id="styleState.paletteId"
                                :logo-position="styleState.logoPosition"
                                :show-branch="styleState.showBranch"
                                :show-kra-pin="styleState.showKraPin"
                                :show-tagline="styleState.showTagline"
                                :primary-color="brandingPrimary"
                                :accent-color="brandingAccent"
                                :business-name="businessName"
                                :branch-name="branchName"
                                :logo-url="logoUrl"
                                :address="address"
                                :phone="phone"
                                :email="email"
                                :kra-pin="kraPin"
                                :tagline="tagline"
                                :report-title="editableTitle"
                                :report-subtitle="reportSubtitle"
                                :footer-label="styleState.footerLabel"
                                :disclaimer="styleState.disclaimer"
                                :prepared-by="preparedBy"
                                :prepared-on="preparedOn"
                                :summary-rows="summaryRows"
                                :detail-columns="detailColumns"
                                :detail-rows="p.rows"
                                :detail-total-amount="detailTotalAmount"
                                :detail-total-label="detailTotalLabel"
                                    :document-mode="documentMode"
                                    :detail-heading="detailHeading"
                                    :before-detail-html="beforeDetailHtml"
                                    :after-detail-html="afterDetailHtml"
                                    :detail-total-row="detailTotalRow"
                                    :show-signature="styleState.showSignature"
                                    :signature-labels="styleState.signatureLabels"
                            />
                        </div>
                    </div>
                </div>
            </main>

            <!-- C. RIGHT PANEL: Choose Design & Brand Colours / Footer -->
            <aside
                v-if="showRightPanel"
                class="dd-right-panel bg-white border-start d-flex flex-column flex-shrink-0"
            >
                <!-- Right Panel Mode Tabs -->
                <div class="d-flex align-items-center border-bottom px-2 pt-2 bg-light flex-shrink-0">
                    <button
                        type="button"
                        class="dd-panel-tab flex-grow-1"
                        :class="{ 'is-active': rightTab === 'designs' }"
                        @click="rightTab = 'designs'"
                    >
                        <Icon icon="ri:layout-grid-line" class="font-size-14" />
                        <span>Choose Design</span>
                    </button>
                    <button
                        type="button"
                        class="dd-panel-tab flex-grow-1"
                        :class="{ 'is-active': rightTab === 'customize' }"
                        @click="rightTab = 'customize'"
                    >
                        <Icon icon="ri:palette-line" class="font-size-14" />
                        <span>Colours &amp; Footer</span>
                    </button>
                    <button
                        type="button"
                        class="btn btn-link btn-sm p-1 text-muted mb-1"
                        title="Collapse panel"
                        @click="showRightPanel = false"
                    >
                        <Icon icon="ri:close-line" class="font-size-16" />
                    </button>
                </div>

                <!-- Right Panel Scrollable Content -->
                <div class="flex-grow-1 overflow-auto p-3">
                    <!-- TAB 1: CHOOSE DESIGN -->
                    <div v-if="rightTab === 'designs'" class="d-flex flex-column gap-3">
                        <div class="font-size-11 text-muted">
                            Switch layouts instantly — document data, totals, and business logic stay untouched.
                        </div>

                        <!-- Menu & Advert Layouts (only when in Menu / Price List studio mode) -->
                        <div v-if="menuMode" class="d-flex flex-column gap-2">
                            <div class="font-size-11 fw-bold text-uppercase text-muted" style="letter-spacing: 0.4px;">
                                Price List &amp; Advert Layouts
                            </div>
                            <div class="row g-2">
                                <div v-for="ml in availableMenuLayouts" :key="ml.id" class="col-6">
                                    <button
                                        type="button"
                                        class="dd-design-card p-2 rounded-2 border h-100 w-100 text-start cursor-pointer bg-white"
                                        :class="{ 'is-active': styleState.menuLayout === ml.id }"
                                        @click="styleState.menuLayout = ml.id"
                                    >
                                        <div class="d-flex align-items-center justify-content-between mb-1">
                                            <span
                                                class="badge font-size-9 px-1.5 py-0.5"
                                                :class="styleState.menuLayout === ml.id ? 'bg-primary text-white' : 'bg-light text-muted'"
                                            >
                                                {{ ml.badge }}
                                            </span>
                                            <Icon
                                                :icon="styleState.menuLayout === ml.id ? 'ri:checkbox-circle-fill' : 'ri:checkbox-blank-circle-line'"
                                                :class="styleState.menuLayout === ml.id ? 'text-primary' : 'text-muted'"
                                                class="font-size-15"
                                            />
                                        </div>
                                        <div class="d-flex align-items-center gap-1 mb-1">
                                            <Icon :icon="ml.icon" class="font-size-15 text-primary" />
                                            <span class="fw-bold font-size-11 text-dark lh-sm">{{ ml.name }}</span>
                                        </div>
                                        <div class="font-size-10 text-muted lh-sm">{{ ml.desc }}</div>
                                    </button>
                                </div>
                            </div>

                            <div
                                v-if="!activeMenuLayoutObj.usesHeaderDesign"
                                class="alert alert-light border py-2 px-2 mb-0 font-size-11 text-muted"
                            >
                                <Icon icon="ri:sparkling-line" class="text-primary me-1" />
                                Poster design uses full-bleed advert framing instead of the corporate header bar.
                            </div>
                        </div>

                        <div v-if="menuMode && activeMenuLayoutObj.usesHeaderDesign" class="font-size-11 fw-bold text-uppercase text-muted pt-2 border-top" style="letter-spacing: 0.4px;">
                            Corporate Header Style
                        </div>

                        <div v-if="!menuMode || activeMenuLayoutObj.usesHeaderDesign" class="row g-2">
                            <div v-for="design in availableDesigns" :key="design.id" class="col-6">
                                <div
                                    class="dd-design-card p-2 rounded-2 border h-100 cursor-pointer"
                                    :class="{ 'is-active': styleState.headerStyle === design.id }"
                                    @click="styleState.headerStyle = design.id"
                                >
                                    <div class="d-flex align-items-center justify-content-between mb-1">
                                        <span
                                            class="badge font-size-9 px-1.5 py-0.5"
                                            :class="styleState.headerStyle === design.id ? 'bg-primary text-white' : 'bg-light text-muted'"
                                        >
                                            {{ design.badge }}
                                        </span>
                                        <Icon
                                            :icon="styleState.headerStyle === design.id ? 'ri:checkbox-circle-fill' : 'ri:checkbox-blank-circle-line'"
                                            :class="styleState.headerStyle === design.id ? 'text-primary' : 'text-muted'"
                                            class="font-size-15"
                                        />
                                    </div>

                                    <!-- Live visual thumbnail of this design -->
                                    <div class="dd-design-thumb rounded border bg-light overflow-hidden d-flex justify-content-center mb-2">
                                        <div style="zoom: 0.14; width: 794px; pointer-events: none;">
                                            <ReportDocumentPreview
                                                :full-size="true"
                                                :header-style="design.id"
                                                :menu-mode="menuMode"
                                                :menu-layout="menuMode ? 'corporate_table' : undefined"
                                                :font-pairing="styleState.fontPairing"
                                                :palette-id="styleState.paletteId"
                                                :logo-position="styleState.logoPosition"
                                                :primary-color="brandingPrimary"
                                                :accent-color="brandingAccent"
                                                :business-name="businessName"
                                                :branch-name="branchName"
                                                :logo-url="logoUrl"
                                                :report-title="editableTitle"
                                                :footer-label="styleState.footerLabel"
                                                :detail-columns="thumbDetailColumns"
                                                :detail-rows="thumbDetailRows"
                                                :detail-total-label="detailTotalLabel"
                                    :document-mode="documentMode"
                                    :detail-heading="detailHeading"
                                    :before-detail-html="beforeDetailHtml"
                                    :after-detail-html="afterDetailHtml"
                                    :detail-total-row="detailTotalRow"
                                    :show-signature="styleState.showSignature"
                                    :signature-labels="styleState.signatureLabels"
                                            />
                                        </div>
                                    </div>

                                    <div class="fw-bold font-size-11 text-dark lh-sm">{{ design.name }}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- TAB 2: BRAND COLOURS, FOOTER & LAYOUT OPTIONS -->
                    <div v-else class="d-flex flex-column gap-4">
                        <!-- A. BRAND COLOURS (Derived from Tenant Branding Guide) -->
                        <section>
                            <div class="d-flex align-items-center justify-content-between mb-1">
                                <span class="font-size-11 fw-bold text-uppercase text-muted" style="letter-spacing: 0.4px;">
                                    Brand Colour Palettes
                                </span>
                                <button
                                    type="button"
                                    class="btn btn-link btn-sm p-0 font-size-11 text-decoration-none"
                                    @click="styleState.paletteId = 'brand_primary'"
                                >
                                    Brand Default
                                </button>
                            </div>
                            <p class="font-size-10 text-muted mb-2">
                                Derived from your business brand guide (<code>{{ brandingPrimary }}</code> / <code>{{ brandingAccent }}</code>). Document colours never alter your tenant branding.
                            </p>

                            <div class="d-flex flex-column gap-2">
                                <button
                                    v-for="(pal, pIdx) in brandPalettes"
                                    :key="pal.id"
                                    type="button"
                                    class="dd-palette-card p-2 rounded-2 border text-start w-100 d-flex align-items-center justify-content-between gap-2"
                                    :class="{
                                        'is-active': styleState.paletteId === pal.id,
                                        'is-locked': pIdx >= maxPalettes,
                                    }"
                                    @click="pIdx < maxPalettes ? (styleState.paletteId = pal.id) : null"
                                >
                                    <div class="d-flex align-items-center gap-2 min-w-0">
                                        <div class="d-flex align-items-center flex-shrink-0">
                                            <span
                                                v-for="(sw, sIdx) in pal.swatches"
                                                :key="`${pal.id}-sw-${sIdx}`"
                                                class="dd-swatch"
                                                :style="{ backgroundColor: sw }"
                                            ></span>
                                        </div>
                                        <div class="min-w-0">
                                            <div class="fw-semibold font-size-12 text-dark text-truncate">{{ pal.name }}</div>
                                            <div class="font-size-10 text-muted text-truncate">{{ pal.desc }}</div>
                                        </div>
                                    </div>
                                    <Icon
                                        v-if="pIdx >= maxPalettes"
                                        icon="ri:lock-line"
                                        class="text-warning font-size-14 flex-shrink-0"
                                    />
                                    <Icon
                                        v-else
                                        :icon="styleState.paletteId === pal.id ? 'ri:checkbox-circle-fill' : 'ri:checkbox-blank-circle-line'"
                                        :class="styleState.paletteId === pal.id ? 'text-primary' : 'text-muted'"
                                        class="font-size-15 flex-shrink-0"
                                    />
                                </button>
                            </div>
                        </section>

                        <!-- B. BOTTOM TEXT / CUSTOM MESSAGE -->
                        <section class="pt-3 border-top">
                            <div class="d-flex align-items-center justify-content-between mb-1">
                                <span class="font-size-11 fw-bold text-uppercase text-muted" style="letter-spacing: 0.4px;">
                                    Bottom Message &amp; Footer
                                </span>
                                <button
                                    v-if="styleState.footerLabel"
                                    type="button"
                                    class="btn btn-link btn-sm p-0 font-size-11 text-muted text-decoration-none"
                                    @click="styleState.footerLabel = ''"
                                >
                                    Clear
                                </button>
                            </div>
                            <input
                                v-model="styleState.footerLabel"
                                type="text"
                                class="form-control form-control-sm font-size-12"
                                maxlength="120"
                                placeholder="e.g. Thank you for your business!"
                            />
                            <div class="d-flex flex-wrap gap-1 mt-2">
                                <button
                                    v-for="preset in BOTTOM_MESSAGE_PRESETS"
                                    :key="preset"
                                    type="button"
                                    class="btn btn-sm btn-light border font-size-10 py-0 px-2"
                                    @click="styleState.footerLabel = preset"
                                >
                                    {{ preset }}
                                </button>
                            </div>

                            <div class="mt-3">
                                <label class="form-label font-size-11 fw-semibold text-muted mb-1">Disclaimer Note</label>
                                <textarea
                                    v-model="styleState.disclaimer"
                                    class="form-control form-control-sm font-size-11"
                                    rows="2"
                                    maxlength="500"
                                    placeholder="Optional audit/report disclaimer..."
                                ></textarea>
                            </div>

                            <!-- Logo Placement & Header Details -->
                            <div class="mt-3 pt-3 border-top">
                                <label class="form-label font-size-12 fw-semibold text-muted mb-2">Logo Placement</label>
                                <div class="btn-group w-100 mb-2" role="group" aria-label="Logo placement">
                                    <button
                                        v-for="lp in logoPositions"
                                        :key="lp.value"
                                        type="button"
                                        class="btn d-inline-flex align-items-center justify-content-center gap-1 px-2"
                                        :class="styleState.logoPosition === lp.value ? 'btn-primary' : 'btn-white border'"
                                        @click="styleState.logoPosition = lp.value"
                                    >
                                        <Icon :icon="lp.icon" class="font-size-14" />
                                        <span class="font-size-12">{{ lp.label }}</span>
                                    </button>
                                </div>

                                <div class="d-flex flex-wrap gap-3 mt-2">
                                    <label class="form-check form-switch design-switch mb-0 font-size-12 cursor-pointer">
                                        <input v-model="styleState.showBranch" class="form-check-input mt-0" type="checkbox" />
                                        <span>Branch</span>
                                    </label>
                                    <label class="form-check form-switch design-switch mb-0 font-size-12 cursor-pointer">
                                        <input v-model="styleState.showKraPin" class="form-check-input mt-0" type="checkbox" />
                                        <span>KRA PIN</span>
                                    </label>
                                    <label class="form-check form-switch design-switch mb-0 font-size-12 cursor-pointer">
                                        <input v-model="styleState.showTagline" class="form-check-input mt-0" type="checkbox" />
                                        <span>Tagline</span>
                                    </label>
                                    <!-- One tick for every printed document (9 Dec 2026) -->
                                    <label
                                        v-if="!menuMode"
                                        class="form-check form-switch design-switch mb-0 font-size-12 cursor-pointer"
                                        title="Name, signature and date lines at the bottom of every printed document"
                                    >
                                        <input v-model="styleState.showSignature" class="form-check-input mt-0" type="checkbox" />
                                        <span>Signature lines</span>
                                    </label>
                                </div>

                                <!-- Who signs is the business's choice (Kelvin, 9 Dec 2026): name each box, 1–3 boxes -->
                                <div v-if="!menuMode && styleState.showSignature" class="mt-2">
                                    <label class="form-label font-size-12 fw-semibold text-muted mb-1">Signature boxes</label>
                                    <div class="d-flex flex-column gap-2">
                                        <div v-for="(label, i) in styleState.signatureLabels" :key="i" class="d-flex align-items-center gap-2">
                                            <input
                                                v-model="styleState.signatureLabels[i]"
                                                type="text"
                                                maxlength="40"
                                                class="form-control form-control-sm font-size-12"
                                                placeholder="e.g. Approved by"
                                                :aria-label="`Signature box ${i + 1} name`"
                                            />
                                            <button
                                                v-if="styleState.signatureLabels.length > 1"
                                                type="button"
                                                class="btn btn-sm btn-white border px-2"
                                                :aria-label="`Remove signature box ${i + 1}`"
                                                @click="styleState.signatureLabels.splice(i, 1)"
                                            >
                                                <Icon icon="ri:close-line" />
                                            </button>
                                        </div>
                                        <button
                                            v-if="styleState.signatureLabels.length < 3"
                                            type="button"
                                            class="btn btn-sm btn-white border align-self-start font-size-12 d-inline-flex align-items-center gap-1"
                                            @click="styleState.signatureLabels.push('')"
                                        >
                                            <Icon icon="ri:add-line" /> Add a box
                                        </button>
                                    </div>
                                    <small class="text-muted font-size-11 d-block mt-1">Each box gets Name, Signature and Date lines. The same boxes print on every document.</small>
                                </div>
                            </div>

                            <!-- Menu & Poster Content Switches -->
                            <div v-if="menuMode" class="mt-3 pt-3 border-top">
                                <label class="form-label font-size-12 fw-semibold text-muted mb-2">Menu &amp; Poster Content</label>
                                <div class="d-flex flex-wrap gap-3">
                                    <label class="form-check form-switch design-switch mb-0 font-size-12 cursor-pointer">
                                        <input v-model="styleState.showPrices" class="form-check-input mt-0" type="checkbox" />
                                        <span>Selling Prices</span>
                                    </label>
                                    <label class="form-check form-switch design-switch mb-0 font-size-12 cursor-pointer">
                                        <input v-model="styleState.showDescriptions" class="form-check-input mt-0" type="checkbox" />
                                        <span>Descriptions</span>
                                    </label>
                                    <label class="form-check form-switch design-switch mb-0 font-size-12 cursor-pointer">
                                        <input v-model="styleState.showPackPrices" class="form-check-input mt-0" type="checkbox" />
                                        <span>Packs &amp; Tots</span>
                                    </label>
                                    <label class="form-check form-switch design-switch mb-0 font-size-12 cursor-pointer">
                                        <input v-model="styleState.showPriceRanges" class="form-check-input mt-0" type="checkbox" />
                                        <span>Qty Tiers</span>
                                    </label>
                                    <label class="form-check form-switch design-switch mb-0 font-size-12 cursor-pointer">
                                        <input v-model="styleState.showImages" class="form-check-input mt-0" type="checkbox" />
                                        <span>Photos</span>
                                    </label>
                                    <label class="form-check form-switch design-switch mb-0 font-size-12 cursor-pointer">
                                        <input v-model="styleState.showVatNote" class="form-check-input mt-0" type="checkbox" />
                                        <span>VAT Note</span>
                                    </label>
                                </div>

                                <div v-if="styleState.menuLayout === 'side_mosaic_framed' || styleState.menuLayout === 'botanical_cards'" class="mt-3 pt-2 border-top">
                                    <label class="form-label font-size-11 fw-semibold text-muted mb-1">{{ styleState.menuLayout === 'botanical_cards' ? 'Menu Illustration Placeholder' : 'Side Banner Background Image' }}</label>
                                    <div class="d-flex align-items-center gap-2">
                                        <div class="rounded border overflow-hidden bg-light flex-shrink-0 d-flex align-items-center justify-content-center" style="width: 44px; height: 58px;">
                                            <img v-if="styleState.sidebarImage || (styleState.menuLayout === 'side_mosaic_framed' && activeSidebarThumb)" :src="styleState.sidebarImage || activeSidebarThumb" alt="Artwork" style="width: 100%; height: 100%; object-fit: cover;" />
                                            <Icon v-else :icon="styleState.menuLayout === 'botanical_cards' ? 'ri:leaf-line' : 'ri:image-line'" class="text-muted fs-5" />
                                        </div>
                                        <div class="d-flex flex-wrap gap-1">
                                            <label class="btn btn-sm btn-white border mb-0 cursor-pointer d-inline-flex align-items-center gap-1">
                                                <Icon icon="ri:upload-2-line" class="text-primary font-size-14" />
                                                <span>{{ styleState.menuLayout === 'botanical_cards' ? 'Upload Illustration' : 'Change Photo' }}</span>
                                                <input type="file" accept="image/*" class="d-none" @change="onUploadSidebarImage" />
                                            </label>
                                            <button
                                                v-if="styleState.sidebarImage"
                                                type="button"
                                                class="btn btn-sm btn-light border text-muted"
                                                @click="styleState.sidebarImage = ''"
                                            >
                                                Reset
                                            </button>
                                        </div>
                                    </div>
                                    <div v-if="styleState.menuLayout === 'side_mosaic_framed' && productPhotoChoices.length" class="d-flex flex-wrap gap-1 mt-2">
                                        <button
                                            v-for="item in productPhotoChoices"
                                            :key="item.id"
                                            type="button"
                                            class="p-0 border rounded overflow-hidden bg-white"
                                            :class="{ 'border-primary border-2': styleState.sidebarImage === item.image_url }"
                                            :title="item.name"
                                            style="width: 32px; height: 32px;"
                                            @click="styleState.sidebarImage = item.image_url"
                                        >
                                            <img :src="item.image_url" :alt="item.name" style="width: 100%; height: 100%; object-fit: cover;" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- Reset to Design Defaults -->
                            <div class="mt-3 pt-3 border-top">
                                <button
                                    type="button"
                                    class="btn btn-light border waves-effect w-100 d-inline-flex align-items-center justify-content-center gap-2"
                                    @click="resetToDefaults"
                                >
                                    <Icon icon="ri:restart-line" class="font-size-15" />
                                    <span>Reset to Design Defaults</span>
                                </button>
                            </div>
                        </section>
                    </div>
                </div>
            </aside>
        </div>
    </div>
</template>

<script setup>
/**
 * DocumentDesignerModal.vue — PaySol Design Studio
 *
 * PaySol's unified, reusable 3-panel Document Preview & Designer:
 *  - Branded Studio Loader with tenant DB logo + PaySol Design Studio lockup
 *  - Header Row 1: PaySol Design Studio + DB Logo + Hover-to-Edit Document Title + Primary Actions
 *  - Header Row 2: Familiar Office/WPS Ribbon (Pages, Zoom, Horizontal Font Pairings Gallery, Density, Panel Tools)
 *  - Left Panel:   Collapsible multi-page thumbnail navigation
 *  - Centre Panel: Realistic paginated A4 preview canvas (portrait/landscape, zoom, fit width/page)
 *  - Right Panel:  Visual Design Switcher + Brand-Derived Palettes & Footer customization
 */
import { computed, nextTick, reactive, ref, watch } from "vue";
import { Icon } from "@iconify/vue";
import ReportDocumentPreview from "@/components/Reports/ReportDocumentPreview.vue";
import businessApi from "@/api/business";
import { useAuthStore } from "@/stores/auth";
import { usePlatformBrandingStore } from "@/stores/platformBranding";

const platformBranding = usePlatformBrandingStore();
const paysolLogoUrl = computed(() => platformBranding.documentsLogo);
import {
    DOCUMENT_FONT_PAIRINGS,
    DOCUMENT_FONT_SCALES,
    ensureAllFontPairingsLoaded,
    ensureFontPairingLoaded,
    getFontScale,
} from "@/utils/documentFonts";
import {
    BOTTOM_MESSAGE_PRESETS,
    DOCUMENT_DESIGNS,
    MENU_LAYOUTS,
    PAPER_SIZES,
    buildBrandPalettes,
    getMenuLayout,
    getPaperSize,
    normalizeHex,
} from "@/utils/documentPalettes";
import { printReportDocument } from "@/utils/documentPrint";
import { resizeImageToDataUrl } from "@/utils/imageResize";

const props = defineProps({
    open: { type: Boolean, default: false },
    orientation: { type: String, default: "portrait" },
    menuMode: { type: Boolean, default: false },
    initialMenuLayout: { type: String, default: "" },
    initialPaperSize: { type: String, default: "" },
    menuOptions: { type: Object, default: () => ({}) },
    canSavePreferences: { type: Boolean, default: true },
    demoMode: { type: Boolean, default: false },

    branding: { type: Object, default: () => ({}) },
    entitlements: { type: Object, default: null },

    reportTitle: { type: String, default: "POS RECEIPTS REPORT" },
    reportSubtitle: { type: String, default: "" },
    preparedBy: { type: String, default: "Staff" },
    preparedOn: { type: String, default: "" },
    summaryRows: { type: Array, default: () => [] },
    detailColumns: { type: Array, default: () => [] },
    detailRows: { type: Array, default: () => [] },
    detailTotalAmount: { type: Number, default: null },
    detailTotalLabel: { type: String, default: "RECEIPTS" },

    // Customer documents (9 Dec 2026: quotations first; see utils/lineItemsPrint.js). documentMode
    // drops the sample rows and keeps report-only wording (footer, bottom note) out of the saved design.
    documentMode: { type: Boolean, default: false },
    detailHeading: { type: String, default: "DETAILED REPORT" },
    beforeDetailHtml: { type: String, default: "" },
    afterDetailHtml: { type: String, default: "" },
    detailTotalRow: { type: Boolean, default: true },
    // Fallback box names only; the business's saved names (branding.report.signature_labels) win
    signatureLabels: { type: Array, default: () => [] },
    // The document's own footer and bottom note (a quotation's "Thank you…"), used for this print
    documentFooterLabel: { type: String, default: "" },
    documentDisclaimer: { type: String, default: "" },
});

const emit = defineEmits(["close", "printed", "preferences-saved", "style-change", "title-change"]);

const authStore = useAuthStore();

// Studio Loader & Inline Title Editing
const isStudioLoading = ref(false);
const editableTitle = ref("");
const titleBeforeEdit = ref("");
const isEditingTitle = ref(false);
const titleInputRef = ref(null);
const fontStripRef = ref(null);

// Layout & Navigation State
const showLeftPanel = ref(true);
const showRightPanel = ref(true);
const rightTab = ref("designs"); // 'designs' | 'customize'
const activeOrientation = ref("portrait");
const zoom = ref(0.85);
const activePage = ref(1);
const canvasRef = ref(null);
const pageRefs = new Map();

// Save state
const isSaving = ref(false);
const justSaved = ref(false);

const styleState = reactive({
    headerStyle: "angled_ribbon",
    menuLayout: "corporate_table",
    paperSize: "a4",
    fontPairing: "corporate",
    fontScale: "standard",
    paletteId: "brand_primary",
    logoPosition: "left",
    showBranch: true,
    showKraPin: true,
    showTagline: true,
    showSignature: false,
    signatureLabels: ["Authorised by", "Received by"],
    showPrices: true,
    showDescriptions: true,
    showPackPrices: true,
    showPriceRanges: true,
    showImages: true,
    showVatNote: true,
    sidebarImage: "",
    footerLabel: "Confidential · Internal Management Report",
    disclaimer: "The amounts shown on this report reflect recorded POS transactions as at this report generation date.",
});

const logoPositions = [
    { value: "left", label: "Left", icon: "ri:align-left" },
    { value: "center", label: "Center", icon: "ri:align-center" },
    { value: "right", label: "Right", icon: "ri:align-right" },
    { value: "none", label: "Hide", icon: "ri:eye-off-line" },
];

const fontScaleList = Object.values(DOCUMENT_FONT_SCALES);

// Branding resolution
const businessName = computed(() => props.branding?.business_name || authStore.business?.name || authStore.tenant?.name || "PaySol Business");
const branchName = computed(() => props.branding?.branch_name || "");
const logoUrl = computed(() => props.branding?.logo_url || authStore.business?.logo_url || authStore.tenant?.logo_url || "");
const address = computed(() => props.branding?.address || "");
const phone = computed(() => props.branding?.phone || "");
const email = computed(() => props.branding?.email || "");
const kraPin = computed(() => props.branding?.kra_pin || "");
const tagline = computed(() => props.branding?.tagline || "");
const brandingPrimary = computed(() => normalizeHex(props.branding?.primary_color || authStore.tenant?.primary_color, "#1e56a0"));
const brandingAccent = computed(() => normalizeHex(props.branding?.accent_color || authStore.tenant?.accent_color, "#0f172a"));

// Entitlements resolution
const effectiveEntitlements = computed(() => props.entitlements || props.branding?.entitlements || null);
const allowedDesignIds = computed(() => effectiveEntitlements.value?.allowed_designs || null);
const allowedFontIds = computed(() => effectiveEntitlements.value?.allowed_fonts || null);
const maxPalettes = computed(() => Number(effectiveEntitlements.value?.max_palettes ?? 5));
const canCustomizeFontScale = computed(() => effectiveEntitlements.value?.can_customize_font_scale !== false);

const availableDesigns = computed(() => {
    if (!Array.isArray(allowedDesignIds.value) || allowedDesignIds.value.length === 0) {
        return DOCUMENT_DESIGNS;
    }
    return DOCUMENT_DESIGNS.filter((d) => allowedDesignIds.value.includes(d.id));
});

const allowedMenuLayoutIds = computed(() => effectiveEntitlements.value?.allowed_menu_layouts || null);
const availableMenuLayouts = computed(() => {
    if (!Array.isArray(allowedMenuLayoutIds.value) || allowedMenuLayoutIds.value.length === 0) {
        return MENU_LAYOUTS;
    }
    return MENU_LAYOUTS.filter((m) => allowedMenuLayoutIds.value.includes(m.id));
});
const activeMenuLayoutObj = computed(() => getMenuLayout(styleState.menuLayout));
const activePaperObj = computed(() => getPaperSize(styleState.paperSize));
const activePaperDims = computed(() => {
    const ps = activePaperObj.value;
    const isLand = activeOrientation.value === "landscape" && ps.supportsLandscape;
    return {
        widthPx: isLand ? ps.heightPx : ps.widthPx,
        heightPx: isLand ? ps.widthPx : ps.heightPx,
    };
});
const thumbFrameWidth = computed(() =>
    activePaperDims.value.widthPx > activePaperDims.value.heightPx ? "132px" : "112px"
);
const thumbFrameHeight = computed(() => {
    const w = activePaperDims.value.widthPx > activePaperDims.value.heightPx ? 132 : 112;
    return `${Math.round((w * activePaperDims.value.heightPx) / activePaperDims.value.widthPx)}px`;
});
const thumbZoomScale = computed(() => {
    const targetW = activePaperDims.value.widthPx > activePaperDims.value.heightPx ? 132 : 112;
    return Number((targetW / activePaperDims.value.widthPx).toFixed(3));
});
const effectiveMenuOptions = computed(() => ({
    ...props.menuOptions,
    showPrices: styleState.showPrices,
    showDescriptions: styleState.showDescriptions,
    showPackPrices: styleState.showPackPrices,
    showPriceRanges: styleState.showPriceRanges,
    showImages: styleState.showImages,
    showVatNote: styleState.showVatNote,
    sidebarImage: styleState.sidebarImage,
}));

const productPhotoChoices = computed(() =>
    (Array.isArray(props.detailRows) ? props.detailRows : [])
        .filter((i) => Boolean(i.image_url))
        .slice(0, 6)
);
const activeSidebarThumb = computed(
    () => styleState.sidebarImage || productPhotoChoices.value[0]?.image_url || ""
);

async function onUploadSidebarImage(e) {
    const file = e?.target?.files?.[0];
    if (!file) return;
    try {
        styleState.sidebarImage = await resizeImageToDataUrl(file);
    } catch {
        // Ignore invalid image files
    } finally {
        e.target.value = "";
    }
}

const thumbDetailColumns = computed(() =>
    props.detailColumns && props.detailColumns.length > 0 ? props.detailColumns.slice(0, 4) : []
);
const thumbDetailRows = computed(() =>
    props.detailRows && props.detailRows.length > 0 ? props.detailRows.slice(0, 3) : []
);

const brandPalettes = computed(() => buildBrandPalettes(brandingPrimary.value, brandingAccent.value));

const canSave = computed(() => {
    if (!props.canSavePreferences) return false;
    if (props.demoMode) return true;
    const role = String(authStore.role || authStore.membership?.role || "").toLowerCase();
    return role === "owner" || role === "manager";
});

function isFontAllowed(fontId) {
    if (!Array.isArray(allowedFontIds.value) || allowedFontIds.value.length === 0) return true;
    return allowedFontIds.value.includes(fontId);
}

function selectFontPairing(fontId) {
    if (!isFontAllowed(fontId)) return;
    ensureFontPairingLoaded(fontId);
    styleState.fontPairing = fontId;
}

const showFitMenu = ref(false);
const showSpacingMenu = ref(false);
const showPaperMenu = ref(false);

const activeFontScaleLabel = computed(() => {
    return fontScaleList.find((sc) => sc.id === styleState.fontScale)?.label || "Standard";
});

function toggleFitMenu() {
    showFitMenu.value = !showFitMenu.value;
    showSpacingMenu.value = false;
    showPaperMenu.value = false;
}

function toggleSpacingMenu() {
    showSpacingMenu.value = !showSpacingMenu.value;
    showFitMenu.value = false;
    showPaperMenu.value = false;
}

function togglePaperMenu() {
    showPaperMenu.value = !showPaperMenu.value;
    showFitMenu.value = false;
    showSpacingMenu.value = false;
}

function selectPaperSize(id) {
    styleState.paperSize = id;
    const ps = getPaperSize(id);
    if (!ps.supportsLandscape && activeOrientation.value === "landscape") {
        activeOrientation.value = "portrait";
    }
    nextTick(() => fitToWidth());
}

function closeRibbonMenus() {
    showFitMenu.value = false;
    showSpacingMenu.value = false;
    showPaperMenu.value = false;
}

function scrollFonts(deltaPx) {
    if (!fontStripRef.value) return;
    fontStripRef.value.scrollBy({ left: deltaPx, behavior: "smooth" });
}

function toggleLeftPanel() {
    const next = !showLeftPanel.value;
    showLeftPanel.value = next;
    if (next && typeof window !== "undefined" && window.innerWidth < 992) {
        showRightPanel.value = false;
    }
}

function openRightTab(tab) {
    if (showRightPanel.value && rightTab.value === tab) {
        showRightPanel.value = false;
    } else {
        rightTab.value = tab;
        showRightPanel.value = true;
        if (typeof window !== "undefined" && window.innerWidth < 992) {
            showLeftPanel.value = false;
        }
    }
}

async function startEditingTitle() {
    titleBeforeEdit.value = editableTitle.value;
    isEditingTitle.value = true;
    await nextTick();
    titleInputRef.value?.focus();
    titleInputRef.value?.select();
}

function finishEditingTitle() {
    const cleaned = editableTitle.value.trim();
    editableTitle.value = cleaned || titleBeforeEdit.value || props.reportTitle || "POS RECEIPTS REPORT";
    isEditingTitle.value = false;
    emit("title-change", editableTitle.value);
}

function cancelEditingTitle() {
    editableTitle.value = titleBeforeEdit.value;
    isEditingTitle.value = false;
}

// Multi-Page Pagination Engine
const pages = computed(() => {
    const allRows = Array.isArray(props.detailRows) ? props.detailRows : [];
    const scale = getFontScale(styleState.fontScale);
    const hasSummary = Array.isArray(props.summaryRows) && props.summaryRows.length > 0;
    const isLand = activeOrientation.value === "landscape" && activePaperObj.value.supportsLandscape;
    const sizeFactor =
        styleState.paperSize === "a5"
            ? 0.58
            : styleState.paperSize === "a3"
              ? 1.65
              : styleState.paperSize === "social_square"
                ? 0.72
                : 1;

    let firstCap = Math.max(
        5,
        Math.round(((hasSummary ? scale.rowsPerPageFirst : scale.rowsPerPageFirst + 5) - (isLand ? 3 : 0)) * sizeFactor)
    );
    let nextCap = Math.max(8, Math.round((scale.rowsPerPageNext - (isLand ? 6 : 0)) * sizeFactor));

    if (props.menuMode && styleState.menuLayout === "diagonal_showcase") {
        firstCap = styleState.paperSize === "a3" ? 8 : styleState.paperSize === "a5" ? 3 : 5;
        nextCap = firstCap + 1;
    } else if (props.menuMode && styleState.menuLayout === "promo_photo_grid") {
        firstCap = styleState.paperSize === "a3" ? 12 : styleState.paperSize === "a5" ? 4 : 6;
        nextCap = firstCap + 2;
    } else if (props.menuMode && (styleState.menuLayout === "two_column_menu" || styleState.menuLayout === "compact_board" || styleState.menuLayout === "cafe_banner_grid" || styleState.menuLayout === "bistro_split" || styleState.menuLayout === "side_mosaic_framed" || styleState.menuLayout === "sidebar_timeline" || styleState.menuLayout === "botanical_cards")) {
        firstCap = Math.round(firstCap * 1.4);
        nextCap = Math.round(nextCap * 1.4);
    }

    if (allRows.length <= firstCap) {
        return [{ pageNumber: 1, rowStartIndex: 0, rows: allRows }];
    }

    const result = [{ pageNumber: 1, rowStartIndex: 0, rows: allRows.slice(0, firstCap) }];
    let cursor = firstCap;
    let pageNum = 2;
    while (cursor < allRows.length) {
        result.push({
            pageNumber: pageNum,
            rowStartIndex: cursor,
            rows: allRows.slice(cursor, cursor + nextCap),
        });
        cursor += nextCap;
        pageNum += 1;
    }
    return result;
});

const totalPages = computed(() => pages.value.length);

function setPageRef(pageNum, el) {
    if (el) pageRefs.set(pageNum, el);
    else pageRefs.delete(pageNum);
}

function goToPage(pageNum) {
    const target = Math.min(Math.max(1, pageNum), totalPages.value);
    activePage.value = target;
    const el = pageRefs.get(target);
    if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
}

function onCanvasScroll() {
    const container = canvasRef.value;
    if (!container) return;
    const scrollMid = container.scrollTop + container.clientHeight * 0.35;
    for (const p of pages.value) {
        const el = pageRefs.get(p.pageNumber);
        if (!el) continue;
        const top = el.offsetTop;
        const bottom = top + el.offsetHeight;
        if (scrollMid >= top && scrollMid <= bottom + 32) {
            activePage.value = p.pageNumber;
            break;
        }
    }
}

function stepZoom(delta) {
    zoom.value = Math.min(1.8, Math.max(0.3, Number((zoom.value + delta).toFixed(2))));
}

function fitToWidth() {
    const container = canvasRef.value;
    if (!container) {
        zoom.value = 0.85;
        return;
    }
    const gutter = container.clientWidth < 640 ? 20 : 64;
    const availableW = Math.max(260, container.clientWidth - gutter);
    const paperPx = activePaperDims.value.widthPx;
    zoom.value = Math.min(1.4, Math.max(0.3, Number((availableW / paperPx).toFixed(2))));
}

function fitToPage() {
    const container = canvasRef.value;
    if (!container) {
        zoom.value = 0.72;
        return;
    }
    const gutter = container.clientWidth < 640 ? 20 : 64;
    const availableW = Math.max(260, container.clientWidth - gutter);
    const availableH = Math.max(260, container.clientHeight - gutter);
    const paperW = activePaperDims.value.widthPx;
    const paperH = activePaperDims.value.heightPx;
    zoom.value = Math.min(1.2, Math.max(0.3, Number(Math.min(availableW / paperW, availableH / paperH).toFixed(2))));
}

function hydrateFromBranding() {
    const r = props.branding?.report || {};
    const m = props.branding?.menu || {};
    styleState.headerStyle = r.header_style || "angled_ribbon";
    styleState.fontPairing = r.font_pairing || "corporate";
    styleState.fontScale = r.font_scale || "standard";
    styleState.paletteId = r.palette_id || "brand_primary";
    styleState.logoPosition = r.logo_position || "left";
    styleState.showBranch = r.show_branch !== false;
    styleState.showKraPin = r.show_kra_pin !== false;
    styleState.showTagline = r.show_tagline !== false;
    styleState.showSignature = r.show_signature === true;
    styleState.signatureLabels = Array.isArray(r.signature_labels) && r.signature_labels.length
        ? [...r.signature_labels]
        : props.signatureLabels.length
          ? [...props.signatureLabels]
          : ["Authorised by", "Received by"];
    styleState.footerLabel = props.documentMode && props.documentFooterLabel
        ? props.documentFooterLabel
        : props.menuMode
        ? m.footer_label ?? "Prices effective today · Subject to change without prior notice"
        : r.footer_label ?? "Confidential · Internal Management Report";
    styleState.disclaimer = props.documentMode && props.documentDisclaimer
        ? props.documentDisclaimer
        : r.disclaimer ??
        "The amounts shown on this report reflect recorded POS transactions as at this report generation date.";
    styleState.menuLayout = props.initialMenuLayout || m.layout || "corporate_table";
    styleState.paperSize = props.initialPaperSize || m.paper_size || "a4";
    if (props.menuMode) {
        styleState.showPrices = props.menuOptions?.showPrices ?? true;
        styleState.showDescriptions = props.menuOptions?.showDescriptions ?? m.show_descriptions !== false;
        styleState.showPackPrices = props.menuOptions?.showPackPrices ?? m.show_pack_prices !== false;
        styleState.showPriceRanges = props.menuOptions?.showPriceRanges ?? true;
        styleState.showImages = props.menuOptions?.showImages ?? m.show_images !== false;
        styleState.showVatNote = props.menuOptions?.showVatNote ?? m.show_vat_note !== false;
        styleState.sidebarImage = props.menuOptions?.sidebarImage || m.sidebar_image || "";
    }
    ensureAllFontPairingsLoaded();
}

function resetToDefaults() {
    styleState.fontPairing = "corporate";
    styleState.fontScale = "standard";
    styleState.paletteId = "brand_primary";
    styleState.logoPosition = "left";
    styleState.showBranch = true;
    styleState.showKraPin = true;
    styleState.showTagline = true;
    styleState.menuLayout = "corporate_table";
    styleState.paperSize = "a4";
    styleState.showPrices = true;
    styleState.showDescriptions = true;
    styleState.showPackPrices = true;
    styleState.showPriceRanges = true;
    styleState.showImages = true;
    styleState.showVatNote = true;
    styleState.sidebarImage = "";
    styleState.footerLabel = props.menuMode
        ? "Prices effective today · Subject to change without prior notice"
        : "Confidential · Internal Management Report";
    styleState.disclaimer =
        "The amounts shown on this report reflect recorded POS transactions as at this report generation date.";
}

async function handleSavePreferences() {
    if (isSaving.value) return;
    isSaving.value = true;
    justSaved.value = false;
    try {
        const payload = {
            report_header_style: styleState.headerStyle,
            report_font_pairing: styleState.fontPairing,
            report_font_scale: styleState.fontScale,
            report_palette_id: styleState.paletteId,
            report_logo_position: styleState.logoPosition,
            report_show_branch: styleState.showBranch,
            report_show_kra_pin: styleState.showKraPin,
            report_show_tagline: styleState.showTagline,
            report_show_signature: styleState.showSignature,
            report_signature_labels: styleState.signatureLabels.map((l) => String(l || "").trim()).filter(Boolean),
        };
        // A customer document's footer and bottom note are its own (e.g. the quotation's from
        // Business › Documents), so only reports save them into the shared design (9 Dec 2026)
        if (!props.documentMode) payload.report_disclaimer = styleState.disclaimer;
        if (props.menuMode) {
            payload.menu_layout = styleState.menuLayout;
            payload.menu_paper_size = styleState.paperSize;
            payload.menu_orientation = activeOrientation.value;
            payload.menu_footer_label = styleState.footerLabel;
            payload.menu_show_vat_note = styleState.showVatNote;
            payload.menu_show_descriptions = styleState.showDescriptions;
            payload.menu_show_pack_prices = styleState.showPackPrices;
            payload.menu_show_images = styleState.showImages;
            payload.menu_sidebar_image = styleState.sidebarImage || null;
        } else if (!props.documentMode) {
            payload.report_footer_label = styleState.footerLabel;
        }
        if (!props.demoMode) {
            await businessApi.update(payload);
        }
        justSaved.value = true;
        emit("preferences-saved", payload);
        setTimeout(() => {
            justSaved.value = false;
        }, 2500);
    } catch (err) {
        console.error("Failed to save document preferences:", err);
    } finally {
        isSaving.value = false;
    }
}

function handlePrintPdf() {
    printReportDocument({
        orientation: activeOrientation.value,
        paperSize: styleState.paperSize,
        menuMode: props.menuMode,
        menuLayout: styleState.menuLayout,
        menuOptions: effectiveMenuOptions.value,
        headerStyle: styleState.headerStyle,
        fontPairing: styleState.fontPairing,
        fontScale: styleState.fontScale,
        paletteId: styleState.paletteId,
        logoPosition: styleState.logoPosition,
        showBranch: styleState.showBranch,
        showKraPin: styleState.showKraPin,
        showTagline: styleState.showTagline,
        primaryColor: brandingPrimary.value,
        accentColor: brandingAccent.value,
        businessName: businessName.value,
        branchName: branchName.value,
        logoUrl: logoUrl.value,
        address: address.value,
        phone: phone.value,
        email: email.value,
        kraPin: kraPin.value,
        tagline: tagline.value,
        reportTitle: editableTitle.value || props.reportTitle,
        reportSubtitle: props.reportSubtitle,
        footerLabel: styleState.footerLabel,
        disclaimer: styleState.disclaimer,
        preparedBy: props.preparedBy,
        preparedOn: props.preparedOn,
        summaryRows: props.summaryRows,
        detailColumns: props.detailColumns,
        detailRows: props.detailRows,
        detailTotalAmount: props.detailTotalAmount,
        detailTotalLabel: props.detailTotalLabel,
        detailHeading: props.detailHeading,
        beforeDetailHtml: props.beforeDetailHtml,
        afterDetailHtml: props.afterDetailHtml,
        detailTotalRow: props.detailTotalRow,
        showSignature: styleState.showSignature,
        signatureLabels: styleState.signatureLabels.map((l) => String(l || "").trim()).filter(Boolean),
    });
    emit("printed", { style: { ...styleState }, title: editableTitle.value, totalPages: totalPages.value });
}

watch(
    () => props.open,
    async (isOpen) => {
        if (!isOpen) return;
        isStudioLoading.value = true;
        editableTitle.value = props.reportTitle || "POS RECEIPTS REPORT";
        isEditingTitle.value = false;
        activeOrientation.value = props.orientation === "landscape" ? "landscape" : "portrait";
        activePage.value = 1;
        justSaved.value = false;
        hydrateFromBranding();
        if (typeof window !== "undefined") {
            showLeftPanel.value = window.innerWidth >= 1200;
            showRightPanel.value = window.innerWidth >= 992;
        }
        await nextTick();
        fitToWidth();
        setTimeout(() => {
            isStudioLoading.value = false;
        }, 520);
    }
);

watch(activeOrientation, async () => {
    if (!props.open) return;
    await nextTick();
    if (typeof window !== "undefined" && window.innerWidth < 992) {
        fitToWidth();
    }
});

watch(
    () => props.reportTitle,
    (val) => {
        if (!isEditingTitle.value && val) editableTitle.value = val;
    }
);

watch(
    styleState,
    () => {
        emit("style-change", { ...styleState });
    },
    { deep: true }
);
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

/* Branded PaySol Design Studio Splash Loader */
.dd-studio-loader {
    z-index: 50;
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: blur(8px);
}

.dd-loader-biz-logo {
    max-height: 44px;
    max-width: 96px;
    object-fit: contain;
}

.dd-loader-sep {
    width: 1px;
    height: 32px;
    background-color: #cbd5e1;
}

.dd-loader-paysol-logo {
    height: 30px;
    width: auto;
}

.dd-loader-bar {
    width: 180px;
    height: 4px;
    border-radius: 999px;
    background: #e2e8f0;
    overflow: hidden;
}

.dd-loader-bar-fill {
    width: 45%;
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, #2164f3, #60a5fa);
    animation: ddSlide 0.9s ease-in-out infinite;
}

@keyframes ddSlide {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(260%); }
}

.dd-fade-leave-active {
    transition: opacity 0.25s ease;
}

.dd-fade-leave-to {
    opacity: 0;
}

/* Header Row 1: Title Bar */
.dd-titlebar {
    min-height: 60px;
    z-index: 20;
}

.dd-titlebar-logo {
    height: 28px;
    max-width: 76px;
    object-fit: contain;
}

.dd-vsep {
    width: 1px;
    height: 24px;
    background-color: #e2e8f0;
}

.dd-docname-wrap {
    max-width: 400px;
}

.dd-docname-btn {
    background: transparent;
    border: 1px solid transparent;
    border-radius: 8px;
    padding: 6px 10px;
    max-width: 100%;
    cursor: text;
    transition: background-color 0.15s ease, border-color 0.15s ease;
}

.dd-docname-btn:hover {
    background-color: #f8fafc;
    border-color: #cbd5e1;
}

.dd-docname-edit-icon {
    opacity: 0;
    transition: opacity 0.15s ease;
}

.dd-docname-btn:hover .dd-docname-edit-icon {
    opacity: 1;
}

.dd-docname-input {
    min-width: 240px;
    max-width: 380px;
    border-color: #2164f3;
    box-shadow: 0 0 0 2px rgba(33, 100, 243, 0.15);
}

/* Header Row 2: Floating Office / WPS-Style Ribbon */
.dd-ribbon-shell {
    background: #eef2f6;
    border-bottom: 1px solid #dbe2ea;
    padding: 10px 18px;
    z-index: 15;
}

.dd-ribbon-bar {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
    padding: 10px 16px;
    min-height: 76px;
}

.dd-ribbon-divider {
    width: 1px;
    height: 44px;
    background-color: #e2e8f0;
    flex-shrink: 0;
}

.dd-ribbon-menu {
    min-width: 196px;
    z-index: 1100;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    padding: 6px;
}

.dd-ribbon-menu .dropdown-item {
    border-radius: 6px;
    font-size: 13px;
}

/* Horizontal Scrollable Font Pairings Gallery (Word Web / WPS Style) */
.dd-font-gallery {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 6px 8px;
    flex: 1 1 460px;
}

.dd-scroll-arrow {
    width: 34px;
    height: 64px;
    border-radius: 8px;
}

.dd-font-strip {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    padding: 2px;
}

.dd-font-strip::-webkit-scrollbar {
    display: none;
}

.dd-font-pill {
    width: 186px;
    min-height: 70px;
    padding: 9px 13px;
    border-radius: 9px;
    border: 1px solid #e2e8f0;
    background: #ffffff;
    cursor: pointer;
    transition: border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease;
}

.dd-font-pill:hover:not(.is-locked) {
    border-color: #93c5fd;
    background: #ffffff;
    box-shadow: 0 2px 6px rgba(33, 100, 243, 0.08);
}

.dd-font-pill.is-active {
    border-color: #2164f3;
    background: rgba(33, 100, 243, 0.06);
    box-shadow: 0 0 0 1px rgba(33, 100, 243, 0.25);
}

.dd-font-pill.is-locked {
    opacity: 0.6;
    cursor: not-allowed;
}

.dd-font-sample-aa {
    font-size: 20px;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.1;
}

.dd-font-pill-name {
    font-size: 12.5px;
    font-weight: 700;
    color: #1e293b;
    margin-top: 3px;
    line-height: 1.25;
}

.dd-font-pill-meta {
    font-size: 10.5px;
    color: #64748b;
    line-height: 1.25;
}

.dd-mobile-backdrop {
    position: absolute;
    inset: 0;
    background: rgba(15, 23, 42, 0.35);
    z-index: 19;
}

/* Panels & Canvas */
.dd-left-panel {
    width: 172px;
}

.dd-right-panel {
    width: 336px;
}

.dd-centre-canvas {
    background-color: #e9edf2;
}

.dd-paper-border {
    border: 1px solid rgba(15, 23, 42, 0.08);
}

.dd-thumb-frame {
    border: 2px solid #cbd5e1;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
    cursor: pointer;
}

.dd-thumb-frame:hover {
    border-color: #60a5fa;
}

.dd-thumb-frame.is-active {
    border-color: #2164f3;
    box-shadow: 0 0 0 3px rgba(33, 100, 243, 0.18);
}

.dd-panel-tab {
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    padding: 9px 10px;
    font-size: 12px;
    font-weight: 600;
    color: #64748b;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    cursor: pointer;
    margin-bottom: -1px;
}

.dd-panel-tab.is-active {
    color: #2164f3;
    border-bottom-color: #2164f3;
    background: #ffffff;
}

.dd-design-card {
    background: #ffffff;
    border-color: #e2e8f0 !important;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.dd-design-card:hover {
    border-color: #93c5fd !important;
}

.dd-design-card.is-active {
    border-color: #2164f3 !important;
    box-shadow: 0 0 0 2px rgba(33, 100, 243, 0.15);
    background: rgba(33, 100, 243, 0.02);
}

.dd-design-thumb {
    height: 118px;
}

.dd-palette-card {
    background: #ffffff;
    border-color: #e2e8f0 !important;
    cursor: pointer;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.dd-palette-card:hover:not(.is-locked) {
    border-color: #93c5fd !important;
}

.dd-palette-card.is-active {
    border-color: #2164f3 !important;
    box-shadow: 0 0 0 2px rgba(33, 100, 243, 0.15);
}

.dd-palette-card.is-locked {
    opacity: 0.65;
    cursor: not-allowed;
}

.dd-swatch {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    border: 1.5px solid #ffffff;
    box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.15);
    margin-right: -4px;
}

.dd-num {
    font-variant-numeric: tabular-nums;
}

@media (hover: none) {
    .dd-docname-edit-icon {
        opacity: 0.75;
    }
}

/* Tablet & Small Laptop: Wrap ribbon cleanly into 2 rows with full-width Font Gallery */
@media (max-width: 1199.98px) {
    .dd-ribbon-shell {
        padding: 8px 12px;
    }

    .dd-ribbon-bar {
        flex-wrap: wrap;
        justify-content: space-between;
        padding: 10px 12px;
        gap: 10px !important;
    }

    .dd-font-gallery {
        order: 10;
        flex: 1 1 100%;
        width: 100%;
    }

    .dd-ribbon-actions {
        margin-left: auto;
    }
}

@media (max-width: 991.98px) {
    .dd-left-panel {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        z-index: 20;
        box-shadow: 4px 0 18px rgba(15, 23, 42, 0.18);
    }

    .dd-right-panel {
        position: absolute;
        top: 0;
        bottom: 0;
        right: 0;
        z-index: 20;
        width: min(340px, 90vw);
        box-shadow: -4px 0 18px rgba(15, 23, 42, 0.18);
    }
}

/* Mobile Phones: Compact padding, clean touch scrolling */
@media (max-width: 767.98px) {
    .dd-titlebar {
        min-height: 52px;
    }

    .dd-titlebar-logo {
        height: 24px;
        max-width: 56px;
    }

    .dd-docname-wrap {
        max-width: 100%;
    }

    .dd-docname-btn {
        padding: 4px 6px;
    }

    .dd-docname-input {
        min-width: 140px;
        max-width: 100%;
    }

    .dd-ribbon-shell {
        padding: 6px 8px;
    }

    .dd-ribbon-bar {
        padding: 8px 10px;
        border-radius: 10px;
        gap: 8px !important;
    }

    .dd-font-gallery {
        padding: 5px 6px;
    }

    .dd-font-pill {
        width: 162px;
        min-height: 62px;
        padding: 7px 10px;
    }

    .dd-font-sample-aa {
        font-size: 18px;
    }
}
</style>
