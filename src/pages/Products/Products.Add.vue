<template>
    <!-- Page Title -->
    <div class="row">
        <div class="col-12">
            <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                <div>
                    <h4 class="mb-sm-0 font-size-18 pb-2">{{ isEditing ? 'Edit Product' : 'Add Product' }}</h4>
                    <div class="page-title-right">
                        <ol class="breadcrumb m-0">
                            <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
                            <li class="breadcrumb-item"><router-link to="/products">Products &amp; Prices</router-link></li>
                            <li class="breadcrumb-item active">{{ isEditing ? 'Edit' : 'Add' }}</li>
                        </ol>
                    </div>
                </div>
                <span v-if="addedCount" class="badge rounded-pill bg-success bg-soft text-success font-size-13 px-3 py-2">
                    <i class="mdi mdi-check-all me-1"></i>{{ addedCount }} added this session
                </span>
            </div>
        </div>
    </div>

    <!-- Unsaved product from an earlier visit (refresh, closed tab, "Save draft & leave") -->
    <DraftRestoreBanner
        v-if="draftAvailable"
        class="mb-3"
        :saved-at="draftAvailable.savedAt"
        :label="isEditing ? 'edit to this product' : 'product draft'"
        @restore="draft.restore()"
        @discard="draft.dismiss()"
    />

    <div class="row justify-content-center">
        <div class="col-12">
            <div class="card" style="min-height: 76vh;">
                <div class="card-body p-3 p-sm-5 justify-content-center d-flex" :class="[showInputs ? '' : 'hero-gradient hero-gradient2', searching ? 'loading-gradient' : '']">
                    <div class="row w-100">
                        <div class="d-flex flex-column align-items-center pt-4 pb-3">
                            <!-- Title: the lookup first, then the form -->
                            <div class="col-sm-12 col-md-8 col-lg-6 text-center">
                                <div class="mb-4 opacity-25"><img class="img" :src="platformBranding.markLight" :alt="platformBranding.appName" height="70" @error="platformBranding.markBroken(platformBranding.markLight)"></div>
                                <template v-if="!showInputs">
                                    <h4 class="card-title fs-1 mb-4 fw-bold text-black">Scan a barcode to add a product</h4>
                                    <p class="fs-5 text-muted">
                                        We check your shop, the PaySol catalogue and Open Food Facts, and fill in the name, brand,
                                        size and photo when we find it. You set the price.
                                    </p>
                                </template>
                                <template v-else>
                                    <h4 class="card-title fs-1 mb-3 fw-bold text-black">{{ isEditing ? 'Edit ' + (TYPE_LABEL[form.type] || 'Product') : 'New Product Registration' }}</h4>
                                    <p class="fs-5 text-muted">{{ isEditing ? 'Change the details below and save. Stock is adjusted from the product page, not here.' : introText }}</p>
                                </template>
                            </div>

                            <!-- The barcode box (hidden while adding an item with no barcode) -->
                            <div class="col-sm-12 col-md-11 col-lg-9 col-xl-8" :class="showInputs ? 'mt-1' : 'mt-5'">
                                <BarcodeLookup v-show="!noBarcode" ref="lookupRef" class="mb-4" @result="onLookup" @reset="onLookupReset"
                                    @error="showError" />

                                <template v-if="!showInputs">
                                    <div class="text-center">
                                        <div class="d-flex align-items-center mt-4 mb-3 opacity-50">
                                            <hr class="flex-grow-1 text-muted bg-dark opacity-25">
                                            <span class="px-3 text-dark fw-bold">OR</span>
                                            <hr class="flex-grow-1 text-muted bg-dark opacity-25">
                                        </div>
                                        <button @click="withoutBarcode()" type="button" class="btn btn-link btn-rounded waves-effect btn-lg fw-semibold">
                                            + Add Product Without Barcode
                                        </button>
                                    </div>
                                </template>
                                <div v-else-if="noBarcode && !isEditing" class="text-center mb-3">
                                    <button type="button" class="btn btn-link waves-effect" @click="backToScan()"><i class="mdi mdi-barcode-scan me-1"></i>It has a barcode after all</button>
                                </div>
                            </div>

                            <!-- What is being added decides which sections show (28 Nov 2026). Hidden when editing — a product's type isn't changed here. -->
                            <div v-if="showInputs && !isEditing" class="col-12 d-flex flex-wrap justify-content-center align-items-center gap-2 mb-4">
                                <span class="fw-medium text-dark me-1">What are you adding?</span>
                                <button v-for="t in PRODUCT_TYPES" :key="t.key" type="button" class="pack-chip" :class="{ 'is-on': form.type === t.key }"
                                    @click="setType(t.key)">{{ t.label }}</button>
                            </div>

                            <!-- ================= The form ================= -->
                            <div v-if="showInputs" class="col-12 col-xl-11 animate__animated animate__fadeInUp animate__faster">
                                <form @submit.prevent="save('next')" novalidate>
                                    <!-- !!saving: Vue treats disabled="" as on, and saving is '' when idle -->
                                    <fieldset :disabled="!!saving" class="row">
                                        <!-- Left: the details -->
                                        <div class="col-lg-8 mb-3">
                                            <!-- Basic information -->
                                            <div class="bg-light rounded p-4 mb-3">
                                                <h4 class="card-title mb-3">Basic Information</h4>
                                                <div class="d-flex flex-wrap gap-3 mb-3">
                                                    <!-- Photo: upload, or take one on a phone -->
                                                    <div class="product-photo flex-shrink-0">
                                                        <img v-if="photoPreview" :src="photoPreview" alt="">
                                                        <img v-else-if="suggestedImage" :src="suggestedImage" alt="" class="is-suggested" @error="suggestedImage = ''">
                                                        <i v-else class="mdi mdi-image-outline"></i>
                                                    </div>
                                                    <div id="productPhoto" class="d-flex flex-column justify-content-center gap-2">
                                                        <div class="d-flex flex-wrap gap-2">
                                                            <label class="btn btn-white waves-effect mb-0" for="productPhotoUpload"><i class="mdi mdi-upload me-1"></i>Upload photo</label>
                                                            <label class="btn btn-white waves-effect mb-0" for="productPhotoCamera"><i class="mdi mdi-camera-outline me-1"></i>Take photo</label>
                                                            <button v-if="photoFile" type="button" class="btn btn-link text-danger px-1" @click="clearPhoto">Remove</button>
                                                        </div>
                                                        <input id="productPhotoUpload" type="file" accept="image/png,image/jpeg,image/webp" class="d-none" @change="pickPhoto">
                                                        <input id="productPhotoCamera" type="file" accept="image/*" capture="environment" class="d-none" @change="pickPhoto">
                                                        <small class="text-muted">
                                                            {{ photoFile ? photoFile.name : suggestedImage && lookupSourceIsOpen ? `The photo shown is from ${sourceLabel} and is not saved. Take your own.` : 'Optional. PNG, JPG or WebP up to 2 MB.' }}
                                                        </small>
                                                        <small v-if="errors.file" class="text-danger">{{ errors.file }}</small>
                                                    </div>
                                                </div>

                                                <!-- Bundles get up to 4 photos (Kelvin, 28 Nov: "add pictures"): the one above is the main photo, these are extra -->
                                                <div v-if="isBundle" class="mb-3">
                                                    <div class="d-flex flex-wrap align-items-center gap-2">
                                                        <div v-for="(ph, i) in extraPhotos" :key="ph.url" class="product-photo is-small position-relative flex-shrink-0">
                                                            <img :src="ph.url" :alt="`Extra photo ${i + 1}`">
                                                            <button type="button" class="extra-photo-remove" :aria-label="`Remove extra photo ${i + 1}`" @click="removeExtraPhoto(i)"><i class="mdi mdi-close"></i></button>
                                                        </div>
                                                        <label v-if="extraPhotos.length < 3" class="extra-photo-add mb-0" for="productExtraPhoto">
                                                            <i class="mdi mdi-image-plus-outline fs-4"></i><span>Add photo</span>
                                                        </label>
                                                        <input id="productExtraPhoto" type="file" accept="image/png,image/jpeg,image/webp" class="d-none" @change="pickExtraPhoto">
                                                    </div>
                                                    <small class="text-muted d-block mt-1">{{ extraPhotos.length ? `${extraPhotos.length + (photoFile ? 1 : 0)} of 4 photos` : 'Up to 3 more photos: what\'s inside, the wrapping, the full set.' }}</small>
                                                </div>

                                                <div class="row g-3">
                                                    <!-- Name -->
                                                    <div class="col-12">
                                                        <label class="form-label" for="productName">{{ isService ? 'Service name' : isRecipe ? 'Recipe name' : isBundle ? 'Bundle name' : isSupply ? 'Supply name' : 'Product name' }} <span class="text-danger">*</span></label>
                                                        <input id="productName" ref="nameRef" v-model.trim="form.name" type="text" maxlength="200" class="form-control"
                                                            :class="{ 'is-invalid': errors.name }" :placeholder="isService ? 'e.g. Haircut, Engine wash' : isRecipe ? 'e.g. Mojito, Mango smoothie, Chips masala' : isBundle ? 'e.g. Valentine\'s hamper, Weekend party pack' : isSupply ? 'e.g. Printing paper A4, Paper tumblers, Straws' : 'e.g. Tusker Lager 500ml, Nyama choma (kg)'"
                                                            @blur="refreshFamilySuggestion()">
                                                        <div class="invalid-feedback">{{ errors.name }}</div>
                                                    </div>
                                                    <!-- Category: the business's own categories; typing a new name creates one (28 Nov 2026) -->
                                                    <div id="productCategory" :class="isStockless ? 'col-12' : 'col-md-6'" @focusin="activeGuideKey = 'brand'" @focusout="activeGuideKey = null">
                                                        <label class="form-label">
                                                            Category <span class="text-muted">(optional)</span>
                                                            <FieldHelpTip
                                                                title="Category"
                                                                clue="Shelf grouping"
                                                                text="Groups similar items on your Counter POS and lets reports compare fast vs. slow departments."
                                                                example="<strong>Beers</strong>, <strong>Spirits</strong>, or <strong>Soft Drinks</strong> — see which department drives your weekend profit."
                                                            />
                                                        </label>
                                                        <SelectSearchBox v-model="form.tenant_category_id" :options="categoryOptions" placeholder="Search or add a category"
                                                            input-class="form-control form-select" is-taggable show-create create-text="Add a new category"
                                                            create-modal-id="productsQuickCreateModal" @option-created="onCategoryTyped" @create="openAddCategory" />
                                                        <small v-if="errors.tenant_category_id" class="text-danger">{{ errors.tenant_category_id }}</small>
                                                        <small v-else-if="creatingCategory" class="text-muted">Creating the category…</small>
                                                    </div>
                                                    <!-- Size: a number and a unit, so sizes of one family can be compared (28 Nov 2026) -->
                                                    <div v-if="!isStockless" class="col-md-6">
                                                        <label class="form-label" for="productSizeValue">Size <span class="text-muted">(optional)</span></label>
                                                        <div class="input-group">
                                                            <input id="productSizeValue" v-model="form.size_value" type="number" min="0" step="any" inputmode="decimal" class="form-control"
                                                                :class="{ 'is-invalid': errors.size_value }" placeholder="e.g. 500" @blur="refreshFamilySuggestion()">
                                                            <select v-model="form.size_unit" class="form-select flex-grow-0 w-auto" aria-label="Size unit">
                                                                <option v-for="u in SIZE_UNITS" :key="u" :value="u">{{ u }}</option>
                                                            </select>
                                                        </div>
                                                        <small v-if="errors.size_value" class="text-danger">{{ errors.size_value }}</small>
                                                    </div>
                                                    <!-- Choices get a full row of their own so they are not squeezed (Kelvin, 28 Nov 2026) -->
                                                    <!-- Sold by -->
                                                    <div v-if="!isStockless" class="col-12">
                                                        <label class="form-label d-block">Sold by</label>
                                                        <div class="d-flex flex-wrap gap-2">
                                                            <button v-for="u in UNITS" :key="u.key" type="button" class="pack-chip" :class="{ 'is-on': form.unit === u.key }"
                                                                @click="form.unit = u.key">{{ u.label }}</button>
                                                            <span v-if="isSmallUnit" class="pack-chip is-on">{{ unitShort(form.unit) }} <small class="ms-1">(counted for tots / measured sizes)</small></span>
                                                        </div>
                                                    </div>
                                                    <!-- Packaging -->
                                                    <div v-if="!isStockless" class="col-12">
                                                        <label class="form-label d-block">Packaging <span class="text-muted">(optional)</span></label>
                                                        <div class="d-flex flex-wrap gap-2">
                                                            <button v-for="f in PACK_FORMATS" :key="f.key" type="button" class="pack-chip" :class="{ 'is-on': form.pack_format === f.key }"
                                                                @click="form.pack_format = form.pack_format === f.key ? '' : f.key">{{ f.label }}</button>
                                                        </div>
                                                    </div>
                                                    <!-- Services: how long it takes -->
                                                    <div v-if="isService" class="col-12">
                                                        <label class="form-label d-block">How long it takes <span class="text-muted">(optional)</span></label>
                                                        <div class="d-flex flex-wrap gap-2">
                                                            <button v-for="m in DURATIONS" :key="m" type="button" class="pack-chip" :class="{ 'is-on': Number(form.service_duration_min) === m }"
                                                                @click="form.service_duration_min = Number(form.service_duration_min) === m ? '' : m">{{ m < 60 ? `${m} min` : `${m / 60} hr`.replace('1.5 hr', '1½ hr') }}</button>
                                                        </div>
                                                    </div>
                                                </div>

                                                <!-- Family: suggested from the name, brand and size; never applied without a tap (28 Nov 2026) -->
                                                <div v-if="!isStockless && (familySuggestion || form.family_id || familyDeclined)" class="mt-3 pt-3 border-top">
                                                    <!-- Belongs to a family the shop already has -->
                                                    <div v-if="familyPending" class="family-suggest">
                                                        <span class="family-suggest-icon"><i class="mdi mdi-shape-outline"></i></span>
                                                        <div class="flex-grow-1 min-w-0">
                                                            <div class="fw-semibold text-dark">{{ familyQuestion }}</div>
                                                            <small class="text-muted">{{ familyHint }}</small>
                                                        </div>
                                                        <button type="button" class="btn btn-primary btn-sm" @click="acceptFamily()">Add to family</button>
                                                        <button type="button" class="btn btn-link btn-sm text-muted" @click="declineFamily()">No family</button>
                                                    </div>
                                                    <div v-else-if="familyChosen" class="family-suggest is-mapped">
                                                        <span class="family-suggest-icon"><i class="mdi mdi-check-circle-outline"></i></span>
                                                        <div class="flex-grow-1 min-w-0">
                                                            <div class="fw-semibold text-dark">{{ familyMappedTitle }}</div>
                                                            <small class="text-muted">{{ familyHint }}</small>
                                                        </div>
                                                        <button type="button" class="btn btn-link btn-sm text-muted" @click="declineFamily()">Remove</button>
                                                    </div>
                                                    <div v-else-if="familyDeclined" class="d-flex flex-wrap align-items-center gap-2">
                                                        <span class="text-muted">No family. It stands on its own.</span>
                                                        <button v-if="familySuggestion" type="button" class="btn btn-link btn-sm p-0" @click="familyDeclined = false">Add to a family</button>
                                                    </div>
                                                </div>
                                            </div>

                                            <!-- Recipes (29 Nov 2026): what goes into one serving; its cost comes from these -->
                                            <!-- Bundles (29 Nov 2026, Kelvin 28 Nov: "search an item, set its quantity, move to the next"): same picker, whole items -->
                                            <div v-if="isMade" id="productComponents" class="bg-light rounded p-4 mb-3" @focusin="activeGuideKey = 'ingredients'" @focusout="activeGuideKey = null">
                                                <h4 class="card-title mb-1">{{ isBundle ? 'What\'s in the bundle' : 'Ingredients' }}</h4>
                                                <p class="text-muted small mb-3">{{ isBundle
                                                    ? 'Each bundle sold takes these items out of stock. It can\'t be sold when one of them runs out.'
                                                    : 'What goes into one serving. Each sale takes these out of stock, and the cost below comes from their buying prices.' }}</p>
                                                <ProductComponents ref="componentsRef" v-model="componentLines" :mode="isBundle ? 'bundle' : 'recipe'" :errors="errors" :error="errors.components" @totals="componentTotals = $event" />
                                            </div>

                                            <!-- Pricing and stock -->
                                            <div class="bg-light rounded p-4 mb-3">
                                                <h4 class="card-title mb-3">{{ isService ? 'Price' : isMade ? 'Price & Cost' : isSupply ? 'Cost & Stock' : 'Price & Stock' }}</h4>
                                                <div class="row g-3">
                                                    <!-- A supply isn't sold, so it has no selling price (sent as 0) -->
                                                    <!-- Stocked items: price and cost on one line, stock and reorder level on the next (Kelvin, 29 Nov 2026) -->
                                                    <div v-if="!isSupply" :class="isStockless ? 'col-sm-4' : 'col-sm-6'">
                                                        <label class="form-label" for="productPrice">Selling price <span class="text-danger">*</span></label>
                                                        <div class="input-group">
                                                            <span class="input-group-text">KSh</span>
                                                            <input id="productPrice" ref="priceRef" v-model="form.selling_price" type="number" min="0" step="any" inputmode="decimal"
                                                                class="form-control" :class="{ 'is-invalid': errors.selling_price }" placeholder="0">
                                                        </div>
                                                        <small class="text-muted">{{ isService ? 'per service' : isRecipe ? 'per serving' : isBundle ? 'per bundle' : `per ${unitWord}` }} · VAT included</small>
                                                        <small v-if="errors.selling_price" class="text-danger d-block">{{ errors.selling_price }}</small>
                                                        <!-- Bundle: is it a deal compared with buying the items one by one? -->
                                                        <small v-if="bundleDeal" class="d-block fw-medium" :class="bundleDeal.cls">{{ bundleDeal.text }}</small>
                                                    </div>
                                                    <div v-if="!isStockless" class="col-sm-6" @focusin="activeGuideKey = 'cost'" @focusout="activeGuideKey = null">
                                                        <label class="form-label" for="productCost">
                                                            Buying price <span class="text-muted">(optional)</span>
                                                            <FieldHelpTip
                                                                title="Buying price"
                                                                clue="True profit"
                                                                text="Unlocks real profit margin per item (not just sales) and flags quiet supplier price jumps when you receive new stock."
                                                                example="Sell at <strong>KSh 250</strong>, buy at <strong>KSh 180</strong> → PaySol tracks <strong>28% margin</strong> and warns if a supplier raises it to KSh 205."
                                                            />
                                                        </label>
                                                        <div class="input-group">
                                                            <span class="input-group-text">KSh</span>
                                                            <input id="productCost" v-model="form.cost_price" type="number" min="0" step="any" inputmode="decimal" class="form-control" placeholder="0">
                                                        </div>
                                                        <small v-if="margin !== null" class="text-muted">Margin {{ margin }}%</small>
                                                    </div>
                                                    <!-- Recipe or bundle: the cost is worked out from what it's made of, not typed -->
                                                    <div v-if="isMade" class="col-sm-4">
                                                        <div class="form-label">{{ isBundle ? 'Cost of the bundle' : 'Cost of one' }}</div>
                                                        <div class="recipe-cost-box">{{ componentLines.length ? money(componentTotals.cost) : '-' }}</div>
                                                        <small class="text-muted">{{ margin !== null ? `Margin ${margin}%` : isBundle ? 'from the items' : 'from the ingredients' }}</small>
                                                        <small v-if="componentLines.length && !componentTotals.complete" class="text-warning d-block">Cost incomplete</small>
                                                    </div>
                                                    <div v-if="isMade" class="col-sm-4">
                                                        <div class="form-label">{{ isBundle ? 'You can put together' : 'You can make' }}</div>
                                                        <div class="recipe-cost-box" :class="{ 'text-danger': componentTotals.canMake === 0 }">{{ componentTotals.canMake ?? '-' }}</div>
                                                        <small class="text-muted">{{ componentTotals.limitedBy ? `limited by ${componentTotals.limitedBy}` : 'from the stock you have now' }}</small>
                                                    </div>
                                                    <!-- Supply (no selling price): keep stock and reorder level on one line together -->
                                                    <div v-if="isSupply" class="col-sm-6 d-none d-sm-block" aria-hidden="true"></div>
                                                    <div v-if="!isStockless" class="col-sm-6">
                                                        <label class="form-label" for="productOpening">Stock now <span class="text-muted">(optional)</span></label>
                                                        <div class="input-group">
                                                            <input id="productOpening" v-model="form.opening_stock" type="number" min="0" step="any" inputmode="decimal" class="form-control"
                                                                :class="{ 'is-invalid': errors.opening_stock || errors.branch_id }" placeholder="0">
                                                            <span class="input-group-text">{{ unitShort(form.unit) }}</span>
                                                        </div>
                                                        <small class="text-muted">{{ branches.length > 1 ? `at ${branchName}` : `counted in ${unitStockWord}` }}</small>
                                                        <!-- Tots: stock is in ml, so show it in bottles too -->
                                                        <small v-if="bottleMl && form.unit === 'ml' && Number(form.opening_stock)" class="text-muted d-block">
                                                            = {{ Math.round((Number(form.opening_stock) / bottleMl) * 100) / 100 }} bottles of {{ bottleMl }} ml
                                                        </small>
                                                        <small v-if="errors.branch_id" class="text-danger d-block">{{ errors.branch_id }}</small>
                                                    </div>
                                                    <!-- Reorder level: beside the stock it watches, no longer folded away (Kelvin, 29 Nov 2026: "it is hidden") -->
                                                    <div v-if="!isStockless" class="col-sm-6" @focusin="activeGuideKey = 'reorder'" @focusout="activeGuideKey = null">
                                                        <label class="form-label" for="productReorder">
                                                            Reorder level <span class="text-muted">(optional)</span>
                                                            <FieldHelpTip
                                                                title="Reorder level"
                                                                clue="Stockout alerts"
                                                                text="PaySol flags this item as Low Stock once it hits this number so fast movers never run dry on busy days."
                                                                example="Set <strong>12</strong> on Tusker 500ml → get a restock alert before Friday evening."
                                                            />
                                                        </label>
                                                        <div class="input-group">
                                                            <input id="productReorder" ref="reorderRef" v-model="form.reorder_level" type="number" min="0" step="any" inputmode="decimal" class="form-control"
                                                                :class="{ 'is-invalid': errors.reorder_level }" placeholder="e.g. 12">
                                                            <span class="input-group-text">{{ unitShort(form.unit) }}</span>
                                                        </div>
                                                        <small v-if="errors.reorder_level" class="text-danger d-block">{{ errors.reorder_level }}</small>
                                                        <small v-else-if="Number(form.reorder_level) > 0 && Number(form.opening_stock) > 0 && Number(form.opening_stock) <= Number(form.reorder_level)" class="text-warning d-block">
                                                            Already at or below this level: it'll show as Low stock straight away
                                                        </small>
                                                        <small v-else class="text-muted">shows as Low stock at this number</small>
                                                    </div>
                                                    <!-- VAT (not for supplies: they're never sold) -->
                                                    <div v-if="!isSupply" class="col-12">
                                                        <label class="form-label d-block">VAT</label>
                                                        <div class="d-flex flex-wrap align-items-center gap-2">
                                                            <button v-for="v in VAT_TYPES" :key="v.key" type="button" class="pack-chip" :class="{ 'is-on': form.vat_type === v.key }"
                                                                @click="form.vat_type = v.key">{{ v.label }}</button>
                                                            <small v-if="form.vat_type === 'standard_16' && Number(form.selling_price)" class="text-muted ms-sm-2">
                                                                Price includes KSh {{ vatInside(form.selling_price, form.vat_type).toLocaleString('en-KE') }} VAT
                                                            </small>
                                                        </div>
                                                    </div>

                                                    <!-- Counter Discount Controls (not for supplies) -->
                                                    <div v-if="!isSupply" class="col-12 pt-3 border-top">
                                                        <div class="d-flex align-items-center justify-content-between gap-2 flex-wrap mb-2">
                                                            <div>
                                                                <label class="form-label fw-semibold mb-0" for="productAllowDiscount">Counter Discount Policy</label>
                                                                <div class="text-muted small">Allow discounts on this item, and its own limit before approval. Who may give or approve discounts is set for the whole business.</div>
                                                            </div>
                                                            <div class="form-check form-switch design-switch mb-0">
                                                                <input id="productAllowDiscount" v-model="form.allow_discount" class="form-check-input" type="checkbox">
                                                                <label class="form-check-label small fw-medium" for="productAllowDiscount">
                                                                    {{ form.allow_discount ? 'Discounts Allowed' : 'No Discounts' }}
                                                                </label>
                                                            </div>
                                                        </div>

                                                        <div v-if="form.allow_discount" class="row g-2 align-items-end mt-1">
                                                            <div class="col-sm-7">
                                                                <label class="form-label small mb-1" for="productMaxDiscount">Max discount without approval</label>
                                                                <!-- KSh first: cashiers think in shillings off, not percentages (29 Nov 2026) -->
                                                                <div class="input-group">
                                                                    <button
                                                                        type="button"
                                                                        class="btn btn-sm"
                                                                        :class="form.max_discount_without_approval_type === 'fixed' ? 'btn-primary' : 'btn-white border'"
                                                                        @click="form.max_discount_without_approval_type = 'fixed'"
                                                                    >KSh</button>
                                                                    <button
                                                                        type="button"
                                                                        class="btn btn-sm"
                                                                        :class="form.max_discount_without_approval_type === 'percent' ? 'btn-primary' : 'btn-white border'"
                                                                        @click="form.max_discount_without_approval_type = 'percent'"
                                                                    >%</button>
                                                                    <input
                                                                        id="productMaxDiscount"
                                                                        v-model="form.max_discount_without_approval_value"
                                                                        type="number"
                                                                        min="0"
                                                                        :max="form.max_discount_without_approval_type === 'percent' ? 100 : undefined"
                                                                        step="any"
                                                                        inputmode="decimal"
                                                                        class="form-control"
                                                                        :placeholder="form.max_discount_without_approval_type === 'percent' ? 'e.g. 5' : 'e.g. 100'"
                                                                    >
                                                                </div>
                                                            </div>
                                                            <div class="col-sm-5">
                                                                <small class="text-muted d-block pb-1">
                                                                    Leave blank or <strong>0</strong> to require manager email OTP for any discount.
                                                                </small>
                                                            </div>

                                                            <!-- What the biggest discount does to the profit on one item, worked out as they type -->
                                                            <div v-if="discountCheck" class="col-12">
                                                                <div class="discount-check" :class="`is-${discountCheck.tone}`" role="status" aria-live="polite">
                                                                    <Icon :icon="discountCheck.icon" class="discount-check-icon" />
                                                                    <div class="flex-grow-1">
                                                                        <div class="fw-semibold">{{ discountCheck.title }}</div>
                                                                        <div class="small">{{ discountCheck.text }}</div>
                                                                        <div v-if="discountCheck.rows" class="discount-check-rows">
                                                                            <span v-for="row in discountCheck.rows" :key="row.label">{{ row.label }} <strong>{{ row.value }}</strong></span>
                                                                        </div>
                                                                        <button v-if="discountCheck.safeMax > 0" type="button" class="btn btn-link btn-sm p-0 mt-1"
                                                                            @click="useSafeDiscount">Set it to {{ money(discountCheck.safeMax) }}, half your profit</button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <!-- Services: who does it, and commission (28 Nov 2026) -->
                                            <div v-if="isService" class="bg-light rounded p-4 mb-3" @focusin="activeGuideKey = 'who'" @focusout="activeGuideKey = null">
                                                <h4 class="card-title mb-1">Who does it?</h4>
                                                <p class="text-muted small mb-3">Record which worker did each job, so you can see what each person brought in and pay their commission.</p>
                                                <!-- Commission is paid to whoever is recorded here, so it can't be off while commission is on (Kelvin, 28 Nov 2026) -->
                                                <div class="d-flex justify-content-between align-items-center gap-2 py-2 border-bottom">
                                                    <div>
                                                        <label class="fw-medium text-dark mb-0" for="productNeedsProvider">Record who did the work</label>
                                                        <div class="text-muted small">
                                                            {{ form.pays_commission
                                                                ? 'Needed for commission: the cashier picks the worker at each sale, or several who shared the job.'
                                                                : 'The cashier picks the worker at each sale, or several who shared the job (two washers on one car).' }}
                                                        </div>
                                                    </div>
                                                    <div class="form-check form-switch design-switch mb-0">
                                                        <input id="productNeedsProvider" v-model="form.needs_provider" class="form-check-input" type="checkbox" :disabled="form.pays_commission">
                                                    </div>
                                                </div>
                                                <div class="d-flex justify-content-between align-items-center gap-2 py-2">
                                                    <div>
                                                        <label class="fw-medium text-dark mb-0" for="productPaysCommission">Pay commission on this service</label>
                                                        <div class="text-muted small">The worker earns a share each time it's sold. Leave off for staff on a fixed wage.</div>
                                                    </div>
                                                    <div class="form-check form-switch design-switch mb-0">
                                                        <input id="productPaysCommission" v-model="form.pays_commission" class="form-check-input" type="checkbox"
                                                            @change="form.pays_commission && (form.needs_provider = true)">
                                                    </div>
                                                </div>
                                                <div v-if="form.pays_commission" class="row g-3 mt-0">
                                                    <div class="col-12">
                                                        <label class="form-label d-block">Paid as</label>
                                                        <div class="d-flex flex-wrap gap-2">
                                                            <button type="button" class="pack-chip" :class="{ 'is-on': form.commission_type === 'percent' }" @click="form.commission_type = 'percent'">% of price</button>
                                                            <button type="button" class="pack-chip" :class="{ 'is-on': form.commission_type === 'fixed_kes' }" @click="form.commission_type = 'fixed_kes'">Fixed KSh</button>
                                                        </div>
                                                    </div>
                                                    <div class="col-sm-6">
                                                        <label class="form-label" for="productCommission">Rate</label>
                                                        <div class="input-group">
                                                            <span v-if="form.commission_type === 'fixed_kes'" class="input-group-text">KSh</span>
                                                            <input id="productCommission" v-model="form.commission_value" type="number" min="0" step="any" inputmode="decimal" class="form-control"
                                                                :class="{ 'is-invalid': errors['commission.value'] }" :placeholder="form.commission_type === 'percent' ? 'e.g. 40' : 'e.g. 150'">
                                                            <span v-if="form.commission_type === 'percent'" class="input-group-text">%</span>
                                                        </div>
                                                        <small v-if="commissionExample" class="text-muted">{{ commissionExample }}</small>
                                                        <small v-if="errors['commission.value']" class="text-danger d-block">{{ errors['commission.value'] }}</small>
                                                    </div>
                                                    <div class="col-12">
                                                        <label class="form-label d-block">Worked out on the price</label>
                                                        <div class="d-flex flex-wrap gap-2">
                                                            <button v-for="b in COMMISSION_BASES" :key="b.key" type="button" class="pack-chip" :class="{ 'is-on': form.commission_basis === b.key }"
                                                                @click="form.commission_basis = b.key">{{ b.label }}</button>
                                                        </div>
                                                        <small class="text-muted">Always on what was paid after any discount. A different rate for one person is set on the service after saving.</small>
                                                    </div>
                                                </div>
                                            </div>

                                            <!-- Sold in other ways: packs, tots and the shop's own packaging sizes, all from one stock (28 Nov 2026) -->
                                            <div v-if="!isStockless && !isSupply" class="bg-light rounded p-4 mb-3" @focusin="activeGuideKey = 'packs'" @focusout="activeGuideKey = null">
                                                <h4 class="card-title mb-1">
                                                    Sold in other ways <span class="text-muted font-size-13 fw-normal">(optional)</span>
                                                    <FieldHelpTip
                                                        title="Sold in other ways"
                                                        clue="One stock pool"
                                                        text="Sell singles, crates, tots or the shop's own bottle sizes from the exact same stock count — no duplicate products needed."
                                                        example="Selling <strong>1 Crate (24)</strong> automatically deducts <strong>24 bottles</strong>; a <strong>25 ml tot</strong> takes 25 ml off the bottle."
                                                    />
                                                </h4>
                                                <p class="text-muted small mb-3">Sell the same stock by the pack, crate or tot. Stock is counted in {{ unitStockWord }}; each way of selling takes its size off.</p>
                                                <PackRows v-model="form.packs" :unit-label="unitRowLabel" :unit-price="form.selling_price" :errors="rawErrors"
                                                    :pack-types="packTypes" id="addPacks" @add-type="openPackTypeModal" />

                                                <!-- Quick adds: tots, the shop's packaging sizes, any measured amount -->
                                                <div class="d-flex flex-wrap align-items-center gap-2 mt-2">
                                                    <span class="text-muted small me-1">Add:</span>
                                                    <button type="button" class="pack-chip" @click="addTots()"><i class="mdi mdi-glass-cocktail me-1"></i>Tot / glass</button>
                                                    <button v-for="ps in packagingSizes" :key="ps.id" type="button" class="pack-chip" @click="addPackagingSize(ps)">{{ ps.name }} ({{ ps.formatted_size || `${Number(ps.quantity)} ${ps.unit}` }})</button>
                                                    <button type="button" class="pack-chip" @click="addMeasured()"><i class="mdi mdi-scale-balance me-1"></i>Any amount (measured)</button>
                                                </div>

                                                <!-- Tots: the bar's tot size, and how many tots this bottle gives -->
                                                <div v-if="hasTots" class="tot-box mt-3">
                                                    <div class="fw-semibold text-dark">Tot size your bar pours</div>
                                                    <div class="d-flex flex-wrap gap-2 mt-2">
                                                        <button v-for="n in TOT_SIZES" :key="n" type="button" class="pack-chip" :class="{ 'is-on': totMl === n }" @click="setTotSize(n)">{{ n }} ml</button>
                                                    </div>
                                                    <div v-if="totsPerBottle" class="alert alert-success py-2 px-3 mt-3 mb-0">
                                                        <i class="mdi mdi-bottle-wine-outline me-1"></i>
                                                        <strong>This {{ bottleMl }} ml bottle = {{ totsPerBottle }} tots</strong>
                                                        <span v-if="totLeftover"> (+{{ totLeftover }} ml left over, kept in stock)</span>
                                                    </div>
                                                    <small v-else class="text-muted d-block mt-2">Enter the bottle size above (e.g. 750 ml) to see how many tots it gives.</small>
                                                </div>
                                            </div>

                                            <!-- Price by quantity: ranges, off unless turned on (28 Nov 2026) -->
                                            <div v-if="!isStockless && !isSupply" class="bg-light rounded p-4 mb-3" @focusin="activeGuideKey = 'tiers'" @focusout="activeGuideKey = null">
                                                <div class="d-flex justify-content-between align-items-center gap-2">
                                                    <div>
                                                        <h4 class="card-title mb-1">Price by quantity <span class="text-muted font-size-13 fw-normal">(optional)</span></h4>
                                                        <div class="text-muted small">Charge a different price {{ unitWords.each }} depending on how many {{ unitWords.many }} the customer buys.</div>
                                                    </div>
                                                    <div class="form-check form-switch design-switch mb-0"><input id="productRangesAnchor" v-model="useRanges" class="form-check-input" type="checkbox" aria-label="Use price by quantity"></div>
                                                </div>
                                                <div v-if="useRanges" class="mt-3">
                                                    <!-- The price ladder (29 Nov 2026): one row per range, cheaper as the customer buys more -->
                                                    <div class="tier-list" role="list" aria-label="Price by quantity">
                                                        <!-- Step 1: the normal selling price, set above -->
                                                        <div class="tier-row is-base" :class="{ 'is-hit': tryHit === -1 }" role="listitem">
                                                            <span class="tier-step">1</span>
                                                            <div class="tier-qty">
                                                                <div class="tier-label">Customer buys</div>
                                                                <div class="tier-range">1 – {{ firstRangeTo }} {{ unitWords.short }}</div>
                                                            </div>
                                                            <div class="tier-price">
                                                                <div class="tier-label">Price {{ unitWords.each }}</div>
                                                                <div class="tier-range">{{ form.selling_price !== '' ? money(form.selling_price) : 'Set it above' }}</div>
                                                            </div>
                                                            <div class="tier-note"><span class="badge bg-light text-muted border"><i class="mdi mdi-lock-outline me-1"></i>Your selling price</span></div>
                                                            <span class="tier-remove"></span>
                                                        </div>

                                                        <!-- Each range the owner adds -->
                                                        <div v-for="(r, i) in form.price_ranges" :key="r._key" class="tier-row" :class="{ 'is-hit': tryHit === i }" role="listitem">
                                                            <span class="tier-step">{{ i + 2 }}</span>
                                                            <div class="tier-qty">
                                                                <label class="tier-label" :for="`tierFrom${i}`">From</label>
                                                                <div class="input-group input-group-sm tier-input">
                                                                    <input :id="`tierFrom${i}`" v-model="r.from" type="number" min="2" step="any" inputmode="decimal" class="form-control"
                                                                        :class="{ 'is-invalid': errors[`price_ranges.${i}.from`] }" placeholder="e.g. 40">
                                                                    <span class="input-group-text">{{ unitWords.short }}</span>
                                                                </div>
                                                                <small class="text-muted">{{ rangeTo(i) }}</small>
                                                            </div>
                                                            <div class="tier-price">
                                                                <label class="tier-label" :for="`tierPrice${i}`">Price {{ unitWords.each }}</label>
                                                                <div class="input-group input-group-sm tier-input">
                                                                    <span class="input-group-text">KSh</span>
                                                                    <input :id="`tierPrice${i}`" v-model="r.price" type="number" min="0" step="any" inputmode="decimal" class="form-control"
                                                                        :class="{ 'is-invalid': errors[`price_ranges.${i}.price`] }" placeholder="0">
                                                                </div>
                                                            </div>
                                                            <div class="tier-note">
                                                                <span v-if="tierNote(i)" class="badge" :class="tierNote(i).cls">{{ tierNote(i).text }}</span>
                                                            </div>
                                                            <button type="button" class="btn btn-sm btn-soft-danger border border-danger-subtle tier-remove" title="Remove this range"
                                                                @click="form.price_ranges.splice(i, 1)"><i class="mdi mdi-delete-outline"></i></button>
                                                        </div>
                                                    </div>

                                                    <small v-for="m in rangeMessages" :key="m" class="text-danger d-block mt-2">{{ m }}</small>

                                                    <!-- No range yet: quick starts; always: a dashed Add button -->
                                                    <div v-if="!form.price_ranges.length" class="d-flex flex-wrap align-items-center gap-2 mt-3">
                                                        <span class="text-muted small">Quick start:</span>
                                                        <button v-for="n in quickTiers" :key="n" type="button" class="pack-chip" @click="addRange(n)">{{ n }} {{ unitWords.short }} or more</button>
                                                    </div>
                                                    <button type="button" class="tier-add mt-2" @click="addRange()">
                                                        <i class="mdi mdi-plus"></i> Add a range <small class="text-muted fw-normal ms-1">· a lower price for bigger buyers</small>
                                                    </button>

                                                    <!-- Try it: which row applies, the price each, the total and the saving (a guide; the Counter asks the server) -->
                                                    <div class="tier-try mt-3">
                                                        <div class="d-flex align-items-center gap-2 flex-wrap">
                                                            <span class="fw-semibold text-dark"><i class="mdi mdi-calculator-variant-outline me-1"></i>Try it</span>
                                                            <label for="tryQty" class="mb-0 text-muted">customer buys</label>
                                                            <div class="input-group input-group-sm" style="width: 130px">
                                                                <input id="tryQty" v-model="tryQty" type="number" min="1" step="any" class="form-control">
                                                                <span class="input-group-text">{{ unitWords.short }}</span>
                                                            </div>
                                                        </div>
                                                        <div class="tier-try-result">
                                                            <span><span class="text-muted">Price</span> <strong>{{ money(tryEach) }}</strong> <span class="text-muted">{{ unitWords.eachWord }}</span></span>
                                                            <span><span class="text-muted">Total</span> <strong>{{ money(tryTotal) }}</strong></span>
                                                            <span v-if="trySaving > 0" class="badge bg-success bg-soft text-success">Saves {{ money(trySaving) }}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <!-- More details (folded) -->
                                            <div class="bg-light rounded p-4">
                                                <a href="javascript:void(0);" class="d-flex align-items-center text-dark" @click="showMore = !showMore">
                                                    <h4 class="card-title mb-0 flex-grow-1">More details</h4>
                                                    <small class="text-muted me-2">{{ moreSummary }}</small>
                                                    <i class="mdi fs-4" :class="showMore ? 'mdi-chevron-up' : 'mdi-chevron-down'"></i>
                                                </a>
                                                <div v-show="showMore" class="row g-3 mt-1">
                                                    <div class="col-md-6" @focusin="activeGuideKey = 'brand'" @focusout="activeGuideKey = null">
                                                        <label class="form-label" for="productBrand">
                                                            Brand
                                                            <FieldHelpTip
                                                                title="Brand"
                                                                clue="Brand comparison"
                                                                text="Lets you compare whole brands side by side to see which manufacturers bring the most profit."
                                                                example="Compare <strong>EABL</strong> vs. <strong>KWAL</strong> across all their products at once."
                                                            />
                                                        </label>
                                                        <input id="productBrand" ref="brandRef" v-model.trim="form.brand" maxlength="120" class="form-control" placeholder="e.g. EABL, Brookside"
                                                            @blur="refreshFamilySuggestion()">
                                                    </div>
                                                    <!-- The family and size now sit in Basic Information (28 Nov 2026) -->
                                                    <div class="col-md-6">
                                                        <label class="form-label" for="productSku">SKU / your own code</label>
                                                        <input id="productSku" v-model.trim="form.sku" maxlength="60" class="form-control" placeholder="Optional">
                                                    </div>
                                                    <div class="col-12">
                                                        <label class="form-label" for="productDesc">Description</label>
                                                        <textarea id="productDesc" v-model.trim="form.description" rows="2" maxlength="2000" class="form-control" placeholder="Anything staff should know"></textarea>
                                                    </div>
                                                    <div class="col-md-6">
                                                        <label class="form-label" for="productBarcode">Barcode</label>
                                                        <input id="productBarcode" v-model.trim="form.barcode" class="form-control" :class="{ 'is-invalid': errors.barcode }" inputmode="numeric"
                                                            :placeholder="noBarcode ? (form.generate_barcode ? 'A PaySol code will be made' : 'None') : ''">
                                                        <div class="invalid-feedback">{{ errors.barcode }}</div>
                                                        <div v-if="noBarcode && !form.barcode" class="form-check mt-2">
                                                            <input id="productGenCode" v-model="form.generate_barcode" class="form-check-input" type="checkbox">
                                                            <label class="form-check-label" for="productGenCode">Make a PaySol code I can print on a label</label>
                                                        </div>
                                                    </div>
                                                    <div v-if="branches.length > 1" class="col-md-6">
                                                        <label class="form-label" for="productBranch">Stock is at</label>
                                                        <select id="productBranch" v-model="form.branch_id" class="form-select">
                                                            <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}{{ b.is_main ? ' (main)' : '' }}</option>
                                                        </select>
                                                    </div>
                                                    <div class="col-12">
                                                        <label class="form-label" for="productKeywords">Search words</label>
                                                        <input id="productKeywords" v-model="keywordsText" class="form-control" placeholder="Other names people use, separated by commas: e.g. baridi, lager">
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- Right: summary, save & plain-English owner guide -->
                                        <div class="col-lg-4 d-flex flex-column gap-3">
                                            <div class="card border shadow-none product-add-summary mb-0">
                                                <div class="card-body">
                                                    <h4 class="card-title mb-3">Summary</h4>
                                                    <div class="d-flex align-items-center gap-3 mb-3">
                                                        <div class="product-photo is-small flex-shrink-0">
                                                            <img v-if="photoPreview || suggestedImage" :src="photoPreview || suggestedImage" alt="">
                                                            <i v-else class="mdi mdi-package-variant-closed"></i>
                                                        </div>
                                                        <div class="min-w-0">
                                                            <div class="fw-semibold text-dark text-truncate">{{ form.name || 'New product' }}</div>
                                                            <small class="text-muted">{{ isSupply ? 'Not for sale' : `${money(form.selling_price || null)} a ${isRecipe ? 'serving' : isBundle ? 'bundle' : unitWord}` }}<template v-if="form.packs.length"> · {{ form.packs.length }} {{ form.packs.length === 1 ? 'pack' : 'packs' }}</template></small>
                                                        </div>
                                                    </div>

                                                    <div class="detail-line"><span>Details from</span><span>{{ sourceLabel }}</span></div>
                                                    <div v-if="!isStockless" class="detail-line"><span>Barcode</span><span>{{ form.barcode || (noBarcode && form.generate_barcode ? 'PaySol code' : 'None') }}</span></div>
                                                    <div v-if="familyChosen" class="detail-line"><span>Family</span><span>{{ familyChosenLabel }}</span></div>
                                                    <div v-if="!isStockless" class="detail-line"><span>Stock now</span><span>{{ Number(form.opening_stock) ? `${form.opening_stock} ${unitShort(form.unit)}` : 'Not counted yet' }}</span></div>
                                                    <div v-if="isMade" class="detail-line"><span>{{ isBundle ? 'Items' : 'Ingredients' }}</span><span>{{ componentLines.length || 'None yet' }}</span></div>
                                                    <div v-if="isMade" class="detail-line"><span>{{ isBundle ? 'Cost of the bundle' : 'Cost of one' }}</span><span>{{ componentLines.length ? money(componentTotals.cost) : '-' }}</span></div>
                                                    <div v-if="isMade" class="detail-line"><span>{{ isBundle ? 'Can put together' : 'Can make' }}</span><span>{{ componentTotals.canMake ?? '-' }}</span></div>
                                                    <div v-if="isService" class="detail-line"><span>Done by</span><span>{{ form.needs_provider ? 'Picked at the Counter' : 'Not asked' }}</span></div>
                                                    <div v-if="isService" class="detail-line"><span>Commission</span><span>{{ commissionSummary }}</span></div>

                                                    <div v-if="willPropose" class="legal-note is-info mt-3">
                                                        PaySol doesn't know this barcode yet. Saving shares the name and category with the PaySol catalogue (checked by our team), so the next shop that scans it gets it filled in. Your price stays yours.
                                                    </div>
                                                    <small class="d-block text-muted mt-3">The save buttons are at the bottom, after every section.</small>
                                                </div>
                                            </div>

                                            <!-- Owner's Guide (Kelvin's): the rows follow what is being added; new rows marked NEW (28 Nov 2026) -->
                                            <div class="card border shadow-none mb-0">
                                                <div class="card-body">
                                                    <h4 class="card-title mb-1">What these details unlock</h4>
                                                    <p class="text-muted font-size-12 mb-3 lh-base">
                                                        {{ isService ? 'Only a name and price are required. Add these to see who earns what and which services pay.' : isRecipe ? 'A name, a price and at least one ingredient are required. The ingredients keep stock and profit true.' : isBundle ? 'A name, a price and at least one item are required. The items keep stock and profit true.' : isSupply ? 'Only a name is required. Supplies are counted like stock but never sold at the Counter.' : 'Only a name and price are required to sell. Add any of these to unlock deeper owner reports — click a row to jump to that field.' }}
                                                    </p>

                                                    <div class="guide-list">
                                                        <button v-for="g in guideRows" :key="g.key" type="button" class="guide-item" :class="{ 'is-active': activeGuideKey === g.key }"
                                                            @click="focusGuideField(g.key)">
                                                            <span class="guide-icon" :class="g.tone"><i class="mdi" :class="g.icon"></i></span>
                                                            <div class="guide-content">
                                                                <div class="guide-head">
                                                                    <span class="guide-title">{{ g.title }} <span v-if="g.isNew" class="badge bg-primary bg-soft text-primary font-size-10 ms-1">NEW</span></span>
                                                                    <i class="mdi mdi-arrow-top-left guide-jump"></i>
                                                                </div>
                                                                <div class="guide-desc" v-html="g.desc"></div>
                                                            </div>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                            <!-- Same family: the other sizes, below the guide (Kelvin, 28 Nov 2026) -->
                                            <div v-if="familyMembers.length && !familyDeclined" class="card border shadow-none mb-0">
                                                <div class="card-body">
                                                    <h4 class="card-title mb-1">{{ familyChosen ? 'Same family' : 'Suggested family' }}</h4>
                                                    <p class="text-muted font-size-12 mb-2">{{ familyName }} in your shop. Each size has its own price and stock.</p>
                                                    <div v-for="m in familyMembers" :key="m.id || m.name" class="family-member">
                                                        <div class="min-w-0">
                                                            <div class="fw-medium text-dark text-truncate">{{ m.size || m.name }}</div>
                                                            <small v-if="m.per100" class="text-muted">{{ m.per100 }}</small>
                                                        </div>
                                                        <div class="text-end">
                                                            <div v-if="m.price !== null" class="fw-semibold text-dark">{{ money(m.price) }}</div>
                                                            <small v-if="m.stock !== null" :class="m.low ? 'text-danger' : 'text-muted'">{{ m.stock }} in stock</small>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <!-- Save, at the bottom so every section is passed first (Kelvin, 28 Nov 2026) -->
                                        <div class="col-12">
                                            <div class="save-bar">
                                                <div class="flex-grow-1 min-w-0">
                                                    <div class="fw-semibold text-dark mb-1">Before you save</div>
                                                    <div class="d-flex flex-wrap gap-2">
                                                        <span v-for="c in saveChecks" :key="c.label" class="save-check" :class="{ 'is-done': c.done }">
                                                            <i class="mdi" :class="c.done ? 'mdi-check' : 'mdi-circle-small'"></i>{{ c.label }}
                                                        </span>
                                                    </div>
                                                    <small class="text-muted d-block mt-1">{{ isSupply ? 'Only a name is required.' : isMade ? `A name, a price and at least one ${isBundle ? 'item' : 'ingredient'} are required.` : 'Only name and price are required.' }} Grey items are optional but unlock reports.<template v-if="isEditing && editItemsLocked"> The {{ isBundle ? 'items' : 'ingredients' }} are kept as they are.</template></small>
                                                </div>
                                                <div class="d-flex flex-wrap gap-2 align-items-center">
                                                    <template v-if="isEditing">
                                                        <router-link :to="`/products/${editId}`" class="btn btn-link text-muted">Cancel</router-link>
                                                        <button type="submit" class="btn btn-primary waves-effect waves-light px-4">
                                                            <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
                                                            <i v-else class="mdi mdi-content-save me-1"></i>Save changes
                                                        </button>
                                                    </template>
                                                    <template v-else>
                                                        <button type="button" class="btn btn-link text-muted" @click="startOver()">Start over</button>
                                                        <button type="button" class="btn btn-white waves-effect" @click="save('view')">
                                                            <span v-if="saving === 'view'" class="spinner-border spinner-border-sm me-1"></span>Add &amp; view product
                                                        </button>
                                                        <button type="submit" class="btn btn-primary waves-effect waves-light px-4">
                                                            <span v-if="saving === 'next'" class="spinner-border spinner-border-sm me-1"></span>
                                                            <i v-else class="mdi mdi-plus me-1"></i>Add &amp; next
                                                        </button>
                                                    </template>
                                                </div>
                                            </div>
                                        </div>
                                    </fieldset>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <ImageToast :status="toastStatus" :title="toastTitle" :message="toastMessage" :image="toastImage"
        :imageHeight="70" @hide="toastStatus = null" />

    <!-- Leave-without-saving guard and the save-time review (informative, not blocking) -->
    <UnsavedChangesConfirm ref="leaveModal" modalId="productLeaveModal"
        title="Leave without saving?"
        message="This product isn't saved yet. Keep what you've keyed in as a draft to pick up later (photos aren't kept), or leave without saving."
        stayText="Keep editing" leaveText="Leave without saving" draftText="Save draft & leave"
        @draft="draft.save(); guard.leave()"
        @confirm="draft.clear(); guard.leave()" @cancel="guard.stay()" />
    <SaveReviewConfirm ref="reviewModal" modalId="productReviewModal"
        title="Add it as it is?" subtitle="A quick look before it goes in."
        :keyed="reviewSummary" :missing="reviewMissing" :saving="!!saving"
        saveText="Save anyway" @save="reviewSaveAnyway" @back="reviewAddFirst" />

    <!-- Add your own pack type (crate / box / tray…): the count starts empty so it's always chosen -->
    <PackTypeAddModal ref="packTypeModal" :existing="packTypes" @created="onPackTypeCreated" />

    <!-- Quick-create a category without leaving the form (opened from the category search) -->
    <QuickCreate ref="quickCreate" @created="onQuickCreated" />
</template>

<script setup>
// ---------------------------------------------------------------
// Products.Add — add a product, barcode first (owner, manager).
//
// Kelvin's console page (Products.POS.add.vue) moved to the business app on
// 12 Nov 2026 and updated with what we learnt from Kaunta POS:
//   1. Scan (Barcode.Lookup): your shop → PaySol catalogue → Open Food Facts.
//      "You already sell this" stops a duplicate before any typing.
//   2. The form, short: photo (upload or camera), name, category, Sold by;
//      selling / buying / stock in one row; VAT chips; packs inline with an
//      optional barcode each; the rest folded under More details.
//   3. Add & next keeps the form going (category, VAT and unit stay), puts the
//      cursor back in the barcode box and counts what was added.
//
// API: GET /tenant/products/lookup, GET /tenant/products/categories,
// GET /tenant/branches, POST /tenant/products, POST /tenant/products/{id}/image.
// A typed-in item with a real barcode and a category is proposed to the
// shared catalogue by the API (unchecked) unless the person turns it off.
//
// 28 Nov 2026, the products rework (design board "Add product", QA UI-01..19):
//   - Product or Service at the top; services drop stock and ask who did it
//     and the commission (percent or fixed KSh, worked out Without / With VAT).
//   - The business's own categories (GET/POST /tenant/categories).
//   - Size as a number + unit; the family is suggested from name, brand and
//     size (GET /tenant/product-families/suggest) and only set on a tap.
//   - Sold in other ways: packs, the shop's packaging sizes, tots from a bottle
//     (stock counted in ml) and any measured amount.
//   - Price by quantity (ranges). The preview here is only a guide; the
//     Counter's price always comes from the server (POST /pricing/quote).
//   - Save buttons moved to the bottom; the Same family card sits under the guide.
// ---------------------------------------------------------------
import { ref, reactive, computed, watch, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'

// API
import ProductsAPI from '@/api/products'
import BranchesAPI from '@/api/branches'

// Components
import BarcodeLookup from './components/Barcode.Lookup.vue'
import PackRows from '@/components/Data-tools/Pack.Rows.vue'
import SelectSearchBox from '@/components/SelectSearchBox.vue'
import ImageToast from '@/components/ImageToast.vue'
import FieldHelpTip from '@/components/Guidance/FieldHelpTip.vue'
import ProductComponents from './components/Product.Components.vue'
import UnsavedChangesConfirm from '@/components/guards/UnsavedChangesConfirm.vue'
import SaveReviewConfirm from '@/components/guards/SaveReviewConfirm.vue'
import PackTypeAddModal from '@/components/Data-tools/PackType.Add.modal.vue'
import QuickCreate from './components/QuickCreate.modal.vue'
import { useUnsavedGuard } from '@/composables/useUnsavedGuard'
import { useFormDraft } from '@/composables/useFormDraft'
import DraftRestoreBanner from '@/components/guards/DraftRestoreBanner.vue'
import { useFieldFocus } from '@/composables/useFieldFocus'

// Utils
import {
    UNITS, SMALL_UNITS, VAT_TYPES, SOURCE_META, SIZE_UNITS, PACK_FORMATS, TOT_SIZES, UNIT_WORDS, DURATIONS, COMMISSION_BASES,
    unitShort, vatInside, money, sizeInMl,
} from './helpers/productMeta'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'
import { usePlatformBrandingStore } from '@/stores/platformBranding'

const platformBranding = usePlatformBrandingStore()
const router = useRouter()
const route = useRoute()

// Page state
const lookupRef = ref(null)
const nameRef = ref(null)
const priceRef = ref(null)
const brandRef = ref(null)
const reorderRef = ref(null)
const activeGuideKey = ref(null)

// A guide row jumps to its field; brand and reorder level sit in the fold
async function focusGuideField(key) {
    activeGuideKey.value = key
    if (key === 'brand') showMore.value = true   // reorder level left the fold on 29 Nov 2026
    await nextTick()
    const target = {
        family: 'productSizeValue',
        brand: 'productBrand',
        cost: 'productCost',
        packs: 'addPacks',
        reorder: 'productReorder',
        tiers: 'productRangesAnchor',
        who: 'productNeedsProvider',
        commission: 'productPaysCommission',
        duration: 'productName',
        ingredients: 'recipeIngredientSearch',
        recipeprice: 'productPrice',
    }[key]
    if (key === 'reorder') return reorderRef.value?.focus()
    if (key === 'tiers' && !useRanges.value) useRanges.value = true
    await nextTick()
    const el = document.getElementById(target)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    if (el && typeof el.focus === 'function') el.focus({ preventScroll: true })
}
const showInputs = ref(false)
const noBarcode = ref(false)
const searching = ref(false)
const saving = ref('')            // '' | 'next' | 'view'
const showMore = ref(false)
const addedCount = ref(0)
const lookup = ref(null)          // the API's lookup answer

// Data for the pickers
const categories = ref([])         // the business's own categories (tenant_categories)
const branches = ref([])
const packagingSizes = ref([])     // the shop's own sizes: Chupa ndogo 250 ml…
const packTypes = ref([])          // merged PaySol + own pack-types reference (Prompt 20, 1 Dec 2026)
const packTypeModal = ref(null)
const quickCreate = ref(null)      // the "Add a new category" quick-create modal
const creatingCategory = ref(false)

// What can be added (all five since 29 Nov 2026)
const PRODUCT_TYPES = [
    { key: 'goods', label: 'Product' },
    { key: 'service', label: 'Service' },
    { key: 'recipe', label: 'Recipe' },   // 29 Nov 2026: cocktails, smoothies, meals (Prompt 22)
    { key: 'bundle', label: 'Bundle' },   // 29 Nov 2026: items sold together at one price (Prompt 10)
    { key: 'supply', label: 'Supply' },   // 29 Nov 2026: bought for the business, not sold (Prompt 11); saved as goods, is_for_sale false
]

// Bundle extra photos (up to 3 besides the main photo; the API allows 4 in all)
const extraPhotos = ref([])   // [{ file, url }]
function pickExtraPhoto(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || extraPhotos.value.length >= 3) return
    if (file.size > 2 * 1024 * 1024) {
        rawErrors.value = { ...rawErrors.value, file: ['That photo is over 2 MB. Choose a smaller one.'] }
        return
    }
    extraPhotos.value = [...extraPhotos.value, { file, url: URL.createObjectURL(file) }]
}
function removeExtraPhoto(i) {
    URL.revokeObjectURL(extraPhotos.value[i].url)
    extraPhotos.value = extraPhotos.value.filter((_, n) => n !== i)
}
function clearExtraPhotos() {
    extraPhotos.value.forEach((p) => URL.revokeObjectURL(p.url))
    extraPhotos.value = []
}

// Recipe state (29 Nov 2026): the lines live outside `form` so "Add & next" can keep or clear them on purpose
const componentLines = ref([])
const componentTotals = ref({ cost: 0, complete: true, missing: [], canMake: null, limitedBy: '' })
const componentsRef = ref(null)

// The form. category_id is the PaySol catalogue's (from a scan, used to share
// the item with the catalogue); tenant_category_id is the shop's own.
const blankForm = () => ({
    type: 'goods', name: '', category_id: null, tenant_category_id: null, unit: 'piece',
    selling_price: '', cost_price: '', opening_stock: '', vat_type: 'standard_16',
    allow_discount: true, max_discount_without_approval_type: 'fixed', max_discount_without_approval_value: '',
    packs: [], brand: '', description: '', barcode: '', sku: '',
    size_value: '', size_unit: 'ml', pack_format: '', family_id: null,
    price_ranges: [],
    service_duration_min: '', needs_provider: true, pays_commission: false,
    commission_type: 'percent', commission_value: '', commission_basis: 'before_tax',
    reorder_level: '', branch_id: null, generate_barcode: true,
    catalogue_product_id: null, catalogue_group_key: null, lookup_source: 'manual',
})
const form = reactive(blankForm())
const keywordsText = ref('')
const rawErrors = ref({})          // the API's 422 errors as sent (packs.0.barcode…)
const errors = computed(() => Object.fromEntries(Object.entries(rawErrors.value).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])))

// Photo
const photoFile = ref(null)
const photoPreview = ref('')
const suggestedImage = ref('')

// Toast
const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')
const toastImage = ref(null)

// ---- Derived ----
const categoryOptions = computed(() => categories.value.map((c) => ({ label: c.parent ? `${c.parent.name} › ${c.name}` : c.name, value: c.id })))
const unitWord = computed(() => ({ piece: 'piece', kg: 'kilo', litre: 'litre', metre: 'metre', ml: 'ml', g: 'gram' }[form.unit] || 'piece'))
const isService = computed(() => form.type === 'service')
const isRecipe = computed(() => form.type === 'recipe')
const isBundle = computed(() => form.type === 'bundle')
const isSupply = computed(() => form.type === 'supply')
// Made from other products (recipes and bundles): the cost and "how many" come from what they're made of
const isMade = computed(() => isRecipe.value || isBundle.value)
// Services, recipes and bundles hold no stock of their own: no size, packs, ranges, opening stock or reorder level
const isStockless = computed(() => isService.value || isMade.value)
// The worked-out cost goes into cost_price so the margin and discount checks work unchanged
watch(() => [isMade.value, componentTotals.value.cost, componentLines.value.length], ([made, cost, count]) => {
    if (made) form.cost_price = count ? cost : ''
})
// Bundle vs buying the items one by one: a deal, the same, or dearer (an informed price)
const bundleDeal = computed(() => {
    if (!isBundle.value || !componentLines.value.length) return null
    const separate = componentTotals.value.separatePrice
    const price = Number(form.selling_price)
    if (!(separate > 0) || !(price > 0)) return null
    const diff = Math.round((separate - price) * 100) / 100
    if (diff > 0) return { text: `Customers save ${money(diff)} (${Math.round((diff / separate) * 100)}%) against ${money(separate)} bought separately`, cls: 'text-success' }
    if (diff === 0) return { text: `Same as buying the items separately (${money(separate)})`, cls: 'text-muted' }
    return { text: `Costs ${money(-diff)} more than buying the items separately (${money(separate)})`, cls: 'text-warning' }
})
const isSmallUnit = computed(() => SMALL_UNITS.some((u) => u.key === form.unit))
const unitWords = computed(() => UNIT_WORDS[form.unit] || UNIT_WORDS.piece)
const unitStockWord = computed(() => (isSmallUnit.value ? unitShort(form.unit) : `${unitWord.value}s`))
const unitRowLabel = computed(() => (isSmallUnit.value ? unitShort(form.unit) : `${capital(unitWord.value)}s`))
const branchName = computed(() => branches.value.find((b) => b.id === form.branch_id)?.name || 'the main branch')
const margin = computed(() => {
    const p = Number(form.selling_price)
    const c = Number(form.cost_price)
    return p > 0 && c > 0 ? Math.round(((p - c) / p) * 1000) / 10 : null
})
// Discount check (29 Nov 2026): turn the max discount into shillings and compare it with the profit on one item.
// Red when it sells below cost, amber when it eats most of the profit, green when there's room to spare.
// The server still enforces the limit at the counter; this is only to help the owner choose a sensible number.
const round2 = (n) => Math.round(n * 100) / 100
const discountCheck = computed(() => {
    if (!form.allow_discount) return null
    const value = Number(form.max_discount_without_approval_value)
    const price = Number(form.selling_price)
    if (!(value > 0) || !(price > 0)) return null
    const isPercent = form.max_discount_without_approval_type === 'percent'
    const off = round2(isPercent ? (price * value) / 100 : value)
    const pctOff = Math.round((off / price) * 1000) / 10
    const cost = Number(form.cost_price)

    // No buying price: we can only show what the discount means, not whether it's safe
    if (!(cost > 0)) {
        return {
            tone: 'info', icon: 'ri:information-line', title: 'Add a buying price to check this',
            text: `The biggest discount is ${isPercent ? money(off) : `${pctOff}% of the price`} on one item. Without a buying price PaySol can't tell if it still makes a profit.`,
        }
    }

    const profit = round2(price - cost)
    const after = round2(price - off)
    // Bulk prices are lower still, so the worst case is the discount on the cheapest step
    const lowest = Math.min(price, ...sortedRanges.value.map((r) => r.price))
    const lowestAfter = round2(lowest - off)
    const keep = round2(after - cost)
    const rows = [
        { label: 'Sells at', value: money(Math.max(after, 0)) },
        { label: 'You paid', value: money(cost) },
        { label: keep >= 0 ? 'You keep' : 'You lose', value: money(Math.abs(keep)) },
    ]
    const safeMax = profit > 0 ? Math.floor(profit / 2) : 0

    if (profit <= 0) {
        return { tone: 'danger', icon: 'ri:error-warning-line', title: 'This item already sells at or below cost',
            text: `Selling at ${money(price)} and buying at ${money(cost)} leaves no profit, so any discount is a loss. Check the prices above.`, rows }
    }
    if (keep < 0) {
        return { tone: 'danger', icon: 'ri:error-warning-line', title: 'This discount sells below cost',
            text: `A cashier could give ${money(off)} off without asking anyone, and the business would lose ${money(-keep)} on every item.`, rows, safeMax }
    }
    if (keep === 0) {
        return { tone: 'warning', icon: 'ri:alert-line', title: 'This discount wipes out the profit',
            text: `At ${money(off)} off the item sells at exactly what you paid.`, rows, safeMax }
    }
    if (lowest < price && lowestAfter < cost) {
        return { tone: 'warning', icon: 'ri:alert-line', title: 'Fine alone, a loss on bulk prices',
            text: `On the cheapest bulk price (${money(lowest)}) the same ${money(off)} off sells below cost.`, rows, safeMax: Math.max(Math.floor((lowest - cost) / 2), 0) }
    }
    const eaten = Math.round((off / profit) * 100)
    if (eaten > 50) {
        return { tone: 'warning', icon: 'ri:alert-line', title: `Eats ${eaten}% of your profit`,
            text: `Still a profit, but a small one. Many owners keep counter discounts under half the profit.`, rows, safeMax }
    }
    return { tone: 'success', icon: 'ri:checkbox-circle-line', title: 'Still a healthy profit',
        text: `The biggest discount uses ${eaten}% of your profit on one item.`, rows }
})
// One tap to a sensible limit: half the profit, in shillings
function useSafeDiscount() {
    const safe = discountCheck.value?.safeMax
    if (!(safe > 0)) return
    form.max_discount_without_approval_type = 'fixed'
    form.max_discount_without_approval_value = safe
}
const sourceLabel = computed(() => SOURCE_META[form.lookup_source]?.label || 'Typed in')
const lookupSourceIsOpen = computed(() => String(form.lookup_source).startsWith('open'))
const introText = computed(() => {
    if (noBarcode.value) return 'No barcode: fill in the details. PaySol can make a code for you to print on a label.'
    if (lookup.value?.source === 'catalogue') return 'Found in the PaySol catalogue. Check the details, then set your price.'
    if (lookupSourceIsOpen.value) return `Found on ${sourceLabel.value}. Check the details, then set your price.`
    return 'Not found anywhere yet. Fill in the details below to register it.'
})
// The API proposes a real, unknown barcode with a category to the catalogue
const willPropose = computed(() => !form.catalogue_product_id && !!form.category_id && /^\d{8}$|^\d{12,14}$/.test(form.barcode || '') && !/^2\d{12}$/.test(form.barcode))
const moreSummary = computed(() => [form.brand, form.sku && `SKU ${form.sku}`].filter(Boolean).join(' · ') || (isStockless.value ? 'brand, code, keywords' : 'brand, codes, keywords'))
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1)

// ---- Product or Service ----
function setType(key) {
    const was = form.type
    form.type = key
    rawErrors.value = {}
    // A service has no stock, packs or ranges; keep what was typed in case they switch back
    if (['service', 'recipe', 'bundle'].includes(key)) activeGuideKey.value = null
    const made = (t) => t === 'recipe' || t === 'bundle'
    // Leaving a recipe or bundle: the worked-out cost isn't a buying price, so don't carry it over
    if (made(was) && !made(key)) form.cost_price = ''
    // Recipe ↔ bundle: the rules differ (bundles take whole items for sale, no supplies or grams), so start the list again
    if (made(was) && made(key) && was !== key) componentLines.value = []
}

// ---- Categories: typing a new name creates it for this business ----
async function onCategoryTyped(name) {
    const clean = String(name?.label ?? name ?? '').trim()
    if (!clean || creatingCategory.value) return
    creatingCategory.value = true
    try {
        const { data } = await ProductsAPI.createCategory({ name: clean })
        const created = data.data
        categories.value = [...categories.value, created]
        form.tenant_category_id = created.id
    } catch (error) {
        console.error('Error creating the category:', error)
        rawErrors.value = { ...rawErrors.value, tenant_category_id: [error.response?.data?.message || 'Could not create that category.'] }
    } finally {
        creatingCategory.value = false
    }
}

// ---- Product family: suggested, never set without a tap ----
const familySuggestion = ref(null)   // the API's answer: action attach | create
const familyDeclined = ref(false)
const familyAccepted = ref(false)
const familyAutoMapped = ref(false)  // an existing family was pulled in automatically (not a manual tap)
const familyDetail = ref(null)       // GET /product-families/{id}, for the Same family card
const familyPending = computed(() => !!familySuggestion.value && !familyAccepted.value && !familyDeclined.value)
const familyChosen = computed(() => familyAccepted.value && !familyDeclined.value)
const familyName = computed(() => {
    const s = familySuggestion.value
    return s?.action === 'attach' ? s.family?.name : s?.suggested_name || ''
})
const familyQuestion = computed(() => {
    const s = familySuggestion.value
    if (!s) return ''
    return s.action === 'attach' ? `Is this the same as ${s.family.name}?` : `Start a family: ${s.suggested_name}?`
})
const familyHint = computed(() => {
    const s = familySuggestion.value
    if (!s) return ''
    if (s.action === 'attach') return `You already sell ${(s.family.member_sizes || []).join(', ') || 'other sizes'}. Each size keeps its own price and stock.`
    if (s.matching_products?.length) return `${s.matching_products.map((p) => p.size_label || p.name).join(', ')} will join too. Each keeps its own price and stock.`
    return 'Add more sizes later and PaySol compares them for you.'
})
const familyChosenLabel = computed(() => (familySuggestion.value?.action === 'create' ? `${familyName.value} (new)` : familyName.value))
// The confirmation line once a family is in place — "mapped" for an existing one, "starting" for a new one
const familyMappedTitle = computed(() => {
    const s = familySuggestion.value
    if (!s) return ''
    // From the catalogue (joining a family, or a catalogue-defined one) reads as mapped; a hand-typed new one as starting
    return s.action === 'attach' || s.catalogue_group_key ? `Mapped to the ${familyName.value} family` : `Starting the ${familyName.value} family`
})
// Other sizes for the card under the guide: full detail when attaching, names when starting one
const familyMembers = computed(() => {
    const s = familySuggestion.value
    if (!s) return []
    if (s.action === 'attach' && familyDetail.value) {
        return (familyDetail.value.members || []).map((m) => {
            const stock = (m.stock_per_branch || []).reduce((t, b) => t + Number(b.quantity || 0), 0)
            return { id: m.product_id, name: m.name, size: m.size_label, price: m.selling_price, stock, low: stock <= 0, per100: m.unit_price_comparison?.label || '' }
        })
    }
    if (s.action === 'attach') return (s.family.member_sizes || []).map((size) => ({ name: size, size, price: null, stock: null }))
    return (s.matching_products || []).map((p) => ({ id: p.id, name: p.name, size: p.size_label, price: null, stock: null }))
})

async function useFamilySuggestion(s) {
    familySuggestion.value = s || null
    familyDetail.value = null
    // The family comes straight from your catalogue — map it automatically (confirm, don't ask):
    //   • an existing family it joins (action 'attach'), or
    //   • a family defined by the catalogue group, even its first size (action 'create' + catalogue_group_key).
    // Only a hand-typed, non-catalogue guess stays a "Start a family?" question.
    const fromCatalogue = !!s?.catalogue_group_key
    const autoMappable = s && ((s.action === 'attach' && s.family?.id) || (s.action === 'create' && fromCatalogue))
    if (autoMappable) {
        if (!familyDeclined.value) {
            familyAccepted.value = true
            familyAutoMapped.value = true
            form.family_id = s.action === 'attach' ? s.family.id : null   // a new family is created on save
        }
        if (s.action === 'attach' && s.family?.id) {
            try {
                const { data } = await ProductsAPI.family(s.family.id)
                familyDetail.value = data.data
            } catch (error) {
                console.error('Error fetching the family:', error)
            }
        }
    } else if (familyAutoMapped.value) {
        // The auto-mapped family no longer matches (name/size edited) — fall back to a plain suggestion
        familyAutoMapped.value = false
        familyAccepted.value = false
        form.family_id = null
    }
}

// Asked again when the name, brand or size changes, unless already answered
let lastFamilyAsk = ''
async function refreshFamilySuggestion() {
    if (isStockless.value || familyAccepted.value || familyDeclined.value || !form.name) return
    const params = {
        name: form.name,
        brand: form.brand || undefined,
        // Keep the catalogue grouping in play so a re-ask stays as strong as the lookup's match
        catalogue_group_key: form.catalogue_group_key || undefined,
        size_value: Number(form.size_value) > 0 ? Number(form.size_value) : undefined,
        size_unit: Number(form.size_value) > 0 ? form.size_unit : undefined,
    }
    const ask = JSON.stringify(params)
    if (ask === lastFamilyAsk) return
    lastFamilyAsk = ask
    try {
        const { data } = await ProductsAPI.suggestFamily(params)
        const s = data.data
        // Worth asking when it joins an existing family, has siblings to pull in, or carries a catalogue group
        await useFamilySuggestion(s?.action === 'attach' || s?.matching_products?.length || s?.catalogue_group_key ? s : null)
    } catch (error) {
        console.error('Error suggesting a family:', error)
    }
}
function acceptFamily() {
    familyAccepted.value = true
    familyAutoMapped.value = false   // a manual choice from here on
    familyDeclined.value = false
    form.family_id = familySuggestion.value?.action === 'attach' ? familySuggestion.value.family.id : null
}
function declineFamily() {
    familyAccepted.value = false
    familyAutoMapped.value = false
    familyDeclined.value = true      // don't auto-map again after the user removed it
    form.family_id = null
}
function resetFamily() {
    familySuggestion.value = null
    familyDetail.value = null
    familyAccepted.value = false
    familyAutoMapped.value = false
    familyDeclined.value = false
    lastFamilyAsk = ''
}

// ---- Sold in other ways: packaging sizes, tots, measured ----
const totMl = ref(25)
const bottleMl = computed(() => sizeInMl(form.size_value, form.size_unit))
const hasTots = computed(() => form.packs.some((p) => p._tot))
const totsPerBottle = computed(() => (bottleMl.value && totMl.value ? Math.floor(bottleMl.value / totMl.value) : 0))
const totLeftover = computed(() => (totsPerBottle.value ? Math.round((bottleMl.value - totsPerBottle.value * totMl.value) * 100) / 100 : 0))

// Tots come out of a bottle, so stock is counted in ml; the bottle becomes a pack too
function addTots() {
    if (hasTots.value) return
    form.unit = 'ml'
    const rows = []
    if (bottleMl.value && !form.packs.some((p) => p._bottle)) {
        rows.push({ _key: `b${Date.now()}`, _bottle: true, name: `Bottle (${bottleMl.value} ml)`, units: bottleMl.value, is_display: true, selling_price: form.selling_price || '', cost_price: form.cost_price || '', barcode: '' })
        // The bottle's price now lives on the bottle pack; the base price becomes per ml
        const perMl = (v) => (Number(v) ? Math.round((Number(v) / bottleMl.value) * 100) / 100 : v)
        form.selling_price = perMl(form.selling_price)
        form.cost_price = perMl(form.cost_price)
    }
    rows.push({ _key: `t${Date.now()}`, _tot: true, name: `Tot (${totMl.value} ml)`, units: totMl.value, selling_price: '', cost_price: '', barcode: '' })
    form.packs = [...form.packs, ...rows]
}
function setTotSize(n) {
    totMl.value = n
    form.packs = form.packs.map((p) => (p._tot ? { ...p, name: `Tot (${n} ml)`, units: n } : p))
}
// The shop's own sizes (Chupa ndogo): counted in that size's unit
function addPackagingSize(ps) {
    if (form.packs.some((p) => p.packaging_size_id === ps.id)) return
    if (['ml', 'g'].includes(ps.unit) && !isSmallUnit.value) form.unit = ps.unit
    form.packs = [...form.packs, { _key: `p${ps.id}`, packaging_size_id: ps.id, name: ps.name, units: ps.quantity, selling_price: '', cost_price: '', barcode: '' }]
}
// Any amount the customer asks for (perfume by the ml, meat by the gram)
function addMeasured() {
    if (form.packs.some((p) => p.is_measured)) return
    form.packs = [...form.packs, { _key: `m${Date.now()}`, is_measured: true, name: `Any amount (${unitShort(form.unit)})`, units: 1, min_quantity: '', selling_price: form.selling_price || '', cost_price: '', barcode: '' }]
}

// ---- Price by quantity (ranges) ----
const useRanges = ref(false)
const tryQty = ref(10)
// A new range starts after the last one (double it), or at a quick-start number
function addRange(at = null) {
    const last = form.price_ranges[form.price_ranges.length - 1]
    const from = at ?? (last ? Number(last.from || 0) * 2 || '' : 10)
    form.price_ranges.push({ _key: `r${Date.now()}`, from, price: '' })
}
// Quick starts that suit the unit: crates of drinks vs kilos vs ml
const quickTiers = computed(() => (form.unit === 'kg' || form.unit === 'litre' ? [5, 10, 25] : isSmallUnit.value ? [100, 250, 500] : [10, 20, 50]))
// The note beside a range: what it saves against the selling price, or a warning when it isn't cheaper
function tierNote(i) {
    const r = form.price_ranges[i]
    const price = Number(r.price)
    if (r.price === '' || !(price >= 0)) return null
    const prev = i === 0 ? Number(form.selling_price) : Number(form.price_ranges[i - 1].price)
    if (prev > 0 && price >= prev) return { text: 'Not cheaper than the step above', cls: 'bg-warning bg-soft text-warning' }
    // Selling in bulk below what it cost is a loss on every item, so say it plainly
    const cost = Number(form.cost_price)
    if (cost > 0 && price < cost) return { text: `Below your buying price · loses ${money(Math.round((cost - price) * 100) / 100)} ${unitWords.value.eachWord}`, cls: 'bg-danger bg-soft text-danger' }
    const base = Number(form.selling_price)
    if (!(base > 0) || price >= base) return null
    const save = Math.round((base - price) * 100) / 100
    return { text: `Saves ${money(save)} ${unitWords.value.eachWord} · ${Math.round((save / base) * 100)}% off`, cls: 'bg-success bg-soft text-success' }
}
const sortedRanges = computed(() => form.price_ranges
    .filter((r) => Number(r.from) > 1 && r.price !== '' && Number(r.price) >= 0)
    .map((r) => ({ from: Number(r.from), price: Number(r.price) }))
    .sort((a, b) => a.from - b.from))
const firstRangeTo = computed(() => {
    const first = Number(form.price_ranges[0]?.from)
    return first > 1 ? first - (Number.isInteger(first) ? 1 : 0.01) : '…'
})
function rangeTo(i) {
    const next = Number(form.price_ranges[i + 1]?.from)
    return next > 1 ? `to ${next - (Number.isInteger(next) ? 1 : 0.01)} ${unitWords.value.short}` : `${unitWords.value.short} or more`
}
const rangeMessages = computed(() => {
    const m = []
    const froms = form.price_ranges.map((r) => Number(r.from)).filter(Boolean)
    if (froms.some((f, i) => i && f <= froms[i - 1])) m.push('Each range must start after the one above it.')
    if (froms.some((f) => f <= 1)) m.push('A range starts at 2 or more; 1 is your selling price.')
    return m
})
// A preview of the owner's own ranges only; the Counter asks the server
const tryEach = computed(() => {
    const q = Number(tryQty.value) || 0
    let price = Number(form.selling_price) || 0
    sortedRanges.value.forEach((r) => { if (q >= r.from) price = r.price })
    return price
})
const tryTotal = computed(() => Math.round(tryEach.value * (Number(tryQty.value) || 0) * 100) / 100)
// What the customer saves against the selling price, and which row of the ladder applies (-1 = step 1)
const trySaving = computed(() => Math.round(((Number(form.selling_price) || 0) * (Number(tryQty.value) || 0) - tryTotal.value) * 100) / 100)
const tryHit = computed(() => {
    const q = Number(tryQty.value) || 0
    let hit = -1
    form.price_ranges.forEach((r, i) => { if (Number(r.from) > 1 && r.price !== '' && q >= Number(r.from) && (hit === -1 || Number(r.from) >= Number(form.price_ranges[hit].from))) hit = i })
    return hit
})

// ---- Commission (services) ----
const commissionExample = computed(() => {
    const v = Number(form.commission_value)
    const p = Number(form.selling_price)
    if (!form.pays_commission || !(v > 0)) return ''
    if (form.commission_type === 'fixed_kes') return `KSh ${v.toLocaleString('en-KE')} each time, split if several people did it.`
    if (!(p > 0)) return `${v}% of what was paid.`
    // VAT is inside the price, so "Without VAT" takes it out first (QA SV-04)
    const base = form.commission_basis === 'before_tax' && form.vat_type === 'standard_16' ? p / 1.16 : p
    return `On a KSh ${p.toLocaleString('en-KE')} sale: KSh ${(Math.round(base * v) / 100).toLocaleString('en-KE')}.`
})
const commissionSummary = computed(() => {
    if (!form.pays_commission) return 'None'
    const v = Number(form.commission_value)
    if (!(v > 0)) return 'Rate not set'
    const basis = COMMISSION_BASES.find((b) => b.key === form.commission_basis)?.label || ''
    return form.commission_type === 'fixed_kes' ? `KSh ${v} each` : `${v}% · ${basis}`
})

// ---- The guide on the right follows what is being added ----
const guideRows = computed(() => (isBundle.value
    ? [
        { key: 'ingredients', icon: 'mdi-gift-outline', tone: 'is-blue', title: 'Items in the bundle', isNew: true, desc: 'Each bundle sold takes its items out of stock, and it stops selling when one runs out.' },
        { key: 'recipeprice', icon: 'mdi-scale-balance', tone: 'is-green', title: 'A fair deal', isNew: true, desc: 'See the saving against buying the items one by one, and the real profit (<code class="gh-code">save 15%, margin 30%</code>).' },
        { key: 'brand', icon: 'mdi-image-multiple-outline', tone: 'is-amber', title: 'Photos', desc: 'Up to 4 photos: what\'s inside, the wrapping, the full set.' },
    ]
    : isSupply.value
    ? [
        { key: 'cost', icon: 'mdi-chart-line', tone: 'is-green', title: 'Buying price', desc: 'What the business spends on it, shown apart from stock for sale.' },
        { key: 'reorder', icon: 'mdi-bell-ring-outline', tone: 'is-purple', title: 'Reorder level', desc: 'A warning before the paper or tumblers run out on a busy day.' },
        { key: 'family', icon: 'mdi-shape-outline', tone: 'is-blue', title: 'Size', desc: 'Tell sizes apart (<code class="gh-code">250 ml vs 500 ml tumblers</code>).' },
    ]
    : isRecipe.value
    ? [
        { key: 'ingredients', icon: 'mdi-flask-outline', tone: 'is-blue', title: 'Ingredients', isNew: true, desc: 'Each sale takes the rum, mint and soda out of stock, so counts stay true and nobody is blamed for a short.' },
        { key: 'recipeprice', icon: 'mdi-chart-line', tone: 'is-green', title: 'True profit', isNew: true, desc: 'The cost follows the ingredients\' buying prices (<code class="gh-code">rum goes up → margin drops</code>).' },
        { key: 'brand', icon: 'mdi-tag-outline', tone: 'is-purple', title: 'Category', desc: 'Compare cocktails, smoothies or meals as a group in reports.' },
    ]
    : isService.value
    ? [
        { key: 'who', icon: 'mdi-account-hard-hat-outline', tone: 'is-blue', title: 'Who did it', isNew: true, desc: 'See each worker\'s services and takings, even staff without a login.' },
        { key: 'commission', icon: 'mdi-cash-multiple', tone: 'is-green', title: 'Commission', isNew: true, desc: 'Work out what each person earned, split fairly when two did one job.' },
        { key: 'duration', icon: 'mdi-timer-outline', tone: 'is-amber', title: 'How long it takes', desc: 'Plan the day and see which services pay best per hour.' },
    ]
    : [
        { key: 'family', icon: 'mdi-shape-outline', tone: 'is-blue', title: 'Size & family', isNew: true, desc: 'Compare sizes of one product (<code class="gh-code">350 ml vs 750 ml</code>) and offer another size when one runs out.' },
        { key: 'brand', icon: 'mdi-tag-outline', tone: 'is-purple', title: 'Brand', desc: 'Compare whole brands side by side to see who brings the most profit.' },
        { key: 'cost', icon: 'mdi-chart-line', tone: 'is-green', title: 'Buying price', desc: 'Real profit per item, and a warning when a supplier quietly raises prices.' },
        { key: 'packs', icon: 'mdi-package-variant', tone: 'is-amber', title: 'Sold in other ways', isNew: true, desc: 'Crates, tots and your own bottle sizes from one count (<code class="gh-code">1 crate = 24</code>).' },
        { key: 'tiers', icon: 'mdi-stairs', tone: 'is-blue', title: 'Price by quantity', isNew: true, desc: 'A lower price for bigger buyers (<code class="gh-code">40+ at 20, else 25</code>).' },
        { key: 'reorder', icon: 'mdi-bell-ring-outline', tone: 'is-purple', title: 'Reorder level', desc: 'An alert before fast movers run dry on a busy day.' },
    ]))

// ---- Before you save: what is filled in ----
const saveChecks = computed(() => (isBundle.value
    ? [
        { label: 'Name', done: !!form.name },
        { label: 'Price', done: form.selling_price !== '' },
        { label: 'Items', done: componentLines.value.length > 0 },
        { label: 'Photo', done: !!photoFile.value || extraPhotos.value.length > 0 },
        { label: 'Category', done: !!form.tenant_category_id },
    ]
    : isSupply.value
    ? [
        { label: 'Name', done: !!form.name },
        { label: 'Buying price', done: form.cost_price !== '' },
        { label: 'Stock', done: form.opening_stock !== '' },
        { label: 'Category', done: !!form.tenant_category_id },
    ]
    : isRecipe.value
    ? [
        { label: 'Name', done: !!form.name },
        { label: 'Price', done: form.selling_price !== '' },
        { label: 'Ingredients', done: componentLines.value.length > 0 },
        { label: 'Full cost', done: componentLines.value.length > 0 && componentTotals.value.complete },
        { label: 'Category', done: !!form.tenant_category_id },
    ]
    : isService.value
    ? [
        { label: 'Name', done: !!form.name },
        { label: 'Price', done: form.selling_price !== '' },
        { label: 'Category', done: !!form.tenant_category_id },
        { label: 'Commission', done: !form.pays_commission || Number(form.commission_value) > 0 },
    ]
    : [
        { label: 'Name', done: !!form.name },
        { label: 'Price', done: form.selling_price !== '' },
        { label: 'Category', done: !!form.tenant_category_id },
        { label: 'Size', done: Number(form.size_value) > 0 },
        { label: 'Buying price', done: form.cost_price !== '' },
        { label: 'Stock', done: form.opening_stock !== '' },
    ]))

// ---- Loading the pickers ----
// The business's own categories (28 Nov 2026), not the shared catalogue's
async function getCategories() {
    try {
        const { data } = await ProductsAPI.businessCategories()
        categories.value = (data.data || []).filter((c) => c.is_active !== false)
    } catch (error) {
        console.error('Error fetching categories:', error)
    }
}
async function getPackagingSizes() {
    try {
        const { data } = await ProductsAPI.packagingSizes()
        packagingSizes.value = (data.data || []).filter((s) => s.is_active !== false)
    } catch (error) {
        console.error('Error fetching packaging sizes:', error)
    }
}
// The PaySol + own pack-types reference (crate 25, dozen 12…) that powers the pack chips (Prompt 20)
async function getPackTypes() {
    try {
        const { data } = await ProductsAPI.packTypes()
        packTypes.value = data.data || []
    } catch (error) {
        console.error('Error fetching pack types:', error)
    }
}
function openPackTypeModal() { packTypeModal.value?.open() }
function onPackTypeCreated(item) { if (item) packTypes.value = [...packTypes.value, item] }
// Open the quick-create modal from the category search's "Add a new category" row
function openAddCategory() { quickCreate.value?.open('category') }
function onQuickCreated({ kind, item }) {
    if (kind === 'category' && item) {
        categories.value = [...categories.value, item]
        form.tenant_category_id = item.id
    }
}
async function getBranches() {
    try {
        const { data } = await BranchesAPI.list()
        branches.value = data.data || []
        form.branch_id = branches.value[0]?.id || null       // the main branch comes first
    } catch (error) {
        console.error('Error fetching branches:', error)
    }
}

// What stays for the next item on Add & next / a new scan: type, both
// categories, VAT and branch. The unit resets, since tots switch it to ml.
function keptFields() {
    return {
        type: form.type, category_id: form.category_id, tenant_category_id: form.tenant_category_id,
        vat_type: form.vat_type, branch_id: form.branch_id,
        unit: form.unit === 'ml' && form.packs.some((p) => p._tot) ? 'piece' : form.unit,
    }
}
function resetExtras() {
    resetFamily()
    useRanges.value = false
    tryQty.value = 10
    componentLines.value = []
    clearExtraPhotos()
}

// ---- The lookup's answer fills the form ----
async function onLookup(r) {
    lookup.value = r
    if (!r.valid || r.source === 'shop') {
        showInputs.value = false
        return
    }
    const keep = keptFields()
    Object.assign(form, blankForm(), keep)
    resetExtras()
    keywordsText.value = ''
    rawErrors.value = {}
    clearPhoto()
    suggestedImage.value = ''
    noBarcode.value = false
    // Something with a barcode is a product, unless they came to add a supply (paper, tumblers have barcodes too)
    form.type = keep.type === 'supply' ? 'supply' : 'goods'
    form.barcode = r.barcode
    form.lookup_source = r.source === 'none' ? 'manual' : r.source

    const s = r.suggestion
    if (s) {
        form.name = s.name || ''
        form.brand = s.brand || ''
        // Size, packaging and the shop's own category from the lookup (28 Nov 2026)
        form.size_value = s.size_value ?? ''
        form.size_unit = SIZE_UNITS.includes(s.size_unit) ? s.size_unit : form.size_unit
        form.pack_format = s.pack_format || ''
        form.tenant_category_id = s.tenant_category?.id ?? keep.tenant_category_id
        form.category_id = s.category?.id ?? keep.category_id
        form.unit = s.unit || 'piece'
        form.catalogue_product_id = s.catalogue_product_id
        form.catalogue_group_key = s.group_key || null
        keywordsText.value = (s.keywords || []).join(', ')
        suggestedImage.value = s.image_url || ''
        // Scanned a crate: the product is the bottle, and the scanned code is the crate's
        if (s.pack) {
            form.barcode = s.product_barcode || ''
            form.packs = [{ _key: Date.now(), name: s.pack.name, units: s.pack.units, selling_price: '', cost_price: '', barcode: s.pack.barcode }]
        }
    }
    // The family the API thinks this belongs to; shown as a question, never applied.
    // A catalogue group_key is a real family even before a sibling is stocked, so show it too.
    const fsLookup = r.family_suggestion
    if (fsLookup && (fsLookup.action === 'attach' || fsLookup.matching_products?.length || fsLookup.catalogue_group_key)) {
        useFamilySuggestion(fsLookup)
    }
    showInputs.value = true
    await nextTick()
    // Found: the price is what's left. Not found: start with the name
    ;(s ? priceRef.value : nameRef.value)?.focus()
}

function onLookupReset() {
    lookup.value = null
    if (!noBarcode.value) showInputs.value = false
}

// ---- No barcode ----
async function withoutBarcode() {
    const keep = keptFields()
    Object.assign(form, blankForm(), keep)
    resetExtras()
    keywordsText.value = ''
    rawErrors.value = {}
    clearPhoto()
    suggestedImage.value = ''
    lookup.value = null
    noBarcode.value = true
    showInputs.value = true
    await nextTick()
    nameRef.value?.focus()
}
function backToScan() {
    noBarcode.value = false
    showInputs.value = false
    lookupRef.value?.reset(true)
}
function startOver() {
    noBarcode.value = false
    showInputs.value = false
    lookupRef.value?.reset(true)
}

// ---- Photo ----
function pickPhoto(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
        rawErrors.value = { ...rawErrors.value, file: ['That photo is over 2 MB. Choose a smaller one.'] }
        return
    }
    photoFile.value = file
    photoPreview.value = URL.createObjectURL(file)
}
function clearPhoto() {
    if (photoPreview.value) URL.revokeObjectURL(photoPreview.value)
    photoFile.value = null
    photoPreview.value = ''
}

// ---- Checks before sending (the API checks again) ----
function validate() {
    const e = {}
    if (!form.name) e.name = ['Enter the name.']
    // A supply has no selling price (it's sent as 0)
    if (!isSupply.value && (form.selling_price === '' || Number(form.selling_price) < 0)) e.selling_price = ['Enter the selling price.']
    if (isBundle.value) {
        // At least one item, each a whole number of at least 1
        if (!componentLines.value.length) e.components = ['Add at least one item.']
        componentLines.value.forEach((l, i) => {
            if (!(Number(l.quantity) > 0)) e[`components.${i}.quantity`] = ['Enter how many.']
        })
        if (!e.components && Object.keys(e).some((k) => k.startsWith('components.'))) e.components = ['Enter how many of each item goes in.']
    } else if (isRecipe.value) {
        // At least one ingredient; product lines need an amount, not-counted lines a name
        if (!componentLines.value.length) e.components = ['Add at least one ingredient.']
        componentLines.value.forEach((l, i) => {
            if (l.is_untracked && !(l.name && l.name.length >= 2)) e.components = ['Name each thing not counted (e.g. Ice).']
            if (!l.is_untracked && !(Number(l.quantity) > 0)) e[`components.${i}.quantity`] = ['Enter how much goes in.']
        })
        if (!e.components && Object.keys(e).some((k) => k.startsWith('components.'))) e.components = ['Enter how much of each ingredient goes in.']
    } else if (isService.value) {
        if (form.pays_commission && !(Number(form.commission_value) > 0)) e['commission.value'] = ['Enter the commission rate, or turn commission off.']
        if (form.pays_commission && form.commission_type === 'percent' && Number(form.commission_value) > 100) e['commission.value'] = ['A percentage is 100 or less.']
    } else {
        form.packs.forEach((p, i) => {
            if (!p.name) e[`packs.${i}.name`] = ['Each pack needs a name.']
            // A measured amount sells by 1 unit at a time; every other way holds more than one
            if (!p.is_measured && !(Number(p.units) > 1)) e[`packs.${i}.units`] = ['A pack holds more than one.']
            if (p.selling_price === '' || Number(p.selling_price) < 0) e[`packs.${i}.selling_price`] = ['Each pack needs a price.']
        })
        if (useRanges.value) {
            form.price_ranges.forEach((r, i) => {
                if (!(Number(r.from) > 1)) e[`price_ranges.${i}.from`] = ['Start at 2 or more.']
                if (r.price === '' || Number(r.price) < 0) e[`price_ranges.${i}.price`] = ['Enter a price.']
            })
            if (rangeMessages.value.length) e.price_ranges = rangeMessages.value
        }
    }
    rawErrors.value = e
    return !Object.keys(e).length
}

// ---- Leaving with unsaved work, and guiding the user at save time ----
const leaveModal = ref(null)
const reviewModal = ref(null)
const pendingAfter = ref('next')
const reviewMissing = ref([])
const { focusEl, focusFirstInvalid } = useFieldFocus()

const snapshotForm = () => JSON.stringify({ f: form, c: componentLines.value })
const pristineSnap = ref(snapshotForm())
function markPristine() { pristineSnap.value = snapshotForm() }
// Unsaved work = the form is open and something changed since it opened (or a photo was picked)
const isDirty = computed(() => showInputs.value && (snapshotForm() !== pristineSnap.value || !!photoFile.value || extraPhotos.value.length > 0))
// Snapshot each time the form opens (after a catalogue fill or "no barcode"), so scanning alone isn't "work"
watch(showInputs, (open) => { if (open) nextTick(markPristine) })
const guard = useUnsavedGuard(() => isDirty.value, () => leaveModal.value?.open())

// Recoverable draft (8 Dec 2026): everything typed is kept on this device; picked photos can't be
const draft = useFormDraft(() => `product:${route.query.edit || 'new'}`, {
    getState: () => ({ f: JSON.parse(JSON.stringify(form)), c: componentLines.value, k: keywordsText.value, nb: noBarcode.value }),
    applyState: restoreProductDraft,
    isDirty: () => isDirty.value,
})
const { available: draftAvailable } = draft
watch([() => snapshotForm(), keywordsText], () => draft.schedule())

function restoreProductDraft(d) {
    const base = snapshotForm()   // what "unchanged" looks like right now (blank, or the loaded product)
    Object.assign(form, d.f || {})
    componentLines.value = d.c || []
    keywordsText.value = d.k || ''
    noBarcode.value = !!d.nb
    showInputs.value = true
    // Opening the form re-snapshots; put the baseline back afterwards so the restore counts as unsaved
    setTimeout(() => { pristineSnap.value = base }, 0)
}

// Optional-but-useful fields worth a gentle nudge at save (why it helps + where to jump)
const FIELD_META = {
    'Buying price': { why: 'See your real profit on every sale', focus: '#productCost' },
    'Category': { why: 'Groups it in reports and on the Counter', focus: '#productCategory' },
    'Stock': { why: "Tracks what's left and warns on low stock", focus: '#productOpening' },
    'Size': { why: 'Lets PaySol compare sizes and show price per 100', focus: '#productSizeValue' },
    'Photo': { why: 'Faster to spot at the Counter', focus: '#productPhoto' },
    'Full cost': { why: "Shows each serving's cost and margin", focus: '#productComponents' },
}
const importantMissing = computed(() =>
    saveChecks.value.filter((c) => !c.done && FIELD_META[c.label]).map((c) => ({ label: c.label, ...FIELD_META[c.label] })))

// A plain preview of what's about to be saved
const TYPE_LABEL = { goods: 'Product', service: 'Service', recipe: 'Recipe', bundle: 'Bundle', supply: 'Supply' }
const reviewSummary = computed(() => {
    const rows = []
    const add = (label, value) => { if (value !== '' && value != null && value !== false) rows.push({ label, value }) }
    add('Name', form.name)
    add('Type', TYPE_LABEL[form.type] || 'Product')
    if (!isSupply.value && form.selling_price !== '') add('Sells for', `KSh ${Number(form.selling_price).toLocaleString('en-KE')}`)
    if (form.cost_price !== '') add('Buying price', `KSh ${Number(form.cost_price).toLocaleString('en-KE')}`)
    if (Number(form.size_value) > 0) add('Size', `${form.size_value} ${form.size_unit}`)
    const cat = (categories.value || []).find((c) => c.id === form.tenant_category_id)
    add('Category', cat?.name || '')
    if (familyChosen.value) add('Family', familyName.value)
    if (!isStockless.value && form.opening_stock !== '') add('Stock now', `${form.opening_stock} ${unitShort(form.unit)}`)
    const ways = (form.packs || []).map((p) => p.name).filter(Boolean)
    if (ways.length) add('Ways of selling', ways.join(', '))
    add('Barcode', form.barcode)
    return rows
})

function reviewSaveAnyway() { reviewModal.value?.close(); performSave(pendingAfter.value) }
function reviewAddFirst() {
    reviewModal.value?.close()
    const m = reviewMissing.value[0]
    if (m?.focus) focusEl(m.focus)
}

// ---- Edit mode (the details page "Edit product" opens /products/add?edit=<id>) ----
const editId = ref(null)
const isEditing = computed(() => !!editId.value)
// Bundle/recipe items aren't reconstructed in this form yet, so editing one never touches its items
const editItemsLocked = ref(false)

async function loadForEdit(id) {
    try {
        const { data } = await ProductsAPI.get(id)
        const p = data.data
        editId.value = String(p.id ?? id)
        form.type = p.type || 'goods'
        form.name = p.name || ''
        form.brand = p.brand || ''
        form.description = p.description || ''
        form.barcode = p.barcode || ''
        form.sku = p.sku || ''
        form.unit = p.unit || 'piece'
        form.vat_type = p.vat_type || 'standard_16'
        form.selling_price = p.selling_price ?? ''
        form.cost_price = p.cost_price ?? ''
        form.size_value = p.size_value ?? ''
        if (p.size_unit && SIZE_UNITS.includes(p.size_unit)) form.size_unit = p.size_unit
        form.pack_format = p.pack_format || ''
        form.tenant_category_id = p.tenant_category?.id ?? p.tenant_category_id ?? null
        form.category_id = p.category?.id ?? p.category_id ?? null
        form.family_id = p.family?.id ?? p.family_id ?? null
        keywordsText.value = (p.keywords || []).join(', ')
        form.allow_discount = p.allow_discount !== false
        form.max_discount_without_approval_type = p.max_discount_without_approval_type || 'fixed'
        form.max_discount_without_approval_value = p.max_discount_without_approval_value ?? ''
        // Reorder level from the main branch's stock level, if the payload carries it
        const levels = p.stock_per_branch || p.stock || p.stock_levels || []
        const mainLevel = levels.find?.((s) => s.is_main) || levels[0]
        if (mainLevel) {
            form.reorder_level = mainLevel.reorder_point ?? mainLevel.reorder_level ?? ''
            form.branch_id = mainLevel.branch_id ?? form.branch_id
        }
        // Service bits
        form.service_duration_min = p.service_duration_min ?? ''
        form.needs_provider = !!p.needs_provider
        form.pays_commission = !!p.pays_commission
        if (p.commission) {
            form.commission_type = p.commission.type || 'percent'
            form.commission_value = p.commission.value ?? ''
            form.commission_basis = p.commission.basis || 'before_tax'
        }
        // Ways of selling
        form.packs = (p.packs || []).map((k) => ({
            _key: k.id || `${Date.now()}-${Math.random()}`,
            packaging_size_id: k.packaging_size?.id || k.packaging_size_id || null,
            pack_type_id: k.pack_type_id ?? null,
            name: k.name,
            units: k.units,
            is_measured: !!k.is_measured,
            min_quantity: k.min_quantity ?? '',
            is_display: !!k.is_display,
            selling_price: k.selling_price ?? '',
            cost_price: k.cost_price ?? '',
            barcode: k.barcode || '',
        }))
        // Price by quantity
        const ranges = p.price_ranges || p.price_tiers || []
        if (ranges.length) {
            useRanges.value = true
            form.price_ranges = ranges.map((r) => ({ from: r.from ?? r.min_qty ?? r.from_qty, price: r.price }))
        }
        // Bundles & recipes: leave items as they are (not editable here yet)
        editItemsLocked.value = ['bundle', 'recipe'].includes(form.type)
        // Show its family as already mapped
        if (p.family?.id) {
            familySuggestion.value = {
                action: 'attach',
                family: { id: p.family.id, name: p.family.name, member_sizes: (p.family.other_members || []).map((m) => m.size_label || m.name) },
            }
            familyAccepted.value = true
            familyAutoMapped.value = true
        }
        noBarcode.value = true
        showMore.value = !!(form.barcode || form.sku)
        showInputs.value = true
        await nextTick()
        markPristine()
    } catch (error) {
        console.error('Error loading product for edit:', error)
        showError('Could Not Open For Editing', error.response?.data?.message || 'Please try again, or edit from the product page.')
        router.push('/products')
    }
}

// ---- Save ----
// Gate: validate (jump to the first problem), then a calm review of optional gaps, then save.
async function save(after) {
    if (saving.value) return
    if (!validate()) { await nextTick(); focusFirstInvalid('form'); return }
    if (importantMissing.value.length) {
        pendingAfter.value = after
        reviewMissing.value = importantMissing.value
        reviewModal.value?.open()
        return
    }
    await performSave(after)
}

async function performSave(after) {
    saving.value = after
    try {
        const num = (v) => (v === '' || v === null ? undefined : Number(v))
        const body = {
            name: form.name,
            // A supply is goods that are never sold: price 0, no discounts, is_for_sale false (Prompt 11)
            selling_price: isSupply.value ? 0 : Number(form.selling_price),
            cost_price: num(form.cost_price),
            unit: form.unit,
            vat_type: form.vat_type,
            is_for_sale: isSupply.value ? false : undefined,
            allow_discount: isSupply.value ? false : !!form.allow_discount,
            max_discount_without_approval_type: form.max_discount_without_approval_type || 'fixed',
            max_discount_without_approval_value: num(form.max_discount_without_approval_value),
            type: isSupply.value ? 'goods' : form.type,
            category_id: form.category_id || undefined,
            tenant_category_id: form.tenant_category_id || undefined,
            barcode: form.barcode || undefined,
            generate_barcode: noBarcode.value && !form.barcode ? !!form.generate_barcode : undefined,
            brand: form.brand || undefined,
            description: form.description || undefined,
            sku: form.sku || undefined,
            keywords: keywordsText.value.split(',').map((w) => w.trim()).filter((w) => w.length >= 2),
            catalogue_product_id: form.catalogue_product_id || undefined,
            lookup_source: form.lookup_source,
        }
        if (isBundle.value) {
            // A bundle (Prompt 10): its items only. The server works out the cost from them (BN-05).
            Object.assign(body, { cost_price: undefined, components: componentsRef.value?.toPayload() || [] })
        } else if (isRecipe.value) {
            // A recipe (Prompt 22): its ingredients only. No cost is sent; the server works it out from the ingredients.
            Object.assign(body, { cost_price: undefined, components: componentsRef.value?.toPayload() || [] })
        } else if (isService.value) {
            // A service: no stock, size or packs; who did it and the commission instead
            Object.assign(body, {
                service_duration_min: num(form.service_duration_min),
                needs_provider: !!form.needs_provider,
                pays_commission: !!form.pays_commission,
                commission: form.pays_commission
                    ? { type: form.commission_type, value: Number(form.commission_value), basis: form.commission_basis }
                    : undefined,
            })
        } else {
            Object.assign(body, {
                size_value: num(form.size_value),
                size_unit: num(form.size_value) ? form.size_unit : undefined,
                pack_format: form.pack_format || undefined,
                family_id: form.family_id || undefined,
                opening_stock: num(form.opening_stock),
                reorder_level: num(form.reorder_level),
                branch_id: (num(form.opening_stock) || num(form.reorder_level) !== undefined) ? (form.branch_id || undefined) : undefined,
                // Prices only; the server works out every total from these (AGENTS: the server decides money)
                packs: form.packs.map((p) => ({
                    packaging_size_id: p.packaging_size_id || undefined,
                    pack_type_id: p.pack_type_id ?? undefined,
                    name: p.name,
                    units: Number(p.units),
                    is_measured: p.is_measured ? true : undefined,
                    min_quantity: p.is_measured ? num(p.min_quantity) : undefined,
                    is_display: p.is_display ? true : undefined,
                    selling_price: Number(p.selling_price),
                    cost_price: num(p.cost_price),
                    barcode: p.barcode || undefined,
                })),
                price_ranges: useRanges.value ? sortedRanges.value : [],
            })
        }
        if (isEditing.value) {
            // Editing: PATCH the editable fields only. Stock, barcode generation and catalogue
            // linking aren't changed here; a bundle/recipe's items are left as they are.
            delete body.opening_stock
            delete body.branch_id
            delete body.generate_barcode
            delete body.catalogue_product_id
            delete body.propose_to_catalogue
            if (editItemsLocked.value) delete body.components
        }
        const { data } = isEditing.value
            ? await ProductsAPI.update(editId.value, body)
            : await ProductsAPI.create(body)
        const product = data.data

        // A new family is made after the product exists, with the sizes that join it
        const fs = familySuggestion.value
        if (!isEditing.value && !isStockless.value && familyChosen.value && fs?.action === 'create') {
            try {
                await ProductsAPI.createFamily({
                    name: fs.suggested_name,
                    key: fs.suggested_key || undefined,
                    brand: fs.brand || form.brand || undefined,
                    catalogue_group_key: fs.catalogue_group_key || undefined,
                    tenant_category_id: form.tenant_category_id || undefined,
                    product_ids: [String(product.id), ...(fs.matching_products || []).map((p) => String(p.id))],
                })
            } catch (error) {
                console.error('Error creating the family:', error)
                showError('Family Not Made', 'The product was added, but its family could not be made. Group it from Product families.')
            }
        }

        // The photo goes up after the product exists; a failed upload keeps the product
        if (photoFile.value) {
            try {
                await ProductsAPI.uploadImage(product.id, photoFile.value)
            } catch (error) {
                console.error('Error uploading the photo:', error)
                showError('Photo Not Saved', 'The product was added, but its photo could not be saved. Add it from the product.')
            }
        }
        // A bundle's extra photos, one after another (the API keeps the first upload as the main photo)
        if (isBundle.value && extraPhotos.value.length) {
            let failed = 0
            for (const ph of extraPhotos.value) {
                try { await ProductsAPI.uploadImage(product.id, ph.file) } catch (error) { failed++; console.error('Error uploading an extra photo:', error) }
            }
            if (failed) showError('Some Photos Not Saved', `The bundle was added, but ${failed} ${failed === 1 ? 'photo' : 'photos'} could not be saved. Add them from the bundle.`)
        }

        guard.disarm()   // saved — don't warn on the navigation/reset that follows
        draft.clear()
        if (isEditing.value) {
            showToast('Changes Saved', `${product.name} has been updated.`)
            router.push({ path: `/products/${editId.value}`, query: { saved: '1' } })
            return
        }
        addedCount.value++
        if (after === 'view') {
            router.push({ path: '/products', query: { open: product.id, added: '1' } })
            return
        }
        const addedTitle = { service: 'Service Added', recipe: 'Recipe Added', bundle: 'Bundle Added', supply: 'Supply Added' }[form.type] || 'Product Added'
        showToast(addedTitle, isSupply.value
            ? `${product.name} is in stock as a supply. It won't show at the Counter.`
            : `${product.name} is ready to sell${product.proposed_to_catalogue ? ' and was shared with the PaySol catalogue' : ''}.`)
        // Services and recipes have no barcode: Add & next opens a fresh form of the same kind
        if (isStockless.value) {
            const kind = form.type
            await withoutBarcode()
            setType(kind)
            guard.rearm()   // a fresh record — guard it again
            return
        }
        // Add & next: keep the category, VAT, unit and branch; back to the barcode box
        const keep = keptFields()
        Object.assign(form, blankForm(), keep)
        resetExtras()
        keywordsText.value = ''
        clearPhoto()
        suggestedImage.value = ''
        showMore.value = false
        showInputs.value = false
        noBarcode.value = false
        lookupRef.value?.reset(true)
        guard.rearm()   // next scan starts a fresh guarded record
    } catch (error) {
        console.error('Error adding the product:', error)
        if (error.response?.status === 422 && isRecipe.value && error.response.data.errors?.type) {
            // Placeholder until Prompt 22 lands: the server doesn't know the recipe type yet
            showError('Recipes Not Ready Yet', 'Recipes can be saved once the server supports them. Your ingredients are still here.')
        } else if (error.response?.status === 422) {
            rawErrors.value = error.response.data.errors || {}
            // A problem in a folded field: open the fold, then jump to it
            if (['barcode', 'sku', 'branch_id'].some((k) => rawErrors.value[k])) showMore.value = true
            nextTick(() => focusFirstInvalid('form'))
        } else {
            showError('Could Not Add Product', error.response?.data?.message || 'Please try again.')
        }
    } finally {
        saving.value = ''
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

onMounted(async () => {
    getCategories()
    getBranches()
    getPackagingSizes()
    getPackTypes()
    // Editing an existing product: the details page opens /products/add?edit=<id>.
    // Load it, prefill the form and skip the barcode step. (Nothing else below runs for an edit.)
    if (route.query.edit) {
        await loadForEdit(route.query.edit)
        await nextTick()
        draft.check()   // unsaved edits from earlier?
        return
    }
    draft.check()
    // Products & Prices' Create → Service (?type=service): a service has no barcode, so open the form as a service
    // Create → Recipe / Bundle (?type=recipe|bundle) work the same way (29 Nov 2026)
    if (['service', 'recipe', 'bundle'].includes(route.query.type)) {
        await withoutBarcode()
        setType(route.query.type)
    }
    // Create → Supply: supplies often have a barcode (paper, tumblers), so keep the scan step and remember the choice
    if (route.query.type === 'supply') setType('supply')
})
</script>

<style scoped>
/* Owner's Guide list — matches Summary card surface with anchored 36px icon tiles */
.guide-list {
    display: flex;
    flex-direction: column;
    border-top: 1px solid #edf0f5;
    margin: 0 -20px -20px;
}

.guide-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    width: 100%;
    text-align: left;
    background: transparent;
    border: 0;
    border-left: 3px solid transparent;
    border-bottom: 1px solid #edf0f5;
    padding: 14px 18px 14px 17px;
    cursor: pointer;
    transition: background-color 0.16s ease, border-left-color 0.16s ease;
}

.guide-item:last-child {
    border-bottom: 0;
    border-bottom-left-radius: 6px;
    border-bottom-right-radius: 6px;
}

.guide-item:hover {
    background-color: #f8fafc;
}

.guide-item.is-active {
    background-color: #f5f8ff;
    border-left-color: #2164f3;
}

.guide-icon {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    flex-shrink: 0;
    margin-top: 1px;
}

.guide-icon.is-blue {
    background-color: #eef4ff;
    color: #2164f3;
}

.guide-icon.is-green {
    background-color: #e8f5ee;
    color: #198754;
}

.guide-icon.is-purple {
    background-color: #f2eefc;
    color: #7b5cd6;
}

.guide-icon.is-amber {
    background-color: #fff6da;
    color: #b7791f;
}

.guide-content {
    flex: 1;
    min-width: 0;
}

.guide-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 3px;
}

.guide-title {
    font-size: 13.5px;
    font-weight: 600;
    color: #0f172a;
    line-height: 1.3;
}

.guide-jump {
    font-size: 14px;
    color: #94a3b8;
    opacity: 0;
    transform: translateX(3px);
    transition: opacity 0.16s ease, transform 0.16s ease, color 0.16s ease;
}

.guide-item:hover .guide-jump,
.guide-item.is-active .guide-jump {
    opacity: 1;
    transform: translateX(0);
    color: #2164f3;
}

.guide-desc {
    font-size: 12.5px;
    line-height: 1.5;
    color: #64748b;
}

.guide-desc strong {
    color: #334155;
    font-weight: 600;
}

/* The guide rows are now data (v-html), so their code chips need :deep to pick up the style */
.gh-code,
.guide-desc :deep(.gh-code) {
    display: inline-block;
    padding: 0 5px;
    font-size: 11.5px;
    color: #0f172a;
    background-color: #f1f4f8;
    border: 1px solid #d8dee4;
    border-radius: 4px;
    white-space: nowrap;
}

/* ---- 28 Nov 2026: family question, Same family card, tots, ranges, bottom save bar ---- */
.family-suggest {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 12px;
    padding: 12px 14px;
    background-color: #eef4ff;
    border: 1px solid #d3e1fb;
    border-radius: 8px;
}
.family-suggest-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    flex-shrink: 0;
    font-size: 18px;
    color: #3b6fd8;
    background-color: #fff;
    border-radius: 8px;
}
.family-suggest.is-mapped {
    background-color: #eafaf1;
    border-color: #bfe9d2;
}
.family-suggest.is-mapped .family-suggest-icon {
    color: #0f9d58;
}
.family-member {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 9px 0;
    border-bottom: 1px dashed #e4e8ef;
}
.family-member:last-child {
    border-bottom: 0;
}
.tot-box,
.try-box {
    padding: 12px 14px;
    background-color: #fff;
    border: 1px solid #e4e8ef;
    border-radius: 8px;
}
.try-box {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
}
.save-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 14px 20px;
    padding: 16px 20px;
    margin-bottom: 12px;
    background-color: #fff;
    border: 1px solid #e4e8ef;
    border-radius: 10px;
    box-shadow: 0 -2px 10px rgba(15, 23, 42, 0.04);
}
.save-check {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 2px 10px 2px 6px;
    font-size: 12px;
    color: #74788d;
    background-color: #f3f5f8;
    border-radius: 999px;
}
.save-check.is-done {
    color: #1f7a4d;
    background-color: #e3f5ec;
}

/* Switches sized exactly as on the design board (Kelvin, 28 Nov 2026):
   a 44 x 24 track, fully rounded, an 18px white knob 3px in from the edge;
   blue #2164F3 when on, grey #CED4DA when off. Replaces Bootstrap's small switch. */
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
/* Bootstrap swaps the knob for a blue one on focus and when on; keep it white */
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
.design-switch .form-check-label {
    margin-bottom: 0;
    cursor: pointer;
}

/* Price by quantity as a ladder (29 Nov 2026): a numbered step per range, the saving beside it;
   the row Try it lands on is outlined blue. Rows stack on phones. */
.tier-list {
    display: flex;
    flex-direction: column;
    border: 1px solid #e4e8ef;
    border-radius: 8px;
    background: #fff;
    overflow: hidden;
}
.tier-row {
    display: grid;
    grid-template-columns: 32px minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1.3fr) 34px;
    gap: 12px;
    align-items: center;
    padding: 12px 14px;
    border-top: 1px solid #eff2f7;
    transition: background-color 0.15s ease, box-shadow 0.15s ease;
}
.tier-row:first-child { border-top: 0; }
.tier-row.is-base { background: #f8f9fb; }
.tier-row.is-hit { box-shadow: inset 3px 0 0 var(--bs-primary); background: #f3f7ff; }
.tier-step {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 600;
    color: var(--bs-primary);
    background: #e9f0fe;
}
.tier-row.is-base .tier-step { color: #74788d; background: #eef0f3; }
.tier-label { display: block; font-size: 11px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.03em; color: #74788d; margin-bottom: 4px; }
.tier-range { font-weight: 600; color: #343a40; }
.tier-input { max-width: 160px; }
.tier-note { min-width: 0; }
.tier-note .badge { white-space: normal; text-align: left; line-height: 1.35; }
.tier-add {
    width: 100%;
    padding: 9px 12px;
    border: 1px dashed #c3cad6;
    border-radius: 8px;
    background: transparent;
    color: var(--bs-primary);
    font-weight: 600;
    text-align: left;
    transition: border-color 0.15s ease, background-color 0.15s ease;
}
.tier-add:hover { border-color: var(--bs-primary); background: #f3f7ff; }
.tier-try { padding: 12px 14px; border: 1px solid #e4e8ef; border-radius: 8px; background: #fff; }
/* Bundle extra photos (29 Nov 2026): small tiles with a remove cross, and a dashed Add tile */
.extra-photo-add {
    display: inline-flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
    width: 56px; height: 56px; border: 1px dashed #c3cad6; border-radius: 8px; color: var(--bs-primary);
    font-size: 10px; font-weight: 600; cursor: pointer; background: #fff;
}
.extra-photo-add:hover { border-color: var(--bs-primary); background: #f3f7ff; }
.extra-photo-remove {
    position: absolute; top: -6px; right: -6px; width: 20px; height: 20px; padding: 0; border: 0; border-radius: 50%;
    background: #f46a6a; color: #fff; font-size: 12px; line-height: 20px;
}
/* Recipe (29 Nov 2026): worked-out figures that look like fields but can't be typed in */
.recipe-cost-box { display: flex; align-items: center; min-height: 38px; padding: 6px 12px; border: 1px dashed #c3cad6; border-radius: 6px; background: #fff; font-weight: 600; color: #343a40; }
/* Discount check (29 Nov 2026): the profit verdict under Max discount */
.discount-check { display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; border-radius: 8px; border: 1px solid; margin-top: 4px; }
.discount-check-icon { font-size: 20px; flex-shrink: 0; margin-top: 1px; }
.discount-check-rows { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-top: 6px; font-size: 12px; }
.discount-check.is-success { background: #e9f8f2; border-color: #b7e8d4; color: #1b7d55; }
.discount-check.is-warning { background: #fff8e6; border-color: #fde3a7; color: #94620b; }
.discount-check.is-danger { background: #fdecec; border-color: #f8c4c4; color: #b42318; }
.discount-check.is-info { background: #eef4ff; border-color: #c9dafd; color: #1d4ed8; }
.discount-check .btn-link { color: inherit; font-weight: 600; text-decoration: underline; }
.tier-try-result { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 18px; margin-top: 8px; font-size: 14px; }

@media (max-width: 767.98px) {
    .tier-row { grid-template-columns: 32px minmax(0, 1fr) minmax(0, 1fr) 34px; }
    .tier-note { grid-column: 2 / 5; grid-row: 2; }
}
@media (max-width: 479.98px) {
    .tier-row { grid-template-columns: 28px minmax(0, 1fr) 34px; row-gap: 8px; }
    .tier-qty { grid-column: 2; }
    .tier-price { grid-column: 2; grid-row: 2; }
    .tier-note { grid-column: 2 / 4; grid-row: 3; }
    .tier-remove { grid-column: 3; grid-row: 1; }
    .tier-input { max-width: none; }
}
</style>
