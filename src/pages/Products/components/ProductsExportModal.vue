<template>
    <div
        v-if="open"
        class="modal fade show d-block"
        tabindex="-1"
        style="background-color: rgba(15, 23, 42, 0.58); z-index: 1060;"
        @click.self="handleClose"
    >
        <div class="modal-dialog modal-dialog-centered exp-modal-dialog">
            <div class="modal-content border-0 rounded-3 overflow-hidden shadow-lg exp-modal-content">
                <!-- Header -->
                <div class="modal-header bg-white exp-divider py-3 px-4 flex-shrink-0">
                    <div class="d-flex align-items-center gap-3 min-w-0">
                        <div
                            class="d-flex align-items-center justify-content-center rounded-2 bg-primary-subtle text-primary border border-primary-subtle flex-shrink-0"
                            style="width: 38px; height: 38px;"
                        >
                            <Icon icon="ri:file-list-3-line" class="fs-5" />
                        </div>
                        <div class="min-w-0">
                            <h5 class="modal-title font-size-16 fw-bold mb-0 text-dark">
                                Price List, Menu &amp; Catalogue
                            </h5>
                            <div class="font-size-12 text-muted mt-0.5">
                                Preview your document live on the right, then adjust layout, filters, or open full customization.
                            </div>
                        </div>
                    </div>
                    <button type="button" class="btn-close shadow-none" :disabled="isBusy" @click="handleClose"></button>
                </div>

                <!-- Spacious Split Workspace: Left Controls + Right Live Preview -->
                <div class="modal-body p-0 flex-grow-1 overflow-hidden">
                    <div class="row g-0 h-100 exp-split-row">
                        <!-- LEFT PANE: CALM TABBED CUSTOMIZATION -->
                        <div class="col-lg-5 bg-white exp-left-pane d-flex flex-column h-100">
                            <!-- Top Always-Visible Strip: Purpose & Format -->
                            <div class="px-4 pt-3 pb-3 exp-divider d-flex flex-column gap-3 flex-shrink-0">
                                <div v-if="errorMessage" class="alert alert-danger py-2 px-3 mb-0 font-size-12 d-flex align-items-center gap-2">
                                    <Icon icon="ri:error-warning-line" class="fs-5 flex-shrink-0" />
                                    <span>{{ errorMessage }}</span>
                                </div>

                                <div class="row g-2">
                                    <div class="col-6">
                                        <button
                                            type="button"
                                            class="w-100 p-2 px-3 rounded-2 text-start exp-format-card h-100"
                                            :class="{ 'is-active': exportMode === 'menu' }"
                                            :disabled="isBusy"
                                            @click="switchMode('menu')"
                                        >
                                            <div class="d-flex align-items-center gap-2">
                                                <Icon icon="ri:restaurant-2-line" class="fs-5 text-primary flex-shrink-0" />
                                                <span class="fw-bold text-dark font-size-12 lh-sm">Customer Menu / Advert</span>
                                            </div>
                                            <div class="font-size-10 text-muted mt-1 lh-sm">
                                                Active customer pricing · hides buying costs.
                                            </div>
                                        </button>
                                    </div>
                                    <div class="col-6">
                                        <button
                                            type="button"
                                            class="w-100 p-2 px-3 rounded-2 text-start exp-format-card h-100"
                                            :class="{ 'is-active': exportMode === 'price_list' }"
                                            :disabled="isBusy"
                                            @click="switchMode('price_list')"
                                        >
                                            <div class="d-flex align-items-center gap-2">
                                                <Icon icon="ri:file-list-3-line" class="fs-5 text-dark flex-shrink-0" />
                                                <span class="fw-bold text-dark font-size-12 lh-sm">Management Price List</span>
                                            </div>
                                            <div class="font-size-10 text-muted mt-1 lh-sm">
                                                Full price sheet &amp; stock audit table.
                                            </div>
                                        </button>
                                    </div>
                                </div>

                                <div class="row g-2">
                                    <div v-for="fmt in formatChoices" :key="fmt.key" class="col-4">
                                        <button
                                            type="button"
                                            class="w-100 p-2 rounded-2 text-start exp-format-card h-100"
                                            :class="{ 'is-active': selectedFormat === fmt.key }"
                                            :disabled="isBusy"
                                            @click="selectedFormat = fmt.key"
                                        >
                                            <div class="d-flex align-items-center gap-1.5">
                                                <Icon :icon="fmt.icon" class="fs-5 flex-shrink-0" :style="{ color: fmt.color }" />
                                                <span class="fw-bold text-dark font-size-12">{{ fmt.label }}</span>
                                            </div>
                                            <div class="font-size-10 text-muted mt-0.5 lh-sm">{{ fmt.desc }}</div>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <!-- Clean Page-Style Sliding Underline Tabs -->
                            <nav v-tab-ink class="page-tabs exp-page-tabs px-4 bg-white mb-0 flex-shrink-0" role="tablist" aria-label="Export setup sections">
                                <button
                                    type="button"
                                    class="page-tab"
                                    :class="{ active: leftTab === 'style' }"
                                    role="tab"
                                    :aria-selected="leftTab === 'style'"
                                    @click="leftTab = 'style'"
                                >
                                    <Icon icon="ri:layout-grid-line" class="font-size-15" />
                                    <span>Layout &amp; Paper</span>
                                </button>
                                <button
                                    type="button"
                                    class="page-tab"
                                    :class="{ active: leftTab === 'filters' }"
                                    role="tab"
                                    :aria-selected="leftTab === 'filters'"
                                    @click="leftTab = 'filters'"
                                >
                                    <Icon icon="ri:filter-3-line" class="font-size-15" />
                                    <span>Filter Items</span>
                                    <span v-if="activeFiltersCount > 0" class="count bg-primary bg-soft text-primary">
                                        {{ activeFiltersCount }}
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    class="page-tab"
                                    :class="{ active: leftTab === 'content' }"
                                    role="tab"
                                    :aria-selected="leftTab === 'content'"
                                    @click="leftTab = 'content'"
                                >
                                    <Icon :icon="isVisualMenuPdf ? 'ri:price-tag-3-line' : 'ri:layout-column-line'" class="font-size-15" />
                                    <span>{{ isVisualMenuPdf ? 'Prices & Details' : 'Columns' }}</span>
                                </button>
                            </nav>

                            <!-- Scrollable Tab Body (Spacious, Uncluttered) -->
                            <div class="p-4 overflow-y-auto flex-grow-1">
                                <!-- TAB 1: LAYOUT & PAPER -->
                                <div v-if="leftTab === 'style'" class="d-flex flex-column gap-4">
                                    <div v-if="selectedFormat === 'pdf'">
                                        <div class="d-flex align-items-center justify-content-between mb-2">
                                            <label class="form-label font-size-12 fw-bold text-uppercase text-muted mb-0" style="letter-spacing: 0.35px;">
                                                Choose Design
                                            </label>
                                            <FieldHelpTip text="Pick the Header-Pegged Price List to match your business header, or pick a custom menu/advert style. Click 'Customize Studio' for fonts & brand colours." />
                                        </div>
                                        <div class="row g-2">
                                            <div v-for="ml in MENU_LAYOUTS" :key="ml.id" class="col-6">
                                                <button
                                                    type="button"
                                                    class="w-100 p-2 px-3 rounded-2 text-start exp-format-card h-100"
                                                    :class="{ 'is-active': selectedMenuLayout === ml.id }"
                                                    @click="selectedMenuLayout = ml.id"
                                                >
                                                    <div class="d-flex align-items-center justify-content-between gap-1 mb-1">
                                                        <Icon :icon="ml.icon" class="fs-5 text-primary" />
                                                        <span
                                                            class="badge font-size-9"
                                                            :class="selectedMenuLayout === ml.id ? 'bg-primary text-white' : 'bg-light text-muted'"
                                                        >
                                                            {{ ml.badge }}
                                                        </span>
                                                    </div>
                                                    <div class="fw-semibold font-size-12 text-dark lh-sm">{{ ml.name }}</div>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div v-if="selectedFormat === 'pdf'" class="d-flex flex-column gap-2">
                                        <label class="form-label font-size-12 fw-bold text-uppercase text-muted mb-0" style="letter-spacing: 0.35px;">
                                            Page Size &amp; Orientation
                                        </label>
                                        <div class="row g-2 align-items-center">
                                            <div :class="activePaperObj.supportsLandscape ? 'col-sm-6' : 'col-12'">
                                                <select v-model="selectedPaperSize" class="form-select form-select-sm font-size-12 exp-page-select">
                                                    <option v-for="ps in PAPER_SIZES" :key="ps.id" :value="ps.id">
                                                        {{ ps.shortLabel }} · {{ ps.dimsText }}
                                                    </option>
                                                </select>
                                            </div>
                                            <div v-if="activePaperObj.supportsLandscape" class="col-sm-6">
                                                <div class="exp-seg-control exp-page-seg" role="group" aria-label="Page orientation">
                                                    <button
                                                        type="button"
                                                        class="exp-seg-btn"
                                                        :class="{ 'is-active': selectedOrientation === 'portrait' }"
                                                        @click="selectedOrientation = 'portrait'"
                                                    >
                                                        <span class="exp-orient-icon is-portrait"></span>
                                                        <span>Portrait</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        class="exp-seg-btn"
                                                        :class="{ 'is-active': selectedOrientation === 'landscape' }"
                                                        @click="selectedOrientation = 'landscape'"
                                                    >
                                                        <span class="exp-orient-icon is-landscape"></span>
                                                        <span>Landscape</span>
                                                    </button>
                                                </div>
                                            </div>
                                            <div v-else class="col-12">
                                                <div class="font-size-11 text-muted">
                                                    Fixed {{ activePaperObj.shortLabel }} ratio ({{ activePaperObj.dimsText }})
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Customizable Illustration / Banner Image (Fresh Mosaic & Botanical Cards) -->
                                    <div v-if="selectedFormat === 'pdf' && (selectedMenuLayout === 'side_mosaic_framed' || selectedMenuLayout === 'botanical_cards')" class="p-3 rounded-2 bg-light border d-flex flex-column gap-2">
                                        <div class="d-flex align-items-center justify-content-between">
                                            <span class="font-size-12 fw-bold text-uppercase text-muted" style="letter-spacing: 0.35px;">
                                                {{ selectedMenuLayout === 'botanical_cards' ? 'Illustration Placeholder' : 'Left Banner Image' }}
                                            </span>
                                            <span class="font-size-11 text-muted">
                                                {{ menuContent.sidebarImage ? 'Custom artwork' : (selectedMenuLayout === 'botanical_cards' ? 'Built-in botanical placeholder' : 'Auto / Product photo') }}
                                            </span>
                                        </div>
                                        <div class="d-flex align-items-center gap-3">
                                            <div class="rounded border overflow-hidden bg-white flex-shrink-0 d-flex align-items-center justify-content-center" style="width: 48px; height: 64px;">
                                                <img v-if="menuContent.sidebarImage || (selectedMenuLayout === 'side_mosaic_framed' && activeSidebarThumb)" :src="menuContent.sidebarImage || activeSidebarThumb" alt="Artwork" style="width: 100%; height: 100%; object-fit: cover;" />
                                                <Icon v-else :icon="selectedMenuLayout === 'botanical_cards' ? 'ri:leaf-line' : 'ri:image-line'" class="text-muted fs-4" />
                                            </div>
                                            <div class="d-flex flex-wrap gap-2">
                                                <label class="btn btn-sm btn-white border mb-0 cursor-pointer d-inline-flex align-items-center gap-1">
                                                    <Icon icon="ri:upload-2-line" class="text-primary font-size-14" />
                                                    <span>{{ selectedMenuLayout === 'botanical_cards' ? 'Upload Illustration' : 'Change Photo' }}</span>
                                                    <input type="file" accept="image/*" class="d-none" @change="onUploadSidebarImage" />
                                                </label>
                                                <button
                                                    v-if="menuContent.sidebarImage"
                                                    type="button"
                                                    class="btn btn-sm btn-light border text-muted"
                                                    @click="menuContent.sidebarImage = ''"
                                                >
                                                    Reset
                                                </button>
                                            </div>
                                        </div>
                                        <div v-if="selectedMenuLayout === 'side_mosaic_framed' && productPhotoChoices.length" class="d-flex align-items-center flex-wrap gap-1 pt-1">
                                            <span class="font-size-11 text-muted me-1">Or pick item photo:</span>
                                            <button
                                                v-for="item in productPhotoChoices"
                                                :key="item.id"
                                                type="button"
                                                class="p-0 border rounded overflow-hidden bg-white"
                                                :class="{ 'border-primary border-2': menuContent.sidebarImage === item.image_url }"
                                                :title="item.name"
                                                style="width: 30px; height: 30px;"
                                                @click="menuContent.sidebarImage = item.image_url"
                                            >
                                                <img :src="item.image_url" :alt="item.name" style="width: 100%; height: 100%; object-fit: cover;" />
                                            </button>
                                        </div>
                                    </div>

                                    <div class="d-flex flex-column gap-3">
                                        <div>
                                            <div class="d-flex align-items-center justify-content-between mb-1">
                                                <label class="form-label font-size-12 fw-semibold text-dark mb-0">Document Title</label>
                                                <button
                                                    type="button"
                                                    class="btn btn-link btn-sm p-0 font-size-11 text-decoration-none"
                                                    @click="resetSuggestedTitles"
                                                >
                                                    Reset to suggested
                                                </button>
                                            </div>
                                            <input
                                                v-model="documentTitle"
                                                type="text"
                                                class="form-control font-size-13 fw-semibold"
                                                maxlength="120"
                                                placeholder="e.g. Drinks & Cocktail Menu"
                                            />
                                        </div>

                                        <div>
                                            <label class="form-label font-size-12 fw-semibold text-dark mb-1">Subtitle / Promo Line</label>
                                            <input
                                                v-model="documentSubtitle"
                                                type="text"
                                                class="form-control form-control-sm font-size-12"
                                                maxlength="200"
                                                placeholder="e.g. Kilimani Branch · Prices inclusive of VAT"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <!-- TAB 2: FILTER ITEMS -->
                                <div v-else-if="leftTab === 'filters'" class="d-flex flex-column gap-3">
                                    <div class="row g-2">
                                        <div class="col-6">
                                            <label class="form-label font-size-11 fw-semibold text-muted mb-1">Branch (Prices &amp; Stock)</label>
                                            <select v-model="filterBranchId" class="form-select form-select-sm font-size-12">
                                                <option value="">All Branches</option>
                                                <option v-for="b in branchList" :key="b.id" :value="String(b.id)">
                                                    {{ b.name }}{{ b.is_main ? ' (Main)' : '' }}
                                                </option>
                                            </select>
                                        </div>
                                        <div class="col-6">
                                            <label class="form-label font-size-11 fw-semibold text-muted mb-1">Group By</label>
                                            <select v-model="groupBy" class="form-select form-select-sm font-size-12">
                                                <option value="category">Category</option>
                                                <option value="family">Product Family</option>
                                                <option value="type">Product Type</option>
                                                <option value="none">Flat List</option>
                                            </select>
                                        </div>
                                        <div class="col-6">
                                            <label class="form-label font-size-11 fw-semibold text-muted mb-1">Sort Order</label>
                                            <select v-model="sortKey" class="form-select form-select-sm font-size-12">
                                                <option value="name:asc">Name (A → Z)</option>
                                                <option value="name:desc">Name (Z → A)</option>
                                                <option value="selling_price:asc">Price (Low → High)</option>
                                                <option value="selling_price:desc">Price (High → Low)</option>
                                                <option value="category:asc">Category (A → Z)</option>
                                                <option value="stock:desc">Stock (Highest first)</option>
                                            </select>
                                        </div>
                                        <div class="col-6">
                                            <label class="form-label font-size-11 fw-semibold text-muted mb-1">Status</label>
                                            <select v-model="filterStatus" class="form-select form-select-sm font-size-12">
                                                <option value="active">Selling / Active</option>
                                                <option v-if="canManageOrSeeAll" value="inactive">Stopped only</option>
                                                <option v-if="canManageOrSeeAll" value="all">Active &amp; Stopped</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div class="row g-2">
                                        <div class="col-6">
                                            <label class="form-label font-size-11 fw-semibold text-muted mb-1">Search Keyword</label>
                                            <input v-model="filterSearch" type="text" class="form-control form-control-sm font-size-12" placeholder="Name, brand, SKU…" />
                                        </div>
                                        <div class="col-3">
                                            <label class="form-label font-size-11 fw-semibold text-muted mb-1">Min KSh</label>
                                            <input v-model="minPrice" type="number" min="0" class="form-control form-control-sm font-size-12" placeholder="0" />
                                        </div>
                                        <div class="col-3">
                                            <label class="form-label font-size-11 fw-semibold text-muted mb-1">Max KSh</label>
                                            <input v-model="maxPrice" type="number" min="0" class="form-control form-control-sm font-size-12" placeholder="Any" />
                                        </div>
                                    </div>

                                    <div>
                                        <label class="form-label font-size-11 fw-semibold text-muted mb-2">Product Types</label>
                                        <div class="d-flex flex-wrap gap-2">
                                            <label
                                                v-for="tp in typeChoices"
                                                :key="tp.key"
                                                class="pack-chip cursor-pointer mb-0 d-inline-flex align-items-center gap-1"
                                                :class="{ 'is-on': selectedTypes.includes(tp.key) }"
                                            >
                                                <input v-model="selectedTypes" type="checkbox" :value="tp.key" class="d-none" />
                                                <span>{{ tp.label }}</span>
                                            </label>
                                            <label
                                                v-if="canManageOrSeeAll"
                                                class="pack-chip cursor-pointer mb-0 d-inline-flex align-items-center gap-1"
                                                :class="{ 'is-on': includeSupplies }"
                                            >
                                                <input v-model="includeSupplies" type="checkbox" class="d-none" />
                                                <span>Supplies</span>
                                            </label>
                                        </div>
                                    </div>

                                    <div>
                                        <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                                            <label class="form-label font-size-11 fw-semibold text-muted mb-0">Categories</label>
                                            <div class="btn-group btn-group-sm">
                                                <button
                                                    v-for="cm in [{k:'all',l:'All'},{k:'include',l:'Only'},{k:'exclude',l:'Exclude'}]"
                                                    :key="cm.k"
                                                    type="button"
                                                    class="btn py-0 px-2 font-size-11"
                                                    :class="categoryRule === cm.k ? 'btn-primary' : 'btn-white border'"
                                                    @click="categoryRule = cm.k"
                                                >
                                                    {{ cm.l }}
                                                </button>
                                            </div>
                                        </div>
                                        <div v-if="categoryRule !== 'all'" class="d-flex flex-wrap gap-2 p-2 bg-light rounded border" style="max-height: 120px; overflow-y: auto;">
                                            <label
                                                v-for="cat in categoryList"
                                                :key="cat.id"
                                                class="pack-chip cursor-pointer mb-0"
                                                :class="selectedCategoryIds.includes(cat.id) ? (categoryRule === 'exclude' ? 'is-danger' : 'is-on') : ''"
                                            >
                                                <input v-model="selectedCategoryIds" type="checkbox" :value="cat.id" class="d-none" />
                                                {{ cat.name }}
                                            </label>
                                        </div>
                                    </div>

                                    <div>
                                        <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                                            <label class="form-label font-size-11 fw-semibold text-muted mb-0">Specific Items (Posters / Exclusions)</label>
                                            <div class="btn-group btn-group-sm">
                                                <button
                                                    v-for="pm in [{k:'all',l:'All'},{k:'include',l:'Pick'},{k:'exclude',l:'Exclude'}]"
                                                    :key="pm.k"
                                                    type="button"
                                                    class="btn py-0 px-2 font-size-11"
                                                    :class="productRule === pm.k ? 'btn-primary' : 'btn-white border'"
                                                    @click="switchProductRule(pm.k)"
                                                >
                                                    {{ pm.l }}
                                                </button>
                                            </div>
                                        </div>
                                        <div v-if="productRule !== 'all'" class="p-2 bg-light rounded border">
                                            <input v-model="pickerSearch" type="text" class="form-control form-control-sm font-size-11 mb-2" placeholder="Search items…" />
                                            <div class="d-flex flex-wrap gap-2" style="max-height: 120px; overflow-y: auto;">
                                                <label
                                                    v-for="item in filteredPickerProducts"
                                                    :key="item.id"
                                                    class="pack-chip cursor-pointer mb-0"
                                                    :class="selectedProductIds.includes(item.id) ? (productRule === 'exclude' ? 'is-danger' : 'is-on') : ''"
                                                >
                                                    <input v-model="selectedProductIds" type="checkbox" :value="item.id" class="d-none" />
                                                    {{ item.name }}
                                                </label>
                                                <span v-if="pickerLoading" class="font-size-11 text-muted">Loading items…</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="d-flex flex-column gap-2 pt-1">
                                        <label class="form-check form-switch mb-0 font-size-12 cursor-pointer">
                                            <input v-model="excludeOutOfStock" class="form-check-input" type="checkbox" />
                                            <span class="form-check-label">Hide out-of-stock items</span>
                                        </label>
                                        <label class="form-check form-switch mb-0 font-size-12 cursor-pointer">
                                            <input v-model="onlyTots" class="form-check-input" type="checkbox" />
                                            <span class="form-check-label">Sold as tots / shots only</span>
                                        </label>
                                        <label v-if="filterBranchId" class="form-check form-switch mb-0 font-size-12 cursor-pointer">
                                            <input v-model="onlyBranchOverridden" class="form-check-input" type="checkbox" />
                                            <span class="form-check-label">Only custom prices at selected branch</span>
                                        </label>
                                    </div>
                                </div>

                                <!-- TAB 3: CONTENT, MEASUREMENTS & COLUMNS -->
                                <div v-else class="d-flex flex-column gap-4">
                                    <div class="p-3 rounded-2 bg-light border">
                                        <label class="form-check form-switch mb-0 font-size-12 cursor-pointer d-flex align-items-start gap-2">
                                            <input v-model="expandPacksAsProducts" class="form-check-input mt-1 flex-shrink-0" type="checkbox" />
                                            <div>
                                                <div class="fw-semibold text-dark">List crates &amp; measurements as separate items</div>
                                                <div class="font-size-11 text-muted mt-0.5">
                                                    Items sold in packs, crates, or tots (e.g. Soda 300ml — Crate) appear on their own line with their selling price.
                                                </div>
                                            </div>
                                        </label>
                                    </div>

                                    <div v-if="isVisualMenuPdf" class="d-flex flex-column gap-2">
                                        <label class="form-label font-size-12 fw-bold text-uppercase text-muted mb-1" style="letter-spacing: 0.35px;">
                                            Show on Menu / Poster
                                        </label>
                                        <label class="form-check form-switch mb-0 font-size-13 cursor-pointer py-1">
                                            <input v-model="menuContent.showPrices" class="form-check-input" type="checkbox" />
                                            <span>Selling Prices</span>
                                        </label>
                                        <label class="form-check form-switch mb-0 font-size-13 cursor-pointer py-1">
                                            <input v-model="menuContent.showDescriptions" class="form-check-input" type="checkbox" />
                                            <span>Descriptions &amp; Ingredients</span>
                                        </label>
                                        <label class="form-check form-switch mb-0 font-size-13 cursor-pointer py-1">
                                            <input v-model="menuContent.showPackPrices" class="form-check-input" type="checkbox" />
                                            <span>Pack &amp; Tot Sub-prices</span>
                                        </label>
                                        <label class="form-check form-switch mb-0 font-size-13 cursor-pointer py-1">
                                            <input v-model="menuContent.showPriceRanges" class="form-check-input" type="checkbox" />
                                            <span>Quantity Price Tiers</span>
                                        </label>
                                        <label class="form-check form-switch mb-0 font-size-13 cursor-pointer py-1">
                                            <input v-model="menuContent.showImages" class="form-check-input" type="checkbox" />
                                            <span>Product Photos (Showcase / Flyer)</span>
                                        </label>
                                        <label class="form-check form-switch mb-0 font-size-13 cursor-pointer py-1">
                                            <input v-model="menuContent.showVatNote" class="form-check-input" type="checkbox" />
                                            <span>VAT Inclusive Note</span>
                                        </label>
                                    </div>

                                    <div v-else>
                                        <label class="form-label font-size-12 fw-bold text-uppercase text-muted mb-2" style="letter-spacing: 0.35px;">
                                            Table Columns to Include
                                        </label>
                                        <div class="d-flex flex-wrap gap-2">
                                            <label
                                                v-for="col in availableTableColumns"
                                                :key="col.key"
                                                class="pack-chip cursor-pointer mb-0 d-inline-flex align-items-center gap-1"
                                                :class="{ 'is-on': selectedColumnKeys.includes(col.key) }"
                                            >
                                                <input
                                                    v-model="selectedColumnKeys"
                                                    type="checkbox"
                                                    :value="col.key"
                                                    class="d-none"
                                                    :disabled="selectedColumnKeys.length === 1 && selectedColumnKeys.includes(col.key)"
                                                />
                                                <span>{{ col.label }}</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- RIGHT PANE: INSTANT LIVE PREVIEW -->
                        <div class="col-lg-7 exp-preview-pane d-flex flex-column h-100">
                            <!-- Preview Status & Customize CTA Bar -->
                            <div class="px-4 py-2 bg-white exp-divider d-flex align-items-center justify-content-between gap-2 flex-wrap flex-shrink-0">
                                <div class="d-flex align-items-center gap-2 font-size-12 text-muted">
                                    <span class="badge bg-light text-dark border fw-semibold">
                                        {{ preparedPdfRows.length }} {{ preparedPdfRows.length === 1 ? 'item' : 'items' }}
                                    </span>
                                    <span v-if="selectedFormat === 'pdf'" class="text-truncate">
                                        {{ activeLayoutObj.name }} · {{ activePaperObj.shortLabel }}
                                    </span>
                                    <span v-else>
                                        Spreadsheet Preview ({{ selectedFormat.toUpperCase() }})
                                    </span>
                                    <span v-if="isRefreshingPreview" class="d-inline-flex align-items-center gap-1 text-primary font-size-11">
                                        <span class="spinner-border spinner-border-sm" style="width: 12px; height: 12px;"></span>
                                        Updating…
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
                                    :disabled="isBusy || (!isVisualMenuPdf && selectedColumnKeys.length === 0)"
                                    @click="handleOpenDesigner"
                                >
                                    <Icon icon="ri:fullscreen-line" class="font-size-14 text-primary" />
                                    <span>Customize Studio</span>
                                </button>
                            </div>

                            <!-- Live Canvas -->
                            <div ref="previewContainerRef" class="exp-preview-canvas flex-grow-1 overflow-auto p-3 p-md-4 d-flex justify-content-center align-items-start">
                                <!-- Initial Loading Skeleton -->
                                <div v-if="isRefreshingPreview && previewRawRows.length === 0" class="py-5 text-center text-muted my-auto">
                                    <div class="spinner-border text-primary mb-2" role="status"></div>
                                    <div class="font-size-12 fw-medium">Building live preview…</div>
                                </div>

                                <!-- PDF Live Preview (Page 1 scaled cleanly) -->
                                <div
                                    v-else-if="selectedFormat === 'pdf'"
                                    class="exp-paper-frame shadow"
                                    :style="{ zoom: previewZoom }"
                                >
                                    <ReportDocumentPreview
                                        :full-size="true"
                                        :menu-mode="true"
                                        :menu-layout="selectedMenuLayout"
                                        :paper-size="selectedPaperSize"
                                        :orientation="selectedOrientation"
                                        :menu-options="designerMenuOptions"
                                        :page-number="1"
                                        :total-pages="1"
                                        :row-start-index="0"
                                        :total-rows-count="preparedPdfRows.length"
                                        :header-style="previewReportPrefs.header_style || 'angled_ribbon'"
                                        :font-pairing="previewReportPrefs.font_pairing || 'corporate'"
                                        :font-scale="previewReportPrefs.font_scale || 'standard'"
                                        :palette-id="previewReportPrefs.palette_id || 'brand_primary'"
                                        :logo-position="previewReportPrefs.logo_position || 'left'"
                                        :show-branch="previewReportPrefs.show_branch !== false"
                                        :show-kra-pin="previewReportPrefs.show_kra_pin !== false"
                                        :show-tagline="previewReportPrefs.show_tagline !== false"
                                        :primary-color="resolvedBranding.primary_color"
                                        :accent-color="resolvedBranding.accent_color"
                                        :business-name="resolvedBranding.business_name || authStore.tenant?.name || 'PaySol Business'"
                                        :branch-name="previewMetaBranch?.name || resolvedBranding.branch_name || ''"
                                        :logo-url="resolvedBranding.logo_url || ''"
                                        :address="resolvedBranding.address || ''"
                                        :phone="resolvedBranding.phone || ''"
                                        :email="resolvedBranding.email || ''"
                                        :kra-pin="resolvedBranding.kra_pin || ''"
                                        :tagline="resolvedBranding.tagline || ''"
                                        :report-title="documentTitle || suggestedTitle()"
                                        :report-subtitle="documentSubtitle || suggestedSubtitle()"
                                        :footer-label="previewFooterLabel"
                                        :disclaimer="previewReportPrefs.disclaimer || ''"
                                        :prepared-by="authStore.user?.name || 'Staff'"
                                        :prepared-on="format(new Date(), 'dd MMM yyyy h:mm a')"
                                        :summary-rows="[]"
                                        :detail-columns="activePdfColumns"
                                        :detail-rows="livePreviewPageRows"
                                        :detail-total-amount="null"
                                        :detail-total-label="preparedPdfRows.length === 1 ? 'ITEM' : 'ITEMS'"
                                    />
                                </div>

                                <!-- Excel / CSV Live Table Preview -->
                                <div v-else class="w-100 bg-white rounded-3 border shadow-sm overflow-hidden">
                                    <div class="px-3 py-2 bg-light border-bottom d-flex align-items-center justify-content-between">
                                        <span class="fw-bold font-size-12 text-dark">{{ documentTitle || suggestedTitle() }}</span>
                                        <span class="font-size-11 text-muted">
                                            Showing {{ Math.min(25, preparedPdfRows.length) }} of {{ preparedPdfRows.length }} rows
                                        </span>
                                    </div>
                                    <div class="table-responsive">
                                        <table class="table table-sm table-striped mb-0 font-size-11">
                                            <thead class="table-light">
                                                <tr>
                                                    <th class="text-muted">#</th>
                                                    <th
                                                        v-for="col in activePdfColumns"
                                                        :key="col.key"
                                                        :class="{ 'text-end': col.align === 'right' }"
                                                    >
                                                        {{ col.label }}
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr v-for="(row, rIdx) in preparedPdfRows.slice(0, 25)" :key="row.id || rIdx">
                                                    <td class="text-muted">{{ rIdx + 1 }}</td>
                                                    <td
                                                        v-for="col in activePdfColumns"
                                                        :key="col.key"
                                                        :class="{ 'text-end fw-semibold': col.align === 'right', 'font-monospace': col.mono }"
                                                    >
                                                        {{ formatPreviewTableCell(row, col) }}
                                                    </td>
                                                </tr>
                                                <tr v-if="preparedPdfRows.length === 0">
                                                    <td :colspan="activePdfColumns.length + 1" class="text-center text-muted py-4">
                                                        No items matched your current filters.
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Footer -->
                <div class="modal-footer bg-white exp-footer-divider py-2 px-4 d-flex justify-content-between align-items-center flex-wrap gap-2 flex-shrink-0">
                    <button type="button" class="btn btn-white" :disabled="isBusy" @click="handleClose">
                        Cancel
                    </button>

                    <div class="d-flex align-items-center gap-2 ms-auto">
                        <button
                            type="button"
                            class="btn btn-white d-inline-flex align-items-center gap-2"
                            :disabled="isBusy || (!isVisualMenuPdf && selectedColumnKeys.length === 0)"
                            @click="handleOpenDesigner"
                        >
                            <span v-if="isLoadingPreview" class="spinner-border spinner-border-sm" role="status"></span>
                            <Icon v-else icon="ri:fullscreen-line" class="fs-5 text-primary" />
                            <span>{{ isLoadingPreview ? 'Loading...' : 'Customize Studio' }}</span>
                        </button>

                        <button
                            type="button"
                            class="btn btn-primary d-inline-flex align-items-center gap-2 fw-semibold"
                            :disabled="isBusy || (!isVisualMenuPdf && selectedColumnKeys.length === 0)"
                            @click="handleDownload"
                        >
                            <span v-if="isExporting" class="spinner-border spinner-border-sm" role="status"></span>
                            <Icon v-else :icon="selectedFormat === 'pdf' ? 'ri:printer-line' : 'ri:download-2-line'" class="fs-5" />
                            <span>
                                {{
                                    isExporting
                                        ? 'Generating...'
                                        : selectedFormat === 'pdf'
                                          ? 'Print / Save PDF'
                                          : `Download ${selectedFormat.toUpperCase()}`
                                }}
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Unified PaySol Design Studio (for Fonts, Brand Palettes, Headers & Multi-Page View) -->
        <DocumentDesignerModal
            :open="showDesigner"
            :menu-mode="true"
            :orientation="selectedOrientation"
            :initial-menu-layout="selectedMenuLayout"
            :initial-paper-size="selectedPaperSize"
            :menu-options="designerMenuOptions"
            :branding="resolvedBranding"
            :entitlements="resolvedBranding?.entitlements || null"
            :report-title="documentTitle || suggestedTitle()"
            :report-subtitle="documentSubtitle || suggestedSubtitle()"
            :prepared-by="authStore.user?.name || 'Staff'"
            :prepared-on="format(new Date(), 'dd MMM yyyy h:mm a')"
            :summary-rows="[]"
            :detail-columns="activePdfColumns"
            :detail-rows="preparedPdfRows"
            :detail-total-amount="null"
            :detail-total-label="preparedPdfRows.length === 1 ? 'ITEM' : 'ITEMS'"
            @close="showDesigner = false"
            @printed="$emit('exported', { format: 'pdf', count: preparedPdfRows.length })"
            @preferences-saved="onDesignerSaved"
            @style-change="onStudioStyleChange"
            @title-change="(t) => (documentTitle = t)"
        />
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// ProductsExportModal — Price List, Customer Menu & Advert Exporter
// Downloads as PDF (Header-Pegged Price List or Styled Menu/Advert
// with Paper Size selector), Excel (.xlsx), or CSV (.csv).
// ---------------------------------------------------------------
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from "vue";
import { Icon } from "@iconify/vue";
import { format } from "date-fns";

// API
import ProductsAPI from "@/api/products";
import branchesApi from "@/api/branches";

// Components
import DocumentDesignerModal from "@/components/Documents/DocumentDesignerModal.vue";
import ReportDocumentPreview from "@/components/Reports/ReportDocumentPreview.vue";
import FieldHelpTip from "@/components/Guidance/FieldHelpTip.vue";

// Stores & Utils
import { useAuthStore } from "@/stores/auth";
import { formatKES } from "@/utils/currency";
import { MENU_LAYOUTS, PAPER_SIZES, getMenuLayout, getPaperSize } from "@/utils/documentPalettes";
import { printReportDocument } from "@/utils/documentPrint";
import { exportBankStyleCsv, exportBankStyleExcel, roundMoney } from "@/utils/documentSpreadsheet";
import { resizeImageToDataUrl } from "@/utils/imageResize";

const props = defineProps({
    open: { type: Boolean, default: false },
    initialFilters: { type: Object, default: () => ({}) },
    categories: { type: Array, default: () => [] },
    branding: { type: Object, default: () => ({}) },
});

const emit = defineEmits(["close", "exported"]);

const authStore = useAuthStore();

const formatChoices = [
    { key: "pdf", label: "PDF / Menu", desc: "Styled PDF & posters", icon: "ri:file-pdf-2-line", color: "#dc2626" },
    { key: "excel", label: "Excel", desc: "Formatted .xlsx sheet", icon: "ri:file-excel-2-line", color: "#15803d" },
    { key: "csv", label: "CSV", desc: "Raw spreadsheet data", icon: "ri:file-text-line", color: "#0369a1" },
];

const typeChoices = [
    { key: "goods", label: "Goods" },
    { key: "service", label: "Services" },
    { key: "bundle", label: "Bundles" },
    { key: "recipe", label: "Recipes" },
];

// Core state
const leftTab = ref("style"); // 'style' | 'filters' | 'content'
const exportMode = ref("menu"); // 'menu' | 'price_list'
const selectedFormat = ref("pdf");
const selectedMenuLayout = ref("corporate_table");
const selectedPaperSize = ref("a4");
const selectedOrientation = ref("portrait");

const documentTitle = ref("");
const documentSubtitle = ref("");
const errorMessage = ref("");
const isExporting = ref(false);
const isLoadingPreview = ref(false);
const isRefreshingPreview = ref(false);
const showDesigner = ref(false);

// Filters
const branchList = ref([]);
const filterBranchId = ref("");
const groupBy = ref("category");
const sortKey = ref("name:asc");
const filterSearch = ref("");
const filterStatus = ref("active");
const minPrice = ref("");
const maxPrice = ref("");
const selectedTypes = ref(["goods", "service", "bundle", "recipe"]);
const includeSupplies = ref(false);
const categoryRule = ref("all"); // all | include | exclude
const selectedCategoryIds = ref([]);
const productRule = ref("all"); // all | include | exclude
const selectedProductIds = ref([]);
const excludeOutOfStock = ref(false);
const onlyTots = ref(false);
const onlyBranchOverridden = ref(false);
const expandPacksAsProducts = ref(true);

// Picker items cache for hand-picking advert products
const pickerProducts = ref([]);
const pickerSearch = ref("");
const pickerLoading = ref(false);

// Content toggles & table columns
const menuContent = reactive({
    showPrices: true,
    showDescriptions: true,
    showPackPrices: true,
    showPriceRanges: true,
    showImages: true,
    showVatNote: true,
    sidebarImage: "",
});

const canSeeCosts = computed(() => {
    const role = String(authStore.role || authStore.membership?.role || "").toLowerCase();
    if (role === "owner") return true;
    return Boolean(authStore.membership?.can_see_costs);
});
const canManageOrSeeAll = computed(() => {
    const role = String(authStore.role || authStore.membership?.role || "").toLowerCase();
    return role === "owner" || role === "manager";
});

const allTableColumnDefs = [
    { key: "name", label: "Product / Service", pdf: true, cost: false },
    { key: "brand", label: "Brand", pdf: false, cost: false },
    { key: "size_label", label: "Size / Unit", pdf: true, cost: false },
    { key: "category_name", label: "Category", pdf: true, cost: false },
    { key: "type_label", label: "Type", pdf: false, cost: false },
    { key: "barcode_sku", label: "Barcode / SKU", pdf: false, cost: false, mono: true },
    { key: "selling_price", label: "Selling Price", pdf: true, cost: false, align: "right", format: "currency" },
    { key: "packs_summary", label: "Packs / Crates / Tots", pdf: true, cost: false },
    { key: "ranges_summary", label: "Qty Tiers", pdf: false, cost: false },
    { key: "vat_label", label: "VAT", pdf: false, cost: false },
    { key: "stock_display", label: "Stock", pdf: true, cost: false },
    { key: "cost_price", label: "Buying Price", pdf: true, cost: true, align: "right", format: "currency" },
    { key: "margin_percent", label: "Margin %", pdf: false, cost: true, align: "right", format: "percent" },
    { key: "stock_value", label: "Stock Value", pdf: false, cost: true, align: "right", format: "currency" },
];

const availableTableColumns = computed(() =>
    allTableColumnDefs.filter((c) => !c.cost || canSeeCosts.value)
);
const selectedColumnKeys = ref(["name", "size_label", "category_name", "selling_price"]);

const activePaperObj = computed(() => getPaperSize(selectedPaperSize.value));
const activeLayoutObj = computed(() => getMenuLayout(selectedMenuLayout.value));
const isVisualMenuPdf = computed(
    () => selectedFormat.value === "pdf" && selectedMenuLayout.value !== "corporate_table"
);
const isBusy = computed(() => isExporting.value || isLoadingPreview.value);
const categoryList = computed(() => props.categories || []);

// Live Preview Container & Zoom Scaling
const previewContainerRef = ref(null);
const previewContainerWidth = ref(600);
let previewResizeObserver = null;
let previewDebounceTimer = null;
const previewRawRows = ref([]);
const previewBranding = ref({});
const previewMetaBranch = ref(null);
const studioStyleOverrides = ref({});

const resolvedBranding = computed(() =>
    Object.keys(previewBranding.value || {}).length ? previewBranding.value : (props.branding || {})
);
const previewReportPrefs = computed(() => ({
    ...(resolvedBranding.value?.report || {}),
    ...studioStyleOverrides.value,
}));
const previewFooterLabel = computed(() => {
    if (studioStyleOverrides.value.footer_label !== undefined) return studioStyleOverrides.value.footer_label;
    return exportMode.value === "menu"
        ? (resolvedBranding.value?.menu?.footer_label || "Prices effective today · Subject to change without prior notice")
        : (resolvedBranding.value?.report?.footer_label || "Confidential · Internal Management Report");
});
const previewZoom = computed(() => {
    const ps = activePaperObj.value;
    const isLand = selectedOrientation.value === "landscape" && ps.supportsLandscape;
    const paperPx = isLand ? ps.heightPx : ps.widthPx;
    const avail = Math.max(280, previewContainerWidth.value - 48);
    return Number(Math.min(0.95, Math.max(0.32, avail / paperPx)).toFixed(3));
});
const livePreviewPageRows = computed(() => {
    const cap = selectedPaperSize.value === "a3" ? 45 : selectedPaperSize.value === "a5" ? 18 : 28;
    return preparedPdfRows.value.slice(0, cap);
});

const filteredPickerProducts = computed(() => {
    const q = pickerSearch.value.trim().toLowerCase();
    if (!q) return pickerProducts.value;
    return pickerProducts.value.filter(
        (p) => p.name.toLowerCase().includes(q) || (p.brand && p.brand.toLowerCase().includes(q))
    );
});

const activeFiltersCount = computed(() => {
    let n = 0;
    if (filterBranchId.value) n++;
    if (filterSearch.value.trim()) n++;
    if (filterStatus.value !== "active") n++;
    if (minPrice.value !== "" || maxPrice.value !== "") n++;
    if (selectedTypes.value.length < typeChoices.length) n++;
    if (includeSupplies.value) n++;
    if (categoryRule.value !== "all" && selectedCategoryIds.value.length) n++;
    if (productRule.value !== "all" && selectedProductIds.value.length) n++;
    if (excludeOutOfStock.value) n++;
    if (onlyTots.value) n++;
    if (onlyBranchOverridden.value) n++;
    return n;
});

// Preview & Designer state (wired above in previewContainerWidth / resolvedBranding)

const designerMenuOptions = computed(() => ({
    isCustomerMenu: exportMode.value === "menu",
    showPrices: menuContent.showPrices,
    showDescriptions: menuContent.showDescriptions,
    showPackPrices: menuContent.showPackPrices,
    showPriceRanges: menuContent.showPriceRanges,
    showImages: menuContent.showImages,
    showVatNote: menuContent.showVatNote,
    sidebarImage: menuContent.sidebarImage,
    groupBy: groupBy.value,
}));

const productPhotoChoices = computed(() =>
    (Array.isArray(previewRawRows.value) ? previewRawRows.value : [])
        .filter((i) => Boolean(i.image_url))
        .slice(0, 6)
);
const activeSidebarThumb = computed(
    () => menuContent.sidebarImage || productPhotoChoices.value[0]?.image_url || ""
);

async function onUploadSidebarImage(e) {
    const file = e?.target?.files?.[0];
    if (!file) return;
    try {
        menuContent.sidebarImage = await resizeImageToDataUrl(file);
    } catch {
        // Ignore invalid image selection
    } finally {
        e.target.value = "";
    }
}

const activePdfColumns = computed(() =>
    availableTableColumns.value
        .filter((c) => selectedColumnKeys.value.includes(c.key))
        .map((c) => ({
            key: c.key,
            label: c.label,
            align: c.align || "left",
            mono: Boolean(c.mono),
            format: c.format || null,
        }))
);

function expandCatalogueRows(rawRows) {
    if (!expandPacksAsProducts.value) return rawRows;
    const out = [];
    for (const r of rawRows) {
        out.push({
            ...r,
            // Clear nested packs once promoted into standalone rows so menus/badges never double-list them
            packs: [],
        });

        const packs = Array.isArray(r.packs) ? r.packs : [];
        for (const pk of packs) {
            if (pk.kind === "buy") continue;
            if (onlyTots.value && !pk.is_tot) continue;

            const packPrice =
                pk.selling_price !== null && pk.selling_price !== undefined
                    ? Number(pk.selling_price)
                    : null;
            if (packPrice === null) continue;

            let packCost = null;
            if (pk.cost_price !== null && pk.cost_price !== undefined) {
                packCost = Number(pk.cost_price);
            } else if (r.cost_price !== null && r.cost_price !== undefined && pk.units) {
                packCost = roundMoney(Number(r.cost_price) * Number(pk.units));
            }

            const packMargin =
                packCost !== null && packPrice > 0
                    ? Number((((packPrice - packCost) / packPrice) * 100).toFixed(1))
                    : null;

            const unitsNum = Number(pk.units || 0);
            const packSizeLabel =
                pk.formatted_size ||
                (unitsNum > 0 && unitsNum !== 1
                    ? `${unitsNum} ${r.unit || "pcs"}`
                    : r.size_label || pk.name);

            let packStockDisplay = r.stock_display;
            if (r.track_stock && r.stock_on_hand !== null && r.stock_on_hand !== undefined && unitsNum > 0) {
                const wholePacks = Math.floor(Number(r.stock_on_hand) / unitsNum);
                packStockDisplay = `${wholePacks} ${pk.name}${wholePacks === 1 ? "" : "s"}`;
            }

            out.push({
                ...r,
                id: `${r.id}::pack-${pk.id}`,
                parent_product_id: r.id,
                pack_id: pk.id,
                is_pack_variant: true,
                pack_name: pk.name,
                pack_units: unitsNum || null,
                name: `${r.name} — ${pk.name}`,
                size_label: packSizeLabel,
                barcode: pk.barcode || r.barcode,
                selling_price: roundMoney(packPrice),
                main_selling_price: pk.main_selling_price ?? packPrice,
                branch_price_override: Boolean(pk.branch_price_override),
                price_ranges: Array.isArray(pk.price_ranges) ? pk.price_ranges : [],
                packs: [],
                stock_display: packStockDisplay,
                cost_price: packCost !== null ? roundMoney(packCost) : null,
                margin_percent: packMargin,
                stock_value: null,
            });
        }
    }

    if (String(sortKey.value || "").startsWith("selling_price:")) {
        const dir = sortKey.value.endsWith(":desc") ? -1 : 1;
        out.sort((a, b) => {
            if (groupBy.value !== "none") {
                const ga = String(groupBy.value === "family" ? a.family_name || "" : groupBy.value === "type" ? a.type_label || "" : a.category_name || "");
                const gb = String(groupBy.value === "family" ? b.family_name || "" : groupBy.value === "type" ? b.type_label || "" : b.category_name || "");
                const gCmp = ga.localeCompare(gb);
                if (gCmp !== 0) return gCmp;
            }
            return dir * ((Number(a.selling_price) || 0) - (Number(b.selling_price) || 0));
        });
    }

    return out;
}

const preparedPdfRows = computed(() =>
    expandCatalogueRows(previewRawRows.value).map((r) => formatTableRow(r))
);

function formatTableRow(r) {
    const packsText = Array.isArray(r.packs) && r.packs.length
        ? r.packs.map((pk) => `${pk.name}: ${formatKES(pk.selling_price)}`).join(" | ")
        : "—";
    const rangesText = Array.isArray(r.price_ranges) && r.price_ranges.length
        ? r.price_ranges
              .map((rng) => {
                  const from = rng.from ?? rng.min_quantity ?? 1;
                  const to = rng.to ?? rng.max_quantity;
                  const price = rng.price ?? rng.selling_price;
                  return `${to ? `${from}–${to}` : `${from}+`}: ${formatKES(price)}`;
              })
              .join(" | ")
        : "—";

    const out = {
        ...r,
        id: r.id,
        name: r.name,
        brand: r.brand || "—",
        size_label: r.size_label || r.unit || "—",
        category_name: r.category_name || "Uncategorised",
        type_label: r.type_label || r.type,
        barcode_sku: [r.barcode, r.sku].filter(Boolean).join(" / ") || "—",
        selling_price: r.selling_price !== null && r.selling_price !== undefined ? roundMoney(r.selling_price) : null,
        packs_summary: packsText,
        ranges_summary: rangesText,
        vat_label: r.vat_label || "—",
        stock_display: r.stock_display || "—",
    };

    if (canSeeCosts.value && exportMode.value === "price_list") {
        out.cost_price = r.cost_price !== undefined && r.cost_price !== null ? roundMoney(r.cost_price) : null;
        out.margin_percent = r.margin_percent !== undefined && r.margin_percent !== null ? Number(r.margin_percent) : null;
        out.stock_value = r.stock_value !== undefined && r.stock_value !== null ? roundMoney(r.stock_value) : null;
    }
    return out;
}

function suggestedTitle() {
    if (exportMode.value === "menu") {
        if (selectedMenuLayout.value === "bistro_split" || selectedMenuLayout.value === "botanical_cards") {
            return "MENU";
        }
        if (selectedMenuLayout.value === "diagonal_showcase" || selectedMenuLayout.value === "promo_photo_grid") {
            return "Featured Menu & Prices";
        }
        return "Customer Menu & Price List";
    }
    return "Products & Prices Catalogue";
}

function suggestedSubtitle() {
    const parts = [];
    if (filterBranchId.value) {
        const b = branchList.value.find((x) => String(x.id) === String(filterBranchId.value));
        if (b) parts.push(b.name);
    }
    if (categoryRule.value === "include" && selectedCategoryIds.value.length) {
        const names = categoryList.value
            .filter((c) => selectedCategoryIds.value.includes(c.id))
            .map((c) => c.name);
        if (names.length) parts.push(names.join(", "));
    }
    if (onlyTots.value) parts.push("Sold as Tots");
    if (excludeOutOfStock.value) parts.push("In Stock Only");
    if (menuContent.showVatNote) parts.push("Prices inclusive of VAT");
    return parts.join(" · ") || "Current Shop Prices";
}

function resetSuggestedTitles() {
    documentTitle.value = suggestedTitle();
    documentSubtitle.value = suggestedSubtitle();
}

function switchMode(next) {
    exportMode.value = next;
    if (next === "menu") {
        includeSupplies.value = false;
        filterStatus.value = "active";
        groupBy.value = "category";
        if (selectedMenuLayout.value === "corporate_table") {
            selectedMenuLayout.value = props.branding?.menu?.layout && props.branding.menu.layout !== "corporate_table"
                ? props.branding.menu.layout
                : "classic_dotted";
        }
        selectedColumnKeys.value = expandPacksAsProducts.value
            ? ["name", "size_label", "category_name", "selling_price"]
            : ["name", "size_label", "category_name", "selling_price", "packs_summary"];
    } else {
        selectedMenuLayout.value = "corporate_table";
        const baseCols = expandPacksAsProducts.value
            ? ["name", "size_label", "category_name", "selling_price", "stock_display"]
            : ["name", "size_label", "category_name", "selling_price", "packs_summary", "stock_display"];
        selectedColumnKeys.value = canSeeCosts.value
            ? [...baseCols, "cost_price", "margin_percent"]
            : baseCols;
    }
    resetSuggestedTitles();
}

async function switchProductRule(rule) {
    productRule.value = rule;
    if (rule !== "all" && pickerProducts.value.length === 0) {
        pickerLoading.value = true;
        try {
            const res = await ProductsAPI.exportCatalogue({ mode: "price_list", per_page: 200, include_packs: 0, include_components: 0 });
            pickerProducts.value = res.data?.data || [];
        } catch {
            pickerProducts.value = [];
        } finally {
            pickerLoading.value = false;
        }
    }
}

function buildQueryParams() {
    const [sb, so] = String(sortKey.value || "name:asc").split(":");
    const params = {
        mode: exportMode.value,
        group_by: groupBy.value,
        sort_by: sb || "name",
        sort_order: so || "asc",
        include_packs: menuContent.showPackPrices || expandPacksAsProducts.value ? 1 : 0,
        include_price_ranges: 1,
        include_components: menuContent.showDescriptions ? 1 : 0,
        include_description: menuContent.showDescriptions ? 1 : 0,
        include_costs: canSeeCosts.value && exportMode.value === "price_list" ? 1 : 0,
        status: filterStatus.value,
        per_page: 1500,
    };

    if (filterBranchId.value) params.branch_id = Number(filterBranchId.value);
    if (filterSearch.value.trim()) params.q = filterSearch.value.trim();
    if (selectedTypes.value.length && selectedTypes.value.length < typeChoices.length) {
        params.types = selectedTypes.value.join(",");
    }
    if (canManageOrSeeAll.value) {
        params.include_supplies = includeSupplies.value ? 1 : 0;
    }
    if (categoryRule.value === "include" && selectedCategoryIds.value.length) {
        params.tenant_category_ids = selectedCategoryIds.value.join(",");
    } else if (categoryRule.value === "exclude" && selectedCategoryIds.value.length) {
        params.exclude_tenant_category_ids = selectedCategoryIds.value.join(",");
    }
    if (productRule.value === "include" && selectedProductIds.value.length) {
        params.product_ids = selectedProductIds.value.join(",");
    } else if (productRule.value === "exclude" && selectedProductIds.value.length) {
        params.exclude_product_ids = selectedProductIds.value.join(",");
    }
    if (excludeOutOfStock.value) params.exclude_out_of_stock = 1;
    if (onlyTots.value) params.sold_as = "tots";
    if (filterBranchId.value && onlyBranchOverridden.value) params.only_branch_overridden = 1;
    if (minPrice.value !== "") params.min_price = Number(minPrice.value);
    if (maxPrice.value !== "") params.max_price = Number(maxPrice.value);

    return params;
}

async function fetchExportData() {
    const res = await ProductsAPI.exportCatalogue(buildQueryParams());
    return {
        rows: res.data?.data || [],
        meta: res.data?.meta || {},
    };
}

function formatPreviewTableCell(row, col) {
    const v = row?.[col.key];
    if (v === null || v === undefined || v === "") return "—";
    if (col.format === "currency") return formatKES(v);
    if (col.format === "percent") return `${v}%`;
    return v;
}

async function refreshLivePreview() {
    if (!props.open) return;
    isRefreshingPreview.value = true;
    try {
        const { rows, meta } = await fetchExportData();
        previewRawRows.value = rows;
        if (meta?.branding) previewBranding.value = meta.branding;
        previewMetaBranch.value = meta?.branch || null;
    } catch (err) {
        if (!previewRawRows.value.length) {
            errorMessage.value = err?.response?.data?.message || "Could not load live preview.";
        }
    } finally {
        isRefreshingPreview.value = false;
    }
}

async function handleOpenDesigner() {
    errorMessage.value = "";
    if (selectedFormat.value !== "pdf") {
        selectedFormat.value = "pdf";
    }
    if (!previewRawRows.value.length) {
        isLoadingPreview.value = true;
        try {
            const { rows, meta } = await fetchExportData();
            previewRawRows.value = rows;
            previewBranding.value = meta.branding || props.branding || {};
            previewMetaBranch.value = meta?.branch || null;
        } catch (err) {
            errorMessage.value = err?.response?.data?.message || "Could not load products for preview.";
            isLoadingPreview.value = false;
            return;
        } finally {
            isLoadingPreview.value = false;
        }
    }
    showDesigner.value = true;
}

async function handleDownload() {
    errorMessage.value = "";
    isExporting.value = true;
    try {
        const { rows: rawRows, meta } = await fetchExportData();
        const rows = expandCatalogueRows(rawRows);
        const b = meta.branding || props.branding || {};
        const title = (documentTitle.value || suggestedTitle()).trim();
        const subtitle = (documentSubtitle.value || suggestedSubtitle()).trim();
        const filename = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "paysol-price-list"}-${format(new Date(), "yyyy-MM-dd")}`;

        if (selectedFormat.value === "pdf") {
            const pdfRows = rows.map((r) => formatTableRow(r));
            const rPrefs = { ...(b.report || {}), ...studioStyleOverrides.value };
            const mPrefs = b.menu || {};
            printReportDocument({
                orientation: selectedOrientation.value,
                paperSize: selectedPaperSize.value,
                menuMode: true,
                menuLayout: selectedMenuLayout.value,
                menuOptions: designerMenuOptions.value,
                headerStyle: rPrefs.header_style || "angled_ribbon",
                fontPairing: rPrefs.font_pairing || "corporate",
                fontScale: rPrefs.font_scale || "standard",
                paletteId: rPrefs.palette_id || "brand_primary",
                logoPosition: rPrefs.logo_position || "left",
                showBranch: rPrefs.show_branch !== false,
                showKraPin: rPrefs.show_kra_pin !== false,
                showTagline: rPrefs.show_tagline !== false,
                primaryColor: b.primary_color,
                accentColor: b.accent_color,
                businessName: b.business_name || authStore.tenant?.name || "PaySol Business",
                branchName: meta.branch?.name || b.branch_name || "",
                logoUrl: b.logo_url || "",
                address: b.address || "",
                phone: b.phone || "",
                email: b.email || "",
                kraPin: b.kra_pin || "",
                tagline: b.tagline || "",
                reportTitle: title,
                reportSubtitle: subtitle,
                footerLabel: exportMode.value === "menu"
                    ? (mPrefs.footer_label || "Prices effective today · Subject to change without prior notice")
                    : (rPrefs.footer_label || "Confidential · Internal Management Report"),
                disclaimer: rPrefs.disclaimer || "",
                preparedBy: authStore.user?.name || "Staff",
                preparedOn: format(new Date(), "dd MMM yyyy h:mm a"),
                summaryRows: [],
                detailColumns: activePdfColumns.value,
                detailRows: pdfRows,
                detailTotalAmount: null,
                detailTotalLabel: pdfRows.length === 1 ? "ITEM" : "ITEMS",
            });
            emit("exported", { format: "pdf", count: rows.length });
        } else {
            const cols = availableTableColumns.value.filter((c) => selectedColumnKeys.value.includes(c.key));
            const headers = ["#", ...cols.map((c) => c.label)];
            const tableRows = rows.map((r, idx) => {
                const formatted = formatTableRow(r, false);
                return [idx + 1, ...cols.map((c) => formatted[c.key])];
            });
            const headerMeta = {
                title,
                generatedAt: format(new Date(), "dd MMM yyyy h:mm a"),
                businessName: b.business_name || authStore.tenant?.name || "PaySol Business",
                branchName: meta.branch?.name || b.branch_name || "All Branches",
                kraPin: b.kra_pin || "",
                filtersSummary: subtitle,
                metricLines: [
                    `Total Items: ${rows.length}`,
                    meta.summary?.total_stock_value !== undefined
                        ? `Total Stock Value: ${formatKES(meta.summary.total_stock_value)}`
                        : null,
                ].filter(Boolean),
                preparedBy: authStore.user?.name || "Staff",
                source: "PaySol POS · Products & Prices",
            };

            if (selectedFormat.value === "excel") {
                exportBankStyleExcel({
                    filename,
                    statementSheetName: exportMode.value === "menu" ? "Menu" : "Price List",
                    headerMeta,
                    headers,
                    rows: tableRows,
                });
            } else {
                exportBankStyleCsv({ filename, headerMeta, headers, rows: tableRows });
            }
            emit("exported", { format: selectedFormat.value, count: rows.length });
            emit("close");
        }
    } catch (err) {
        errorMessage.value = err?.response?.data?.message || "Failed to export catalogue.";
    } finally {
        isExporting.value = false;
    }
}

function onDesignerSaved(payload) {
    if (payload.menu_layout) selectedMenuLayout.value = payload.menu_layout;
    if (payload.menu_paper_size) selectedPaperSize.value = payload.menu_paper_size;
    if (payload.menu_orientation) selectedOrientation.value = payload.menu_orientation;
    if (payload.menu_sidebar_image !== undefined) menuContent.sidebarImage = payload.menu_sidebar_image || "";
}

function onStudioStyleChange(st) {
    if (!st) return;
    if (st.menuLayout) selectedMenuLayout.value = st.menuLayout;
    if (st.paperSize) selectedPaperSize.value = st.paperSize;
    if (st.sidebarImage !== undefined) menuContent.sidebarImage = st.sidebarImage || "";
    studioStyleOverrides.value = {
        header_style: st.headerStyle,
        font_pairing: st.fontPairing,
        font_scale: st.fontScale,
        palette_id: st.paletteId,
        logo_position: st.logoPosition,
        show_branch: st.showBranch,
        show_kra_pin: st.showKraPin,
        show_tagline: st.showTagline,
        disclaimer: st.disclaimer,
        footer_label: st.footerLabel,
    };
}

function attachPreviewObserver() {
    if (previewResizeObserver) {
        previewResizeObserver.disconnect();
        previewResizeObserver = null;
    }
    if (typeof ResizeObserver === "undefined" || !previewContainerRef.value) return;
    previewResizeObserver = new ResizeObserver((entries) => {
        const w = entries?.[0]?.contentRect?.width;
        if (w && w > 120) previewContainerWidth.value = w;
    });
    previewResizeObserver.observe(previewContainerRef.value);
}

onBeforeUnmount(() => {
    if (previewResizeObserver) previewResizeObserver.disconnect();
    if (previewDebounceTimer) clearTimeout(previewDebounceTimer);
});

function handleClose() {
    if (isBusy.value) return;
    emit("close");
}

watch(selectedPaperSize, () => {
    if (!activePaperObj.value.supportsLandscape && selectedOrientation.value === "landscape") {
        selectedOrientation.value = "portrait";
    }
});

watch(selectedMenuLayout, () => {
    const autoDefaults = ["", "MENU", "Customer Menu & Price List", "Featured Menu & Prices", "Products & Prices Catalogue"];
    if (autoDefaults.includes(String(documentTitle.value || "").trim())) {
        documentTitle.value = suggestedTitle();
    }
});

watch(
    [
        exportMode,
        filterBranchId,
        groupBy,
        sortKey,
        filterStatus,
        minPrice,
        maxPrice,
        selectedTypes,
        includeSupplies,
        categoryRule,
        selectedCategoryIds,
        productRule,
        selectedProductIds,
        excludeOutOfStock,
        onlyTots,
        onlyBranchOverridden,
        filterSearch,
    ],
    () => {
        if (!props.open) return;
        if (previewDebounceTimer) clearTimeout(previewDebounceTimer);
        previewDebounceTimer = setTimeout(() => {
            refreshLivePreview();
        }, 220);
    },
    { deep: true }
);

watch(
    () => props.open,
    async (isOpen) => {
        if (!isOpen) return;
        errorMessage.value = "";
        leftTab.value = "style";

        // Preload branches once
        if (branchList.value.length === 0) {
            branchesApi.list().then((res) => {
                branchList.value = res.data?.data || [];
            }).catch(() => {});
        }

        // Hydrate saved menu layout/paper preferences if branding already loaded
        const savedMenu = props.branding?.menu || {};
        if (savedMenu.layout) selectedMenuLayout.value = savedMenu.layout;
        if (savedMenu.paper_size) selectedPaperSize.value = savedMenu.paper_size;
        if (savedMenu.orientation) selectedOrientation.value = savedMenu.orientation;
        if (savedMenu.sidebar_image !== undefined) menuContent.sidebarImage = savedMenu.sidebar_image || "";

        // Inherit active Products.List filters when opened
        const f = props.initialFilters || {};
        filterSearch.value = f.q || "";
        onlyTots.value = Boolean(f.totsOnly);
        excludeOutOfStock.value = false;
        if (f.categoryId) {
            categoryRule.value = "include";
            selectedCategoryIds.value = [Number(f.categoryId)];
        } else {
            categoryRule.value = "all";
            selectedCategoryIds.value = [];
        }
        if (f.tab && ["product", "service", "bundle", "recipe"].includes(f.tab)) {
            const mapped = f.tab === "product" ? "goods" : f.tab;
            selectedTypes.value = [mapped];
        } else {
            selectedTypes.value = ["goods", "service", "bundle", "recipe"];
        }
        if (f.tab === "stopped") {
            exportMode.value = "price_list";
            filterStatus.value = "inactive";
        } else if (f.tab === "supply") {
            exportMode.value = "price_list";
            includeSupplies.value = true;
        }

        resetSuggestedTitles();
        studioStyleOverrides.value = {};
        await nextTick();
        attachPreviewObserver();
        refreshLivePreview();
    }
);
</script>

<style scoped>
.exp-modal-dialog {
    max-width: min(1140px, 95vw);
    width: calc(100% - 24px);
}

.exp-modal-content {
    height: min(88vh, 820px);
}

.exp-split-row {
    min-height: 0;
}

.exp-left-pane {
    border-right: 1px solid #edf0f5;
    min-height: 0;
}

.exp-preview-pane {
    background-color: #dbe4ee;
    min-height: 0;
}

.exp-preview-canvas {
    background-image: radial-gradient(rgba(15, 23, 42, 0.08) 1px, transparent 1px);
    background-size: 16px 16px;
}

.exp-paper-frame {
    border-radius: 3px;
    overflow: hidden;
    flex-shrink: 0;
}

.exp-page-tabs {
    gap: 20px;
}

.exp-page-tabs .page-tab {
    height: 42px;
    font-size: 13px;
    background: transparent !important;
}

.exp-page-select {
    height: 38px;
    padding-top: 0;
    padding-bottom: 0;
    padding-right: 30px;
    line-height: 36px;
}

.exp-page-seg {
    height: 38px;
}

.exp-seg-control {
    display: flex;
    align-items: stretch;
    padding: 3px;
    gap: 3px;
    background-color: #f1f5f9;
    border: 1px solid #d1d5db;
    border-radius: 6px;
}

.exp-seg-btn {
    flex: 1 1 0;
    border: 0;
    background: transparent;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 500;
    color: #475569;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    cursor: pointer;
    transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.exp-seg-btn:hover:not(.is-active) {
    color: #0f172a;
}

.exp-seg-btn.is-active {
    background-color: #ffffff;
    color: var(--bs-primary);
    font-weight: 600;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}

.exp-orient-icon {
    display: inline-block;
    border: 1.5px solid currentColor;
    border-radius: 2px;
    flex-shrink: 0;
}

.exp-orient-icon.is-portrait {
    width: 9px;
    height: 12px;
}

.exp-orient-icon.is-landscape {
    width: 13px;
    height: 9px;
}

.exp-divider {
    border-bottom: 1px solid #edf0f5 !important;
}

.exp-footer-divider {
    border-top: 1px solid #edf0f5 !important;
}

.exp-format-card {
    border: 1px solid #e2e8f0;
    background-color: #ffffff;
    cursor: pointer;
    transition: border-color 0.15s ease, background-color 0.15s ease;
}

.exp-format-card:hover:not(:disabled) {
    border-color: #93c5fd;
    background-color: #f8fafc;
}

.exp-format-card.is-active {
    border-color: #2563eb;
    background-color: rgba(37, 99, 235, 0.05);
    box-shadow: 0 0 0 1px rgba(37, 99, 235, 0.2);
}

.pack-chip.is-danger {
    border-color: #dc2626;
    background-color: #fef2f2;
    color: #dc2626;
    font-weight: 600;
}

@media (max-width: 991.98px) {
    .exp-modal-content {
        height: auto;
        max-height: 92vh;
    }

    .exp-modal-content > .modal-body {
        overflow-y: auto !important;
    }

    .exp-left-pane {
        height: auto !important;
        border-right: none;
        border-bottom: 1px solid #edf0f5;
    }

    .exp-preview-pane {
        height: 520px !important;
    }
}
</style>
