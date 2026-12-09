<template>
    <div class="row">
        <div class="col-12">
            <div class="page-title-box d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div>
                    <h4 class="mb-sm-0 font-size-18 pb-1 d-flex align-items-center gap-2">
                        {{ isEdit ? 'Edit Quotation' : 'New Quotation' }}
                        <span class="badge bg-soft-secondary text-secondary font-size-11 fw-semibold align-middle">Draft</span>
                    </h4>
                    <div class="page-title-right">
                        <ol class="breadcrumb m-0">
                            <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
                            <li class="breadcrumb-item"><router-link to="/sell/quotations">Quotations</router-link></li>
                            <li class="breadcrumb-item active">{{ isEdit ? 'Edit' : 'New' }}</li>
                        </ol>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <span v-if="isDirty && draftSavedLabel" class="text-muted font-size-12 d-inline-flex align-items-center gap-1 me-1" title="Kept on this device until you save or discard it">
                        <Icon icon="ri:cloud-line" /> Draft saved {{ draftSavedLabel }}
                    </span>
                    <router-link to="/sell/quotations" class="btn btn-white">Cancel</router-link>
                    <button type="button" class="btn btn-primary d-inline-flex align-items-center gap-1 fw-semibold" :disabled="saving || !canSave" @click="save">
                        <span v-if="saving" class="spinner-border spinner-border-sm"></span>
                        <Icon v-else icon="ri:save-line" class="fs-5" />
                        <span>{{ isEdit ? 'Save changes' : 'Save quotation' }}</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Unsaved work from an earlier visit (refresh, closed tab, "Save draft & leave") -->
    <DraftRestoreBanner
        v-if="draftAvailable && !loadingDoc"
        class="mb-3"
        :saved-at="draftAvailable.savedAt"
        :label="isEdit ? 'edit to this quotation' : 'quotation draft'"
        @restore="draft.restore()"
        @discard="draft.dismiss()"
    />

    <UnsavedChangesConfirm
        ref="leaveModal"
        modal-id="quotationLeaveModal"
        title="Leave this quotation?"
        message="You have changes that aren't saved yet. Keep them as a draft you can pick up when you come back, or leave without saving."
        stay-text="Stay"
        leave-text="Leave without saving"
        draft-text="Save draft & leave"
        @draft="leaveWithDraft"
        @confirm="leaveDiscarding"
        @cancel="guard.stay()"
    />

    <div v-if="loadingDoc" class="card flat-card"><div class="card-body"><SkeletonLoader type="text" :lines="8" height="16px" /></div></div>

    <div v-else class="row g-3">
        <!-- Left: line items -->
        <div class="col-lg-8">
            <div class="card flat-card mb-3">
                <div class="card-header bg-white border-bottom d-flex align-items-center justify-content-between">
                    <h5 class="font-size-15 mb-0 fw-bold d-flex align-items-center gap-2">
                        <Icon icon="ri:shopping-basket-2-line" class="text-primary" />
                        <span>Items &amp; services</span>
                    </h5>
                    <div class="d-flex align-items-center gap-3">
                        <span class="font-size-12 text-muted d-none d-sm-inline">
                            {{ lines.length }} line{{ lines.length === 1 ? '' : 's' }}
                            <template v-if="totalQty > 0"> · {{ formatQty(totalQty) }} item{{ totalQty === 1 ? '' : 's' }}</template>
                        </span>
                        <!-- Scan mode: add items by scanning barcodes -->
                        <button
                            type="button"
                            class="btn btn-sm d-inline-flex align-items-center gap-1 fw-semibold"
                            :class="scanMode ? 'btn-primary' : 'btn-soft-primary'"
                            :title="scanMode ? 'Turn scan mode off' : 'Add items by scanning barcodes'"
                            @click="toggleScanMode"
                        >
                            <Icon icon="ri:barcode-line" class="fs-5" />
                            <span>{{ scanMode ? 'Scanning…' : 'Scan mode' }}</span>
                        </button>
                    </div>
                </div>
                <div class="card-body" ref="tableRef">
                    <!-- Scanner bar: stays focused; each scan adds the item or bumps its quantity -->
                    <div v-if="scanMode" class="quo-scan-bar mb-3">
                        <div class="d-flex align-items-center gap-2">
                            <span class="quo-scan-pulse flex-shrink-0"><Icon icon="ri:barcode-box-line" /></span>
                            <div class="flex-grow-1 position-relative">
                                <input
                                    ref="scanInputRef"
                                    v-model="scanCode"
                                    type="text"
                                    inputmode="numeric"
                                    class="form-control fw-semibold font-monospace quo-input"
                                    placeholder="Scan a barcode (or type it and press Enter)…"
                                    autocomplete="off"
                                    spellcheck="false"
                                    @keydown.enter.prevent="handleScan"
                                >
                            </div>
                            <button type="button" class="btn btn-white flex-shrink-0" title="Stop scanning" @click="toggleScanMode">
                                <Icon icon="ri:close-line" /> <span class="d-none d-sm-inline">Done</span>
                            </button>
                        </div>
                        <div class="d-flex align-items-center justify-content-between mt-2 font-size-12">
                            <span v-if="scanFeedback" class="d-inline-flex align-items-center gap-1 fw-semibold" :class="scanFeedback.ok ? 'text-success' : 'text-danger'">
                                <Icon :icon="scanFeedback.ok ? 'ri:checkbox-circle-fill' : 'ri:error-warning-fill'" />
                                {{ scanFeedback.text }}
                            </span>
                            <span v-else class="text-muted">Ready — scan items one after another. Scanning the same item again adds 1 to its quantity.</span>
                            <span v-if="scanCount" class="text-muted text-nowrap ms-2">{{ scanCount }} scanned</span>
                        </div>
                    </div>
                    <!-- Empty state -->
                    <div v-if="!lines.length" class="text-center py-5">
                        <span class="avatar-md mx-auto d-block mb-2">
                            <span class="avatar-title rounded-circle bg-soft-primary text-primary" style="font-size: 30px;"><Icon icon="ri:file-list-3-line" /></span>
                        </span>
                        <h6 class="fw-bold text-dark mb-1">No items yet</h6>
                        <p class="text-muted font-size-13 mb-3">Add a line, then type a product name or scan a barcode in the row to find it.</p>
                        <button type="button" class="btn btn-soft-primary btn-sm d-inline-flex align-items-center gap-1" @click="addLine">
                            <Icon icon="ri:add-line" /> <span>Add first line</span>
                        </button>
                    </div>

                    <template v-else>
                        <!-- Desktop table -->
                        <div class="quo-table-wrap d-none d-md-block">
                            <table class="table align-middle quo-table mb-0">
                                <thead>
                                    <tr>
                                        <th>Item</th>
                                        <th class="text-center" style="width: 92px;">Qty</th>
                                        <th class="text-end" style="width: 132px;">Unit price</th>
                                        <th class="text-center" style="width: 196px;">Discount</th>
                                        <th class="text-end" style="width: 128px;">Line total</th>
                                        <th style="width: 44px;"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <template v-for="(ln, idx) in lines" :key="ln.uid">
                                        <tr :class="{ 'quo-row-has-note': ln._showDesc, 'quo-row-flash': ln._flash }">
                                            <td>
                                                <div class="position-relative">
                                                    <!-- Left marker: catalogue tag once picked, search icon while typing -->
                                                    <Icon
                                                        :icon="ln.product_id ? 'ri:price-tag-3-fill' : 'ri:search-line'"
                                                        class="quo-item-icon"
                                                        :class="ln.product_id ? 'text-info' : 'text-muted'"
                                                        :title="ln.product_id ? `From catalogue · ${ln.unit || 'piece'}` : ''"
                                                    />
                                                    <input
                                                        :ref="(el) => setItemRef(ln.uid, el)"
                                                        v-model="ln.name"
                                                        type="text"
                                                        class="form-control fw-semibold quo-input quo-item-input"
                                                        placeholder="Type a name or scan a barcode..."
                                                        autocomplete="off"
                                                        spellcheck="false"
                                                        @input="onItemInput(ln)"
                                                        @focus="onItemFocus(ln)"
                                                        @keydown.enter.prevent="onItemEnter(ln)"
                                                        @keydown.down.prevent="moveHighlight(1)"
                                                        @keydown.up.prevent="moveHighlight(-1)"
                                                    >
                                                    <!-- Right: note toggle inside the field (green when the line has a note) -->
                                                    <button
                                                        type="button"
                                                        class="quo-note-btn"
                                                        :class="{ 'has-note': ln.description, 'is-open': ln._showDesc }"
                                                        :title="ln.description ? ln.description : 'Add a note for this line'"
                                                        @click="ln._showDesc = !ln._showDesc"
                                                    >
                                                        <Icon :icon="ln.description ? 'ri:sticky-note-fill' : 'ri:sticky-note-add-line'" />
                                                    </button>
                                                    <ItemSearchDropdown
                                                        v-if="searchRowUid === ln.uid && dropdownOpen"
                                                        :loading="rowLoading"
                                                        :results="rowResults"
                                                        :query="ln.name"
                                                        :highlight="highlightIdx"
                                                        @pick="pickProduct(ln, $event)"
                                                        @custom="keepAsCustom(ln)"
                                                    />
                                                </div>
                                            </td>
                                            <td>
                                                <input
                                                    :value="ln.quantity"
                                                    type="text"
                                                    inputmode="decimal"
                                                    class="form-control ledger-day-num text-end quo-input"
                                                    aria-label="Quantity"
                                                    @input="setDecimal(ln, 'quantity', $event)"
                                                    @focus="$event.target.select()"
                                                >
                                            </td>
                                            <td>
                                                <!-- Catalogue lines: price comes from the catalogue and can't be changed here -->
                                                <div v-if="ln.product_id" class="quo-price-locked" title="Catalogue price — change it in Products &amp; Prices">
                                                    <span class="ledger-day-num">{{ formatMoney(ln.unit_price) }}</span>
                                                    <Icon icon="ri:lock-2-line" class="quo-lock" />
                                                </div>
                                                <input
                                                    v-else
                                                    :value="ln.unit_price"
                                                    type="text"
                                                    inputmode="decimal"
                                                    class="form-control ledger-day-num text-end quo-input"
                                                    placeholder="0"
                                                    aria-label="Unit price"
                                                    title="Custom line: enter its price"
                                                    @input="setDecimal(ln, 'unit_price', $event)"
                                                    @focus="$event.target.select()"
                                                >
                                            </td>
                                            <td>
                                                <div class="input-group quo-disc">
                                                    <input
                                                        :value="ln.discount_value"
                                                        type="text"
                                                        inputmode="decimal"
                                                        class="form-control ledger-day-num text-end quo-input"
                                                        placeholder="0"
                                                        aria-label="Discount"
                                                        @input="setDiscount(ln, 'discount_value', ln.discount_type, $event)"
                                                        @focus="$event.target.select()"
                                                    >
                                                    <select v-model="ln.discount_type" class="form-select quo-input quo-disc-select" aria-label="Discount type" @change="clampPercent(ln, 'discount_value', ln.discount_type)">
                                                        <option value="fixed_kes">KES</option>
                                                        <option value="percent">%</option>
                                                    </select>
                                                </div>
                                            </td>
                                            <td class="text-end">
                                                <div class="fw-bold text-dark ledger-day-num">{{ formatKES(lineTotal(ln), { decimals: 0 }) }}</div>
                                                <small v-if="lineDiscountAmount(ln) > 0" class="text-warning font-size-11 ledger-day-num">
                                                    -{{ formatKES(lineDiscountAmount(ln), { decimals: 0 }) }}
                                                </small>
                                            </td>
                                            <td class="text-center">
                                                <button type="button" class="btn btn-sm btn-link text-muted p-0 quo-del" title="Remove line" @click="removeLine(idx)">
                                                    <Icon icon="ri:close-line" class="fs-5" />
                                                </button>
                                            </td>
                                        </tr>
                                        <!-- Note sub-row: full width under its line, so it never shifts the inputs -->
                                        <tr v-if="ln._showDesc" class="quo-note-row">
                                            <td colspan="6">
                                                <textarea
                                                    v-model="ln.description"
                                                    rows="3"
                                                    class="form-control font-size-13 quo-input"
                                                    placeholder="A longer note or description for this line — specs, options, conditions..."
                                                ></textarea>
                                            </td>
                                        </tr>
                                    </template>
                                </tbody>
                            </table>
                        </div>

                        <!-- Mobile cards -->
                        <div class="d-md-none d-flex flex-column gap-2">
                            <div v-for="(ln, idx) in lines" :key="`m-${ln.uid}`" class="border rounded p-2">
                                <div class="d-flex align-items-start gap-2">
                                    <div class="flex-grow-1 min-w-0">
                                        <div class="position-relative">
                                            <input
                                                :ref="(el) => setItemRef('m-' + ln.uid, el)"
                                                v-model="ln.name"
                                                type="text"
                                                class="form-control fw-semibold"
                                                placeholder="Name or barcode..."
                                                autocomplete="off"
                                                @input="onItemInput(ln)"
                                                @focus="onItemFocus(ln)"
                                                @keydown.enter.prevent="onItemEnter(ln)"
                                            >
                                            <ItemSearchDropdown
                                                v-if="searchRowUid === ln.uid && dropdownOpen"
                                                :loading="rowLoading"
                                                :results="rowResults"
                                                :query="ln.name"
                                                :highlight="highlightIdx"
                                                @pick="pickProduct(ln, $event)"
                                                @custom="keepAsCustom(ln)"
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            class="btn btn-link p-0 font-size-11 text-decoration-none d-inline-flex align-items-center gap-1 mt-1"
                                            :class="ln.description ? 'text-success fw-semibold' : 'text-muted'"
                                            @click="ln._showDesc = !ln._showDesc"
                                        >
                                            <Icon icon="ri:sticky-note-line" class="font-size-12" />
                                            <span v-if="ln.description && !ln._showDesc" class="text-truncate" style="max-width: 200px;">{{ ln.description }}</span>
                                            <span v-else-if="ln._showDesc">Hide note</span>
                                            <span v-else>Add note</span>
                                        </button>
                                        <textarea v-if="ln._showDesc" v-model="ln.description" rows="3" class="form-control form-control-sm font-size-12 mt-1" placeholder="A longer note or description..."></textarea>
                                    </div>
                                    <button type="button" class="btn btn-sm btn-white text-danger flex-shrink-0" @click="removeLine(idx)"><Icon icon="ri:delete-bin-line" /></button>
                                </div>
                                <div class="row g-2 mt-1">
                                    <div class="col-4">
                                        <label class="form-label font-size-11 text-muted mb-0">Qty</label>
                                        <input :value="ln.quantity" type="text" inputmode="decimal" class="form-control form-control-sm ledger-day-num" @input="setDecimal(ln, 'quantity', $event)" @focus="$event.target.select()">
                                    </div>
                                    <div class="col-4">
                                        <label class="form-label font-size-11 text-muted mb-0">Unit price</label>
                                        <div v-if="ln.product_id" class="quo-price-locked is-sm" title="Catalogue price">
                                            <span class="ledger-day-num">{{ formatMoney(ln.unit_price) }}</span>
                                            <Icon icon="ri:lock-2-line" class="quo-lock" />
                                        </div>
                                        <input v-else :value="ln.unit_price" type="text" inputmode="decimal" class="form-control form-control-sm ledger-day-num" placeholder="0" @input="setDecimal(ln, 'unit_price', $event)" @focus="$event.target.select()">
                                    </div>
                                    <div class="col-4">
                                        <label class="form-label font-size-11 text-muted mb-0">Discount</label>
                                        <div class="input-group input-group-sm">
                                            <input :value="ln.discount_value" type="text" inputmode="decimal" class="form-control ledger-day-num" placeholder="0" @input="setDiscount(ln, 'discount_value', ln.discount_type, $event)" @focus="$event.target.select()">
                                            <select v-model="ln.discount_type" class="form-select" style="max-width: 64px;" aria-label="Discount type" @change="clampPercent(ln, 'discount_value', ln.discount_type)">
                                                <option value="fixed_kes">KES</option>
                                                <option value="percent">%</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div class="d-flex justify-content-between align-items-center mt-2 pt-2 border-top">
                                    <small class="text-muted">Line total</small>
                                    <span class="fw-bold text-dark ledger-day-num">{{ formatKES(lineTotal(ln), { decimals: 0 }) }}</span>
                                </div>
                            </div>
                        </div>

                        <button type="button" class="quo-add-row w-100 mt-3 d-flex align-items-center justify-content-center gap-2" @click="addLine">
                            <Icon icon="ri:add-line" class="fs-5" /> <span>Add line</span>
                        </button>
                        <p class="text-center font-size-11 text-muted mt-2 mb-0">Type a product name or scan a barcode in the row.</p>
                    </template>
                </div>
            </div>

            <!-- Notes & terms -->
            <div class="card flat-card">
                <div class="card-header bg-white border-bottom">
                    <h5 class="font-size-15 mb-0 fw-bold d-flex align-items-center gap-2">
                        <Icon icon="ri:sticky-note-line" class="text-primary" /> <span>Notes &amp; terms</span>
                    </h5>
                </div>
                <div class="card-body">
                    <div class="mb-3">
                        <div class="d-flex align-items-center justify-content-between mb-1">
                            <label class="form-label font-size-13 fw-semibold mb-0">Notes <span class="text-muted fw-normal">(shown on the quotation)</span></label>
                            <button
                                v-if="defaults.notes && form.notes !== defaults.notes"
                                type="button"
                                class="btn btn-link btn-sm p-0 font-size-12 text-decoration-none"
                                @click="form.notes = defaults.notes"
                            ><Icon icon="ri:refresh-line" /> Use default</button>
                        </div>
                        <RichTextInput
                            v-model="form.notes"
                            :max-length="NOTES_MAX"
                            placeholder="Anything the customer should know…"
                        />
                    </div>
                    <div>
                        <div class="d-flex align-items-center justify-content-between mb-1">
                            <label class="form-label font-size-13 fw-semibold mb-0">Terms</label>
                            <button
                                v-if="defaults.terms && form.terms !== defaults.terms"
                                type="button"
                                class="btn btn-link btn-sm p-0 font-size-12 text-decoration-none"
                                @click="form.terms = defaults.terms"
                            ><Icon icon="ri:refresh-line" /> Use business terms</button>
                        </div>
                        <RichTextInput
                            v-model="form.terms"
                            :max-length="TERMS_MAX"
                            placeholder="Payment terms, validity conditions…"
                        />
                    </div>
                </div>
            </div>
        </div>

        <!-- Right: customer, dates, totals (sticky on desktop) -->
        <div class="col-lg-4">
            <div class="quo-side">
                <div class="card flat-card mb-3">
                    <div class="card-header bg-white border-bottom">
                        <h5 class="font-size-15 mb-0 fw-bold d-flex align-items-center gap-2"><Icon icon="ri:user-3-line" class="text-primary" /> <span>Customer</span></h5>
                    </div>
                    <div class="card-body">
                        <CustomerPicker v-model="selectedCustomer" @register-new="onRegisterNew" />
                        <!-- Registered customers only: no walk-in quotations -->
                        <div
                            v-if="!selectedCustomer?.id"
                            class="d-flex align-items-start gap-2 mt-2 p-2 rounded font-size-12"
                            style="background: color-mix(in srgb, #f59e0b 10%, #fff); color: #92400e;"
                        >
                            <Icon icon="ri:information-line" class="font-size-15 flex-shrink-0 mt-1" />
                            <span>Quotations go to <strong>registered customers</strong> only. Search above, or tap <strong>New</strong> to register one (name and phone).</span>
                        </div>
                    </div>
                </div>

                <div class="card flat-card mb-3">
                    <div class="card-header bg-white border-bottom">
                        <h5 class="font-size-15 mb-0 fw-bold d-flex align-items-center gap-2"><Icon icon="ri:calendar-event-line" class="text-primary" /> <span>Dates</span></h5>
                    </div>
                    <div class="card-body">
                        <DateField
                            v-model="form.issue_date"
                            label="Issue date"
                            :presets="issuePresets"
                            @update:model-value="onIssueDateChange"
                        />
                        <DateField
                            v-model="form.valid_until"
                            class="mt-2"
                            label="Valid until"
                            placeholder="No expiry"
                            :min-date="form.issue_date"
                            :presets="validPresets"
                        />
                        <!-- Validity at a glance -->
                        <div class="quo-validity mt-2" :class="`is-${validity.tone}`">
                            <Icon :icon="validity.icon" class="font-size-15 flex-shrink-0" />
                            <span>{{ validity.text }}</span>
                        </div>
                    </div>
                </div>

                <div class="card flat-card">
                    <div class="card-header bg-white border-bottom">
                        <h5 class="font-size-15 mb-0 fw-bold d-flex align-items-center gap-2"><Icon icon="ri:calculator-line" class="text-primary" /> <span>Summary</span></h5>
                    </div>
                    <div class="card-body">
                        <div class="mb-3">
                            <label class="form-label font-size-12 text-muted mb-1">Order-level discount</label>
                            <div class="input-group input-group-sm">
                                <input
                                    :value="form.order_discount_value"
                                    type="text"
                                    inputmode="decimal"
                                    class="form-control ledger-day-num text-end"
                                    placeholder="0"
                                    aria-label="Order-level discount"
                                    @input="setDiscount(form, 'order_discount_value', form.order_discount_type, $event)"
                                    @focus="$event.target.select()"
                                >
                                <select v-model="form.order_discount_type" class="form-select" style="max-width: 76px; font-weight: 600;" aria-label="Order discount type" @change="clampPercent(form, 'order_discount_value', form.order_discount_type)">
                                    <option value="fixed_kes">KES</option>
                                    <option value="percent">%</option>
                                </select>
                            </div>
                        </div>
                        <div class="d-flex justify-content-between font-size-13 mb-1">
                            <span class="text-muted">Subtotal</span>
                            <span class="ledger-day-num">{{ formatKES(estSubtotal, { decimals: 0 }) }}</span>
                        </div>
                        <div v-if="estDiscount > 0" class="d-flex justify-content-between font-size-13 mb-1 text-warning">
                            <span>Discount</span>
                            <span class="ledger-day-num">-{{ formatKES(estDiscount, { decimals: 0 }) }}</span>
                        </div>
                        <div class="quo-total d-flex justify-content-between align-items-baseline mt-2 pt-3 border-top">
                            <span class="fw-semibold text-dark">Estimated total</span>
                            <span class="fw-bold text-primary ledger-day-num">{{ formatKES(estTotal, { decimals: 0 }) }}</span>
                        </div>
                        <p class="font-size-11 text-muted mt-2 mb-3">
                            <Icon icon="ri:information-line" /> Final totals (incl. tax) are confirmed on save.
                        </p>
                        <button type="button" class="btn btn-primary w-100 d-inline-flex align-items-center justify-content-center gap-1 fw-semibold" :disabled="saving || !canSave" @click="save">
                            <span v-if="saving" class="spinner-border spinner-border-sm"></span>
                            <Icon v-else icon="ri:save-line" class="fs-5" />
                            <span>{{ isEdit ? 'Save changes' : 'Save quotation' }}</span>
                        </button>
                        <p v-if="saveBlockedReason" class="text-center text-muted font-size-11 mt-2 mb-0">{{ saveBlockedReason }}</p>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <CustomerQuickModal v-if="addModalMounted" ref="customerModalRef" @customer-created="onCustomerCreated" />

    <ImageToast
        :status="toastStatus"
        :title="toastTitle"
        :message="toastMessage"
        :image="toastStatus === 'success' ? successImage : errorImage"
        :image-height="70"
        @hide="toastStatus = null"
    />
</template>

<script setup>
// ---------------------------------------------------------------
// Quotation builder (create / edit). Each item is one table row; the
// item cell itself is a type-ahead that searches products by name or
// barcode (Enter / scan resolves a barcode). Totals are an on-screen
// estimate; the server (QuotationService) computes the authoritative
// figures on save.
// ---------------------------------------------------------------
import { ref, reactive, computed, watch, onMounted, nextTick, onBeforeUnmount, defineAsyncComponent } from 'vue'
import UnsavedChangesConfirm from '@/components/guards/UnsavedChangesConfirm.vue'
import DraftRestoreBanner from '@/components/guards/DraftRestoreBanner.vue'
import { useUnsavedGuard } from '@/composables/useUnsavedGuard'
import { useFormDraft } from '@/composables/useFormDraft'
import { useRoute, useRouter } from 'vue-router'
import { Icon } from '@iconify/vue'

import QuotationsAPI from '@/api/quotations'
import ProductsAPI from '@/api/products'
import CustomerPicker from './components/CustomerPicker.vue'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import ImageToast from '@/components/ImageToast.vue'
// In-row product search dropdown — mirrors CustomerPicker's dropdown
import ItemSearchDropdown from './components/QuotationItemSearchDropdown.vue'
import DateField from '@/components/DatePickers/DateField.vue'
import RichTextInput from '@/components/RichTextInput.vue'
import BusinessAPI from '@/api/business'
import { plainToHtml, isHtml } from '@/utils/richText'
import { formatKES } from '@/utils/currency'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'

const CustomerQuickModal = defineAsyncComponent(() => import('./components/CustomerQuickModal.vue'))

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => !!route.params.id)
const quotationId = computed(() => route.params.id || null)

const loadingDoc = ref(false)
const saving = ref(false)

let uidSeq = 1
const lines = ref([])
const selectedCustomer = ref(null)
const tableRef = ref(null)

const form = reactive({
    customer_name: '',
    customer_phone: '',
    issue_date: todayStr(),
    valid_until: addDaysStr(14),
    notes: '',
    terms: '',
    // Discounts default to an amount (KES); % is one tap away
    order_discount_type: 'fixed_kes',
    order_discount_value: null,
})

const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')
function showToast(status, title, message) {
    toastStatus.value = status; toastTitle.value = title; toastMessage.value = message
}

// ---- Notes & terms: limits (visible characters) and prefilled defaults ----
const NOTES_MAX = 1000
const TERMS_MAX = 2000
// Used until the business's own settings load (or if this role can't read them)
const FALLBACK_TERMS = 'Payment is due within 14 days from date of invoice. Goods remain property of the seller until paid in full.'
const defaults = reactive({ notes: '', terms: '' })

function buildDefaultNotes(currency = 'KES') {
    return `<p>Thank you for considering our quotation. All prices are in ${currency}.</p>`
        + '<p>Reach out if you have any questions or would like to adjust anything.</p>'
}

// Prefill a new quotation: business terms (Business details → documents), default
// notes, and the business's quote validity ("30 days") as the default "valid until".
async function prefillDefaults() {
    let terms = FALLBACK_TERMS
    let currency = 'KES'
    let validityDays = null
    let quoteNotes = ''
    try {
        const { data } = await BusinessAPI.get()
        const biz = data?.data || data || {}
        const docs = biz.documents || biz.settings?.documents || {}
        // Quotation defaults from Business › Documents (9 Dec 2026) win over the invoice terms
        const qs = biz.quotation_settings || {}
        if (docs.invoice_terms) terms = docs.invoice_terms
        if (qs.terms) terms = qs.terms
        if (qs.notes) quoteNotes = qs.notes
        currency = biz.locale?.currency || biz.settings?.locale?.currency || currency
        if (Number(qs.validity_days) > 0) validityDays = Number(qs.validity_days)
        else {
            const m = String(docs.quote_validity || '').match(/(\d+)/)
            if (m) validityDays = Number(m[1])
        }
    } catch {
        // Some roles can't read business settings: the fallbacks above apply
    }
    defaults.terms = isHtml(terms) ? terms : plainToHtml(terms)
    defaults.notes = quoteNotes ? (isHtml(quoteNotes) ? quoteNotes : plainToHtml(quoteNotes)) : buildDefaultNotes(currency)
    if (!form.terms) form.terms = defaults.terms
    if (!form.notes) form.notes = defaults.notes
    if (validityDays && validityDays > 0) {
        form.valid_until = addDaysStr(validityDays, form.issue_date)
    }
}

// ---- Dates (local calendar days; never toISOString, which is UTC and
// gives yesterday's date before 3am in Nairobi) ----
function toLocalStr(d) {
    const pad = (n) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
function parseLocal(s) {
    if (!s) return null
    const [y, m, d] = String(s).slice(0, 10).split('-').map(Number)
    return new Date(y, m - 1, d)
}
function todayStr() {
    return toLocalStr(new Date())
}
function addDaysStr(n, from = null) {
    const d = from ? parseLocal(from) : new Date()
    d.setDate(d.getDate() + n)
    return toLocalStr(d)
}
function daysBetween(a, b) {
    return Math.round((parseLocal(b) - parseLocal(a)) / 86400000)
}

const issuePresets = computed(() => [
    { label: 'Today', value: todayStr() },
    { label: 'Yesterday', value: addDaysStr(-1) },
])

// Validity presets count from the issue date, not from today
const validPresets = computed(() => {
    const base = form.issue_date || todayStr()
    const b = parseLocal(base)
    const endOfMonth = toLocalStr(new Date(b.getFullYear(), b.getMonth() + 1, 0))
    return [
        { label: '7 days', value: addDaysStr(7, base) },
        { label: '14 days', value: addDaysStr(14, base) },
        { label: '30 days', value: addDaysStr(30, base) },
        { label: 'End of month', value: endOfMonth },
        { label: 'No expiry', value: null },
    ]
})

// Moving the issue date keeps the same validity length (and never leaves "valid until" before it)
let lastIssueDate = form.issue_date
function onIssueDateChange(next) {
    if (form.valid_until && lastIssueDate && next) {
        const length = Math.max(0, daysBetween(lastIssueDate, form.valid_until))
        form.valid_until = addDaysStr(length, next)
    }
    lastIssueDate = next
}

// One line under the dates: how long the quote is valid, and how close it is to expiring
const validity = computed(() => {
    if (!form.valid_until) {
        return { tone: 'muted', icon: 'ri:infinity-line', text: 'No expiry date — valid until you mark it otherwise.' }
    }
    const length = daysBetween(form.issue_date || todayStr(), form.valid_until)
    const left = daysBetween(todayStr(), form.valid_until)
    const lengthTxt = `Valid for ${length} day${length === 1 ? '' : 's'}`
    if (left < 0) return { tone: 'danger', icon: 'ri:error-warning-line', text: `${lengthTxt} · already expired` }
    if (left === 0) return { tone: 'warning', icon: 'ri:time-line', text: `${lengthTxt} · expires today` }
    if (left <= 3) return { tone: 'warning', icon: 'ri:time-line', text: `${lengthTxt} · expires in ${left} day${left === 1 ? '' : 's'}` }
    return { tone: 'ok', icon: 'ri:shield-check-line', text: `${lengthTxt} · expires in ${left} days` }
})

function formatQty(n) {
    const v = Number(n || 0)
    return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/\.?0+$/, '')
}
// Locked catalogue price, e.g. "190.00"
function formatMoney(n) {
    return Number(n || 0).toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// ---- Guarded numeric fields ----
// Plain text fields (inputmode="decimal") instead of type="number": arrow keys and the
// mouse wheel can't nudge a figure by accident. Only digits and one decimal point get in.
function cleanDecimal(raw) {
    let v = String(raw || '').replace(/[^\d.]/g, '')
    const dot = v.indexOf('.')
    if (dot !== -1) v = v.slice(0, dot + 1) + v.slice(dot + 1).replace(/\./g, '').slice(0, 2)
    return v
}
function setDecimal(target, key, e) {
    const v = cleanDecimal(e.target.value)
    if (e.target.value !== v) e.target.value = v
    // "12." is still being typed: keep the box as is, store 12
    target[key] = v === '' || v === '.' ? null : Number(v.endsWith('.') ? v.slice(0, -1) : v)
}
// Discounts: a percentage can't go past 100
function setDiscount(target, key, type, e) {
    setDecimal(target, key, e)
    if (type === 'percent' && Number(target[key]) > 100) {
        target[key] = 100
        e.target.value = '100'
    }
}
function clampPercent(target, key, type) {
    if (type === 'percent' && Number(target[key]) > 100) target[key] = 100
}

// ---- Item refs (for focusing a freshly added row) ----
const itemRefs = {}
function setItemRef(key, el) {
    if (el) itemRefs[key] = el
    else delete itemRefs[key]
}

// ---- In-row product type-ahead ----
const searchRowUid = ref(null)
const dropdownOpen = ref(false)
const rowResults = ref([])
const rowLoading = ref(false)
const highlightIdx = ref(-1)
let rowTimer = null

function newLine(partial = {}) {
    return {
        uid: uidSeq++,
        product_id: null,
        name: '',
        _lockedName: '',
        _showDesc: false,
        description: '',
        unit: 'piece',
        quantity: 1,
        unit_price: 0,
        tax_rate: 0,
        tax_inclusive: true,
        discount_type: 'fixed_kes',
        discount_value: null,
        _flash: false,
        ...partial,
    }
}

async function addLine() {
    const ln = newLine()
    lines.value.push(ln)
    await nextTick()
    const el = itemRefs[ln.uid] || itemRefs['m-' + ln.uid]
    el?.focus()
}
function removeLine(idx) {
    lines.value.splice(idx, 1)
}

function onItemFocus(ln) {
    searchRowUid.value = ln.uid
    highlightIdx.value = -1
    if ((ln.name || '').trim()) {
        dropdownOpen.value = true
        searchProducts(ln.name)
    }
}
function onItemInput(ln) {
    searchRowUid.value = ln.uid
    dropdownOpen.value = true
    highlightIdx.value = -1
    // Editing the text away from a picked product unlinks it (back to search / ad-hoc)
    if (ln.product_id && ln.name !== ln._lockedName) {
        ln.product_id = null
    }
    clearTimeout(rowTimer)
    const term = ln.name
    rowTimer = setTimeout(() => searchProducts(term), 220)
}
async function searchProducts(term) {
    const q = String(term || '').trim()
    if (!q) { rowResults.value = []; return }
    rowLoading.value = true
    try {
        const { data } = await ProductsAPI.list({ q, per_page: 8, is_active: 1 })
        rowResults.value = data?.data || []
    } catch {
        rowResults.value = []
    } finally {
        rowLoading.value = false
    }
}
function moveHighlight(step) {
    if (!dropdownOpen.value || !rowResults.value.length) return
    const n = rowResults.value.length
    highlightIdx.value = (highlightIdx.value + step + n) % n
}
function pickProduct(ln, p) {
    ln.product_id = p.id
    ln.name = p.name
    ln._lockedName = p.name
    ln.unit = p.unit || 'piece'
    ln.unit_price = Number(p.selling_price || 0)
    ln.tax_rate = Number(p.tax_rate || 0)
    if (!ln.quantity || ln.quantity <= 0) ln.quantity = 1
    dropdownOpen.value = false
    searchRowUid.value = null
    highlightIdx.value = -1
}
// ---- Scan mode: add items by scanning barcodes ----
const scanMode = ref(false)
const scanCode = ref('')
const scanBusy = ref(false)
const scanFeedback = ref(null) // { ok, text }
const scanCount = ref(0)
const scanInputRef = ref(null)

async function toggleScanMode() {
    scanMode.value = !scanMode.value
    scanFeedback.value = null
    if (scanMode.value) {
        dropdownOpen.value = false
        await nextTick()
        scanInputRef.value?.focus()
    }
}

// Exact barcode match through the normal product search (any role, no lookup rate limit).
// Falls back to a single unambiguous result (e.g. an extra barcode on the product).
async function findByBarcode(code) {
    const { data } = await ProductsAPI.list({ q: code, per_page: 5, is_active: 1 })
    const rows = data?.data || []
    const exact = rows.find((p) => String(p.barcode || '') === code)
    return exact || (rows.length === 1 ? rows[0] : null)
}

// Short beep so the cashier knows a scan landed without looking (success high, miss low)
let audioCtx = null
function beep(ok) {
    try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)()
        const osc = audioCtx.createOscillator()
        const gain = audioCtx.createGain()
        osc.frequency.value = ok ? 1200 : 300
        gain.gain.value = 0.06
        osc.connect(gain)
        gain.connect(audioCtx.destination)
        osc.start()
        osc.stop(audioCtx.currentTime + (ok ? 0.08 : 0.25))
    } catch { /* audio not available: silent */ }
}

function flashLine(ln) {
    ln._flash = true
    setTimeout(() => { ln._flash = false }, 900)
}

// Same product already on the quote → +1; otherwise fill a blank row or add a new line
function addScannedProduct(p) {
    const existing = lines.value.find((l) => l.product_id && String(l.product_id) === String(p.id))
    if (existing) {
        existing.quantity = Number(existing.quantity || 0) + 1
        flashLine(existing)
        return existing
    }
    const blank = lines.value.find((l) => !l.product_id && !String(l.name || '').trim())
    const ln = blank || newLine()
    pickProduct(ln, p)
    ln.quantity = 1
    if (!blank) lines.value.push(ln)
    flashLine(ln)
    return ln
}

// Scans are queued so a fast scanner never loses keystrokes while a lookup runs
const scanQueue = []
function handleScan() {
    const code = scanCode.value.trim()
    scanCode.value = ''
    if (!code) return
    scanQueue.push(code)
    processScanQueue()
}
async function processScanQueue() {
    if (scanBusy.value) return
    scanBusy.value = true
    while (scanQueue.length) {
        const code = scanQueue.shift()
        try {
            const p = await findByBarcode(code)
            if (p) {
                const ln = addScannedProduct(p)
                scanCount.value++
                scanFeedback.value = { ok: true, text: `${p.name} — qty ${formatQty(ln.quantity)}` }
                beep(true)
            } else {
                scanFeedback.value = { ok: false, text: `No product with barcode ${code}` }
                beep(false)
            }
        } catch {
            scanFeedback.value = { ok: false, text: `Could not look up ${code}. Try again.` }
            beep(false)
        }
    }
    scanBusy.value = false
    scanInputRef.value?.focus()
}

// "Use … as a custom line": keep the typed text as an ad-hoc line
function keepAsCustom(ln) {
    ln.product_id = null
    ln._lockedName = ''
    dropdownOpen.value = false
    searchRowUid.value = null
    highlightIdx.value = -1
}
async function onItemEnter(ln) {
    // Keyboard pick from the highlighted result
    if (dropdownOpen.value && highlightIdx.value >= 0 && rowResults.value[highlightIdx.value]) {
        pickProduct(ln, rowResults.value[highlightIdx.value])
        return
    }
    const term = (ln.name || '').trim()
    if (!term) return
    // Barcode (scanner types digits then Enter)
    if (/^\d{6,}$/.test(term)) {
        try {
            const { data } = await ProductsAPI.lookup(term)
            const ex = data?.data?.existing
            if (ex?.id) {
                pickProduct(ln, { id: ex.id, name: ex.name, unit: ex.unit, selling_price: ex.selling_price ?? ex.price, tax_rate: ex.tax_rate })
                return
            }
        } catch { /* fall through to name search */ }
    }
    // Otherwise take the first name match, if any
    await searchProducts(term)
    if (rowResults.value.length) { pickProduct(ln, rowResults.value[0]); return }
    // No match: keep what was typed as a custom line
    dropdownOpen.value = false
    searchRowUid.value = null
}

function lineBase(ln) {
    return Math.max(0, Number(ln.quantity || 0) * Number(ln.unit_price || 0))
}
function lineDiscountAmount(ln) {
    const base = lineBase(ln)
    const v = Number(ln.discount_value || 0)
    if (v <= 0) return 0
    return ln.discount_type === 'percent' ? Math.min(base, (base * v) / 100) : Math.min(base, v)
}
function lineTotal(ln) {
    return Math.max(0, lineBase(ln) - lineDiscountAmount(ln))
}

const totalQty = computed(() => lines.value.reduce((s, ln) => s + Number(ln.quantity || 0), 0))
const estSubtotal = computed(() => lines.value.reduce((s, ln) => s + lineBase(ln), 0))
const estLineDiscounts = computed(() => lines.value.reduce((s, ln) => s + lineDiscountAmount(ln), 0))
const estOrderDiscount = computed(() => {
    const base = estSubtotal.value - estLineDiscounts.value
    const v = Number(form.order_discount_value || 0)
    if (v <= 0 || base <= 0) return 0
    return form.order_discount_type === 'percent' ? Math.min(base, (base * v) / 100) : Math.min(base, v)
})
const estDiscount = computed(() => estLineDiscounts.value + estOrderDiscount.value)
const estTotal = computed(() => Math.max(0, estSubtotal.value - estDiscount.value))

const linesValid = computed(() => lines.value.length > 0 && lines.value.every((ln) => Number(ln.quantity) > 0 && String(ln.name || '').trim() !== ''))
// Registered customer + valid lines (quotations are never walk-in)
const canSave = computed(() => !!selectedCustomer.value?.id && linesValid.value)
// Why Save is disabled, shown under the Summary button
const saveBlockedReason = computed(() => {
    if (!selectedCustomer.value?.id) return 'Pick a registered customer to save.'
    if (!lines.value.length) return 'Add at least one line.'
    if (!linesValid.value) return 'Each line needs a name and a quantity above zero.'
    return ''
})

// ---- Customer modal (register new) ----
const addModalMounted = ref(false)
async function onRegisterNew() {
    addModalMounted.value = true
    await nextTick()
    let tries = 0
    const tryShow = () => {
        const el = document.getElementById('addCustomerModal')
        if (el && window.bootstrap) { window.bootstrap.Modal.getOrCreateInstance(el).show(); return true }
        return false
    }
    if (tryShow()) return
    const timer = setInterval(() => { if (tryShow() || ++tries > 40) clearInterval(timer) }, 50)
}
function onCustomerCreated(customer) {
    if (customer?.id) {
        selectedCustomer.value = {
            ...customer,
            name: customer.name || `${customer.first_name || ''} ${customer.last_name || ''}`.trim(),
        }
    }
    showToast('success', 'Customer added', `${customer?.name || 'Customer'} is now selectable.`)
}

// ---- Save ----
function buildPayload() {
    const payload = {
        issue_date: form.issue_date || undefined,
        valid_until: form.valid_until || null,
        notes: form.notes?.trim() || null,
        terms: form.terms?.trim() || null,
        items: lines.value.map((ln) => ({
            product_id: ln.product_id || undefined,
            name: ln.name?.trim(),
            description: ln.description?.trim() || null,
            unit: ln.unit || 'piece',
            quantity: Number(ln.quantity || 0),
            // Catalogue lines are priced by the server from the catalogue (price is locked here);
            // only custom lines send the price that was typed
            unit_price: ln.product_id ? undefined : Number(ln.unit_price || 0),
            tax_rate: Number(ln.tax_rate || 0),
            tax_inclusive: ln.tax_inclusive !== false,
            discount: Number(ln.discount_value || 0) > 0
                ? { type: ln.discount_type, value: Number(ln.discount_value) }
                : null,
        })),
    }
    // Always a registered customer; name and phone come from the customer record
    payload.customer_id = selectedCustomer.value?.id
    if (Number(form.order_discount_value || 0) > 0) {
        payload.order_discount = { type: form.order_discount_type, value: Number(form.order_discount_value) }
    } else {
        payload.order_discount = null
    }
    return payload
}

async function save() {
    if (!canSave.value) {
        showToast('error', 'Not ready to save', saveBlockedReason.value)
        return
    }
    saving.value = true
    try {
        const payload = buildPayload()
        let id = quotationId.value
        if (isEdit.value) {
            await QuotationsAPI.update(id, payload)
        } else {
            const { data } = await QuotationsAPI.create(payload)
            id = data?.quotation?.id || data?.data?.id
        }
        guard.disarm()   // saved: don't ask on the navigation that follows
        draft.clear()    // the real record now holds the work
        showToast('success', 'Saved', isEdit.value ? 'Quotation updated.' : 'Quotation created.')
        setTimeout(() => router.push({ path: '/sell/quotations', query: id ? { open: id } : {} }), 400)
    } catch (err) {
        const resp = err.response?.data
        let msg = resp?.message || 'Could not save the quotation.'
        if (resp?.errors) msg = Object.values(resp.errors).flat()[0] || msg
        showToast('error', 'Could not save', msg)
    } finally {
        saving.value = false
    }
}

// ---- Edit: load existing ----
async function loadExisting() {
    if (!isEdit.value) return
    loadingDoc.value = true
    try {
        const { data } = await QuotationsAPI.get(quotationId.value)
        const q = data?.quotation || data?.data || data
        form.issue_date = q.issue_date || todayStr()
        form.valid_until = q.valid_until || null
        lastIssueDate = form.issue_date
        form.notes = q.notes || ''
        form.terms = q.terms || ''
        form.customer_name = q.customer_name || ''
        form.customer_phone = q.customer_phone || ''
        form.order_discount_type = q.order_discount_type || 'fixed_kes'
        form.order_discount_value = q.order_discount_value || null
        if (q.customer_id) {
            selectedCustomer.value = { id: q.customer_id, name: q.customer_name, phone: q.customer_phone }
        }
        lines.value = (q.items || []).map((it) => newLine({
            product_id: it.product_id || null,
            name: it.name,
            _lockedName: it.name,
            description: it.description || '',
            _showDesc: !!it.description,
            unit: it.unit || 'piece',
            quantity: Number(it.quantity || 1),
            unit_price: Number(it.unit_price || 0),
            tax_rate: Number(it.tax_rate || 0),
            tax_inclusive: it.tax_inclusive !== false,
            discount_type: it.line_discount_type || 'fixed_kes',
            discount_value: it.line_discount_value || null,
        }))
    } catch (err) {
        showToast('error', 'Could not load', err.response?.data?.message || 'This quotation could not be loaded.')
    } finally {
        loadingDoc.value = false
    }
}

function handleClickOutside(e) {
    if (tableRef.value && !tableRef.value.contains(e.target)) {
        dropdownOpen.value = false
        searchRowUid.value = null
    }
}

// ---- Unsaved work: ask before leaving + keep a recoverable draft ----
// "Dirty" = the form differs from how it looked once loaded/prefilled.
const leaveModal = ref(null)
const pristineSnap = ref(null)

function snapshotState() {
    return {
        form: { ...form },
        customer: selectedCustomer.value ? { ...selectedCustomer.value } : null,
        // uid and the scan flash are screen-only; a restore hands out fresh uids
        lines: lines.value.map(({ uid, _flash, ...rest }) => rest),
    }
}
const snapStr = () => JSON.stringify(snapshotState())
const isDirty = computed(() => pristineSnap.value !== null && snapStr() !== pristineSnap.value)

function applyState(data) {
    if (!data) return
    Object.assign(form, data.form || {})
    lastIssueDate = form.issue_date
    selectedCustomer.value = data.customer || null
    lines.value = (data.lines || []).map((ln) => newLine(ln))
    if (!lines.value.length) addLine()
}

const guard = useUnsavedGuard(() => isDirty.value, () => leaveModal.value?.open())
const draft = useFormDraft(() => `quotation:${quotationId.value || 'new'}`, {
    getState: snapshotState,
    applyState,
    isDirty: () => isDirty.value,
})
const { available: draftAvailable, lastSavedAt: draftSavedAt } = draft

watch([lines, selectedCustomer, () => ({ ...form })], () => draft.schedule(), { deep: true })

const draftSavedLabel = computed(() => draftSavedAt.value
    ? new Date(draftSavedAt.value).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    : '')

function leaveWithDraft() {   // "Save draft & leave"
    draft.save()
    guard.leave()
}
function leaveDiscarding() {  // "Leave without saving"
    draft.clear()
    guard.leave()
}

onMounted(() => {
    document.addEventListener('click', handleClickOutside)
    loadExisting().then(async () => {
        if (!isEdit.value && !lines.value.length) addLine()
        // New quotations start with the business's terms, friendly notes and validity
        if (!isEdit.value) await prefillDefaults()
        // Baseline for "unsaved", then offer any draft left from earlier
        pristineSnap.value = snapStr()
        draft.check()
    })
})
onBeforeUnmount(() => {
    document.removeEventListener('click', handleClickOutside)
    clearTimeout(rowTimer)
})
</script>

<style scoped>
.quo-side {
    position: static;
}
@media (min-width: 992px) {
    .quo-side {
        position: sticky;
        top: 88px;
    }
}

.quo-table-wrap {
    overflow: visible;
    border: 1px solid #e6eaf0;
    border-radius: 10px;
}
.quo-table {
    margin-bottom: 0;
}
.quo-table thead th {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.02em;
    color: #8a94a6;
    background: #f7f9fc;
    border-bottom: 1px solid #e6eaf0;
    padding: 10px 12px;
}
.quo-table thead tr th:first-child { border-top-left-radius: 10px; }
.quo-table thead tr th:last-child { border-top-right-radius: 10px; }
.quo-table tbody td {
    padding: 12px;
    vertical-align: middle;
    border-bottom: 1px solid #eef1f6;
}
.quo-table tbody tr:last-child td {
    border-bottom: 0;
}
.quo-input {
    background-color: #fff;
    border-color: #dce3ec;
}
.quo-input:focus {
    background-color: #fff;
    border-color: #2164f3;
    box-shadow: 0 0 0 0.12rem rgba(33, 100, 243, 0.12);
}
.quo-disc-select {
    max-width: 74px;
    font-weight: 600;
    font-size: 13px;
}
.quo-add-row {
    border: 1.5px dashed #c3cbd8;
    background: #fff;
    color: #5b6472;
    font-weight: 600;
    border-radius: 9px;
    padding: 12px;
    transition: all 0.15s ease;
}
.quo-add-row:hover {
    border-color: #2164f3;
    color: #2164f3;
    background: color-mix(in srgb, #2164f3 5%, #fff);
}
.quo-del:hover {
    color: #ef4444 !important;
}

/* Item field: icon on the left, note toggle on the right, both inside the input */
.quo-item-input {
    padding-left: 34px;
    padding-right: 38px;
}
.quo-item-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 16px;
    pointer-events: none;
    z-index: 2;
}
.quo-note-btn {
    position: absolute;
    right: 6px;
    top: 50%;
    transform: translateY(-50%);
    z-index: 2;
    width: 28px;
    height: 28px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: #a0a9b8;
    font-size: 16px;
    transition: all 0.15s ease;
}
.quo-note-btn:hover {
    background: #f1f4f9;
    color: #2164f3;
}
.quo-note-btn.has-note {
    color: #16a34a;
}
.quo-note-btn.is-open {
    background: color-mix(in srgb, #2164f3 10%, #fff);
    color: #2164f3;
}

/* Locked catalogue price: reads like a field, clearly not editable */
.quo-price-locked {
    height: 38px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
    padding: 0 10px;
    border: 1px dashed #dce3ec;
    border-radius: 0.375rem;
    background: #f7f9fc;
    color: #1f2937;
    font-weight: 600;
    font-size: 13px;
    cursor: not-allowed;
}
.quo-price-locked.is-sm {
    height: 31px;
    font-size: 12px;
}
.quo-lock {
    color: #a0a9b8;
    font-size: 13px;
    flex-shrink: 0;
}

/* Validity summary under the dates */
.quo-validity {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 10px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
}
.quo-validity.is-ok { background: color-mix(in srgb, #16a34a 9%, #fff); color: #15803d; }
.quo-validity.is-warning { background: color-mix(in srgb, #f59e0b 12%, #fff); color: #92400e; }
.quo-validity.is-danger { background: color-mix(in srgb, #ef4444 10%, #fff); color: #b91c1c; }
.quo-validity.is-muted { background: #f5f7fa; color: #64748b; font-weight: 500; }

/* Scan mode */
.quo-scan-bar {
    border: 1.5px solid color-mix(in srgb, #2164f3 35%, #fff);
    background: color-mix(in srgb, #2164f3 4%, #fff);
    border-radius: 10px;
    padding: 12px;
}
.quo-scan-pulse {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    color: #2164f3;
    background: color-mix(in srgb, #2164f3 12%, #fff);
    animation: quo-pulse 1.6s ease-in-out infinite;
}
@keyframes quo-pulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(33, 100, 243, 0.28); }
    50% { box-shadow: 0 0 0 7px rgba(33, 100, 243, 0); }
}
/* Row just added/bumped by a scan */
.quo-table tbody tr.quo-row-flash td {
    animation: quo-flash 0.9s ease-out;
}
@keyframes quo-flash {
    from { background-color: color-mix(in srgb, #16a34a 14%, #fff); }
    to { background-color: transparent; }
}

/* Note sub-row reads as part of its line */
.quo-table tbody tr.quo-row-has-note td {
    border-bottom: 0;
    padding-bottom: 6px;
}
.quo-table tbody tr.quo-note-row td {
    padding-top: 0;
}
.quo-total span:last-child {
    font-size: 20px;
}

</style>
