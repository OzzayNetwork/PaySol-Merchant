<template>
    <!-- Product details page (30 Nov 2026, Kelvin). Full page replacing the pop-up, built to the
         canvas (EL656xL6RSR6aDvuCFNnNB → ProductDetails). Hero with image gallery, size-in-family and
         sold-as; equal-height responsive stat strip; sticky tabs Details · Insights · Stock movement ·
         History. Insights use Highcharts. History reuses the Products & Prices Logs look. -->
    <div class="product-details">
        <!-- page head -->
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
                <h4 class="mb-1 text-uppercase font-size-16 fw-semibold">Product</h4>
                <div class="font-size-12 text-muted">
                    <router-link to="/" class="text-reset">Home</router-link> ›
                    <router-link to="/products" class="text-reset">Products &amp; Prices</router-link>
                    <template v-if="product?.family"> › {{ product.family.name }} <span class="text-muted">(family)</span></template>
                    › <span class="text-body">{{ product?.name || '…' }}</span>
                </div>
            </div>
            <div v-if="product" class="d-flex flex-wrap gap-2">
                <button v-if="canManageProducts && !isService && !isMade" type="button" class="btn btn-white border d-flex align-items-center gap-2" @click="goAdjustStock">
                    <Icon icon="ri:scales-3-line" class="fs-5" /> Adjust stock
                </button>
                <button v-if="canManageProducts" type="button" class="btn btn-primary d-flex align-items-center gap-2" @click="goEdit">
                    <Icon icon="ri:pencil-line" class="fs-5" /> Edit product
                </button>
                <ProductActionsDropdown :product="product" :can-manage="canManageProducts" variant="details" :active-tab="tab" @action="onDetailAction" />
            </div>
        </div>

        <!-- loading skeleton (shaped like the page) -->
        <template v-if="loading && !product">
            <!-- hero -->
            <div class="card flat-card mb-3"><div class="card-body d-flex flex-wrap gap-4">
                <div class="flex-shrink-0">
                    <SkeletonLoader width="280px" height="280px" custom-radius="10px" />
                    <div class="d-flex gap-2 mt-2">
                        <SkeletonLoader v-for="i in 4" :key="i" width="54px" height="54px" custom-radius="8px" />
                    </div>
                    <SkeletonLoader width="100%" height="32px" custom-radius="6px" margin-top="8px" />
                </div>
                <div class="flex-grow-1" style="min-width:260px;">
                    <SkeletonLoader width="140px" height="10px" custom-radius="4px" margin-bottom="14px" />
                    <SkeletonLoader width="70%" height="24px" custom-radius="6px" margin-bottom="14px" />
                    <SkeletonLoader width="40%" height="16px" custom-radius="4px" margin-bottom="20px" />
                    <SkeletonLoader width="92%" height="11px" custom-radius="4px" margin-bottom="9px" />
                    <SkeletonLoader width="78%" height="11px" custom-radius="4px" margin-bottom="22px" />
                    <div class="row g-3" style="max-width:440px;">
                        <div v-for="i in 4" :key="i" class="col-6 d-flex align-items-center gap-2">
                            <SkeletonLoader width="34px" height="34px" custom-radius="50%" />
                            <div class="flex-grow-1">
                                <SkeletonLoader width="75%" height="11px" custom-radius="4px" margin-bottom="6px" />
                                <SkeletonLoader width="45%" height="9px" custom-radius="4px" />
                            </div>
                        </div>
                    </div>
                </div>
            </div></div>
            <!-- stat strip -->
            <div class="row g-3 mb-3">
                <div v-for="i in 4" :key="i" class="col-6 col-lg-3"><div class="card flat-card mb-0"><div class="card-body">
                    <SkeletonLoader width="55%" height="10px" custom-radius="4px" margin-bottom="14px" />
                    <SkeletonLoader width="40%" height="22px" custom-radius="6px" margin-bottom="14px" />
                    <SkeletonLoader width="78%" height="9px" custom-radius="4px" />
                </div></div></div>
            </div>
            <!-- tabs -->
            <div class="d-flex flex-wrap gap-3 mb-3">
                <SkeletonLoader v-for="i in 4" :key="i" width="104px" height="16px" custom-radius="4px" />
            </div>
            <!-- detail cards -->
            <div class="row g-3">
                <div v-for="i in 3" :key="i" class="col-md-6 col-lg-4"><div class="card flat-card mb-0"><div class="card-body">
                    <SkeletonLoader width="45%" height="14px" custom-radius="4px" margin-bottom="18px" />
                    <SkeletonLoader v-for="n in 4" :key="n" width="100%" height="10px" custom-radius="4px" margin-bottom="13px" />
                    <SkeletonLoader width="60%" height="10px" custom-radius="4px" />
                </div></div></div>
            </div>
        </template>

        <!-- error -->
        <div v-else-if="error" class="card flat-card"><div class="card-body text-center py-5">
            <Icon icon="ri:error-warning-line" class="text-muted" style="font-size:64px;" />
            <h5 class="mt-3 mb-1">Could not open this product</h5>
            <p class="text-muted mb-3">{{ error }}</p>
            <router-link to="/products" class="btn btn-primary">Back to Products</router-link>
        </div></div>

        <template v-else-if="product">
            <!-- HERO -->
            <div class="card flat-card mb-3"><div class="card-body d-flex flex-wrap gap-4">
                <div class="product-gallery flex-shrink-0">
                    <div class="product-stage" :class="{ 'is-empty': !mainImage }">
                        <img v-if="mainImage" :src="mainImage" :alt="product.name" @error="onImgError">
                        <Icon v-else :icon="typeIcon" class="text-muted" style="font-size:72px;" />
                        <span v-if="typeBadge" class="product-badge badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(typeBadge)">
                            <Icon :icon="typeBadge.icon" class="font-size-13" />
                            <span>{{ typeBadge.label }}</span>
                        </span>
                        <button type="button" class="stage-edit" :disabled="uploadingImage" @click="changePhoto" :title="mainImage ? 'Change this photo' : 'Add a photo'">
                            <span v-if="uploadingImage" class="spinner-border spinner-border-sm"></span>
                            <template v-else><Icon icon="ri:camera-line" /> {{ mainImage ? 'Change photo' : 'Add photo' }}</template>
                        </button>
                    </div>
                    <!-- thumbnails + add -->
                    <div class="d-flex flex-wrap gap-2 mt-2">
                        <button v-for="(im, i) in galleryImages" :key="im.url + i" type="button" class="thumb" :class="{ on: i === activeImage }" @click="activeImage = i">
                            <img :src="im.url" alt="">
                        </button>
                        <button type="button" class="thumb thumb-add" :disabled="uploadingImage" @click="pickImage" title="Add image">
                            <span v-if="uploadingImage" class="spinner-border spinner-border-sm"></span>
                            <Icon v-else icon="ri:add-line" />
                        </button>
                    </div>
                    <div class="d-flex gap-2 mt-2">
                        <button type="button" class="btn btn-light btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-2" :disabled="uploadingImage" @click="changePhoto">
                            <Icon icon="ri:camera-line" /> {{ mainImage ? 'Change photo' : 'Add a photo' }}
                        </button>
                        <button v-if="mainImage" type="button" class="btn btn-light btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-2" :disabled="uploadingImage" @click="pickImage">
                            <Icon icon="ri:image-add-line" /> Add more
                        </button>
                    </div>
                    <input ref="imageInput" type="file" accept="image/png,image/jpeg,image/webp" multiple class="d-none" @change="onImagePicked">
                    <input ref="changeInput" type="file" accept="image/png,image/jpeg,image/webp" class="d-none" @change="onChangePhoto">
                </div>

                <div class="flex-grow-1 min-w-0">
                    <div class="font-size-12 fw-semibold text-uppercase text-muted">{{ [product.brand, product.family?.name && (product.family.name + ' family')].filter(Boolean).join(' · ') || typeLabel }}</div>
                    <h2 class="my-1 fw-bold text-dark font-size-22">{{ product.name }}</h2>

                    <!-- Popularity as stars + total sold, right under the name -->
                    <div v-if="stats && isForSale" class="d-flex align-items-center flex-wrap gap-2 mt-1">
                        <template v-if="stats.is_learning">
                            <span class="font-size-13 text-muted"><Icon icon="ri:seedling-line" class="text-success" /> New — still learning its popularity<template v-if="salesTotal"> · <Icon icon="ri:shopping-bag-3-line" /> <b class="text-dark">{{ salesTotal.toLocaleString() }}</b> sold</template></span>
                        </template>
                        <template v-else>
                            <span class="pop-stars" :title="`Popularity ${Math.round(stats.popularity_score)} / 100`">
                                <Icon v-for="n in 5" :key="n" :icon="n <= Math.floor(popularityStars) ? 'ri:star-fill' : (popularityStars >= n - 0.5 ? 'ri:star-half-fill' : 'ri:star-line')" />
                            </span>
                            <span class="font-size-13 text-muted"><b class="text-dark">{{ Math.round(stats.popularity_score) }}</b>/100 popularity<template v-if="salesTotal != null"> · <Icon icon="ri:shopping-bag-3-line" /> <b class="text-dark">{{ salesTotal.toLocaleString() }}</b> sold</template></span>
                        </template>
                    </div>

                    <div class="d-flex flex-wrap align-items-center gap-2 mt-2">
                        <template v-if="isForSale">
                            <span class="font-size-20 fw-bold text-dark me-1">{{ money(product.selling_price) }}</span>
                            <span v-if="product.vat_type && product.vat_type !== 'exempt'" class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(vatTagBadge)">
                                <Icon :icon="vatTagBadge.icon" class="font-size-13" />
                                <span>{{ vatTagBadge.label }}</span>
                            </span>
                        </template>
                        <span v-else class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(supplyTagBadge)">
                            <Icon :icon="supplyTagBadge.icon" class="font-size-13" />
                            <span>{{ supplyTagBadge.label }}</span>
                        </span>
                        <span v-if="statusBadge" class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(statusBadge)">
                            <Icon :icon="statusBadge.icon" class="font-size-13" />
                            <span>{{ statusBadge.label }}</span>
                        </span>
                        <span v-if="categoryBadge" class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(categoryBadge)">
                            <Icon :icon="categoryBadge.icon" class="font-size-13" />
                            <span>{{ categoryBadge.label }}</span>
                        </span>
                        <span v-if="stockAlertBadge" class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(stockAlertBadge)">
                            <Icon :icon="stockAlertBadge.icon" class="font-size-13" />
                            <span>{{ stockAlertBadge.label }}</span>
                        </span>
                        <span v-if="isForSale && marginBadge" class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1 ms-auto" :style="productTagStyle(marginBadge)">
                            <Icon :icon="marginBadge.icon" class="font-size-13" />
                            <span>{{ marginBadge.label }} margin</span>
                        </span>
                    </div>

                    <p v-if="product.description" class="text-muted font-size-13 mt-2 mb-0" style="max-width:560px;">{{ product.description }}</p>

                    <!-- feature chips -->
                    <div class="feature-grid mt-3">
                        <div v-for="f in featureChips" :key="f.label" class="d-flex align-items-center gap-2">
                            <span class="feature-ic"><Icon :icon="f.icon" /></span>
                            <div><div class="fw-semibold text-dark font-size-13">{{ f.value }}</div><div class="text-muted font-size-11">{{ f.label }}</div></div>
                        </div>
                    </div>

                    <hr class="hero-rule">

                    <!-- size in the family -->
                    <template v-if="siblings.length > 1">
                        <div class="d-flex justify-content-between align-items-center mb-1">
                            <div class="font-size-12 fw-semibold text-dark">Size in the family</div>
                            <router-link v-if="product.family?.id" :to="`/products?family=${product.family.id}`" class="font-size-12 text-decoration-none">View family</router-link>
                        </div>
                        <div class="d-flex flex-wrap gap-2 mb-3">
                            <component :is="s.isCurrent ? 'span' : 'router-link'" v-for="s in siblings" :key="s.id"
                                :to="s.isCurrent ? undefined : `/products/${s.id}`"
                                class="pick-chip text-reset" :class="{ on: s.isCurrent }">
                                {{ s.label }} <span class="text-muted">{{ money(s.price) }}</span>
                            </component>
                        </div>
                    </template>

                    <!-- sold as -->
                    <div v-if="isForSale" class="font-size-12 fw-semibold text-dark mb-1">Sold as</div>
                    <div v-if="isForSale" class="d-flex flex-wrap gap-2">
                        <span class="pick-chip on">{{ singleLabel }} <span class="text-muted">{{ money(product.selling_price) }}</span></span>
                        <span v-for="k in product.packs || []" :key="k.id" class="pick-chip">{{ k.name }} · {{ qty(k.units) }} <span class="text-muted">{{ money(k.selling_price) }}</span></span>
                    </div>
                </div>
            </div></div>

            <!-- STAT STRIP (equal height, responsive) -->
            <div class="row g-3 mb-3">
                <div class="col-6 col-lg-3"><div class="card flat-card mb-0 h-100"><div class="card-body d-flex flex-column">
                    <div class="stat-head"><Icon icon="ri:archive-2-line" class="text-primary" />{{ isService ? 'Materials' : 'In store now' }}</div>
                    <div class="font-size-22 fw-bold text-dark mt-1">{{ isService ? (product.components?.length || 0) : qty(inStore) }} <span class="font-size-13 fw-medium text-muted">{{ isService ? 'items' : unitShort(product.unit) }}</span></div>
                    <div class="text-muted font-size-11 mt-auto pt-1">{{ branchStockLine }}</div>
                </div></div></div>
                <div class="col-6 col-lg-3"><div class="card flat-card mb-0 h-100"><div class="card-body d-flex flex-column">
                    <div class="stat-head"><Icon icon="ri:line-chart-line" class="text-primary" />{{ isService ? 'Performed / day' : isSupply ? 'Used / day' : 'Avg sales / day' }}</div>
                    <div class="font-size-22 fw-bold text-dark mt-1">{{ stat('avg_per_day') }} <span v-if="!isService" class="font-size-13 fw-medium text-muted">{{ unitShort(product.unit) }}</span></div>
                    <div class="spark mt-auto pt-2"><div v-for="(h, i) in avgSpark" :key="i" class="spark-bar" :style="{ height: h + '%', background: i === avgSpark.length - 1 ? '#2164F3' : '#DCE7FB' }"></div></div>
                    <div class="text-muted font-size-11 mt-1">over the last 30 days</div>
                </div></div></div>
                <div class="col-6 col-lg-3"><div class="card flat-card mb-0 h-100"><div class="card-body d-flex flex-column">
                    <div class="stat-head"><Icon icon="ri:star-smile-line" class="text-primary" />Popularity</div>
                    <div class="d-flex align-items-baseline gap-2 mt-1">
                        <span class="font-size-22 fw-bold text-dark">{{ stat('popularity_score') }}</span>
                        <span v-if="stats?.popularity_score != null" class="text-muted font-size-12">/ 100</span>
                        <span v-if="popularityBadge" class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1 ms-auto" :style="productTagStyle(popularityBadge)">
                            <Icon :icon="popularityBadge.icon" class="font-size-13" />
                            <span>{{ popularityBadge.label }}</span>
                        </span>
                    </div>
                    <div class="pop-bar mt-2"><div :style="{ width: (stats?.popularity_score || 0) + '%' }"></div></div>
                    <div class="text-muted font-size-11 mt-auto pt-1">{{ stats?.is_learning ? 'Still learning this product' : (stats?.popularity_rank ? `ranked #${stats.popularity_rank} in its kind` : 'within its type') }}</div>
                </div></div></div>
                <div class="col-6 col-lg-3"><div class="card flat-card mb-0 h-100"><div class="card-body d-flex flex-column">
                    <div class="stat-head"><Icon icon="ri:time-line" class="text-primary" />Stock cover</div>
                    <div class="font-size-22 fw-bold text-dark mt-1">{{ stat('stock_cover_days') }} <span v-if="stats?.stock_cover_days != null" class="font-size-13 fw-medium text-muted">days</span></div>
                    <div class="text-muted font-size-11 mt-auto pt-1">at today's rate{{ mainReorder != null ? ` · reorder at ${qty(mainReorder)}` : '' }}</div>
                </div></div></div>
            </div>

            <!-- TABS (sticky) -->
            <div class="product-tabs d-flex flex-wrap gap-1 border-bottom mb-3">
                <button v-for="t in tabs" :key="t.key" type="button" class="ptab" :class="{ on: tab === t.key }" @click="selectTab(t.key)">
                    <Icon :icon="t.icon" class="fs-5" /> {{ t.label }}
                    <span v-if="t.count" class="tab-count">{{ t.count }}</span>
                </button>
            </div>

            <!-- ===== DETAILS: three cards ===== -->
            <div v-show="tab === 'details'">
                <div class="row g-3">
                    <!-- 1. Pricing & discounts (+ counter discount policy) -->
                    <div class="col-md-6 col-lg-4"><div class="card flat-card mb-0 h-100"><div class="card-body">
                        <h6 class="detail-h"><span class="card-ic"><Icon icon="ri:price-tag-3-line" /></span>Pricing &amp; discounts</h6>
                        <div v-if="isForSale" class="detail-line"><span>Selling price</span><b>{{ money(product.selling_price) }} <small class="text-muted">{{ product.vat_type && product.vat_type !== 'exempt' ? 'incl VAT' : '' }}</small></b></div>
                        <div class="detail-line"><span>{{ isMade ? 'Cost (from its ' + (product.type === 'bundle' ? 'items' : 'ingredients') + ')' : 'Buying price' }}</span><b>{{ product.cost_price != null ? money(product.cost_price) : '—' }}</b></div>
                        <div v-if="marginPct !== null && marginBadge" class="detail-line"><span>Margin</span><span class="d-inline-flex align-items-center gap-2"><b>{{ money(product.selling_price - product.cost_price) }}</b> <span class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(marginBadge)"><Icon :icon="marginBadge.icon" class="font-size-13" /><span>{{ marginBadge.label }}</span></span></span></div>
                        <div v-if="(product.price_ranges || []).length" class="pt-2">
                            <div class="text-muted font-size-12 mb-1">Bulk price ladder</div>
                            <div class="d-flex flex-wrap gap-2">
                                <div v-for="(r, i) in product.price_ranges" :key="i" class="ladder-step">
                                    <div class="font-size-12 text-muted">{{ r.max_qty ? `${r.min_qty} – ${r.max_qty}` : `${r.min_qty} +` }}</div>
                                    <b class="text-dark">{{ money(r.price) }}</b>
                                </div>
                            </div>
                        </div>

                        <!-- Counter discount policy: activate/deactivate + adjust modal -->
                        <div class="policy-box mt-3">
                            <div class="d-flex align-items-center justify-content-between gap-2">
                                <div>
                                    <div class="fw-semibold text-dark font-size-13">Counter discounts</div>
                                    <div class="text-muted font-size-11">{{ discountForm.allow_discount ? maxDiscountLabel : 'Off — cashiers can\'t discount this' }}</div>
                                </div>
                                <div class="design-switch mb-0">
                                    <input id="dpAllow" v-model="discountForm.allow_discount" class="form-check-input" type="checkbox" :disabled="savingDiscountPolicy" @change="saveDiscountPolicy">
                                </div>
                            </div>
                            <button v-if="discountForm.allow_discount" type="button" class="btn btn-light btn-sm w-100 mt-2 d-flex align-items-center justify-content-center gap-2" @click="openDiscountModal">
                                <Icon icon="ri:settings-3-line" /> Adjust discount limit
                            </button>
                        </div>
                    </div></div></div>

                    <!-- 2. Packs & ways of selling, OR made-of for bundle/recipe/service -->
                    <div v-if="isMade || isService" class="col-md-6 col-lg-4"><div class="card flat-card mb-0 h-100"><div class="card-body">
                        <h6 class="detail-h"><span class="card-ic"><Icon icon="ri:flask-line" /></span>{{ product.type === 'bundle' ? 'In this bundle' : isService ? 'Supplies used' : 'Ingredients' }}</h6>
                        <div v-for="c in product.components || []" :key="c.id" class="detail-line"><span class="text-truncate">{{ componentAmount(c) }} {{ c.name }}</span><b>{{ c.line_cost != null ? money(c.line_cost) : '—' }}</b></div>
                        <p v-if="!(product.components || []).length" class="text-muted small mb-0">{{ isService ? 'No supplies recorded — add what the service uses up.' : 'Nothing listed yet.' }}</p>
                        <div v-for="a in madeAvailability" :key="a.branch_id" class="detail-line pt-2 mt-1 border-top"><span>{{ product.type === 'bundle' ? 'Can put together' : 'Can make' }} · {{ a.branch }}</span><b :class="{ 'text-danger': a.count === 0 }">{{ a.count }}</b></div>
                    </div></div></div>
                    <div v-else class="col-md-6 col-lg-4"><div class="card flat-card mb-0 h-100"><div class="card-body">
                        <h6 class="detail-h"><span class="card-ic"><Icon icon="ri:box-3-line" /></span>Packs &amp; ways of selling</h6>
                        <div class="detail-line"><span>{{ singleLabel }}</span><b>{{ money(product.selling_price) }} <small class="text-muted">1 unit</small></b></div>
                        <div v-for="k in product.packs || []" :key="k.id" class="detail-line"><span>{{ k.name }}</span><b>{{ money(k.selling_price) }} <small class="text-muted">{{ qty(k.units) }} units</small></b></div>
                        <div class="detail-line"><span>Counted in</span><b>{{ unitShort(product.unit) }} <small class="text-muted">base unit</small></b></div>
                        <div class="detail-line"><span>Barcodes</span><b>{{ barcodeCount }} on file</b></div>
                    </div></div></div>

                    <!-- 3. Family, category & supplier -->
                    <div class="col-md-6 col-lg-4"><div class="card flat-card mb-0 h-100"><div class="card-body">
                        <h6 class="detail-h"><span class="card-ic"><Icon icon="ri:stack-line" /></span>Family, category &amp; supplier</h6>
                        <div class="detail-line"><span>Family</span><b>{{ product.family?.name || '—' }} <small v-if="siblings.length > 1" class="text-muted">{{ siblings.length }} sizes</small></b></div>
                        <div class="detail-line"><span>Category</span><b>{{ categoryName || '—' }}</b></div>
                        <div class="detail-line"><span>Supplier</span><b>{{ product.supplier?.name || product.supplier || '—' }}</b></div>
                        <div v-if="product.lead_time_days != null" class="detail-line"><span>Lead time</span><b>{{ product.lead_time_days }} day{{ product.lead_time_days === 1 ? '' : 's' }}</b></div>
                        <div class="detail-line"><span>Reorder level</span><b>{{ mainReorder != null ? qty(mainReorder) : '—' }}</b></div>
                        <div v-if="product.sku" class="detail-line"><span>SKU</span><b>{{ product.sku }}</b></div>
                    </div></div></div>
                </div>
                <p class="text-muted small mt-2 mb-0">Added {{ product.created_at ? formatDateTime(product.created_at) : '' }}<template v-if="product.created_by_person"> by {{ product.created_by_person }}</template>.</p>
            </div>

            <!-- ===== INSIGHTS (Highcharts) ===== -->
            <div v-if="tab === 'insights'">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div><h5 class="mb-0 font-size-16">Performance</h5><div class="text-muted font-size-12">How this product has been {{ isSupply ? 'used' : isService ? 'performed' : 'selling' }}</div></div>
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                        <div class="btn-group btn-group-sm" role="group">
                            <button v-for="p in [7, 30, 90]" :key="p" type="button" class="btn" :class="rangeDays === p ? 'btn-primary' : 'btn-white border'" @click="setRange(p)">{{ p }}d</button>
                        </div>
                        <DateRangePicker v-model:dateFrom="dateFrom" v-model:dateTo="dateTo" />
                    </div>
                </div>
                <div v-if="salesReady" class="row g-3">
                    <div class="col-lg-6"><div class="card flat-card mb-0"><div class="card-body">
                        <h6 class="font-size-14 mb-0">{{ isService ? 'Performed' : 'Units sold' }} &amp; revenue</h6>
                        <div class="text-muted font-size-11 mb-1">{{ isService ? 'Services performed' : 'Units sold' }} vs revenue made per day over the selected window</div>
                        <div ref="unitsEl" class="hc"></div>
                    </div></div></div>
                    <div class="col-lg-6"><div class="card flat-card mb-0"><div class="card-body">
                        <h6 class="font-size-14 mb-0">Busiest days</h6>
                        <div class="text-muted font-size-11 mb-1">Total {{ isService ? 'jobs' : 'units sold' }} grouped by day of the week — which weekdays move the most</div>
                        <div ref="weekdayEl" class="hc"></div>
                    </div></div></div>
                    <div class="col-lg-6"><div class="card flat-card mb-0"><div class="card-body">
                        <h6 class="font-size-14 mb-0">By pack</h6>
                        <div class="text-muted font-size-11 mb-1">Share of units sold by how it's sold (single vs pack)</div>
                        <div ref="packEl" class="hc"></div>
                    </div></div></div>
                    <div class="col-lg-6"><div class="card flat-card mb-0"><div class="card-body">
                        <h6 class="font-size-14 mb-0">By branch</h6>
                        <div class="text-muted font-size-11 mb-1">Share of units sold per branch</div>
                        <div ref="branchEl" class="hc"></div>
                    </div></div></div>
                </div>
                <div v-else class="card flat-card mb-0"><div class="card-body text-center py-5">
                    <Icon icon="ri:bar-chart-grouped-line" class="text-muted" style="font-size:56px;" />
                    <h6 class="mt-3 mb-1">No sales in this window yet</h6>
                    <p class="text-muted small mb-0">The graphs fill in as this product sells.</p>
                </div></div>
            </div>

            <!-- ===== STOCK MOVEMENT ===== -->
            <div v-show="tab === 'stock'">
                <div class="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
                    <div>
                        <h5 class="mb-0 font-size-16">{{ movCount != null ? movCount.toLocaleString() + ' movements in ' + moveYear : 'Stock movement' }}</h5>
                        <div class="text-muted font-size-12">Each box is a day — {{ moveMetric === 'net' ? 'green in, red out' : moveMetric === 'received' ? 'darker = more received' : 'darker = more sold' }}</div>
                    </div>
                    <div class="d-flex gap-2 flex-wrap">
                        <div class="btn-group btn-group-sm" role="group">
                            <button v-for="m in moveMetrics" :key="m.key" type="button" class="btn" :class="moveMetric === m.key ? 'btn-primary' : 'btn-white border'" @click="moveMetric = m.key">{{ m.label }}</button>
                        </div>
                        <div class="btn-group btn-group-sm" role="group">
                            <button v-for="y in years" :key="y" type="button" class="btn" :class="moveYear === y ? 'btn-primary' : 'btn-white border'" @click="moveYear = y">{{ y }}</button>
                        </div>
                    </div>
                </div>

                <!-- year heatmap -->
                <div class="card flat-card mb-3"><div class="card-body">
                    <div v-if="loadingYear" class="py-2"><SkeletonLoader width="100%" height="120px" custom-radius="6px" /></div>
                    <template v-else-if="yearCalendar && yearCalendar.length">
                        <div style="overflow-x:auto;">
                            <div class="heatmap">
                                <div class="hm-dow">
                                    <div class="hm-month-spacer"></div>
                                    <div v-for="(l, i) in dowLabels" :key="i" class="hm-dow-label">{{ l }}</div>
                                </div>
                                <div v-for="(wk, wi) in heatWeeks" :key="wi" class="hweek">
                                    <div class="hm-month">{{ wk.month }}</div>
                                    <div v-for="(d, di) in wk.days" :key="di" class="hcell" :style="{ background: d ? d.color : 'transparent' }" :title="d ? d.title : ''"></div>
                                </div>
                            </div>
                        </div>
                        <div class="d-flex align-items-center gap-1 justify-content-end mt-2 text-muted font-size-11">
                            <span>{{ moveMetric === 'net' ? 'Sold more' : 'Less' }}</span>
                            <span v-for="c in legendRamp" :key="c" class="legend-cell" :style="{ background: c }"></span>
                            <span>{{ moveMetric === 'net' ? 'Received more' : 'More' }}</span>
                        </div>
                    </template>
                    <div v-else class="text-center py-4 text-muted font-size-13">
                        <Icon icon="ri:calendar-line" style="font-size:40px;" class="d-block mx-auto mb-2 opacity-50" />
                        No stock movement recorded in {{ moveYear }}.
                    </div>
                </div></div>

                <!-- year totals -->
                <div class="row g-3 mb-3">
                    <div class="col-6 col-lg-3"><div class="card flat-card mb-0 h-100"><div class="card-body"><div class="stat-head">Received</div><div class="font-size-20 fw-bold mt-1" style="color:#198754;">+{{ qty(totals.received) }}</div><div class="text-muted font-size-11">in {{ moveYear }}</div></div></div></div>
                    <div class="col-6 col-lg-3"><div class="card flat-card mb-0 h-100"><div class="card-body"><div class="stat-head">Sold</div><div class="font-size-20 fw-bold mt-1" style="color:#B4770C;">−{{ qty(totals.sold) }}</div><div class="text-muted font-size-11">in {{ moveYear }}</div></div></div></div>
                    <div class="col-6 col-lg-3"><div class="card flat-card mb-0 h-100"><div class="card-body"><div class="stat-head">Net change</div><div class="font-size-20 fw-bold mt-1" :style="{ color: totals.net >= 0 ? '#198754' : '#B4770C' }">{{ totals.net >= 0 ? '+' : '−' }}{{ qty(Math.abs(totals.net)) }}</div><div class="text-muted font-size-11">units</div></div></div></div>
                    <div class="col-6 col-lg-3"><div class="card flat-card mb-0 h-100"><div class="card-body"><div class="stat-head">Busiest day</div><div class="font-size-15 fw-bold mt-1 text-dark">{{ totals.busyNet }}</div><div class="text-muted font-size-11">{{ totals.busyDate }}</div></div></div></div>
                </div>

                <!-- day by day -->
                <div class="card flat-card mb-0"><div class="card-body">
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                        <div><h6 class="mb-0 font-size-14">Day by day</h6><span class="text-muted font-size-12">opening → movements → closing</span></div>
                        <div class="d-flex align-items-center gap-2 flex-wrap">
                            <div class="btn-group btn-group-sm ledger-range" role="group">
                                <button v-for="p in [7, 30, 90]" :key="p" type="button" class="btn" :class="ledgerPreset === p ? 'btn-primary' : 'btn-white border'" @click="setLedgerRange(p)">{{ p }}d</button>
                            </div>
                            <DateRangePicker v-model:dateFrom="ledgerFrom" v-model:dateTo="ledgerTo" />
                        </div>
                    </div>
                    <div v-if="loadingLedger" class="py-1">
                        <SkeletonLoader width="100%" height="32px" custom-radius="6px" margin-bottom="8px" />
                        <SkeletonLoader v-for="n in 6" :key="n" width="100%" height="18px" custom-radius="4px" margin-bottom="8px" />
                    </div>
                    <template v-else-if="ledger.length">
                        <div v-if="!hasLedgerData" class="ledger-note"><Icon icon="ri:information-line" /> No stock movement has been recorded for these days yet. Every date is listed; it fills in as sales and stock changes happen.</div>
                        <div class="ledger-wrap">
                            <table class="table table-sm mb-0 ledger">
                                <thead><tr><th>Date</th><th class="text-end">Opening</th><th class="text-end">Received</th><th class="text-end">Sold</th><th class="text-end">Adjusted</th><th class="text-end">Closing</th></tr></thead>
                                <tbody>
                                    <tr v-for="r in ledger" :key="r.date" :class="{ 'is-quiet': r.empty }"><td class="text-nowrap fw-medium">{{ r.date }}</td><td class="text-end text-muted">{{ r.opening }}</td><td class="text-end text-success">{{ r.rec }}</td><td class="text-end" style="color:#B4770C;">{{ r.sold }}</td><td class="text-end" style="color:#64748B;">{{ r.adj }}</td><td class="text-end fw-bold">{{ r.closing }}</td></tr>
                                </tbody>
                                <tfoot v-if="ledgerTotals">
                                    <tr class="ledger-total"><td class="fw-bold">Total</td><td class="text-end text-muted">{{ ledgerTotals.opening }}</td><td class="text-end text-success fw-bold">{{ ledgerTotals.rec }}</td><td class="text-end fw-bold" style="color:#B4770C;">{{ ledgerTotals.sold }}</td><td class="text-end fw-bold" style="color:#64748B;">{{ ledgerTotals.adj }}</td><td class="text-end fw-bold">{{ ledgerTotals.closing }}</td></tr>
                                </tfoot>
                            </table>
                        </div>
                    </template>
                    <p v-else class="text-muted small mb-0 py-2">Pick a date range to see the day-by-day stock.</p>
                </div></div>
            </div>

            <!-- ===== HISTORY — the Products & Prices Logs look, per product ===== -->
            <div v-if="tab === 'history'" class="card flat-card mb-0"><div class="card-body">
                <ProductLogs :product-id="String(product.id)" />
            </div></div>

            <!-- Frequently bought together -->
            <div v-if="boughtWith.length" class="card flat-card mb-0 mt-3"><div class="card-body">
                <h6 class="mb-1 font-size-14">Frequently bought together</h6>
                <div class="text-muted font-size-12 mb-3">Most common items on the same bill (last 90 days)</div>
                <div class="row g-3">
                    <div v-for="b in boughtWith" :key="b.id || b.product_id" class="col-6 col-md-3">
                        <router-link :to="`/products/${b.id || b.product_id}`" class="bw-card text-reset">
                            <div class="bw-photo">
                                <img v-if="bwImage(b)" :src="bwImage(b)" :alt="b.name" @error="(e) => (e.target.style.visibility = 'hidden')">
                                <Icon v-else icon="ri:price-tag-3-line" class="text-muted" style="font-size:28px;" />
                            </div>
                            <b class="d-block text-truncate font-size-13 mt-2">{{ b.name }}</b>
                            <div class="d-flex align-items-center justify-content-between gap-2 mt-1">
                                <span class="text-muted font-size-12">{{ money(b.price) }}</span>
                                <span class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1" :style="productTagStyle(PRODUCT_TAG_TONES.blue)">
                                    <Icon icon="ri:bill-line" class="font-size-13" />
                                    <span>on {{ b.bills_count }} bills</span>
                                </span>
                            </div>
                        </router-link>
                    </div>
                </div>
            </div></div>
        </template>

        <!-- Discount adjust modal -->
        <div ref="discountModalEl" class="modal fade" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title font-size-16">Counter discount limit</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <div class="form-check form-switch design-switch mb-3">
                            <input id="dmAllow" v-model="discountForm.allow_discount" class="form-check-input" type="checkbox">
                            <label class="form-check-label font-size-13 fw-medium" for="dmAllow">{{ discountForm.allow_discount ? 'Cashiers can give discounts' : 'Discounts disabled for this item' }}</label>
                        </div>
                        <template v-if="discountForm.allow_discount">
                            <label class="form-label font-size-13 fw-semibold text-dark mb-1" for="dmMaxDiscount">Max discount without a manager's OTP</label>
                            <div class="input-group">
                                <button type="button" class="btn" :class="discountForm.max_discount_without_approval_type === 'fixed' ? 'btn-primary' : 'btn-white border'" @click="discountForm.max_discount_without_approval_type = 'fixed'">KSh</button>
                                <button type="button" class="btn" :class="discountForm.max_discount_without_approval_type === 'percent' ? 'btn-primary' : 'btn-white border'" @click="discountForm.max_discount_without_approval_type = 'percent'">%</button>
                                <input id="dmMaxDiscount" v-model="discountForm.max_discount_without_approval_value" type="number" min="0" :max="discountForm.max_discount_without_approval_type === 'percent' ? 100 : undefined" step="any" class="form-control" placeholder="0 — always require OTP">
                            </div>
                            <p class="text-muted font-size-12 mt-2 mb-0">Anything above this needs a manager to approve the sale.</p>
                        </template>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-white border" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" :disabled="savingDiscountPolicy" @click="saveDiscountPolicy(true)"><span v-if="savingDiscountPolicy" class="spinner-border spinner-border-sm me-1"></span>Save</button>
                    </div>
                </div>
            </div>
        </div>

        <ProductActionModals ref="actionModalsRef" @updated="onDetailUpdated" @deleted="onDetailDeleted" @toast="onChildToast" />

        <ImageToast :status="toastStatus" :title="toastTitle" :message="toastMessage" :image="toastImage" :imageHeight="70" @hide="toastStatus = null" />
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// Products.Details — the full product page (owner, manager), built to the canvas.
// Live endpoints: GET /products/{id} (+ /stats, /sales, /stock-calendar, /bought-with,
// /history). Insights draw with Highcharts. History reuses the Logs component.
// ---------------------------------------------------------------
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'
import { subDays, format } from 'date-fns'
import Highcharts from 'highcharts'

import ProductsAPI from '@/api/products'
import { useAuthStore } from '@/stores/auth'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import DateRangePicker from '@/components/DatePickers/datePicker.facebookstyle.vue'
import ImageToast from '@/components/ImageToast.vue'
import ProductLogs from './components/Product.Logs.vue'
import ProductActionsDropdown from './components/ProductActionsDropdown.vue'
import ProductActionModals from './components/ProductActionModals.vue'
import {
    VAT_TYPES,
    unitShort,
    money,
    PRODUCT_TAG_TONES,
    productTagStyle,
    getProductTypeBadge,
    getProductStatusBadge,
    getMarginBadge,
    getPopularityBadge,
    getStockAlertBadge,
} from './helpers/productMeta'
import { formatDateTime } from '@/utils/dates'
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
const VALID_TABS = ['details', 'insights', 'stock', 'history']
const resolveTabQuery = (raw) => (VALID_TABS.includes(String(raw || '').toLowerCase()) ? String(raw).toLowerCase() : 'details')

const product = ref(null)
const loading = ref(true)
const error = ref('')
const stats = ref(null)
const yearCalendar = ref(null)     // full-year heatmap + year totals
const ledgerCalendar = ref(null)   // day-by-day ledger (its own window)
const loadingYear = ref(false)
const loadingLedger = ref(false)
const salesDay = ref(null)
const salesWeekday = ref(null)
const salesPack = ref(null)
const salesBranch = ref(null)
const boughtWith = ref([])
const tab = ref(resolveTabQuery(route.query.tab))

function selectTab(next) {
    const target = resolveTabQuery(next)
    if (tab.value !== target) tab.value = target
    const nextQuery = { ...route.query }
    if (target === 'details') delete nextQuery.tab
    else nextQuery.tab = target
    delete nextQuery.discount
    router.replace({ query: nextQuery })
}

// ---- type helpers ----
const isForSale = computed(() => product.value?.is_for_sale !== false && product.value?.type !== 'supply')
const isSupply = computed(() => product.value?.type === 'supply' || product.value?.is_for_sale === false)
const isService = computed(() => product.value?.type === 'service')
const isMade = computed(() => ['bundle', 'recipe'].includes(product.value?.type))
const typeLabel = computed(() => ({ service: 'Service', bundle: 'Bundle', recipe: 'Recipe', supply: 'Supply' }[product.value?.type] || 'Best seller'))
const typeIcon = computed(() => ({ service: 'ri:scissors-line', bundle: 'ri:gift-line', recipe: 'ri:flask-line', supply: 'ri:tools-line' }[product.value?.type] || 'ri:price-tag-3-line'))

const tabs = computed(() => [
    { key: 'details', label: 'Details', icon: 'ri:file-list-2-line' },
    { key: 'insights', label: 'Insights', icon: 'ri:bar-chart-2-line' },
    { key: 'stock', label: 'Stock movement', icon: 'ri:archive-2-line', count: movCount.value != null ? movCount.value.toLocaleString() : '' },
    { key: 'history', label: 'History', icon: 'ri:history-line' },
])

const inStore = computed(() => (product.value?.stock || []).reduce((s, b) => s + (Number(b.quantity) || 0), 0))
const branchStockLine = computed(() => (product.value?.stock || []).map(s => `${s.branch} ${qty(s.quantity)}`).join(' · ') || '—')
const mainReorder = computed(() => {
    const main = (product.value?.stock || []).find(s => s.is_main) || (product.value?.stock || [])[0]
    return main?.reorder_point ?? null
})
const categoryName = computed(() => product.value?.tenant_category?.name || product.value?.category?.name || '')
const barcodeCount = computed(() => 1 + (product.value?.extra_barcodes?.length || 0))

const marginPct = computed(() => {
    const p = product.value
    if (!p || !isForSale.value || p.selling_price == null || p.cost_price == null || Number(p.selling_price) <= 0) return null
    return Math.round(((p.selling_price - p.cost_price) / p.selling_price) * 100)
})
const typeBadge = computed(() => getProductTypeBadge(product.value, stats.value))
const statusBadge = computed(() => getProductStatusBadge(product.value))
const marginBadge = computed(() => getMarginBadge(marginPct.value))
const popularityBadge = computed(() => getPopularityBadge(stats.value))
const stockAlertBadge = computed(() => getStockAlertBadge(product.value, inStore.value, mainReorder.value))
const categoryBadge = computed(() => (categoryName.value ? { label: categoryName.value, icon: 'ri:folder-3-line', ...PRODUCT_TAG_TONES.purple } : null))
const vatTagBadge = computed(() => (
    product.value?.vat_type === 'zero_rated'
        ? { label: 'Zero rated', icon: 'ri:percent-line', ...PRODUCT_TAG_TONES.slate }
        : { label: 'VAT incl.', icon: 'ri:percent-line', ...PRODUCT_TAG_TONES.slate }
))
const supplyTagBadge = { label: 'Not for sale · supply', icon: 'ri:tools-line', ...PRODUCT_TAG_TONES.amber }
const avgSpark = computed(() => {
    const d = (salesDay.value || []).slice(-7).map(x => Number(x.units) || 0)
    if (!d.length) return [20, 35, 25, 45, 30, 55, 40]
    const max = Math.max(1, ...d)
    return d.map(v => Math.max(6, Math.round((v / max) * 100)))
})

const singleLabel = computed(() => {
    const u = (product.value?.unit || '').toLowerCase()
    if (/pcs|piece|each|unit/.test(u) || !u) return 'Each'
    return `Per ${unitShort(product.value.unit)}`
})

function sizeLabelOf(p) {
    if (p?.size_label) return p.size_label
    const fam = product.value?.family?.name
    if (fam && p?.name?.startsWith(fam)) return p.name.slice(fam.length).trim() || p.name
    return p?.name || ''
}
const siblings = computed(() => {
    const fam = product.value?.family
    if (!fam || !(fam.other_members || []).length) return []
    const cur = { id: product.value.id, label: sizeLabelOf(product.value), price: product.value.selling_price, isCurrent: true }
    const others = (fam.other_members || []).map(m => ({ id: m.id, label: sizeLabelOf(m), price: m.selling_price, isCurrent: false }))
    return [cur, ...others]
})

const featureChips = computed(() => {
    const p = product.value; if (!p) return []
    const out = []
    const size = p.size_label || sizeLabelOf(p)
    if (size && size !== p.name) out.push({ icon: 'ri:ruler-line', value: size, label: 'Size' })
    if ((p.packs || []).length) out.push({ icon: 'ri:box-3-line', value: `${p.packs[0].name} · ${qty(p.packs[0].units)}`, label: 'Pack size' })
    out.push({ icon: 'ri:percent-line', value: VAT_TYPES.find(v => v.key === p.vat_type)?.short || (p.vat_type === 'exempt' ? 'No VAT' : 'VAT 16%'), label: 'Tax' })
    if (p.lead_time_days != null) out.push({ icon: 'ri:truck-line', value: `${p.lead_time_days}-day`, label: 'Lead time' })
    if (out.length < 4) out.unshift({ icon: 'ri:scales-3-line', value: unitShort(p.unit) || 'each', label: 'Sold by' })
    return out.slice(0, 4)
})

function componentAmount(c) { return c.amount_label || (c.quantity != null ? `${qty(c.quantity)}×` : '') }
const madeAvailability = computed(() => {
    const p = product.value; if (!p || !(isMade.value || isService.value)) return []
    if (Array.isArray(p.availability)) return p.availability
    return (p.stock || []).map(s => ({ branch_id: s.branch_id, branch: s.branch, count: s.can_make ?? 0 }))
})

function qty(v) { return v === null || v === undefined ? '' : Number(v).toLocaleString('en-KE', { maximumFractionDigits: 3 }) }
function stat(key) { const v = stats.value?.[key]; return v == null ? '—' : (typeof v === 'number' ? v.toLocaleString('en-KE', { maximumFractionDigits: 1 }) : v) }
// Frequently-bought-together photo — whichever image field the API returns
function bwImage(b) { return b.image_url || b.image || b.photo || b.thumbnail_url || b.thumbnail || null }

// Popularity shown as stars under the name (0–100 → 5 stars), plus total sold
const popularityStars = computed(() => (stats.value ? (Number(stats.value.popularity_score) || 0) / 20 : 0))
const salesTotal = computed(() => {
    const p = product.value || {}
    const v = p.total_sold ?? p.units_sold_total ?? p.units_sold ?? stats.value?.units_sold
    return v == null ? null : Number(v)
})

// ---- images / gallery ----
const activeImage = ref(0)
const imageInput = ref(null)
const changeInput = ref(null)
const uploadingImage = ref(false)
const galleryImages = computed(() => {
    const imgs = (product.value?.images || [])
        .map(x => (typeof x === 'string' ? { url: x } : { url: x.url || x.image_url || x.src, id: x.id }))
        .filter(x => x.url)
    if (!imgs.length && product.value?.image_url) return [{ url: product.value.image_url }]
    return imgs
})
const mainImage = computed(() => galleryImages.value[activeImage.value]?.url || product.value?.image_url || null)
function onImgError() { if (product.value) product.value.image_url = null }
function pickImage() { imageInput.value?.click() }
async function onImagePicked(e) {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (!files.length) return
    for (const file of files) {
        if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { showError('Unsupported image', 'Use a PNG, JPG or WebP.'); continue }
        if (file.size > 2 * 1024 * 1024) { showError('Image too large', 'Pictures must be 2 MB or smaller.'); continue }
        uploadingImage.value = true
        try {
            let data
            try { ({ data } = await ProductsAPI.addImage(product.value.id, file)) }
            catch (err) {
                if ([404, 405].includes(err.response?.status)) ({ data } = await ProductsAPI.uploadImage(product.value.id, file))
                else throw err
            }
            if (data?.data) Object.assign(product.value, data.data)
            showToast('Photo added', `Saved a picture for ${product.value.name}.`)
            activeImage.value = Math.max(0, galleryImages.value.length - 1)
        } catch (err) {
            showError('Could not upload', err.response?.data?.message || 'Please try again.')
        } finally {
            uploadingImage.value = false
        }
    }
}

// Replace the main photo (uploadImage = POST /products/{id}/image, which sets the primary picture)
function changePhoto() { changeInput.value?.click() }
async function onChangePhoto(e) {
    const file = (e.target.files || [])[0]
    e.target.value = ''
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return showError('Unsupported image', 'Use a PNG, JPG or WebP.')
    if (file.size > 2 * 1024 * 1024) return showError('Image too large', 'Pictures must be 2 MB or smaller.')
    uploadingImage.value = true
    try {
        const { data } = await ProductsAPI.uploadImage(product.value.id, file)
        if (data?.data) Object.assign(product.value, data.data)
        activeImage.value = 0
        showToast('Photo updated', `Updated the main picture for ${product.value.name}.`)
    } catch (err) {
        showError('Could not update the photo', err.response?.data?.message || 'Please try again.')
    } finally {
        uploadingImage.value = false
    }
}

// ---- date range (Insights + Stock movement) ----
const rangeDays = ref(30)
const dateFrom = ref(subDays(new Date(), 30))
const dateTo = ref(new Date())
function setRange(d) { rangeDays.value = d; dateFrom.value = subDays(new Date(), d); dateTo.value = new Date() }

// ---- insights (Highcharts) ----
const salesReady = computed(() => Array.isArray(salesDay.value) && salesDay.value.some(x => Number(x.units) > 0))
const unitsEl = ref(null), weekdayEl = ref(null), packEl = ref(null), branchEl = ref(null)
let charts = []
const HC_BASE = {
    credits: { enabled: false },
    title: { text: null },
    legend: { enabled: false },
    chart: { style: { fontFamily: 'Poppins, sans-serif' }, backgroundColor: 'transparent', spacing: [8, 4, 4, 4], height: 230 },
    xAxis: { lineColor: '#EFF2F7', tickColor: '#EFF2F7', labels: { style: { color: '#74788D', fontSize: '10px' } } },
    yAxis: { title: { text: null }, gridLineColor: '#F1F3F7', labels: { style: { color: '#74788D', fontSize: '10px' } } },
}
function destroyCharts() { charts.forEach(c => { try { c.destroy() } catch (e) { /* noop */ } }); charts = [] }
function drawCharts() {
    destroyCharts()
    const blue = '#2164F3'
    if (unitsEl.value && Array.isArray(salesDay.value)) {
        // Combined: units (area, left axis) vs revenue (line, right axis in KSh)
        const green = '#34C38F'
        charts.push(Highcharts.chart(unitsEl.value, {
            ...HC_BASE,
            chart: { ...HC_BASE.chart },
            legend: { enabled: true, itemStyle: { color: '#74788D', fontSize: '11px', fontWeight: '500' }, itemHoverStyle: { color: '#343A40' } },
            xAxis: { ...HC_BASE.xAxis, categories: salesDay.value.map(d => format(new Date(d.date), 'd MMM')), tickInterval: Math.ceil(salesDay.value.length / 8) || 1 },
            yAxis: [
                { ...HC_BASE.yAxis, title: { text: null } },
                { ...HC_BASE.yAxis, title: { text: null }, opposite: true, labels: { style: { color: '#9AA0AB', fontSize: '10px' }, formatter() { return 'KSh ' + Highcharts.numberFormat(this.value, 0) } } },
            ],
            tooltip: { shared: true },
            plotOptions: {
                areaspline: { lineWidth: 2, marker: { enabled: false, states: { hover: { enabled: true, radius: 4 } } }, fillColor: { linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 }, stops: [[0, 'rgba(33,100,243,0.20)'], [1, 'rgba(33,100,243,0)']] } },
                spline: { lineWidth: 2, marker: { enabled: false, states: { hover: { enabled: true, radius: 4 } } } },
                column: { borderWidth: 0, borderRadius: 3, pointPadding: 0.08, groupPadding: 0.12, maxPointWidth: 22 },
            },
            series: [
                { name: 'Revenue', type: 'column', yAxis: 1, color: 'rgba(52,195,143,0.35)', data: salesDay.value.map(d => Math.round(Number(d.revenue) || 0)), tooltip: { valuePrefix: 'KSh ' } },
                { name: isService.value ? 'Performed' : 'Units sold', type: 'spline', yAxis: 0, color: blue, zIndex: 2, data: salesDay.value.map(d => Number(d.units) || 0), tooltip: { valueSuffix: isService.value ? ' performed' : ' sold' } },
            ],
        }))
    }
    if (weekdayEl.value && Array.isArray(salesWeekday.value)) {
        const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        const byLabel = {}; salesWeekday.value.forEach(w => { byLabel[w.label || labels[(w.weekday || 1) - 1]] = Number(w.units) || 0 })
        const data = labels.map(l => byLabel[l] || 0); const max = Math.max(0, ...data)
        charts.push(Highcharts.chart(weekdayEl.value, {
            ...HC_BASE, chart: { ...HC_BASE.chart, type: 'column' },
            xAxis: { ...HC_BASE.xAxis, categories: labels },
            tooltip: { pointFormat: '<b>{point.y}</b> ' + (isService.value ? 'performed' : 'sold') },
            plotOptions: { column: { borderRadius: 3 } },
            series: [{ name: 'Units', data: data.map(v => ({ y: v, color: v === max && max > 0 ? blue : '#AFC6F6' })) }],
        }))
    }
    const pie = (el, rows, nameKey) => {
        if (!el || !Array.isArray(rows) || !rows.length) return
        charts.push(Highcharts.chart(el, {
            ...HC_BASE, chart: { ...HC_BASE.chart, type: 'pie' },
            tooltip: { pointFormat: '<b>{point.y}</b> ({point.percentage:.0f}%)' },
            plotOptions: { pie: { innerSize: '62%', dataLabels: { enabled: true, format: '{point.name}: {point.percentage:.0f}%', style: { fontSize: '10px', color: '#495057', textOutline: 'none' } } } },
            colors: ['#2164F3', '#5B8DEF', '#9DBDF5', '#C9D9F8', '#E3ECFB'],
            series: [{ name: 'Units', data: rows.map(r => ({ name: r[nameKey] || '—', y: Number(r.units) || 0 })) }],
        }))
    }
    pie(packEl.value, salesPack.value, 'pack_name')
    pie(branchEl.value, salesBranch.value, 'branch_name')
}
function maybeDrawCharts() { if (tab.value === 'insights' && salesReady.value) nextTick(drawCharts) }

// ---- stock movement ----
const moveMetrics = [{ key: 'net', label: 'Net' }, { key: 'received', label: 'Received' }, { key: 'sold', label: 'Sold' }]
const moveMetric = ref('net')
const moveYear = ref(new Date().getFullYear())     // the heatmap is a whole year
const ledgerFrom = ref(subDays(new Date(), 30))    // the day-by-day table has its own window
const ledgerTo = ref(new Date())
const dowLabels = ['', 'Mon', '', 'Wed', '', 'Fri', '']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const years = computed(() => {
    const cur = new Date().getFullYear()
    const startY = product.value?.created_at ? new Date(product.value.created_at).getFullYear() : cur - 2
    const list = []
    for (let y = cur; y >= Math.min(startY, cur - 2); y--) list.push(y)
    return list.slice(0, 4)
})
const movCount = computed(() => (yearCalendar.value ? yearCalendar.value.reduce((n, d) => n + ((d.received ? 1 : 0) + (d.sold ? 1 : 0) + (d.adjusted ? 1 : 0)), 0) : null))
const GREEN = ['#EBEDF0', '#CDEBDD', '#8FD3B4', '#45A77E', '#198754']
const RED = ['#EBEDF0', '#F7CDD0', '#EC9BA0', '#E06A72', '#DC3545']
const AMBER = ['#EBEDF0', '#FBE4BE', '#F3C274', '#E39E33', '#B4770C']
const legendRamp = computed(() => (moveMetric.value === 'sold' ? AMBER : GREEN))
function bucket(v, max) { if (v <= 0) return 0; const r = v / max; return r > 0.66 ? 4 : r > 0.4 ? 3 : r > 0.15 ? 2 : 1 }
function makeWeek(days, first, lastMonth) {
    let month = ''
    if (first && first.getMonth() !== lastMonth && first.getDate() <= 7) month = MONTHS[first.getMonth()]
    return { month, days }
}
const heatWeeks = computed(() => {
    const days = yearCalendar.value || []; if (!days.length) return []
    const byDate = {}; days.forEach(d => { byDate[d.date] = d })
    const maxRec = Math.max(1, ...days.map(d => d.received || 0)), maxSold = Math.max(1, ...days.map(d => d.sold || 0))
    const maxPos = Math.max(1, ...days.map(d => Math.max(0, d.net || 0))), maxNeg = Math.max(1, ...days.map(d => Math.max(0, -(d.net || 0))))
    const colorOf = (d) => {
        if (moveMetric.value === 'received') return GREEN[bucket(d.received || 0, maxRec)]
        if (moveMetric.value === 'sold') return AMBER[bucket(d.sold || 0, maxSold)]
        return (d.net || 0) >= 0 ? GREEN[bucket(d.net || 0, maxPos)] : RED[bucket(-(d.net || 0), maxNeg)]
    }
    // Draw the whole year grid (Jan 1 → today/Dec 31), filling days with no snapshot grey.
    const y = moveYear.value
    const today = new Date(); today.setHours(0, 0, 0, 0)
    const start = new Date(y, 0, 1); start.setDate(start.getDate() - start.getDay())
    const end = y >= today.getFullYear() ? today : new Date(y, 11, 31)
    const weeks = []; let col = []; let weekFirst = null; let lastMonth = -1
    for (let dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
        if (!col.length) weekFirst = new Date(dt)
        const key = format(dt, 'yyyy-MM-dd'); const d = byDate[key]
        col.push(d ? { color: colorOf(d), title: `${format(dt, 'EEE d MMM')}: +${d.received || 0} / −${d.sold || 0} · net ${(d.net || 0) >= 0 ? '+' : ''}${d.net || 0}` } : { color: '#EBEDF0', title: format(dt, 'EEE d MMM') })
        if (col.length === 7) { const w = makeWeek(col, weekFirst, lastMonth); if (w.month) lastMonth = weekFirst.getMonth(); weeks.push(w); col = [] }
    }
    if (col.length) { while (col.length < 7) col.push(null); weeks.push(makeWeek(col, weekFirst, lastMonth)) }
    return weeks
})
const totals = computed(() => {
    const days = yearCalendar.value || []
    let received = 0, sold = 0, net = 0, busy = null
    days.forEach(d => { received += d.received || 0; sold += d.sold || 0; net += d.net || 0; if (!busy || Math.abs(d.net || 0) > Math.abs(busy.net || 0)) busy = d })
    return { received, sold, net, busyNet: busy ? `${(busy.net || 0) >= 0 ? '+' : '−'}${Math.abs(busy.net || 0)}` : '—', busyDate: busy ? format(new Date(busy.date), 'EEE d MMM') : '' }
})
// Whether any real snapshot came back for this window (vs. only the generated empty days)
const hasLedgerData = computed(() => (ledgerCalendar.value || []).length > 0)
// Window totals for the ledger foot: received/sold/adjusted summed, opening→closing across the window
const ledgerTotals = computed(() => {
    const days = (ledgerCalendar.value || []).slice().sort((a, b) => new Date(a.date) - new Date(b.date))
    if (!days.length) return null
    let received = 0, sold = 0, adjusted = 0
    days.forEach(d => { received += d.received || 0; sold += d.sold || 0; adjusted += d.adjusted || 0 })
    const sign = q => (!q ? '—' : (q > 0 ? '+' : '−') + Math.abs(q))
    return {
        opening: qty(days[0].opening),
        closing: qty(days[days.length - 1].closing),
        rec: received ? '+' + qty(received) : '—',
        sold: sold ? '−' + qty(sold) : '—',
        adj: sign(adjusted),
    }
})
// Every date in the window, newest first. Days with a snapshot show their movements;
// days without one carry the last known balance and show "—" for movements.
const ledger = computed(() => {
    const from = new Date(ledgerFrom.value); from.setHours(0, 0, 0, 0)
    const to = new Date(ledgerTo.value); to.setHours(0, 0, 0, 0)
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || to < from) return []
    const byDate = {}
    for (const d of (ledgerCalendar.value || [])) byDate[String(d.date).slice(0, 10)] = d
    const sign = q => (!q ? '—' : (q > 0 ? '+' : '−') + Math.abs(q))
    const totalDays = Math.min(Math.round((to - from) / 86400000), 366)   // guard a runaway custom range
    const rows = []
    let lastClosing = null
    for (let i = 0; i <= totalDays; i++) {
        const dt = new Date(from.getTime() + i * 86400000)
        const d = byDate[format(dt, 'yyyy-MM-dd')]
        if (d) {
            lastClosing = d.closing
            rows.push({ date: format(dt, 'EEE d MMM'), opening: qty(d.opening), rec: d.received ? '+' + qty(d.received) : '—', sold: d.sold ? '−' + qty(d.sold) : '—', adj: sign(d.adjusted), closing: qty(d.closing), empty: false })
        } else {
            const bal = lastClosing != null ? qty(lastClosing) : '—'   // carry the last known balance across quiet days
            rows.push({ date: format(dt, 'EEE d MMM'), opening: bal, rec: '—', sold: '—', adj: '—', closing: bal, empty: true })
        }
    }
    return rows.reverse()
})
function loadYear() {
    const id = route.params.id; if (!id) return
    const y = moveYear.value
    const from = `${y}-01-01`
    const to = y >= new Date().getFullYear() ? format(new Date(), 'yyyy-MM-dd') : `${y}-12-31`
    loadingYear.value = true
    ProductsAPI.stockCalendar(id, { from, to }).then(r => { yearCalendar.value = r.data.data || r.data || [] }).catch(() => { yearCalendar.value = [] }).finally(() => { loadingYear.value = false })
}
// Which preset (if any) the current window matches, so the right button lights up
const ledgerPreset = computed(() => {
    const to = new Date(ledgerTo.value); to.setHours(0, 0, 0, 0)
    const today = new Date(); today.setHours(0, 0, 0, 0)
    if (to.getTime() !== today.getTime()) return 0
    const from = new Date(ledgerFrom.value); from.setHours(0, 0, 0, 0)
    return Math.round((today - from) / 86400000)
})
function setLedgerRange(p) { const t = new Date(); ledgerTo.value = t; ledgerFrom.value = subDays(t, p) }
function loadLedger() {
    const id = route.params.id; if (!id) return
    loadingLedger.value = true
    const params = { from: format(ledgerFrom.value, 'yyyy-MM-dd'), to: format(ledgerTo.value, 'yyyy-MM-dd') }
    ProductsAPI.stockCalendar(id, params).then(r => { ledgerCalendar.value = r.data.data || r.data || [] }).catch(() => { ledgerCalendar.value = [] }).finally(() => { loadingLedger.value = false })
}
function loadStock() { if (!yearCalendar.value) loadYear(); if (!ledgerCalendar.value) loadLedger() }

// ---- discount policy + modal ----
const discountModalEl = ref(null)
const savingDiscountPolicy = ref(false)
const discountForm = ref({ allow_discount: true, max_discount_without_approval_type: 'fixed', max_discount_without_approval_value: '' })
const maxDiscountLabel = computed(() => {
    const f = discountForm.value
    if (!f.max_discount_without_approval_value) return 'OTP needed for any discount'
    return `Up to ${f.max_discount_without_approval_type === 'percent' ? f.max_discount_without_approval_value + '%' : money(f.max_discount_without_approval_value)} without approval`
})
function syncDiscountForm(row) {
    discountForm.value = {
        allow_discount: row?.allow_discount ?? true,
        max_discount_without_approval_type: row?.max_discount_without_approval_type || 'fixed',
        max_discount_without_approval_value: row?.max_discount_without_approval_value != null ? String(row.max_discount_without_approval_value) : '',
    }
}
function openDiscountModal() { if (discountModalEl.value) window.bootstrap.Modal.getOrCreateInstance(discountModalEl.value).show() }
async function saveDiscountPolicy(closeModal = false) {
    if (!product.value || savingDiscountPolicy.value) return
    savingDiscountPolicy.value = true
    try {
        const raw = discountForm.value.max_discount_without_approval_value
        const { data } = await ProductsAPI.update(product.value.id, {
            allow_discount: !!discountForm.value.allow_discount,
            max_discount_without_approval_type: discountForm.value.max_discount_without_approval_type || 'fixed',
            max_discount_without_approval_value: raw === '' || raw === null ? null : Number(raw),
        })
        Object.assign(product.value, data.data); syncDiscountForm(data.data)
        showToast('Discount policy saved', `Updated counter discount rules for ${data.data.name}.`)
        if (closeModal && discountModalEl.value) window.bootstrap.Modal.getOrCreateInstance(discountModalEl.value).hide()
    } catch (e) {
        showError('Could not save', e.response?.data?.message || 'Please try again.')
        if (product.value) syncDiscountForm(product.value)
    } finally {
        savingDiscountPolicy.value = false
    }
}

// ---- actions ----
function goEdit() { router.push(`/products/add?edit=${product.value.id}`) }
function goAdjustStock() { router.push({ path: '/stock/adjust', query: { product_id: String(product.value.id) } }) }
async function copyBarcode(barcode) {
    if (!barcode) return
    try {
        await navigator.clipboard?.writeText(String(barcode))
        showToast('Barcode Copied', `${barcode} copied to clipboard.`)
    } catch {
        showError('Copy Failed', 'Clipboard access was blocked by the browser.')
    }
}
function onDetailAction({ key, product: item }) {
    const target = item || product.value
    if (!target?.id) return
    switch (key) {
        case 'view': selectTab('details'); break
        case 'insights': selectTab('insights'); break
        case 'stock-movement': selectTab('stock'); break
        case 'history': selectTab('history'); break
        case 'edit': goEdit(); break
        case 'adjust-stock': goAdjustStock(); break
        case 'receive-stock': router.push({ path: '/stock', query: { action: 'receive', product_id: String(target.id) } }); break
        case 'discount-policy': openDiscountModal(); break
        case 'labels': actionModalsRef.value?.openLabelModal(target); break
        case 'copy-barcode': copyBarcode(target.barcode); break
        case 'change-photo': changePhoto(); break
        case 'toggle-active': actionModalsRef.value?.confirmToggleSelling(target); break
        case 'delete': actionModalsRef.value?.confirmDelete(target); break
    }
}
function onDetailUpdated(updated) {
    if (updated && product.value) Object.assign(product.value, updated)
}
function onDetailDeleted() {
    setTimeout(() => router.push('/products'), 350)
}
function onChildToast(t) {
    if (t.error) showError(t.title, t.message)
    else showToast(t.title, t.message)
}

// ---- toast ----
const toastStatus = ref(null), toastTitle = ref(''), toastMessage = ref(''), toastImage = ref(successImage)
function showToast(t, m) { toastTitle.value = t; toastMessage.value = m; toastImage.value = successImage; toastStatus.value = 'success' }
function showError(t, m) { toastTitle.value = t; toastMessage.value = m; toastImage.value = errorImage; toastStatus.value = 'error' }

// ---- loading ----
async function load() {
    loading.value = true; error.value = ''
    try {
        const { data } = await ProductsAPI.get(route.params.id)
        product.value = data.data
        syncDiscountForm(data.data)
        activeImage.value = 0
        loadExtras()
        if (tab.value === 'stock') loadStock()
        if (route.query.discount === '1') nextTick(openDiscountModal)
    } catch (e) {
        error.value = e.response?.data?.message || 'Please try again.'
    } finally {
        loading.value = false
    }
}
function loadExtras() {
    const id = route.params.id
    ProductsAPI.stats(id).then(r => { stats.value = r.data.data || r.data }).catch(() => { stats.value = null })
    ProductsAPI.boughtWith(id, { days: 90, limit: 4 }).then(r => { boughtWith.value = r.data.data || r.data || [] }).catch(() => { boughtWith.value = [] })
    loadRange()
}
function loadRange() {
    const id = route.params.id
    const params = { from: format(dateFrom.value, 'yyyy-MM-dd'), to: format(dateTo.value, 'yyyy-MM-dd') }
    ProductsAPI.sales(id, { ...params, group_by: 'day' }).then(r => { salesDay.value = r.data.data || r.data || []; maybeDrawCharts() }).catch(() => { salesDay.value = null })
    ProductsAPI.sales(id, { ...params, group_by: 'weekday' }).then(r => { salesWeekday.value = r.data.data || r.data || []; maybeDrawCharts() }).catch(() => { salesWeekday.value = null })
    ProductsAPI.sales(id, { ...params, group_by: 'pack' }).then(r => { salesPack.value = r.data.data || r.data || []; maybeDrawCharts() }).catch(() => { salesPack.value = null })
    ProductsAPI.sales(id, { ...params, group_by: 'branch' }).then(r => { salesBranch.value = r.data.data || r.data || []; maybeDrawCharts() }).catch(() => { salesBranch.value = null })
}

let rangeTimer = null
watch([dateFrom, dateTo], () => { clearTimeout(rangeTimer); rangeTimer = setTimeout(loadRange, 60) })
watch(tab, (t) => { if (t === 'insights') { maybeDrawCharts() } else { destroyCharts(); if (t === 'stock') loadStock() } })
watch(moveYear, loadYear)
let ledgerTimer = null
watch([ledgerFrom, ledgerTo], () => { if (!ledgerCalendar.value) return; clearTimeout(ledgerTimer); ledgerTimer = setTimeout(loadLedger, 60) })
watch(() => route.query.tab, (nextTab) => {
    const resolved = resolveTabQuery(nextTab)
    if (tab.value !== resolved) tab.value = resolved
})
watch(() => route.params.id, () => { product.value = null; stats.value = null; yearCalendar.value = null; ledgerCalendar.value = null; moveYear.value = new Date().getFullYear(); ledgerFrom.value = subDays(new Date(), 30); ledgerTo.value = new Date(); boughtWith.value = []; salesDay.value = null; tab.value = resolveTabQuery(route.query.tab); destroyCharts(); load() })

onMounted(load)
onBeforeUnmount(destroyCharts)
</script>

<style scoped>
.product-gallery { width: 280px; max-width: 100%; }
.product-stage { position: relative; aspect-ratio: 1/1; border-radius: 10px; border: 1px solid #EAEDF0; background: linear-gradient(160deg,#eef2f1,#e3ebe8); display: flex; align-items: center; justify-content: center; overflow: hidden; }
.product-stage img { width: 100%; height: 100%; object-fit: contain; }
.product-badge { position: absolute; top: 10px; left: 10px; z-index: 1; box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08); }
.stage-edit { position: absolute; bottom: 10px; right: 10px; display: inline-flex; align-items: center; gap: 6px; border: 0; border-radius: 999px; padding: 6px 12px; font-size: 12px; font-weight: 600; color: #fff; background: rgba(17, 24, 39, 0.62); backdrop-filter: blur(2px); opacity: 0; transition: opacity .15s ease; }
.product-stage:hover .stage-edit, .stage-edit:focus-visible, .stage-edit:disabled { opacity: 1; }
.stage-edit:hover { background: rgba(17, 24, 39, 0.82); }
.stage-edit:disabled { cursor: default; }
.thumb { width: 52px; height: 52px; border-radius: 7px; border: 1px solid #E5E7EB; background: #eef2f1; padding: 0; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.thumb img { width: 100%; height: 100%; object-fit: cover; }
.thumb.on { border: 2px solid #2164F3; }
.thumb-add { color: #74788D; font-size: 18px; border-style: dashed; background: #fff; }

.feature-grid { display: flex; flex-wrap: wrap; column-gap: 32px; row-gap: 12px; }
@media (max-width: 575.98px) { .feature-grid { column-gap: 22px; row-gap: 10px; } }
.feature-ic { width: 30px; height: 30px; border-radius: 7px; background: #F0F5FF; color: #2164F3; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.hero-rule { border: 0; border-top: 1px dashed #E5E7EB; margin: 18px 0 14px; }
.pick-chip { border: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 12px; font-weight: 500; font-size: 13px; text-decoration: none; color: #475569; background: #fff; transition: border-color .15s ease, background-color .15s ease; }
.pick-chip:hover { border-color: #cbd5e1; background: #f8fafc; }
.pick-chip.on { border-color: #bfdbfe; background: #eff6ff; color: #1d4ed8; font-weight: 600; }

.stat-head { display: flex; align-items: center; gap: 7px; color: #74788D; font-size: 11px; font-weight: 600; text-transform: uppercase; }
.spark { display: flex; align-items: flex-end; gap: 3px; height: 22px; }
.spark-bar { flex: 1; border-radius: 2px; min-height: 2px; }
.pop-bar { height: 5px; border-radius: 3px; background: #EEF1F6; overflow: hidden; }
.pop-bar > div { height: 100%; background: #2164F3; }

/* Switch sized exactly as on the design board (Kelvin, 28 Nov 2026): a 44 x 24 track,
   fully rounded, an 18px white knob 3px in from the edge; blue #2164F3 on, grey #CED4DA off.
   Shared look with Products.Add's .design-switch — styles are scoped, so it lives here too. */
.design-switch { display: inline-flex; align-items: center; gap: 8px; min-height: 24px; padding-left: 0; }
.design-switch .form-check-input {
    flex-shrink: 0; float: none; width: 44px; height: 24px; margin: 0; cursor: pointer;
    background-color: #ced4da;
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='4' fill='%23fff'/%3e%3c/svg%3e");
    background-repeat: no-repeat; background-size: 18px 18px; background-position: left 3px center;
    border: 0; border-radius: 12px; transition: background-color 0.15s ease, background-position 0.15s ease;
}
.design-switch .form-check-input:checked,
.design-switch .form-check-input:focus {
    background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='-4 -4 8 8'%3e%3ccircle r='4' fill='%23fff'/%3e%3c/svg%3e");
}
.design-switch .form-check-input:checked { background-color: #2164f3; background-position: right 3px center; }
.design-switch .form-check-input:focus { border: 0; box-shadow: 0 0 0 3px rgba(33, 100, 243, 0.2); }
.design-switch .form-check-input:disabled { cursor: not-allowed; opacity: 0.5; }
.design-switch .form-check-label { margin-bottom: 0; cursor: pointer; }

.product-tabs { position: sticky; top: 0; z-index: 5; background: #F8F8FB; }
.product-tabs .ptab { padding: 11px 16px; border: 0; background: none; font-weight: 600; color: #74788D; border-bottom: 2px solid transparent; display: flex; align-items: center; gap: 7px; }
.product-tabs .ptab.on { color: #2164F3; border-bottom-color: #2164F3; }
.tab-count { background: #EEF1F6; color: #74788D; border-radius: 999px; font-size: 11px; font-weight: 700; padding: 1px 7px; }

.detail-h { margin: 0 0 14px; font-size: 14px; font-weight: 600; color: #343A40; display: flex; align-items: center; gap: 9px; }
.card-ic { width: 26px; height: 26px; border-radius: 7px; background: #F0F5FF; color: #2164F3; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
/* Label + value sit next to each other on the left, not pushed to opposite edges */
.detail-line { display: flex; gap: 10px; padding: 7px 0; border-bottom: 1px dashed #EFF2F7; font-size: 13.5px; align-items: baseline; }
.detail-line > :first-child { flex: 0 0 40%; max-width: 40%; color: #74788D; }
.detail-line > :nth-child(2) { flex: 1 1 auto; min-width: 0; }
.detail-line:last-child { border-bottom: 0; }
.pop-stars { display: inline-flex; align-items: center; gap: 1px; color: #F7B500; font-size: 16px; }
.ladder-step { border: 1px solid #E5E7EB; border-radius: 6px; padding: 6px 11px; }
.policy-box { border: 1px solid #EFF2F7; border-radius: 8px; padding: 12px; background: #FBFCFE; }

.hc { width: 100%; min-height: 230px; }

.heatmap { display: flex; gap: 3px; min-width: max-content; }
.heatmap .hweek { display: flex; flex-direction: column; gap: 3px; }
.heatmap .hcell { width: 13px; height: 13px; border-radius: 3px; }
.heatmap .hm-dow { display: flex; flex-direction: column; gap: 3px; margin-right: 4px; }
.heatmap .hm-month-spacer { height: 13px; }
.heatmap .hm-dow-label { height: 13px; line-height: 13px; font-size: 9.5px; color: #74788D; white-space: nowrap; }
.heatmap .hweek .hm-month { height: 13px; line-height: 13px; font-size: 10px; color: #74788D; white-space: nowrap; }
.legend-cell { width: 12px; height: 12px; border-radius: 3px; display: inline-block; }

/* Day-by-day ledger — bordered, like the logs table */
.ledger-wrap { border: 1px solid #EAEDF2; border-radius: 8px; overflow: auto; max-height: 460px; }
.ledger { border-collapse: collapse; width: 100%; margin: 0; }
.ledger thead th { position: sticky; top: 0; z-index: 1; background: #F5F6F9; color: #495057; font-weight: 600; font-size: 12px; padding: 9px 12px; border-bottom: 1px solid #E5E7EB; white-space: nowrap; }
.ledger tbody td { font-size: 12.5px; padding: 9px 12px; border-top: 1px solid #F1F3F7; }
.ledger tbody tr:first-child td { border-top: 0; }
.ledger tbody tr:hover td { background: #FBFCFE; }
.ledger-note { display: flex; align-items: center; gap: 7px; font-size: 12.5px; color: #64748B; background: #F6F8FC; border: 1px solid #E8EDF5; border-radius: 8px; padding: 8px 12px; margin-bottom: 10px; }
.ledger tbody tr.is-quiet td { color: #AEB4BE !important; }
.ledger tbody tr.is-quiet td.fw-bold { font-weight: 500 !important; }
.ledger tfoot td { position: sticky; bottom: 0; background: #F5F6F9; border-top: 2px solid #E5E7EB; font-size: 12.5px; padding: 9px 12px; }
.ledger-range .btn { border: 1px solid #D9DEE7; box-shadow: none !important; }
.ledger-range .btn.btn-primary { border-color: #2164F3; }
.ledger-wrap { box-shadow: none; }

/* Date-range picker trigger → match the small outlined 7d/30d/90d buttons:
   same border, white fill, no drop shadow, and the same (btn-sm) height so
   they line up on one row. */
:deep(.fb-date-btn) {
    min-height: 0 !important;          /* the picker ships min-height:40px — drop it to match btn-sm */
    padding: .25rem .6rem !important;
    font-size: .765625rem !important;
    line-height: 1.5 !important;
    border: 1px solid #D9DEE7 !important;
    background-color: #fff !important;
    color: #495057 !important;
    box-shadow: none !important;
    border-radius: .25rem;
}
:deep(.fb-date-btn:hover) { background-color: #F8F9FB !important; border-color: #C5CCD8 !important; }
:deep(.fb-date-btn .mdi) { font-size: .95rem !important; }
:deep(.fb-date-btn .text-black) { color: #495057 !important; font-weight: 600; }

.bw-card { display: block; border: 1px solid #EFF2F7; border-radius: 10px; padding: 10px; transition: border-color .12s ease, box-shadow .12s ease; }
.bw-card:hover { border-color: #cdd6f2; box-shadow: 0 4px 14px rgba(33, 100, 243, .08); }
.bw-photo { width: 100%; aspect-ratio: 1 / 1; border-radius: 8px; background: linear-gradient(160deg,#f2f4f7,#e9edf3); display: flex; align-items: center; justify-content: center; overflow: hidden; }
.bw-photo img { width: 100%; height: 100%; object-fit: cover; }
</style>
