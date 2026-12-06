<template>
    <!-- Page title, with the stats' Customize cards next to Add Product (design board "Products & Prices: list", 28 Nov 2026) -->
    <div class="row">
        <div class="col-12">
            <div class="page-title-box d-flex align-items-center justify-content-between gap-2 flex-wrap">
                <div class="min-w-0">
                    <h4 class="mb-sm-0 font-size-18 pb-2">Products &amp; Prices</h4>
                    <div class="page-title-right">
                        <ol class="breadcrumb m-0">
                            <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
                            <li class="breadcrumb-item active">Products &amp; stock</li>
                            <li class="breadcrumb-item active">Products &amp; Prices</li>
                        </ol>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-2 flex-wrap">
                    <!-- Customize cards: which stats show (only while the stats are on). Kept on this device. -->
                    <details v-if="showStats" class="kpi-customizer is-btn">
                        <!-- Same size as Create: a white button with an icon and a chevron -->
                        <summary class="btn btn-white products-hdr-btn d-flex align-items-center gap-2 flex-nowrap" title="Pick which cards show">
                            <Icon icon="ri:layout-grid-line" class="fs-5" />
                            <span class="d-none d-sm-inline">Customize cards</span>
                            <i class="mdi mdi-chevron-down fs-5"></i>
                        </summary>
                        <div class="kpi-customizer-menu">
                            <p class="kpi-customizer-title">Cards on Products &amp; Prices</p>
                            <label v-for="c in cardDefs" :key="c.key" class="kpi-customizer-option">
                                <input type="checkbox" :checked="!hiddenCards.includes(c.key)"
                                    :disabled="!hiddenCards.includes(c.key) && visibleCards.length === 1"
                                    @change="toggleCard(c.key, $event.target.checked)">
                                {{ c.label }}
                                <span v-if="c.waiting" class="src src-planned ms-auto">Soon</span>
                            </label>
                            <div class="kpi-customizer-hint">At least one card stays on. Your choice is kept on this device.</div>
                        </div>
                    </details>
                    <!-- Export / Download Price List & Customer Menu (1 Dec 2026) -->
                    <button
                        type="button"
                        class="btn btn-white products-hdr-btn d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap"
                        title="Export Price List, Customer Menu, Excel or CSV"
                        aria-label="Export Price List"
                        @click="showExportModal = true"
                    >
                        <Icon icon="ri:file-download-line" class="fs-5 text-primary d-flex" />
                        <span class="d-none d-sm-inline">Export</span>
                    </button>
                    <!-- Bulk Print Shelf Price & Barcode Labels (3 Dec 2026) -->
                    <button
                        type="button"
                        class="btn btn-white products-hdr-btn d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap"
                        title="Bulk print shelf price & barcode labels"
                        aria-label="Bulk print barcode labels"
                        @click="openBulkLabels()"
                    >
                        <Icon icon="ri:barcode-box-line" class="fs-5 text-primary d-flex" />
                        <span class="d-none d-sm-inline">Labels</span>
                    </button>

                    <!-- Create: one button for everything this page can make (Kelvin, 28 Nov 2026) -->
                    <div class="dropdown">
                        <button type="button" class="btn btn-primary products-hdr-btn d-inline-flex align-items-center justify-content-center gap-2 flex-nowrap"
                            data-bs-toggle="dropdown" aria-expanded="false">
                            <i class="dripicons-plus fs-4 d-flex"></i>
                            <span class="d-none d-sm-inline">Create</span>
                            <i class="mdi mdi-chevron-down fs-5"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-end p-2 create-menu">
                            <template v-for="item in createItems" :key="item.key">
                                <h6 v-if="item.header" class="dropdown-header">{{ item.header }}</h6>
                                <button v-else type="button" class="dropdown-item d-flex align-items-start gap-2 rounded" :disabled="item.soon"
                                    :title="item.soon || ''" @click="create(item)">
                                    <span class="avatar-xs flex-shrink-0">
                                        <span class="avatar-title rounded-circle tone-chip font-size-16" :style="{ '--tone': item.tone }"><Icon :icon="item.icon" /></span>
                                    </span>
                                    <span class="min-w-0">
                                        <span class="d-flex align-items-center gap-2 fw-medium text-dark">{{ item.label }}<span v-if="item.soon" class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-0 rounded-1" :style="productTagStyle(PRODUCT_TAG_TONES.slate)">Soon</span></span>
                                        <small class="d-block text-muted text-wrap">{{ item.hint }}</small>
                                    </span>
                                </button>
                            </template>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <div class="d-flex flex-column gap-3">
        <!-- Stats: cards that need GET /products/summary show "Waiting for the API" until Prompt 21 lands.
             The board's cards (like Open Tabs & Bills): label, number, note, the 30-day change, a round tinted icon.
             2 a row on phones (no icon, so the list isn't pushed down), 3 on tablets, up to 5 on wide screens. -->
        <div v-if="showStats" class="row g-2 g-sm-3 row-cols-2 row-cols-lg-3" :class="`row-cols-xl-${Math.min(visibleCards.length, 5)}`">
            <div v-for="c in visibleCards" :key="c.key" class="col">
                <div class="card mini-stats-wid flat-card mb-0 h-100 product-stat" :class="{ 'is-active': c.active, 'is-waiting': c.waiting }"
                    role="button" tabindex="0" :aria-pressed="c.active" :title="c.waiting ? 'Waiting for the API' : c.description || c.label"
                    @click="pickCard(c)" @keydown.enter="pickCard(c)">
                    <div class="card-body">
                        <div class="d-flex align-items-center">
                            <div class="flex-grow-1 min-w-0">
                                <p class="text-muted fw-medium mb-1 text-truncate">{{ c.label }}</p>
                                <template v-if="countsLoading && c.value === null && !c.waiting">
                                    <SkeletonLoader type="text" width="65%" height="22px" class="my-1" />
                                    <SkeletonLoader type="text" width="45%" height="11px" />
                                </template>
                                <template v-else>
                                    <h4 class="mb-0 font-size-20 text-nowrap product-stat-value">{{ c.waiting || c.value === null ? '—' : c.format(c.value) }}</h4>
                                    <p class="font-size-12 mb-0 mt-1 text-muted lh-sm">{{ c.waiting ? 'Waiting for the API' : c.note }}</p>
                                    <!-- Gain or drop against 30 days ago: green when the move is good -->
                                    <p v-if="c.change.text" class="font-size-11 mb-0 mt-2 d-flex align-items-center gap-1 flex-wrap">
                                        <span class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-0 rounded-1" :style="productTagStyle(c.change.tone === 'negative' ? PRODUCT_TAG_TONES.rose : c.change.tone === 'positive' ? PRODUCT_TAG_TONES.emerald : PRODUCT_TAG_TONES.slate)">{{ c.change.marker }} {{ c.change.text }}</span>
                                        <span class="text-muted">vs 30 days ago</span>
                                    </p>
                                    <!-- Where a comparison makes sense but the numbers from 30 days ago aren't there yet (Prompt 21) -->
                                    <p v-else-if="c.compare && !c.waiting" class="font-size-11 mb-0 mt-2 d-flex align-items-center gap-1 flex-wrap"
                                        :title="summaryWaiting ? 'Waiting for the API: the numbers from 30 days ago come with the products summary' : 'No snapshot from 30 days ago yet'">
                                        <span class="text-muted">— vs 30 days ago</span>
                                    </p>
                                </template>
                            </div>
                            <span class="avatar-sm flex-shrink-0 ms-2 d-none d-sm-block">
                                <span class="avatar-title rounded-circle tone-chip font-size-22" :style="{ '--tone': c.tone }">
                                    <Icon :icon="c.active ? c.iconActive : c.icon" />
                                </span>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Page tabs below the cards (the same navigation as Open Tabs & Bills); Family Map is a tab -->
        <nav v-tab-ink class="page-tabs" role="tablist" aria-label="What kind of item">
            <button v-for="t in navTabs" :key="t.key" type="button" class="page-tab" :class="{ active: tab === t.key }"
                role="tab" :aria-selected="tab === t.key" @click="setTab(t.key)">
                <Icon :icon="tab === t.key ? t.activeIcon : t.icon" class="fs-5" />
                <span>{{ t.label }}</span>
                <span v-if="!t.noCount" class="count" :class="{ 'is-zero': t.count === 0 }" :title="t.count === null ? 'Waiting for the API' : ''">{{ t.count === null ? '–' : t.count }}</span>
            </button>
        </nav>

        <!-- ================= Family Map tab ================= -->
        <FamilyMap v-if="tab === 'map'" ref="familyMapRef" @open-product="openProduct" @show-in-list="showFamilyInList"
            @changed="loadCounts()" @toast="onChildToast" />

        <!-- ================= Logs tab: all product changes, like the Activity Log (30 Nov 2026) ================= -->
        <div v-else-if="tab === 'logs'" class="card flat-card mb-0">
            <div class="card-body">
                <ProductLogs />
            </div>
        </div>

        <!-- ================= The list ================= -->
        <div v-else class="card flat-card mb-0">
            <!-- Toolbar: refresh, search, category, stock, More filters -->
            <div class="card-body border-bottom">
                <div class="d-flex gap-2 gap-md-3 align-items-center flex-wrap flex-md-nowrap">
                    <button @click="reload()" type="button" title="Refresh the list"
                        class="btn waves-effect btn-lg btn-light position-relative p-0 avatar-sm rounded-circle flex-shrink-0">
                        <span class="avatar-title bg-transparent text-reset"><Icon icon="boxicons:refresh-ccw" class="fs-4" /></span>
                    </button>

                    <div class="flex-grow-1" style="min-width: 0;">
                        <div class="search-box mb-0 me-0">
                            <div class="position-relative">
                                <form @submit.prevent="reload()" class="input-group bg-light rounded pb-0 flex-nowrap">
                                    <div class="flex-grow-1">
                                        <input style="border-radius: 0px; padding-right: 35px;" type="text"
                                            class="form-control bg-light rounded flex-grow-1"
                                            placeholder="Search by name, brand, barcode or SKU..." spellcheck="false"
                                            aria-label="Search products" v-model="searchQuery" @input="onSearch">
                                        <i class="bx bx-search-alt search-icon fs-4"></i>
                                        <i v-if="searchQuery != ''" title="Clear search" style="right: 15px; left:unset;"
                                            class="mdi mdi-close search-icon cursor-pointer fs-3 waves-effect"
                                            @click="searchQuery = ''; reload();"></i>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>

                    <!-- Category (the business's own categories) -->
                    <div class="dropdown position-relative d-flex">
                        <button class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                            <Icon icon="ri:folder-2-line" class="fs-4" />
                            <span class="d-none d-lg-inline text-truncate" style="max-width: 140px;">{{ categoryLabel }}</span>
                            <i class="mdi mdi-chevron-down fs-4"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 220px; max-height: 60vh; overflow-y: auto;">
                            <a href="javascript:void(0);" class="dropdown-item" :class="{ active: !categoryFilter }" @click="setCategory(null)">All categories</a>
                            <a v-for="c in categories" :key="c.id" href="javascript:void(0);" class="dropdown-item"
                                :class="{ active: categoryFilter === c.id }" @click="setCategory(c.id)">{{ c.name }}</a>
                        </div>
                    </div>

                    <!-- Stock -->
                    <div class="dropdown position-relative d-flex">
                        <button class="d-flex align-items-center fw-bold btn btn-light waves-effect gap-2" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                            <Icon icon="ri:archive-2-line" class="fs-4" />
                            <span class="d-none d-lg-inline">{{ stockOptions.find((s) => s.key === stockFilter)?.label || 'Stock' }}</span>
                            <i class="mdi mdi-chevron-down fs-4"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 180px;">
                            <a v-for="s in stockOptions" :key="s.key" href="javascript:void(0);" class="dropdown-item"
                                :class="{ active: stockFilter === s.key }" @click="setStock(s.key)">{{ s.label }}</a>
                        </div>
                    </div>

                    <!-- More filters: Sold as tots, No buying price, Expiring soon (29 Nov 2026).
                         Was a lone pill beside the dropdowns (Kelvin: "feels out of place"); now it matches them,
                         and the two card-only filters can be used even when their cards are hidden. -->
                    <div class="dropdown position-relative d-flex">
                        <button class="d-flex align-items-center fw-bold btn waves-effect gap-2" type="button" data-bs-toggle="dropdown"
                            data-bs-auto-close="outside" :class="moreFilterCount ? 'btn-soft-primary' : 'btn-light'" aria-label="More filters">
                            <Icon :icon="moreFilterCount ? 'ri:filter-3-fill' : 'ri:filter-3-line'" class="fs-4" />
                            <span class="d-none d-lg-inline">More</span>
                            <span v-if="moreFilterCount" class="badge rounded-pill bg-primary">{{ moreFilterCount }}</span>
                            <i class="mdi mdi-chevron-down fs-4"></i>
                        </button>
                        <div class="dropdown-menu dropdown-menu-end p-2" style="min-width: 240px;">
                            <a v-for="f in moreFilters" :key="f.key" href="javascript:void(0);" class="dropdown-item d-flex align-items-center gap-2 rounded"
                                :class="{ active: f.on }" :aria-pressed="f.on" @click="f.toggle()">
                                <Icon :icon="f.on ? f.iconOn : f.icon" class="fs-5 flex-shrink-0" />
                                <span class="flex-grow-1">
                                    <span class="d-block">{{ f.label }}</span>
                                    <small class="d-block text-muted">{{ f.hint }}</small>
                                </span>
                                <i v-if="f.on" class="mdi mdi-check fs-5"></i>
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            <!-- The Showing bar: how many, the filters in use, and two view choices -->
            <SelectionActionsBar
                v-if="selectedIds.length"
                :count="selectedIds.length"
                :actions="selectionActions"
                :busy="bulkBusy"
                @action="onBulkAction"
                @clear="clearSelection"
            >
                <template #right>
                    <span class="text-muted font-size-12 d-none d-md-inline">
                        {{ printableSelected.length }} printable
                    </span>
                </template>
            </SelectionActionsBar>
                        <div v-else class="card-body py-2 border-bottom list-showing-bar">
                <div v-if="loading && !products.length"><SkeletonLoader type="text" :lines="1" height="10px" width="150px" /></div>
                <span v-else class="text-muted">Showing <span class="fw-bold text-black">{{ productCount }}</span> of <span class="fw-bold text-black">{{ total }}</span> products</span>
                <template v-if="chips.length">
                    <span class="text-muted">· Filters in use:</span>
                    <span v-for="c in chips" :key="c.key"
                        class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                        :style="productTagStyle(PRODUCT_TAG_TONES.blue)">
                        <span>{{ c.label }}</span>
                        <a href="javascript:void(0);" class="d-inline-flex align-items-center" :style="{ color: PRODUCT_TAG_TONES.blue.color }" :title="`Remove ${c.label}`" @click="c.clear()"><i class="mdi mdi-close"></i></a>
                    </span>
                </template>
                <span class="flex-grow-1"></span>
                <div class="form-check mb-0">
                    <input id="productsShowStats" v-model="showStats" class="form-check-input" type="checkbox">
                    <label class="form-check-label fw-medium text-dark" for="productsShowStats">Show stats</label>
                </div>
                <div class="form-check mb-0">
                    <input id="productsGroupFamilies" v-model="groupFamilies" class="form-check-input" type="checkbox">
                    <label class="form-check-label fw-medium text-dark" for="productsGroupFamilies">Group sizes by family</label>
                </div>
                <div class="form-check mb-0">
                    <input id="productsExpandPrices" v-model="expandAllPrices" class="form-check-input" type="checkbox">
                    <label class="form-check-label fw-medium text-dark" for="productsExpandPrices">Price list breakdown</label>
                </div>
            </div>

            <!-- A filter the API doesn't do yet: this page's rows are filtered here and the line says so -->
            <div v-if="waitingNote" class="card-body py-2 border-bottom font-size-12 text-muted">
                <i class="mdi mdi-progress-clock me-1"></i>{{ waitingNote }}
            </div>

            <div class="card-body p-0" style="min-height: 55vh;">
                <!-- Empty state -->
                <div v-if="!loading && !rows.length" class="text-center p-5">
                    <img src="@/assets/images/empty-products.svg" alt="" height="140" class="mb-3 opacity-75">
                    <h4 class="fw-bold text-dark mb-2">{{ hasFilters ? 'Nothing matches' : 'No products yet' }}</h4>
                    <p class="text-muted mb-3">{{ hasFilters ? 'Nothing matches your search or filters.' : 'Scan a barcode and we fill in most of the details. You set the price.' }}</p>
                    <router-link v-if="!hasFilters" to="/products/add" class="btn btn-primary"><i class="mdi mdi-barcode-scan me-1"></i>Add your first product</router-link>
                </div>

                <template v-else>
                    <!-- Tablets and up: the table. # = a product's number, or a family's dropdown -->
                    <div class="table-responsive d-none d-md-block">
                        <table class="table verticle-middle table-hover mb-0">
                            <thead class="table-light text-nowrap">
                                <tr>
                                    <th class="product-num">
                                        <div class="d-inline-flex align-items-center gap-2">
                                            <input
                                                type="checkbox"
                                                class="form-check-input mt-0"
                                                aria-label="Select all visible products"
                                                :checked="allVisibleSelected"
                                                :indeterminate="someVisibleSelected"
                                                @change="toggleSelectAll"
                                            >
                                            <span>#</span>
                                        </div>
                                    </th>
                                    <th class="sortable" @click="sort('name')">Product <i v-if="sortBy === 'name'" class="mdi ms-1" :class="sortIcon"></i></th>
                                    <th class="d-none d-xxl-table-cell">Category</th>
                                    <th class="sortable text-end" @click="sort('selling_price')">Price <i v-if="sortBy === 'selling_price'" class="mdi ms-1" :class="sortIcon"></i></th>
                                    <th class="d-none d-xxl-table-cell">Ways to sell</th>
                                    <th class="text-end">In stock</th>
                                    <th class="text-end d-none d-lg-table-cell">Margin</th>
                                    <th class="d-none d-lg-table-cell">Selling</th>
                                    <th class="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody v-if="!(loading && page === 1)">
                                <template v-for="r in rows" :key="r.key">
                                    <!-- A family heading: no number, its dropdown opens the sizes -->
                                    <tr v-if="r.kind === 'family'" class="product-family-row">
                                        <td class="product-num"><GroupToggle :open="!!openFamilies[r.family.id]" :count="r.members.length" label="sizes" @toggle="toggleFamily(r.family.id)" /></td>
                                        <td>
                                            <div class="d-flex gap-2 align-items-center">
                                                <div class="product-photo is-tiny flex-shrink-0"><Icon icon="ri:stack-line" class="text-info fs-5" /></div>
                                                <div class="min-w-0">
                                                    <span class="d-flex align-items-center gap-1 fw-bold text-dark text-truncate" style="max-width: 230px;"><span class="text-truncate">{{ r.family.name }}</span><span class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1 flex-shrink-0" :style="productTagStyle(PRODUCT_TAG_TONES.cyan)"><Icon icon="ri:stack-line" class="font-size-11" /><span>Family</span></span></span>
                                                    <span class="text-muted font-size-12">{{ r.members.length }} {{ r.members.length === 1 ? 'size' : 'sizes' }}<template v-if="r.sizesLine"> · {{ r.sizesLine }}</template></span>
                                                </div>
                                            </div>
                                        </td>
                                        <td class="d-none d-xxl-table-cell text-truncate" style="max-width: 150px;">{{ r.category || '—' }}</td>
                                        <td class="text-end text-nowrap fw-semibold">{{ r.priceText }}</td>
                                        <td class="d-none d-xxl-table-cell"></td>
                                        <td class="text-end text-nowrap">
                                            <span class="fw-semibold">{{ r.stockText }}</span>
                                            <small v-if="r.outCount" class="d-block text-danger">{{ r.outCount }} {{ r.outCount === 1 ? 'size' : 'sizes' }} out</small>
                                        </td>
                                        <td class="d-none d-lg-table-cell"></td>
                                        <td class="d-none d-lg-table-cell"></td>
                                        <td class="text-end text-nowrap" @click.stop>
                                            <button type="button" class="btn btn-sm btn-white border d-inline-flex align-items-center gap-1" title="Show only this family in list" @click="showFamilyInList(r.family)">
                                                <Icon icon="ri:stack-line" class="font-size-13 text-info" />
                                                <span class="d-none d-xl-inline">Filter</span>
                                            </button>
                                        </td>
                                    </tr>
                                    <!-- A product (inside a family when it is a size) -->
                                    <tr v-else-if="r.kind === 'product'" class="staff-row" :class="{ 'product-size-row': r.inFamily }" @click="openProduct(r.p.id)">
                                        <td class="product-num">
                                            <div class="d-inline-flex align-items-center gap-2 flex-nowrap" @click.stop>
                                                <input
                                                    type="checkbox"
                                                    class="form-check-input mt-0"
                                                    :aria-label="`Select ${r.p.name}`"
                                                    :checked="isSelected(r.p.id)"
                                                    @change="toggleSelected(r.p.id)"
                                                >
                                                <span>{{ r.num }}</span>
                                                <GroupToggle v-if="r.breakdown.length" :open="isPriceOpen(r.p.id)" :count="r.breakdown.length" label="price options" @toggle="toggleProductPrices(r.p.id)" />
                                            </div>
                                        </td>
                                        <td>
                                            <div class="d-flex gap-2 align-items-center" :class="{ 'product-size-name': r.inFamily }">
                                                <div class="product-photo is-tiny flex-shrink-0">
                                                    <img v-if="r.p.image_url" :src="r.p.image_url" alt="" loading="lazy" @error="r.p.image_url = null">
                                                    <Icon v-else :icon="r.p.type === 'service' ? 'ri:tools-line' : r.p.type === 'recipe' ? 'ri:goblet-line' : 'ri:box-3-line'" class="text-muted fs-5" />
                                                </div>
                                                <div class="min-w-0">
                                                    <span class="d-flex align-items-center gap-1 fw-bold text-dark" style="max-width: 230px;">
                                                        <span class="text-truncate">{{ r.inFamily ? (sizeLabel(r.p) || r.p.name) : r.p.name }}</span>
                                                        <span v-if="typeBadge(r.p)" class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1 flex-shrink-0" :style="productTagStyle(typeBadge(r.p))">
                                                            <Icon :icon="typeBadge(r.p).icon" class="font-size-11" />
                                                            <span>{{ typeBadge(r.p).label }}</span>
                                                        </span>
                                                    </span>
                                                    <span class="text-muted font-size-12 text-truncate d-block">{{ subLine(r.p) }}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td class="d-none d-xxl-table-cell text-truncate" style="max-width: 150px;">{{ categoryOf(r.p) || '—' }}</td>
                                        <td class="text-end text-nowrap">
                                            <span class="fw-semibold">{{ r.p.is_for_sale === false ? '—' : money(r.p.selling_price) }}</span><small v-if="r.p.is_for_sale !== false && !['service', 'bundle', 'recipe'].includes(r.p.type)" class="text-muted fw-normal"> /{{ unitShort(r.p.unit) }}</small>
                                        </td>
                                        <td class="d-none d-xxl-table-cell">
                                            <div class="d-flex flex-wrap gap-1" :class="{ 'cursor-pointer': r.breakdown.length }" :title="r.breakdown.length ? 'Show price list breakdown' : ''" @click="r.breakdown.length ? ($event.stopPropagation(), toggleProductPrices(r.p.id)) : null">
                                                <span v-for="w in waysOf(r.p)" :key="w.key" class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(w)">
                                                    <Icon :icon="w.icon" class="font-size-12" />
                                                    <span>{{ w.label }}</span>
                                                </span>
                                                <span v-if="r.p.price_ranges?.length" class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(PRODUCT_TAG_TONES.amber)">
                                                    <Icon icon="ri:price-tag-3-line" class="font-size-12" />
                                                    <span>{{ r.p.price_ranges.length }} bulk {{ r.p.price_ranges.length === 1 ? 'tier' : 'tiers' }}</span>
                                                </span>
                                            </div>
                                        </td>
                                        <td class="text-end text-nowrap">
                                            <span v-if="r.p.type === 'service'" class="text-muted">Service</span>
                                            <!-- A recipe holds no stock; it shows how many the ingredients allow (Prompt 22) -->
                                            <span v-else-if="r.p.type === 'recipe' || r.p.type === 'bundle'" :class="r.p.can_make === 0 ? 'text-danger fw-semibold' : 'text-muted'">{{ canMakeText(r.p) }}</span>
                                            <span v-else-if="r.p.total_stock === null" class="text-muted">Not counted</span>
                                            <span v-else :class="stockClass(r.p)">{{ stockText(r.p) }}</span>
                                        </td>
                                        <td class="text-end text-nowrap d-none d-lg-table-cell">
                                            <span v-if="marginOf(r.p) === 'none'" class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(PRODUCT_TAG_TONES.amber)" title="Add a buying price to see the profit">
                                                <Icon icon="ri:question-line" class="font-size-12" />
                                                <span>No cost</span>
                                            </span>
                                            <span v-else>{{ marginOf(r.p) }}</span>
                                        </td>
                                        <td class="d-none d-lg-table-cell">
                                            <span class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(sellingBadge(r.p))">
                                                <Icon :icon="sellingBadge(r.p).icon" class="font-size-13" />
                                                <span>{{ sellingBadge(r.p).label }}</span>
                                            </span>
                                        </td>
                                        <td class="text-end text-nowrap" @click.stop>
                                            <ProductActionsDropdown :product="r.p" :can-manage="canManageProducts" variant="table" @action="onRowAction" />
                                        </td>
                                    </tr>
                                    <!-- Expanded pack / wholesale price breakdown sub-row (Option 1) -->
                                    <tr v-else class="staff-row product-price-row" @click="openProduct(r.p.id)">
                                        <td class="product-num text-end pe-3 text-muted">↳</td>
                                        <td>
                                            <div class="d-flex gap-2 align-items-center" :style="{ paddingLeft: r.inFamily ? '36px' : '18px' }">
                                                <span class="price-row-ic flex-shrink-0" :style="{ backgroundColor: r.b.badge.bg, color: r.b.badge.color, borderColor: r.b.badge.border }">
                                                    <Icon :icon="r.b.badge.icon" />
                                                </span>
                                                <div class="min-w-0">
                                                    <div class="d-flex align-items-center flex-wrap gap-1">
                                                        <span class="fw-semibold text-dark font-size-13">{{ r.b.name }}</span>
                                                        <span class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(r.b.badge)"><Icon :icon="r.b.badge.icon" class="font-size-11" /><span>{{ r.b.badge.label }}</span></span>
                                                    </div>
                                                    <div class="text-muted font-size-11 text-truncate">
                                                        {{ [r.b.unitsText, r.b.sizeText, r.b.barcode ? `Barcode ${r.b.barcode}` : ''].filter(Boolean).join(' · ') || '—' }}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td class="d-none d-xxl-table-cell text-muted font-size-12">{{ r.b.isTier ? 'Bulk tier' : 'Pack price' }}</td>
                                        <td class="text-end text-nowrap">
                                            <template v-if="r.b.kind === 'buy'">
                                                <span class="text-muted font-size-12">Buy {{ money(r.b.cost ?? r.b.selling_price) }}</span>
                                            </template>
                                            <template v-else>
                                                <span class="fw-semibold text-dark">{{ money(r.b.selling_price) }}</span>
                                                <small class="text-muted fw-normal"> /{{ r.b.isTier ? r.b.baseUnit : r.b.name }}</small>
                                                <div v-if="r.b.unitEquiv !== null || r.b.savingsPct" class="font-size-11 text-muted">
                                                    <span v-if="r.b.unitEquiv !== null">{{ money(r.b.unitEquiv) }}/{{ r.b.baseUnit }}</span>
                                                    <span v-if="r.b.savingsPct" class="text-success fw-medium ms-1">Save {{ r.b.savingsPct }}%</span>
                                                </div>
                                            </template>
                                        </td>
                                        <td class="d-none d-xxl-table-cell">
                                            <div class="d-flex flex-wrap gap-1 align-items-center">
                                                <span v-if="r.b.barcode" class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(PRODUCT_TAG_TONES.slate)">
                                                    <Icon icon="ri:barcode-line" class="font-size-12" /><span>{{ r.b.barcode }}</span>
                                                </span>
                                                <span v-for="tn in r.b.tierNotes" :key="tn" class="badge font-size-10 fw-semibold px-2 py-0 rounded-1" :style="productTagStyle(PRODUCT_TAG_TONES.amber)">{{ tn }}</span>
                                                <span v-if="!r.b.barcode && !r.b.tierNotes.length" class="text-muted font-size-11">{{ r.b.unitsText || '—' }}</span>
                                            </div>
                                        </td>
                                        <td class="text-end text-nowrap font-size-12">
                                            <template v-if="r.b.packStock !== null">
                                                <span :class="r.b.packStock.full === 0 ? 'text-muted' : 'fw-medium text-dark'">{{ qty(r.b.packStock.full) }} {{ r.b.name }}</span>
                                                <small v-if="r.b.packStock.rem > 0" class="d-block text-muted font-size-11">+{{ qty(r.b.packStock.rem) }} {{ r.b.baseUnit }}</small>
                                            </template>
                                            <span v-else class="text-muted">—</span>
                                        </td>
                                        <td class="text-end text-nowrap d-none d-lg-table-cell font-size-12">
                                            <template v-if="r.b.kind === 'buy'">
                                                <span class="text-muted">—</span>
                                            </template>
                                            <template v-else-if="r.b.marginPct !== null">
                                                <span :class="r.b.marginPct < 0 ? 'text-danger fw-semibold' : r.b.marginPct < 15 ? 'text-warning fw-semibold' : ''">{{ r.b.marginPct }}%</span>
                                                <small v-if="r.b.cost !== null" class="d-block text-muted font-size-11">Cost {{ money(r.b.cost) }}</small>
                                            </template>
                                            <span v-else class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(PRODUCT_TAG_TONES.amber)"><Icon icon="ri:question-line" class="font-size-11" /><span>No cost</span></span>
                                        </td>
                                        <td class="d-none d-lg-table-cell">
                                            <span class="badge font-size-10 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(r.b.statusBadge)">
                                                <Icon :icon="r.b.statusBadge.icon" class="font-size-12" />
                                                <span>{{ r.b.statusBadge.label }}</span>
                                            </span>
                                        </td>
                                        <td class="text-end text-nowrap" @click.stop>
                                            <button v-if="r.b.kind === 'pack' && r.p.is_for_sale !== false && r.p.type !== 'service'" type="button" class="btn btn-sm btn-white border d-inline-flex align-items-center gap-1" :title="`Print price label for ${r.b.name}`" @click="actionModalsRef?.openLabelModal(r.p, r.b)">
                                                <Icon icon="ri:barcode-box-line" class="font-size-13" />
                                                <span class="d-none d-xl-inline">Label</span>
                                            </button>
                                        </td>
                                    </tr>
                                </template>
                            </tbody>
                            <tbody v-if="loading">
                                <tr v-for="n in (page === 1 ? 6 : 2)" :key="`sk-${n}`">
                                    <td><SkeletonLoader type="text" :lines="1" height="10px" width="20px" /></td>
                                    <td><div class="d-flex align-items-center gap-2"><SkeletonLoader width="36px" height="36px" /><SkeletonLoader type="text" :lines="1" height="10px" width="140px" /></div></td>
                                    <td v-for="c in 7" :key="c"><SkeletonLoader type="text" :lines="1" height="10px" width="60px" /></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- Phones: cards (a family is one card; its dropdown shows the sizes under it) -->
                    <div class="d-md-none">
                        <template v-if="loading && page === 1">
                            <div v-for="n in 4" :key="`skc-${n}`" class="p-3 border-bottom"><SkeletonLoader type="text" :lines="2" height="12px" /></div>
                        </template>
                        <template v-for="r in rows" :key="`c-${r.key}`">
                            <div v-if="r.kind === 'family'" class="staff-card bg-light">
                                <GroupToggle :open="!!openFamilies[r.family.id]" :count="r.members.length" label="sizes" @toggle="toggleFamily(r.family.id)" />
                                <div class="flex-grow-1 min-w-0">
                                    <div class="d-flex align-items-center gap-2">
                                        <span class="fw-bold text-dark text-truncate">{{ r.family.name }}</span>
                                        <span class="fw-semibold ms-auto flex-shrink-0">{{ r.priceText }}</span>
                                    </div>
                                    <small class="d-block text-muted">{{ r.members.length }} sizes · {{ r.stockText }}<span v-if="r.outCount" class="text-danger"> · {{ r.outCount }} out</span></small>
                                </div>
                            </div>
                            <div v-else-if="r.kind === 'product'" class="staff-card" :class="{ 'ps-4': r.inFamily }" @click="openProduct(r.p.id)">
                                <div class="d-flex flex-column align-items-center gap-1 flex-shrink-0" style="min-width: 26px;">
                                    <span class="text-muted font-size-12">{{ r.num }}</span>
                                    <input
                                        type="checkbox"
                                        class="form-check-input mt-0"
                                        :aria-label="`Select ${r.p.name}`"
                                        :checked="isSelected(r.p.id)"
                                        @click.stop
                                        @change="toggleSelected(r.p.id)"
                                    >
                                    <GroupToggle v-if="r.breakdown.length" :open="isPriceOpen(r.p.id)" :count="r.breakdown.length" label="price options" @toggle="toggleProductPrices(r.p.id)" />
                                </div>
                                <div class="product-photo is-small flex-shrink-0">
                                    <img v-if="r.p.image_url" :src="r.p.image_url" alt="" loading="lazy" @error="r.p.image_url = null">
                                    <Icon v-else icon="ri:box-3-line" class="text-muted fs-4" />
                                </div>
                                <div class="flex-grow-1 min-w-0">
                                    <div class="d-flex align-items-center gap-2">
                                        <span class="fw-bold text-dark text-truncate">{{ r.inFamily ? (sizeLabel(r.p) || r.p.name) : r.p.name }}</span>
                                        <span class="fw-semibold ms-auto flex-shrink-0">{{ r.p.is_for_sale === false ? '—' : money(r.p.selling_price) }}</span>
                                    </div>
                                    <small class="d-block text-muted text-truncate">{{ categoryOf(r.p) || 'No category' }}<template v-if="waysOf(r.p).length"> · {{ waysOf(r.p).map((w) => w.label).join(', ') }}</template></small>
                                    <small class="d-block">
                                        <span v-if="!r.p.is_active" class="text-secondary">Stopped · </span>
                                        <span v-if="r.p.type === 'service'" class="text-muted">Service</span>
                                        <span v-else-if="r.p.type === 'recipe' || r.p.type === 'bundle'" :class="r.p.can_make === 0 ? 'text-danger fw-semibold' : 'text-muted'">{{ canMakeText(r.p) }}</span>
                                        <span v-else-if="r.p.total_stock === null" class="text-muted">Stock not counted</span>
                                        <span v-else :class="stockClass(r.p)">{{ stockText(r.p) }} in stock</span>
                                    </small>
                                </div>
                                <ProductActionsDropdown :product="r.p" :can-manage="canManageProducts" variant="mobile" @action="onRowAction" />
                            </div>
                            <div v-else class="staff-card product-price-card" :class="r.inFamily ? 'ps-5' : 'ps-4'" @click="openProduct(r.p.id)">
                                <span class="price-row-ic flex-shrink-0" :style="{ backgroundColor: r.b.badge.bg, color: r.b.badge.color, borderColor: r.b.badge.border }">
                                    <Icon :icon="r.b.badge.icon" />
                                </span>
                                <div class="flex-grow-1 min-w-0">
                                    <div class="d-flex align-items-center gap-2">
                                        <span class="fw-semibold text-dark text-truncate">{{ r.b.name }}</span>
                                        <span class="badge font-size-10 fw-semibold px-1 py-0 rounded-1" :style="productTagStyle(r.b.badge)">{{ r.b.badge.label }}</span>
                                        <span class="fw-semibold ms-auto flex-shrink-0">{{ r.b.kind === 'buy' ? money(r.b.cost ?? r.b.selling_price) : money(r.b.selling_price) }}</span>
                                    </div>
                                    <small class="d-block text-muted text-truncate">
                                        {{ [r.b.unitsText, r.b.unitEquiv !== null ? `${money(r.b.unitEquiv)}/${r.b.baseUnit}` : '', r.b.packStock !== null ? `${qty(r.b.packStock.full)} ${r.b.name}` : '', r.b.barcode || ''].filter(Boolean).join(' · ') }}
                                    </small>
                                </div>
                            </div>
                        </template>
                    </div>

                    <div class="p-3 text-center">
                        <button v-if="hasMore" class="btn btn-primary" :disabled="loading" @click="loadMore">Load more</button>
                        <p v-else-if="products.length" class="text-muted mb-0 small"><i class="bx bx-check-circle text-success me-1"></i>Showing all {{ total }} {{ total === 1 ? 'product' : 'products' }} · prices include VAT</p>
                    </div>
                </template>
            </div>
        </div>
    </div>

    <!-- One product: details, packs, stock per branch, latest movements -->
    <div class="modal fade" id="productDetailModal" tabindex="-1" aria-hidden="true" ref="detailModalEl">
        <div class="modal-dialog modal-lg modal-dialog-scrollable modal-fullscreen-sm-down">
            <div class="modal-content">
                <div class="modal-header border-0 pb-0">
                    <h5 class="modal-title">Product</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body">
                    <SkeletonLoader v-if="detailLoading && !detail" type="text" :lines="6" height="12px" />
                    <template v-else-if="detail">
                        <!-- Identity -->
                        <div class="d-flex gap-3 align-items-start mb-3">
                            <label class="product-photo flex-shrink-0 cursor-pointer mb-0" title="Change the photo" for="detailPhoto">
                                <img v-if="detail.image_url" :src="detail.image_url" alt="" @error="detail.image_url = null">
                                <i v-else class="mdi mdi-camera-plus-outline"></i>
                                <span v-if="photoSaving" class="product-photo-busy"><span class="spinner-border spinner-border-sm"></span></span>
                            </label>
                            <input id="detailPhoto" type="file" accept="image/*" class="d-none" @change="changePhoto">
                            <div class="min-w-0 flex-grow-1">
                                <h4 class="mb-1 text-dark">{{ detail.name }}</h4>
                                <p class="text-muted mb-2">{{ [detail.brand, sizeLabel(detail), categoryOf(detail)].filter(Boolean).join(' · ') || 'No category' }}</p>
                                <div class="d-flex flex-wrap gap-2">
                                    <span class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(sellingBadge(detail))"><Icon :icon="sellingBadge(detail).icon" class="font-size-13" /><span>{{ sellingBadge(detail).label }}</span></span>
                                    <span class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(PRODUCT_TAG_TONES.slate)"><Icon icon="ri:database-2-line" class="font-size-12" /><span>{{ SOURCE_META[detail.lookup_source]?.label || 'Typed in' }}</span></span>
                                    <span v-if="detail.low_stock" class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(PRODUCT_TAG_TONES.amber)"><Icon icon="ri:alert-line" class="font-size-12" /><span>Low stock</span></span>
                                </div>
                            </div>
                        </div>

                        <!-- Details / History tabs (29 Nov 2026) -->
                        <ul class="nav nav-tabs nav-tabs-custom detail-tabs mb-3">
                            <li class="nav-item"><a href="javascript:void(0);" class="nav-link" :class="{ active: detailTab === 'details' }" @click="detailTab = 'details'">Details</a></li>
                            <li class="nav-item"><a href="javascript:void(0);" class="nav-link" :class="{ active: detailTab === 'history' }" @click="detailTab = 'history'"><i class="mdi mdi-history me-1"></i>History</a></li>
                        </ul>

                        <div v-show="detailTab === 'details'">
                        <div class="row g-3">
                            <div class="col-md-6">
                                <div class="bg-light rounded p-3 h-100">
                                    <h6 class="mb-2">Price</h6>
                                    <div v-if="detail.is_for_sale !== false" class="detail-line"><span>Selling</span><span>{{ money(detail.selling_price) }} a {{ detail.type === 'bundle' ? 'bundle' : detail.type === 'recipe' ? 'serving' : unitShort(detail.unit) }}</span></div>
                                    <div class="detail-line"><span>{{ isMadeDetail ? 'Cost' : 'Buying' }}</span><span>{{ detail.cost_price != null ? money(detail.cost_price) : '—' }}<small v-if="isMadeDetail" class="text-muted"> · from its {{ detail.type === 'bundle' ? 'items' : 'ingredients' }}</small></span></div>
                                    <div class="detail-line"><span>VAT</span><span>{{ VAT_TYPES.find((v) => v.key === detail.vat_type)?.label || detail.vat_type }}</span></div>
                                    <div class="detail-line"><span>Barcode</span><span>{{ detail.barcode || '—' }}</span></div>
                                    <div v-if="detail.sku" class="detail-line"><span>SKU</span><span>{{ detail.sku }}</span></div>
                                    <!-- Family (28 Nov 2026): the families table, managed on the Family Map tab -->
                                    <div class="detail-line align-items-center gap-2 pt-2 mt-1 border-top">
                                        <span>Family</span>
                                        <span v-if="detail.family" class="d-flex align-items-center gap-2">
                                            <span class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(PRODUCT_TAG_TONES.cyan)"><Icon icon="ri:stack-line" class="font-size-12" /><span>{{ detail.family.name }}</span></span>
                                            <a href="javascript:void(0);" class="font-size-12" @click="openFamilyMap()">See the family</a>
                                        </span>
                                        <span v-else class="text-muted">Not in a family</span>
                                    </div>
                                </div>
                            </div>
                            <!-- Bundle or recipe (29 Nov 2026): what it's made of and how many can be made, instead of its own stock -->
                            <div v-if="isMadeDetail" class="col-md-6">
                                <div class="bg-light rounded p-3 h-100">
                                    <h6 class="mb-2">{{ detail.type === 'bundle' ? 'In this bundle' : 'Ingredients' }}</h6>
                                    <div v-for="c in detail.components || []" :key="c.id" class="detail-line">
                                        <span class="text-truncate">{{ componentAmount(c) }} {{ c.name }}</span>
                                        <span>{{ c.line_cost != null ? money(c.line_cost) : '—' }}</span>
                                    </div>
                                    <p v-if="!(detail.components || []).length" class="text-muted small mb-0">Nothing listed yet.</p>
                                    <div v-for="a in madeAvailability" :key="a.branch_id" class="detail-line pt-2 mt-1 border-top">
                                        <span>{{ detail.type === 'bundle' ? 'Can put together' : 'Can make' }} · {{ a.branch }}</span>
                                        <span :class="a.count === 0 ? 'text-danger fw-semibold' : 'fw-semibold'">{{ a.count }}</span>
                                    </div>
                                </div>
                            </div>
                            <div v-else class="col-md-6">
                                <div class="bg-light rounded p-3 h-100">
                                    <h6 class="mb-2">Stock</h6>
                                    <div v-for="s in detail.stock" :key="s.branch_id" class="detail-line">
                                        <span>{{ s.branch }}<small v-if="s.is_main" class="text-muted"> (main)</small></span>
                                        <span>{{ s.quantity === null ? 'Not counted' : `${qty(s.quantity)} ${unitShort(detail.unit)}` }}<small v-if="s.reorder_point !== null" class="text-muted"> · reorder at {{ qty(s.reorder_point) }}</small></span>
                                    </div>
                                </div>
                            </div>
                            <div v-if="detail.packs?.length" class="col-12">
                                <div class="bg-light rounded p-3">
                                    <h6 class="mb-2">Packs</h6>
                                    <div v-for="k in detail.packs" :key="k.id" class="detail-line">
                                        <span>{{ k.name }} of {{ qty(k.units) }}<small v-if="k.barcode" class="text-muted"> · {{ k.barcode }}</small></span>
                                        <span>{{ money(k.selling_price) }}</span>
                                    </div>
                                </div>
                            </div>
                            <div class="col-12">
                                <div class="rounded border p-3" style="background-color: #f8fafc;">
                                    <div class="d-flex align-items-center justify-content-between gap-2 flex-wrap mb-2">
                                        <h6 class="mb-0 fw-bold font-size-13">Counter Discount Policy</h6>
                                        <div class="form-check form-switch mb-0">
                                            <input id="detailAllowDiscount" v-model="discountForm.allow_discount" class="form-check-input" type="checkbox">
                                            <label class="form-check-label font-size-12 fw-medium" for="detailAllowDiscount">
                                                {{ discountForm.allow_discount ? 'Discounts Allowed' : 'Discounts Disabled' }}
                                            </label>
                                        </div>
                                    </div>
                                    <div v-if="discountForm.allow_discount" class="row g-2 align-items-end">
                                        <div class="col-sm-7">
                                            <label class="form-label font-size-11 text-muted fw-semibold mb-1">Max discount without manager OTP approval</label>
                                            <div class="input-group input-group-sm">
                                                <!-- KSh first, like Add product (29 Nov 2026) -->
                                                <button
                                                    type="button"
                                                    class="btn"
                                                    :class="discountForm.max_discount_without_approval_type === 'fixed' ? 'btn-primary' : 'btn-white border'"
                                                    @click="discountForm.max_discount_without_approval_type = 'fixed'"
                                                >KSh</button>
                                                <button
                                                    type="button"
                                                    class="btn"
                                                    :class="discountForm.max_discount_without_approval_type === 'percent' ? 'btn-primary' : 'btn-white border'"
                                                    @click="discountForm.max_discount_without_approval_type = 'percent'"
                                                >%</button>
                                                <input
                                                    v-model="discountForm.max_discount_without_approval_value"
                                                    type="number"
                                                    min="0"
                                                    :max="discountForm.max_discount_without_approval_type === 'percent' ? 100 : undefined"
                                                    step="any"
                                                    class="form-control"
                                                    placeholder="0 (always require OTP)"
                                                >
                                            </div>
                                        </div>
                                        <div class="col-sm-5 text-sm-end">
                                            <button type="button" class="btn btn-sm btn-primary fw-semibold" :disabled="savingDiscountPolicy" @click="saveDiscountPolicy">
                                                <span v-if="savingDiscountPolicy" class="spinner-border spinner-border-sm me-1"></span>
                                                Save Discount Policy
                                            </button>
                                        </div>
                                    </div>
                                    <div v-else class="d-flex align-items-center justify-content-between gap-2 mt-1">
                                        <small class="text-muted">Cashiers will not be able to apply discounts to this item.</small>
                                        <button type="button" class="btn btn-sm btn-primary fw-semibold" :disabled="savingDiscountPolicy" @click="saveDiscountPolicy">
                                            <span v-if="savingDiscountPolicy" class="spinner-border spinner-border-sm me-1"></span>
                                            Save Policy
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div class="col-12">
                                <h6 class="mb-2">Recent stock changes</h6>
                                <p v-if="!detail.movements?.length" class="text-muted small mb-0">No stock changes yet.</p>
                                <div v-for="m in detail.movements" :key="m.id" class="activity-person py-2 border-bottom">
                                    <div class="d-flex justify-content-between gap-2">
                                        <span><span :class="m.quantity < 0 ? 'text-danger' : 'text-success'">{{ m.quantity > 0 ? '+' : '' }}{{ qty(m.quantity) }}</span> {{ m.type_label }}<small v-if="m.notes" class="text-muted"> · {{ m.notes }}</small></span>
                                        <small class="text-muted text-nowrap" :title="formatDateTime(m.at)">{{ smartDate(m.at) }}</small>
                                    </div>
                                    <small class="text-muted">{{ [m.branch, m.by && `by ${m.by}`, m.balance_after !== null && `left ${qty(m.balance_after)}`].filter(Boolean).join(' · ') }}</small>
                                </div>
                            </div>
                        </div>
                        <p class="text-muted small mt-3 mb-0">Added {{ detail.created_at ? formatDateTime(detail.created_at) : '' }}<template v-if="detail.created_by_person"> by {{ detail.created_by_person }}</template>.</p>
                        </div>

                        <!-- History: price changes, stock, edits, blocked attempts (29 Nov 2026) -->
                        <div v-show="detailTab === 'history'">
                            <HistoryTimeline :product-id="String(detail.id)" :movements="detail.movements || []" :active="detailTab === 'history'" />
                        </div>
                    </template>
                </div>
                <div v-if="detail" class="modal-footer">
                    <button type="button" class="btn me-auto" :class="detail.is_active ? 'btn-outline-danger' : 'btn-outline-success'" :disabled="toggling" @click="toggleSelling">
                        <span v-if="toggling" class="spinner-border spinner-border-sm me-1"></span>{{ detail.is_active ? 'Stop selling' : 'Start selling again' }}
                    </button>
                    <button type="button" class="btn btn-light" data-bs-dismiss="modal">Close</button>
                </div>
            </div>
        </div>
    </div>

    <!-- Create menu → Category / Packaging size -->
    <QuickCreateModal ref="quickCreateRef" @created="onQuickCreated" />

    <!-- Row action modals: Deactivate / Reactivate / Delete / Shelf Price Labels -->
    <ProductActionModals ref="actionModalsRef" @updated="onActionUpdated" @deleted="onActionDeleted" @toast="onChildToast" />

    <!-- Bulk Barcode & Shelf Label Printing Modal (3 Dec 2026) -->
    <BulkLabelsModal ref="bulkLabelsRef" :categories="categories" :loaded-products="products" @toast="onChildToast" />

    <!-- Export Price List / Customer Menu / Advert Poster (1 Dec 2026) -->
    <ProductsExportModal
        :open="showExportModal"
        :categories="categories"
        :initial-filters="{ q: searchQuery, categoryId: categoryFilter, stock: stockFilter, tab, totsOnly }"
        @close="showExportModal = false"
        @exported="onCatalogueExported"
    />

    <ImageToast :status="toastStatus" :title="toastTitle" :message="toastMessage" :image="toastImage"
        :imageHeight="70" @hide="toastStatus = null" />
</template>

<script setup>
// ---------------------------------------------------------------
// Products.List — the business's own products and prices (owner, manager).
// Built like Staff.List: toolbar, "Showing X of Y", a table on tablets and
// cards on phones, Load more.
//
// 28 Nov 2026, the products rework (design board "Products & Prices: list"):
//   - Stats cards (the board's / Open Tabs & Bills' card, responsive): which ones show is picked in
//     "Customize cards"; "Show stats" hides them all. Both kept on this device
//     (localStorage products.hiddenCards / products.showStats). Clicking Low
//     stock, Out of stock or Sold as tots filters the list.
//   - Page tabs under the cards, like Open Tabs & Bills: All items, Products,
//     Services, Bundles, Supplies, Stopped and Family Map (Family.Map.vue).
//   - The Showing bar carries "Show stats" and "Group sizes by family".
//   - # column: products are numbered 1, 2, 3 in list order (a closed family's
//     sizes keep their numbers); a family heading shows a dropdown (GroupToggle)
//     with its number of sizes instead.
//   - Ways to sell, stock in words (stock_display), margin or "No cost".
//
// Prompt 21 (QA PL, live 29 Nov 2026):
//   - GET /products/summary: every card's number, the tab counts and the change
//     against 30 days ago (previous; null until the daily snapshot has 30 days,
//     so the cards show "— vs 30 days ago" until then). If it ever fails, the
//     cards fall back to list totals or say "Waiting for the API".
//   - GET /products: type, sold_as=tots, no_cost=1 and expiring=30. The No
//     buying price and Expiring soon cards filter the list with them. If a
//     filter were ignored, this page filters the loaded rows and says so.
//   - Grouping across pages: families are grouped from the rows loaded so far.
//
// API: GET /tenant/products (q, is_active, is_for_sale, tenant_category_id,
// family_id, stock low|out, sort_by, sort_order, page; meta.counts),
// GET /tenant/products/{id} (the modal), PATCH /tenant/products/{id}
// (stop / start selling, discount policy), POST /tenant/products/{id}/image,
// GET /tenant/categories, GET /tenant/product-families (count).
// ?open={id} opens a product straight away (lookup's "View product", Add & view).
// ---------------------------------------------------------------
import { Icon } from '@iconify/vue'
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// API
import ProductsAPI from '@/api/products'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import ImageToast from '@/components/ImageToast.vue'
import GroupToggle from '@/components/Data-tools/Group.Toggle.vue'
import SelectionActionsBar from '@/components/Data-tools/Selection.Actions.bar.vue'
import FamilyMap from './components/Family.Map.vue'
import QuickCreateModal from './components/QuickCreate.modal.vue'
import HistoryTimeline from './components/History.Timeline.vue'
import ProductLogs from './components/Product.Logs.vue'
import ProductsExportModal from './components/ProductsExportModal.vue'
import ProductActionsDropdown from './components/ProductActionsDropdown.vue'
import ProductActionModals from './components/ProductActionModals.vue'
import BulkLabelsModal from './components/BulkLabelsModal.vue'

// Utils
import { formatDateTime, smartDate } from '@/utils/dates'
import { VAT_TYPES, SOURCE_META, unitShort, money, PRODUCT_TAG_TONES, productTagStyle, buildPriceBreakdown } from './helpers/productMeta'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const canManageProducts = computed(() => {
    const r = String(authStore.role || authStore.membership?.role || '').toLowerCase()
    if (r === 'owner') return true
    if (typeof authStore.membership?.can_manage_products === 'boolean') return authStore.membership.can_manage_products
    return r === 'manager'
})
const actionModalsRef = ref(null)
const bulkLabelsRef = ref(null)
const selectedIds = ref([])
const bulkBusy = ref(false)

// Data
const products = ref([])
const counts = ref(null)
const loading = ref(false)
const categories = ref([])
const familyMapRef = ref(null)

// Paging
const page = ref(1)
const lastPage = ref(1)
const total = ref(0)
const hasMore = computed(() => page.value < lastPage.value)

// Filters and sort
const tab = ref('all')            // all | product | service | bundle | supply | stopped | map
const searchQuery = ref('')
const stockFilter = ref('')       // '' | 'low' | 'out'
const categoryFilter = ref(null)
const familyFilter = ref(null)    // { id, name } from the Family Map's "Show in list"
const totsOnly = ref(false)
const noCostOnly = ref(false)     // No buying price card (no_cost=1)
const expiringOnly = ref(false)   // Expiring soon card (expiring=30)
const sortBy = ref('name')
const sortOrder = ref('asc')
const sortIcon = computed(() => (sortOrder.value === 'asc' ? 'mdi-arrow-up' : 'mdi-arrow-down'))
const hasFilters = computed(() => !!(searchQuery.value.trim() || stockFilter.value || categoryFilter.value || familyFilter.value || totsOnly.value || noCostOnly.value || expiringOnly.value || !['all', 'map'].includes(tab.value)))

// View choices kept on this device
const readStore = (key, fallback) => { try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v) } catch { return fallback } }
const writeStore = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private mode */ } }
const showStats = ref(readStore('products.showStats', true))
const groupFamilies = ref(readStore('products.groupFamilies', true))
const expandAllPrices = ref(readStore('products.expandAllPrices', false))
const hiddenCards = ref(readStore('products.hiddenCards', ['expiring', 'families', 'tots']))
const openFamilies = ref({})
const openPriceRows = ref({})
watch(showStats, (v) => writeStore('products.showStats', v))
watch(groupFamilies, (v) => writeStore('products.groupFamilies', v))
watch(expandAllPrices, (v) => { writeStore('products.expandAllPrices', v); openPriceRows.value = {} })

// The modal
const detailModalEl = ref(null)
const detail = ref(null)
const detailLoading = ref(false)
const detailTab = ref('details')   // 'details' | 'history' (29 Nov 2026)
const toggling = ref(false)
const photoSaving = ref(false)

// Export Price List & Menu Modal (1 Dec 2026)
const showExportModal = ref(false)
function onCatalogueExported({ format, count }) {
    showToast('Export Ready', `${count} item${count === 1 ? '' : 's'} prepared for ${String(format || 'export').toUpperCase()}.`)
}

// Toast
const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')
const toastImage = ref(null)

// ---- Small formatters ----
const qty = (n) => Number(n).toLocaleString('en-KE', { maximumFractionDigits: 3 })
const isMissing = (e) => [404, 405].includes(e?.response?.status)
const stockClass = (p) => (p.total_stock <= 0 ? 'text-danger fw-semibold' : p.low_stock ? 'text-warning fw-semibold' : '')
const stockText = (p) => p.stock_display || `${qty(p.total_stock)} ${unitShort(p.unit)}`
const categoryOf = (p) => p.tenant_category?.name || p.category?.name || ''
const sizeLabel = (p) => p.size_label || (p.size_value ? `${qty(p.size_value)} ${p.size_unit || ''}`.trim() : '')
const subLine = (p) => [p.brand, sizeLabel(p), p.barcode].filter(Boolean).join(' · ') || (p.type === 'service' && p.service_duration_min ? `${p.service_duration_min} min` : '—')
// A tot: a measure poured from a bottle (packaging size or pack named "Tot", or a small ml measure)
const isTot = (k) => /^tot/i.test(k.name || '') || /^tot/i.test(k.packaging_size?.name || '') || (Number(k.units) > 0 && Number(k.units) <= 60 && !k.is_display && !k.is_measured && /ml/i.test(k.name || ''))
const soldAsTots = (p) => (p.packs || []).some(isTot)
function waysOf(p) {
    if (p.type === 'service') {
        return [
            p.needs_provider && { key: 'provider', label: 'Done by', icon: 'ri:user-star-line', ...PRODUCT_TAG_TONES.blue },
            p.pays_commission && { key: 'commission', label: 'Commission', icon: 'ri:percent-line', ...PRODUCT_TAG_TONES.purple },
        ].filter(Boolean)
    }
    return (p.packs || []).map((k, idx) => {
        const label = k.is_measured ? 'Any amount' : /\d/.test(k.name || '') ? k.name : `${k.name} ${qty(k.units)}`
        if (k.is_measured) return { key: k.id ?? idx, label, icon: 'ri:scales-3-line', ...PRODUCT_TAG_TONES.cyan }
        if (isTot(k)) return { key: k.id ?? idx, label, icon: 'ri:goblet-line', ...PRODUCT_TAG_TONES.purple }
        if (k.kind === 'buy') return { key: k.id ?? idx, label, icon: 'ri:shopping-cart-line', ...PRODUCT_TAG_TONES.slate }
        return { key: k.id ?? idx, label, icon: 'ri:box-3-line', ...PRODUCT_TAG_TONES.blue }
    })
}
function marginOf(p) {
    if (p.type === 'service' || p.is_for_sale === false || !('cost_price' in p)) return ''
    if (p.cost_price === null || p.cost_price === undefined) return 'none'
    const s = Number(p.selling_price)
    return s > 0 ? `${Math.round(((s - Number(p.cost_price)) / s) * 1000) / 10}%` : ''
}
// ---- Product window for a bundle or recipe (29 Nov 2026) ----
const isMadeDetail = computed(() => ['bundle', 'recipe'].includes(detail.value?.type))
// "2 ×" for whole items, "1 Crate of" for a way of selling, "50 ml" for a measured ingredient
function componentAmount(c) {
    if (!c.product_id && c.name) return ''                       // a recipe's not-counted line (ice)
    if (c.pack_name) return `${qty(c.quantity)} ${c.pack_name} of`
    return ['piece', 'pc', null, undefined].includes(c.unit) ? `${qty(c.quantity)} ×` : `${qty(c.quantity)} ${unitShort(c.unit)}`
}
// Bundles: bundle_availability.by_branch (Prompt 10). Recipes: can_make per branch (Prompt 22)
const madeAvailability = computed(() => {
    const d = detail.value
    if (!d) return []
    if (d.bundle_availability?.by_branch) return d.bundle_availability.by_branch.map((b) => ({ branch_id: b.branch_id, branch: b.branch, count: b.available }))
    if (Array.isArray(d.can_make)) return d.can_make.map((b) => ({ branch_id: b.branch_id, branch: b.branch || b.branch_name || 'Branch', count: b.can_make }))
    return []
})
// Recipes and bundles hold no stock: "Can make 12" once the list sends can_make (Prompt 22);
// until then "Made to order" (recipe) or "From its items" (bundle)
function canMakeText(p) {
    if (p.can_make === undefined || p.can_make === null) return p.type === 'bundle' ? 'From its items' : 'Made to order'
    if (p.can_make === 0) return p.type === 'bundle' ? 'Can\'t put together now' : 'Can\'t make now'
    return `${p.type === 'bundle' ? 'Can put together' : 'Can make'} ${p.can_make}`
}
function typeBadge(p) {
    if (p.is_for_sale === false) return { label: 'Not for sale', icon: 'ri:tools-line', ...PRODUCT_TAG_TONES.amber }
    if (p.type === 'service') return { label: 'Service', icon: 'ri:scissors-cut-line', ...PRODUCT_TAG_TONES.blue }
    if (p.type === 'bundle') return { label: 'Bundle', icon: 'ri:gift-line', ...PRODUCT_TAG_TONES.purple }
    if (p.type === 'recipe') return { label: 'Recipe', icon: 'ri:flask-line', ...PRODUCT_TAG_TONES.amber }
    return null
}
function sellingBadge(p) {
    if (p.is_for_sale === false) return { label: 'Not for sale', icon: 'ri:tools-line', ...PRODUCT_TAG_TONES.amber }
    return p.is_active
        ? { label: 'Selling', icon: 'ri:checkbox-circle-line', ...PRODUCT_TAG_TONES.emerald }
        : { label: 'Stopped', icon: 'ri:pause-circle-line', ...PRODUCT_TAG_TONES.slate }
}

// ---- Counts behind the cards and the tabs ----
// summary: GET /products/summary (Prompt 21); until then the totals the list already gives
const summary = ref(null)
const summaryWaiting = ref(false)
const extra = ref({ low: null, out: null, supplies: null, families: null })
const countsLoading = ref(false)

async function loadCounts() {
    countsLoading.value = true
    const one = (params) => ProductsAPI.list({ per_page: 1, ...params }).then(({ data }) => data.meta?.total ?? null).catch(() => null)
    const [sum, low, out, supplies, families] = await Promise.all([
        ProductsAPI.summary().then(({ data }) => data.data).catch((e) => { if (!isMissing(e)) console.error('Error fetching the summary:', e); return null }),
        one({ stock: 'low' }),
        one({ stock: 'out' }),
        one({ is_for_sale: 0 }),
        ProductsAPI.families({ per_page: 1 }).then(({ data }) => data.meta?.total ?? (data.data || []).length).catch(() => null),
    ])
    summary.value = sum
    summaryWaiting.value = !sum
    extra.value = { low, out, supplies, families }
    countsLoading.value = false
}
// A summary number, or the list's own total
const metric = (key, fallback = null) => (summary.value?.[key] ? Number(summary.value[key].value ?? summary.value[key]) : fallback)
// "+12 vs 30 days ago": green when the move is good (fewer low-stock items is good)
function changeOf(key, goodWhen, isMoney = false) {
    const m = summary.value?.[key]
    if (!m || m.previous === null || m.previous === undefined) return { tone: 'neutral', marker: '', text: '' }
    const diff = Number(m.value) - Number(m.previous)
    if (!diff) return { tone: 'neutral', marker: '→', text: 'No change' }
    const up = diff > 0
    const text = isMoney && Number(m.previous) ? `${up ? '+' : ''}${Math.round((diff / Number(m.previous)) * 1000) / 10}%` : `${up ? '+' : '−'}${qty(Math.abs(diff))}`
    return { tone: (up ? goodWhen === 'up' : goodWhen === 'down') ? 'positive' : 'negative', marker: up ? '▲' : '▼', text }
}
const kes = (n) => `KSh ${Math.round(n).toLocaleString('en-KE')}`

// Every card the owner can pick (Customize cards); waiting = needs the summary API; tone = the icon's colour;
// compare = a change against 30 days ago makes sense (not for Expiring soon or Sold as tots)
const cardDefs = computed(() => [
    { key: 'products', compare: true, tone: '#2164F3', label: 'Products', icon: 'ri:shopping-bag-3-line', iconActive: 'ri:shopping-bag-3-fill', value: metric('products', counts.value?.active ?? null), change: changeOf('products', 'up'), note: 'for sale now', description: 'Products and services on sale' },
    { key: 'low', compare: true, tone: '#F1B44C', label: 'Low stock', icon: 'ri:alarm-warning-line', iconActive: 'ri:alarm-warning-fill', value: metric('low_stock', extra.value.low), change: changeOf('low_stock', 'down'), note: 'at or below reorder level', filter: 'low' },
    { key: 'out', compare: true, tone: '#F46A6A', label: 'Out of stock', icon: 'ri:forbid-line', iconActive: 'ri:forbid-fill', value: metric('out_of_stock', extra.value.out), change: changeOf('out_of_stock', 'down'), note: 'can\'t be sold now', filter: 'out' },
    { key: 'value', compare: true, tone: '#34C38F', label: 'Stock value', icon: 'ri:coins-line', iconActive: 'ri:coins-fill', value: metric('stock_value'), format: kes, change: changeOf('stock_value', 'up', true), note: 'at buying price', waiting: summaryWaiting.value, costs: true },
    { key: 'nocost', compare: true, tone: '#7B5CD6', label: 'No buying price', icon: 'ri:question-line', iconActive: 'ri:question-fill', value: metric('no_cost'), change: changeOf('no_cost', 'down'), note: 'profit unknown, add it', waiting: summaryWaiting.value, costs: true, listFilter: 'nocost' },
    { key: 'expiring', tone: '#E8833A', label: 'Expiring soon', icon: 'ri:calendar-close-line', iconActive: 'ri:calendar-close-fill', value: metric('expiring_30'), change: { tone: 'neutral', marker: '', text: '' }, note: 'within 30 days', waiting: summaryWaiting.value, listFilter: 'expiring' },
    { key: 'families', compare: true, tone: '#0B8FA8', label: 'Families', icon: 'ri:node-tree', iconActive: 'ri:node-tree', value: metric('families', extra.value.families), change: changeOf('families', 'up'), note: 'sizes grouped', tab: 'map' },
    { key: 'tots', tone: '#495057', label: 'Sold as tots', icon: 'ri:goblet-line', iconActive: 'ri:goblet-fill', value: metric('sold_as_tots'), change: { tone: 'neutral', marker: '', text: '' }, note: 'spirits by the tot', waiting: summaryWaiting.value, tots: true },
].map((c) => ({
    ...c,
    format: c.format || ((n) => Math.round(n).toLocaleString('en-KE')),
    active: (c.filter && stockFilter.value === c.filter) || (c.tots && totsOnly.value) || (c.tab && tab.value === c.tab)
        || (c.listFilter === 'nocost' && noCostOnly.value) || (c.listFilter === 'expiring' && expiringOnly.value),
    // A cost card the API leaves empty (no right to see costs, Prompt 15) stays hidden
})).filter((c) => !(c.costs && summary.value && summary.value.stock_value === null)))
const visibleCards = computed(() => cardDefs.value.filter((c) => !hiddenCards.value.includes(c.key)))
function toggleCard(key, on) {
    const set = new Set(hiddenCards.value)
    if (on) set.delete(key)
    else if (visibleCards.value.length > 1) set.add(key)    // at least one stays on
    hiddenCards.value = [...set]
    writeStore('products.hiddenCards', hiddenCards.value)
}
function pickCard(c) {
    if (c.filter) { stockFilter.value = stockFilter.value === c.filter ? '' : c.filter; if (tab.value === 'map') tab.value = 'all'; reload() }
    else if (c.tots) { totsOnly.value = !totsOnly.value; if (tab.value === 'map') tab.value = 'all'; reload() }
    else if (c.listFilter === 'nocost' && !c.waiting) { noCostOnly.value = !noCostOnly.value; if (tab.value === 'map') tab.value = 'all'; reload() }
    else if (c.listFilter === 'expiring' && !c.waiting) { expiringOnly.value = !expiringOnly.value; if (tab.value === 'map') tab.value = 'all'; reload() }
    else if (c.tab) setTab(c.tab)
    else if (c.key === 'products') setTab('product')
}

// ---- Page tabs ----
const navTabs = computed(() => {
    const all = counts.value?.all ?? null
    const active = counts.value?.active ?? null
    return [
        { key: 'all', label: 'All items', icon: 'ri:apps-2-line', activeIcon: 'ri:apps-2-fill', count: all },
        { key: 'product', label: 'Products', icon: 'ri:box-3-line', activeIcon: 'ri:box-3-fill', count: metric('goods') ?? null },
        { key: 'service', label: 'Services', icon: 'ri:tools-line', activeIcon: 'ri:tools-fill', count: metric('services') ?? null },
        { key: 'bundle', label: 'Bundles', icon: 'ri:gift-line', activeIcon: 'ri:gift-fill', count: metric('bundles') ?? null },
        // Recipes (29 Nov 2026): the count shows "–" until the summary sends `recipes` (Prompt 22)
        { key: 'recipe', label: 'Recipes', icon: 'ri:goblet-line', activeIcon: 'ri:goblet-fill', count: metric('recipes') ?? null },
        { key: 'supply', label: 'Supplies', icon: 'ri:archive-line', activeIcon: 'ri:archive-fill', count: metric('supplies', extra.value.supplies) },
        { key: 'stopped', label: 'Stopped', icon: 'ri:pause-circle-line', activeIcon: 'ri:pause-circle-fill', count: metric('stopped', all !== null && active !== null ? all - active : null) },
        { key: 'map', label: 'Family Map', icon: 'ri:git-branch-line', activeIcon: 'ri:git-branch-fill', count: metric('families', extra.value.families) },
        // A view, not a type filter: the shop-wide product change log (29 Nov 2026)
        { key: 'logs', label: 'Logs', icon: 'ri:history-line', activeIcon: 'ri:history-fill', count: null, noCount: true },
    ]
})
function setTab(key) {
    tab.value = key
    if (key !== 'map' && key !== 'logs') reload()   // map and logs are views, not list filters
}

// ---- Filter options and chips ----
const stockOptions = [
    { key: '', label: 'Any stock' },
    { key: 'low', label: 'Low stock' },
    { key: 'out', label: 'Out of stock' },
]
const categoryLabel = computed(() => categories.value.find((c) => c.id === categoryFilter.value)?.name || 'Category')
const chips = computed(() => {
    const out = []
    const t = navTabs.value.find((x) => x.key === tab.value)
    if (!['all', 'map'].includes(tab.value)) out.push({ key: 't', label: t?.label, clear: () => setTab('all') })
    if (stockFilter.value) out.push({ key: 'k', label: stockOptions.find((s) => s.key === stockFilter.value)?.label, clear: () => setStock('') })
    if (categoryFilter.value) out.push({ key: 'c', label: categoryLabel.value, clear: () => setCategory(null) })
    if (familyFilter.value) out.push({ key: 'f', label: `Family: ${familyFilter.value.name}`, clear: () => { familyFilter.value = null; reload() } })
    if (totsOnly.value) out.push({ key: 'tots', label: 'Sold as tots', clear: () => toggleTots() })
    if (noCostOnly.value) out.push({ key: 'nocost', label: 'No buying price', clear: () => { noCostOnly.value = false; reload() } })
    if (expiringOnly.value) out.push({ key: 'exp', label: 'Expiring in 30 days', clear: () => { expiringOnly.value = false; reload() } })
    if (searchQuery.value.trim()) out.push({ key: 'q', label: `"${searchQuery.value.trim()}"`, clear: () => { searchQuery.value = ''; reload() } })
    return out
})

// ---- The rows on screen: filters the API can't do yet, then families grouped ----
const typeWaiting = ref(false)
const totsWaiting = ref(false)
const TAB_TYPE = { product: 'goods', service: 'service', bundle: 'bundle', recipe: 'recipe' }
const shownProducts = computed(() => products.value.filter((p) => {
    if (typeWaiting.value && TAB_TYPE[tab.value]) {
        if (tab.value === 'product' ? (p.type && p.type !== 'goods') : p.type !== TAB_TYPE[tab.value]) return false
    }
    if (totsWaiting.value && totsOnly.value && !soldAsTots(p)) return false
    return true
}))
const productCount = computed(() => shownProducts.value.length)
const waitingNote = computed(() => {
    if (typeWaiting.value && TAB_TYPE[tab.value]) return 'Waiting for the API: this tab shows the matching items among the ones loaded so far. Load more to see the rest.'
    if (totsWaiting.value && totsOnly.value) return 'Waiting for the API: "Sold as tots" filters the items loaded so far. Load more to see the rest.'
    return ''
})
// Families are grouped where their first size appears; products are numbered 1, 2, 3 in that order.
// Products with packs or bulk wholesale tiers also expand into price-list sub-rows (Option 1).
function isPriceOpen(id) {
    return Object.prototype.hasOwnProperty.call(openPriceRows.value, id) ? openPriceRows.value[id] : expandAllPrices.value
}
function toggleProductPrices(id) {
    openPriceRows.value = { ...openPriceRows.value, [id]: !isPriceOpen(id) }
}
function pushProductWithBreakdown(out, p, num, inFamily) {
    const breakdown = buildPriceBreakdown(p)
    out.push({ kind: 'product', key: p.id, p, num, inFamily, breakdown })
    if (breakdown.length && isPriceOpen(p.id)) {
        breakdown.forEach((b) => out.push({ kind: 'price_item', key: `${p.id}-${b.key}`, p, b, inFamily }))
    }
}
const rows = computed(() => {
    const out = []
    let n = 0
    if (!groupFamilies.value || familyFilter.value) {
        shownProducts.value.forEach((p) => pushProductWithBreakdown(out, p, ++n, false))
        return out
    }
    const groups = {}
    const order = []
    shownProducts.value.forEach((p) => {
        if (p.family?.id) {
            if (!groups[p.family.id]) { groups[p.family.id] = { family: p.family, members: [] }; order.push({ fam: p.family.id }) }
            groups[p.family.id].members.push(p)
        } else order.push({ p })
    })
    order.forEach((o) => {
        if (o.p) return pushProductWithBreakdown(out, o.p, ++n, false)
        const g = groups[o.fam]
        // A family with one size on this page shows as a plain product
        if (g.members.length === 1) return pushProductWithBreakdown(out, g.members[0], ++n, false)
        const prices = g.members.map((m) => Number(m.selling_price))
        const min = Math.min(...prices)
        const max = Math.max(...prices)
        const stock = g.members.reduce((t, m) => t + Number(m.total_stock || 0), 0)
        out.push({
            kind: 'family', key: `f-${o.fam}`, family: g.family, members: g.members,
            category: categoryOf(g.members[0]),
            sizesLine: g.members.map((m) => sizeLabel(m)).filter(Boolean).join(', '),
            priceText: min === max ? money(min) : `${money(min)} – ${money(max)}`,
            stockText: `${qty(stock)} ${unitShort(g.members[0].unit)}`,
            outCount: g.members.filter((m) => m.total_stock !== null && Number(m.total_stock) <= 0).length,
        })
        // Sizes keep their numbers whether the family is open or closed
        g.members.forEach((m) => {
            const num = ++n
            if (openFamilies.value[o.fam]) pushProductWithBreakdown(out, m, num, true)
        })
    })
    return out
})
function toggleFamily(id) {
    openFamilies.value = { ...openFamilies.value, [id]: !openFamilies.value[id] }
}

// ---- Fetch ----
async function getProducts(more = false) {
    loading.value = true
    try {
        const params = { page: page.value, per_page: 25, sort_by: sortBy.value, sort_order: sortOrder.value }
        if (searchQuery.value.trim()) params.q = searchQuery.value.trim()
        if (stockFilter.value) params.stock = stockFilter.value
        if (categoryFilter.value) params.tenant_category_id = categoryFilter.value
        if (familyFilter.value) params.family_id = familyFilter.value.id
        if (totsOnly.value) params.sold_as = 'tots'
        if (noCostOnly.value) params.no_cost = 1
        if (expiringOnly.value) params.expiring = 30
        if (tab.value === 'stopped') params.is_active = 0
        if (tab.value === 'supply') params.is_for_sale = 0
        if (tab.value === 'product') params.is_for_sale = 1
        if (TAB_TYPE[tab.value]) params.type = TAB_TYPE[tab.value]  // Prompt 21
        const { data } = await ProductsAPI.list(params)
        const list = data.data || []
        products.value = more ? [...products.value, ...list] : list
        lastPage.value = data.meta?.last_page || 1
        total.value = data.meta?.total ?? products.value.length
        counts.value = data.meta?.counts || counts.value
        // Did the API apply the filters it is waiting to learn? If not, this page filters (and says so)
        if (TAB_TYPE[tab.value]) typeWaiting.value = list.some((p) => (tab.value === 'product' ? (p.type && p.type !== 'goods') : p.type !== TAB_TYPE[tab.value])) || typeWaiting.value && more
        else typeWaiting.value = false
        if (totsOnly.value) totsWaiting.value = list.some((p) => !soldAsTots(p)) || totsWaiting.value && more
        else totsWaiting.value = false
    } catch (error) {
        console.error('Error fetching products:', error)
        if (!more) products.value = []
        showError('Could Not Load Products', error.response?.data?.message || 'Please try again.')
    } finally {
        loading.value = false
    }
}
async function getCategories() {
    try {
        const { data } = await ProductsAPI.businessCategories()
        categories.value = (data.data || []).filter((c) => c.is_active !== false)
    } catch (error) {
        console.error('Error fetching categories:', error)
    }
}

function reload() {
    page.value = 1
    clearSelection()
    getProducts()
}
function loadMore() {
    page.value++
    getProducts(true)
}

// Search as you type, after a short pause
let searchTimer = null
function onSearch() {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(reload, 350)
}

function setStock(key) { stockFilter.value = key; reload() }
function setCategory(id) { categoryFilter.value = id; reload() }
function toggleTots() { totsOnly.value = !totsOnly.value; reload() }

// The More menu. No buying price is left out for staff who can't see costs (the server sends stock_value as null for them).
const moreFilters = computed(() => [
    { key: 'tots', label: 'Sold as tots', hint: 'Spirits sold by the tot', icon: 'ri:goblet-line', iconOn: 'ri:goblet-fill', on: totsOnly.value, toggle: toggleTots },
    { key: 'nocost', label: 'No buying price', hint: 'Profit unknown until you add it', icon: 'ri:question-line', iconOn: 'ri:question-fill', on: noCostOnly.value, hide: summary.value && summary.value.stock_value === null,
        toggle: () => { noCostOnly.value = !noCostOnly.value; if (tab.value === 'map') tab.value = 'all'; reload() } },
    { key: 'expiring', label: 'Expiring soon', hint: 'Within the next 30 days', icon: 'ri:calendar-close-line', iconOn: 'ri:calendar-close-fill', on: expiringOnly.value,
        toggle: () => { expiringOnly.value = !expiringOnly.value; if (tab.value === 'map') tab.value = 'all'; reload() } },
].filter((f) => !f.hide))
const moreFilterCount = computed(() => moreFilters.value.filter((f) => f.on).length)
function sort(key) {
    if (sortBy.value === key) sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    else { sortBy.value = key; sortOrder.value = key === 'created_at' ? 'desc' : 'asc' }
    reload()
}
// ---- Create menu (Kelvin, 28 Nov 2026): one button for everything this page makes ----
// soon = the screen or its API isn't ready yet (shown, greyed, with the reason on hover)
const quickCreateRef = ref(null)
const createItems = [
    { key: 'h-sell', header: 'Things you sell' },
    { key: 'product', label: 'Product', hint: 'Scan a barcode or type it in', icon: 'ri:box-3-line', tone: '#2164F3', to: '/products/add' },
    { key: 'service', label: 'Service', hint: 'Haircut, car wash: who did it and commission', icon: 'ri:tools-line', tone: '#34C38F', to: '/products/add?type=service' },
    { key: 'recipe', label: 'Recipe', hint: 'Cocktail, smoothie or meal made from your stock', icon: 'ri:goblet-line', tone: '#E8833A', to: '/products/add?type=recipe' },
    { key: 'bundle', label: 'Bundle', hint: 'Items sold together at one price', icon: 'ri:gift-line', tone: '#7B5CD6', to: '/products/add?type=bundle' },
    { key: 'supply', label: 'Supply', hint: 'Bought for the business, not sold (tumblers, paper)', icon: 'ri:archive-line', tone: '#74788D', to: '/products/add?type=supply' },
    { key: 'h-org', header: 'Organise' },
    { key: 'category', label: 'Category', hint: 'Beer, Soft drinks, Kinyozi services', icon: 'ri:folder-add-line', tone: '#F1B44C', modal: 'category' },
    { key: 'family', label: 'Family', hint: 'Group sizes of one product (300 ml, 500 ml, 1 L)', icon: 'ri:git-branch-line', tone: '#0B8FA8', tab: 'map' },
    { key: 'packaging', label: 'Packaging size', hint: 'Your own word for a size: Chupa ndogo 30 ml, Tot 25 ml', icon: 'ri:flask-line', tone: '#E8833A', modal: 'packaging' },
    { key: 'packtype', label: 'Pack type', hint: 'Crate, carton, dozen and how many each holds', icon: 'ri:stack-line', tone: '#495057', soon: 'Waiting for the API (pack types, Prompt 20)' },
]
function create(item) {
    if (item.soon) return
    if (item.to) router.push(item.to)
    else if (item.modal) quickCreateRef.value?.open(item.modal)
    else if (item.tab) setTab(item.tab)
}
function onQuickCreated({ kind, item }) {
    if (kind === 'category') {
        getCategories()
        showToast('Category Added', `${item.name} is ready to use on products.`)
    } else {
        showToast('Packaging Size Added', `${item.name} now shows under “Sold in other ways” when adding a product.`)
    }
}

// Family Map → "Show in list": the list with only that family's sizes
function showFamilyInList(family) {
    familyFilter.value = { id: family.id, name: family.name }
    tab.value = 'all'
    reload()
}
function onChildToast(t) {
    if (t.error) showError(t.title, t.message)
    else showToast(t.title, t.message)
}

// ---- One product ----
// A product now opens on its own full page (30 Nov 2026), not the pop-up.
function openProduct(id) {
    router.push({ name: 'ProductDetails', params: { id: String(id) } })
}
function openProductTab(id, targetTab = 'details', extraQuery = {}) {
    const query = { ...extraQuery }
    if (targetTab && targetTab !== 'details') query.tab = targetTab
    router.push({ name: 'ProductDetails', params: { id: String(id) }, ...(Object.keys(query).length ? { query } : {}) })
}
async function copyBarcode(barcode) {
    if (!barcode) return
    try {
        await navigator.clipboard?.writeText(String(barcode))
        showToast('Barcode Copied', `${barcode} copied to clipboard.`)
    } catch {
        showError('Copy Failed', 'Clipboard access was blocked by the browser.')
    }
}
function onRowAction({ key, product }) {
    if (!product?.id) return
    switch (key) {
        case 'view': openProductTab(product.id, 'details'); break
        case 'insights': openProductTab(product.id, 'insights'); break
        case 'stock-movement': openProductTab(product.id, 'stock'); break
        case 'history': openProductTab(product.id, 'history'); break
        case 'edit': router.push(`/products/add?edit=${product.id}`); break
        case 'adjust-stock': router.push({ path: '/stock/adjust', query: { product_id: String(product.id) } }); break
        case 'receive-stock': router.push({ path: '/stock', query: { action: 'receive', product_id: String(product.id) } }); break
        case 'discount-policy': openProductTab(product.id, 'details', { discount: '1' }); break
        case 'labels': actionModalsRef.value?.openLabelModal(product); break
        case 'family': if (product.family) showFamilyInList(product.family); break
        case 'copy-barcode': copyBarcode(product.barcode); break
        case 'toggle-active': actionModalsRef.value?.confirmToggleSelling(product); break
        case 'delete': actionModalsRef.value?.confirmDelete(product); break
    }
}
function onActionUpdated(updated) {
    replaceRow(updated)
    loadCounts()
    if (tab.value === 'stopped' && updated?.is_active) {
        products.value = products.value.filter((p) => p.id !== updated.id)
        total.value = Math.max(0, total.value - 1)
    }
}
function onActionDeleted(deleted) {
    products.value = products.value.filter((p) => p.id !== deleted.id)
    total.value = Math.max(0, total.value - 1)
    loadCounts()
}

// ---- Bulk selection & barcode label printing ----
const selectableProducts = computed(() => rows.value.filter((r) => r.kind === 'product').map((r) => r.p))
const selectedProducts = computed(() => {
    const set = new Set(selectedIds.value.map(String))
    return products.value.filter((p) => set.has(String(p.id)))
})
const printableSelected = computed(() => selectedProducts.value.filter((p) => p.is_for_sale !== false && p.type !== 'service'))
const allVisibleSelected = computed(() =>
    selectableProducts.value.length > 0 && selectableProducts.value.every((p) => selectedIds.value.includes(String(p.id))),
)
const someVisibleSelected = computed(() =>
    !allVisibleSelected.value && selectableProducts.value.some((p) => selectedIds.value.includes(String(p.id))),
)
const isSelected = (id) => selectedIds.value.includes(String(id))
function toggleSelected(id) {
    const key = String(id)
    selectedIds.value = isSelected(key)
        ? selectedIds.value.filter((x) => x !== key)
        : [...selectedIds.value, key]
}
function toggleSelectAll() {
    const visibleKeys = selectableProducts.value.map((p) => String(p.id))
    if (allVisibleSelected.value) {
        const remove = new Set(visibleKeys)
        selectedIds.value = selectedIds.value.filter((x) => !remove.has(x))
    } else {
        selectedIds.value = [...new Set([...selectedIds.value, ...visibleKeys])]
    }
}
function clearSelection() {
    selectedIds.value = []
}
function openBulkLabels(preselected = []) {
    bulkLabelsRef.value?.open(preselected.length ? preselected : printableSelected.value)
}
const selectionActions = computed(() => [
    {
        key: 'labels',
        label: 'Print barcode labels',
        icon: 'ri:barcode-box-line',
        disabled: !printableSelected.value.length,
        title: printableSelected.value.length ? 'Print shelf price & barcode labels for selected items' : 'Only sellable products can be printed',
    },
    {
        key: 'deactivate',
        label: 'Stop selling',
        icon: 'ri:pause-circle-line',
        hidden: !canManageProducts.value || !selectedProducts.value.some((p) => p.is_active),
    },
    {
        key: 'activate',
        label: 'Start selling',
        icon: 'ri:play-circle-line',
        hidden: !canManageProducts.value || !selectedProducts.value.some((p) => !p.is_active),
    },
])
async function onBulkAction(key) {
    if (key === 'labels') {
        openBulkLabels(printableSelected.value)
        return
    }
    if (key === 'deactivate' || key === 'activate') {
        const nextActive = key === 'activate'
        const targets = selectedProducts.value.filter((p) => Boolean(p.is_active) !== nextActive)
        if (!targets.length || bulkBusy.value) return
        bulkBusy.value = true
        try {
            const results = await Promise.allSettled(targets.map((p) => ProductsAPI.update(p.id, { is_active: nextActive })))
            let ok = 0
            results.forEach((r) => {
                if (r.status === 'fulfilled' && r.value?.data?.data) {
                    ok++
                    onActionUpdated(r.value.data.data)
                }
            })
            if (ok) {
                showToast(
                    nextActive ? 'Started Selling' : 'Stopped Selling',
                    `Updated ${ok} ${ok === 1 ? 'item' : 'items'}.`,
                )
            }
            if (ok < targets.length) {
                showError('Some Items Not Updated', `${targets.length - ok} item(s) could not be updated.`)
            }
            clearSelection()
        } finally {
            bulkBusy.value = false
        }
    }
}
// The modal's "See the family": the Family Map tab
function openFamilyMap() {
    bootstrap.Modal.getOrCreateInstance(detailModalEl.value).hide()
    tab.value = 'map'
}

// Put the fresh copy back into the list too
function replaceRow(row) {
    detail.value = row
    const i = products.value.findIndex((p) => p.id === row.id)
    if (i > -1) products.value[i] = { ...products.value[i], ...row }
}

const savingDiscountPolicy = ref(false)
const discountForm = ref({
    allow_discount: true,
    max_discount_without_approval_type: 'fixed',
    max_discount_without_approval_value: '',
})

function syncDiscountForm(row) {
    discountForm.value = {
        allow_discount: row?.allow_discount ?? true,
        max_discount_without_approval_type: row?.max_discount_without_approval_type || 'fixed',
        max_discount_without_approval_value:
            row?.max_discount_without_approval_value != null ? String(row.max_discount_without_approval_value) : '',
    }
}

async function saveDiscountPolicy() {
    if (!detail.value || savingDiscountPolicy.value) return
    savingDiscountPolicy.value = true
    try {
        const rawVal = discountForm.value.max_discount_without_approval_value
        const { data } = await ProductsAPI.update(detail.value.id, {
            allow_discount: !!discountForm.value.allow_discount,
            max_discount_without_approval_type: discountForm.value.max_discount_without_approval_type || 'fixed',
            max_discount_without_approval_value: rawVal === '' || rawVal === null ? null : Number(rawVal),
        })
        replaceRow(data.data)
        syncDiscountForm(data.data)
        showToast('Discount Policy Saved', `Updated counter discount rules for ${data.data.name}.`)
    } catch (error) {
        console.error('Error saving discount policy:', error)
        showError('Could Not Save', error.response?.data?.message || 'Please try again.')
    } finally {
        savingDiscountPolicy.value = false
    }
}

async function toggleSelling() {
    toggling.value = true
    try {
        const { data } = await ProductsAPI.update(detail.value.id, { is_active: !detail.value.is_active })
        replaceRow(data.data)
        loadCounts()
        showToast(data.data.is_active ? 'Selling Again' : 'Stopped Selling',
            data.data.is_active ? `${data.data.name} is back on the counter.` : `${data.data.name} no longer shows at the counter. Its history is kept.`)
    } catch (error) {
        console.error('Error updating the product:', error)
        showError('Could Not Save', error.response?.data?.message || 'Please try again.')
    } finally {
        toggling.value = false
    }
}

async function changePhoto(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 2 * 1024 * 1024) return showError('Photo Too Big', 'Choose a photo under 2 MB.')
    photoSaving.value = true
    try {
        const { data } = await ProductsAPI.uploadImage(detail.value.id, file)
        replaceRow(data.data)
        showToast('Photo Saved', 'The new photo shows on the counter and in this list.')
    } catch (error) {
        console.error('Error uploading the photo:', error)
        showError('Photo Not Saved', error.response?.data?.errors?.file?.[0] || error.response?.data?.message || 'Please try again.')
    } finally {
        photoSaving.value = false
    }
}

// ---- Toast helpers ----
function showToast(title, message) {
    toastStatus.value = 'success'
    toastTitle.value = title
    toastMessage.value = message
    toastImage.value = successImage
}
function showError(title, message) {
    toastStatus.value = 'error'
    toastTitle.value = title
    toastMessage.value = message
    toastImage.value = errorImage
}

onMounted(() => {
    getProducts()
    getCategories()
    loadCounts()
    if (route.query.export === '1') {
        showExportModal.value = true
    }
    if (route.query.labels === '1') {
        openBulkLabels()
    }
    // ?open=id (from the lookup's "View product" or Add & view)
    if (route.query.open) {
        openProduct(String(route.query.open))
        if (route.query.added) showToast('Product Added', 'It is ready to sell.')
        router.replace({ query: {} })
    }
})

onBeforeUnmount(() => {
    clearTimeout(searchTimer)
    if (detailModalEl.value) bootstrap.Modal.getInstance(detailModalEl.value)?.dispose()
    document.querySelectorAll('.modal-backdrop').forEach((el) => el.remove())
})
</script>

<style scoped>
button.products-hdr-btn,
summary.products-hdr-btn {
    height: 40px !important;
    padding-top: 0 !important;
    padding-bottom: 0 !important;
    display: inline-flex !important;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
}
:deep(.product-num) {
    min-width: 84px;
    white-space: nowrap;
}
.product-price-row > td {
    background-color: #f9fbfe;
    border-top-style: dashed;
}
.product-price-row:hover > td {
    background-color: #f3f7fe;
}
.price-row-ic {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    border: 1px solid transparent;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
}
.product-price-card {
    background-color: #f9fbfe;
    border-top: 1px dashed #e2e8f0;
}
</style>
