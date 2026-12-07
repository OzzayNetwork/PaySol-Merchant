<template>
    <!-- Page title -->
    <div class="row">
        <div class="col-12">
            <div class="page-title-box d-sm-flex align-items-center justify-content-between">
                <div>
                    <h4 class="mb-sm-0 font-size-18 pb-2">Add a person</h4>
                    <div class="page-title-right">
                        <ol class="breadcrumb m-0">
                            <li class="breadcrumb-item"><router-link to="/">Home</router-link></li>
                            <li class="breadcrumb-item active">People</li>
                            <li class="breadcrumb-item"><router-link to="/staff">Staff</router-link></li>
                            <li class="breadcrumb-item active">Add</li>
                        </ol>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <form class="row staff-add-form" @submit.prevent="save" novalidate>
        <!-- ================= Left: the form ================= -->
        <div class="col-xl-8">
            <!-- 1. Who -->
            <div class="card">
                <div class="card-body">
                    <h4 class="card-title mb-1">Who are they?</h4>
                    <p class="text-muted mb-4">Their phone number is how they're identified. If they sign in and already use PaySol at another business, the same login is used.</p>

                    <!-- Profile Picture (reference pattern: User.Add.vue + ImageUploader.vue) -->
                    <div class="d-flex flex-column align-items-center text-center mb-4 pb-3 border-bottom">
                        <div class="profile-pic-cont position-relative">
                            <img
                                v-if="profilePhotoPreview"
                                class="rounded-circle object-fit-cover profile-pic-img"
                                :src="profilePhotoPreview"
                                alt="Staff profile picture preview"
                            />
                            <div
                                v-else
                                class="rounded-circle d-flex align-items-center justify-content-center fw-semibold profile-pic-placeholder"
                                :class="form.canSignIn ? (ROLE_META[form.role]?.tint || 'bg-light text-muted') : 'bg-secondary bg-soft text-secondary'"
                            >
                                {{ initialsOf(form.name || '?') }}
                            </div>

                            <label
                                for="staffProfilePicUpload"
                                class="btn btn-primary rounded-circle profile-pic-btn d-flex align-items-center justify-content-center mb-0 cursor-pointer"
                                title="Select & crop profile picture"
                            >
                                <i class="bx bx-camera align-middle"></i>
                            </label>

                            <ImageUploader
                                inputId="staffProfilePicUpload"
                                :aspect-ratio="1"
                                @image-selected="onProfilePhotoSelected"
                                @show-toast="onCropperToast"
                            />
                        </div>
                        <div class="mt-2">
                            <div class="fw-semibold text-dark font-size-13">Profile picture <span class="text-muted fw-normal">(optional)</span></div>
                            <div class="text-muted font-size-12">PNG, JPG, or WebP (max 2 MB). Square crop applied automatically.</div>
                            <button
                                v-if="profilePhotoPreview"
                                type="button"
                                class="btn btn-link btn-sm text-danger p-0 mt-1 text-decoration-none font-size-12"
                                @click="clearProfilePhoto"
                            >
                                Remove photo
                            </button>
                        </div>
                    </div>

                    <div class="row g-3">
                        <div class="col-12">
                            <label class="form-label" for="staffName">Full name <span class="text-danger">*</span></label>
                            <input id="staffName" v-model.trim="form.name" type="text" class="form-control" :class="{ 'is-invalid': errors.name }"
                                placeholder="e.g. Faith Wanjiru" maxlength="100" autocomplete="off" />
                            <div class="invalid-feedback">{{ errors.name }}</div>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label" for="staffPhone">Phone number <span class="text-danger">*</span></label>
                            <input id="staffPhone" v-model.trim="form.phone" type="tel" inputmode="tel" class="form-control" :class="{ 'is-invalid': errors.phone }"
                                placeholder="0712 345 678" maxlength="20" autocomplete="off" />
                            <div class="invalid-feedback">{{ errors.phone }}</div>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label" for="staffEmail">Email <span class="text-muted">(optional)</span></label>
                            <input id="staffEmail" v-model.trim="form.email" type="email" class="form-control" :class="{ 'is-invalid': errors.email }"
                                placeholder="faith@example.com" maxlength="255" autocomplete="off" />
                            <div class="invalid-feedback">{{ errors.email }}</div>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label" for="staffRoleTitle">Role / title <span class="text-muted">(what they do)</span></label>
                            <input id="staffRoleTitle" v-model.trim="form.job_title" type="text" class="form-control" :class="{ 'is-invalid': errors.job_title }" list="jobTitleList"
                                placeholder="e.g. Barber, Stylist, Car washer" maxlength="60" autocomplete="off" />
                            <div class="invalid-feedback">{{ errors.job_title }}</div>
                            <datalist id="jobTitleList">
                                <option v-for="t in JOB_TITLES" :key="t" :value="t" />
                            </datalist>
                            <small class="text-muted">Their job on the floor. Separate from the sign-in role below.</small>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label" for="staffIdNumber">ID number <span class="text-muted">(optional)</span></label>
                            <input id="staffIdNumber" v-model.trim="form.id_number" type="text" inputmode="numeric" class="form-control" :class="{ 'is-invalid': errors.id_number }"
                                placeholder="National ID" maxlength="40" autocomplete="off" />
                            <div class="invalid-feedback">{{ errors.id_number }}</div>
                            <small class="text-muted"><Icon icon="ri:lock-2-line" /> Kept private — owners &amp; managers only.</small>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 2. Account type & access -->
            <div class="card" id="accessTypeSection">
                <div class="card-body">
                    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                        <h4 class="card-title mb-0">How will they use PaySol?</h4>
                        <span v-if="seatBadgeLabel" class="seat-status-tag" :class="seatBadgeTone">
                            <span>{{ seatBadgeLabel }}</span>
                        </span>
                    </div>
                    <p class="text-muted mb-3">Choose whether they need a PaySol account login or should be tracked only as a service provider for commissions.</p>

                    <div class="row g-2 g-md-3" role="radiogroup" aria-label="Staff access type">
                        <div class="col-md-6">
                            <button
                                id="canSignIn"
                                type="button"
                                role="radio"
                                :aria-checked="form.canSignIn"
                                class="access-choice-card w-100 text-start"
                                :class="{ 'is-active': form.canSignIn, 'is-full': form.canSignIn && seatUsage?.at_limit }"
                                @click="form.canSignIn = true"
                            >
                                <div class="d-flex align-items-center justify-content-between gap-2 mb-1">
                                    <span class="d-inline-flex align-items-center gap-2 fw-semibold text-dark">
                                        <Icon icon="ri:login-circle-line" class="fs-5 text-primary" />
                                        <span>System login staff</span>
                                    </span>
                                    <span class="access-pill" :class="seatUsage?.at_limit ? 'is-warn' : 'is-blue'">
                                        {{ seatCardPill }}
                                    </span>
                                </div>
                                <p class="text-muted font-size-12 mb-0">
                                    Manager, cashier, or waiter. Can sign in, run shifts, and also perform services for commissions.
                                </p>
                            </button>
                        </div>
                        <div class="col-md-6">
                            <button
                                id="workerOnlyMode"
                                type="button"
                                role="radio"
                                :aria-checked="!form.canSignIn"
                                class="access-choice-card w-100 text-start"
                                :class="{ 'is-active': !form.canSignIn }"
                                @click="form.canSignIn = false"
                            >
                                <div class="d-flex align-items-center justify-content-between gap-2 mb-1">
                                    <span class="d-inline-flex align-items-center gap-2 fw-semibold text-dark">
                                        <Icon icon="ri:tools-line" class="fs-5 text-success" />
                                        <span>Service provider only</span>
                                    </span>
                                    <span class="access-pill is-green">Unlimited · No login</span>
                                </div>
                                <p class="text-muted font-size-12 mb-0">
                                    Barber, stylist, attendant, or waiter without system access. Picked at checkout to earn commissions.
                                </p>
                            </button>
                        </div>
                    </div>

                    <!-- Plan seat meter (plan icon standing alone on the left, progress & CTA on the right) -->
                    <div v-if="form.canSignIn && seatUsage && !seatUsage.unlimited && !seatFull" class="seat-meter-box mt-3">
                        <div class="d-flex align-items-center gap-3">
                            <span
                                class="plan-icon flex-shrink-0"
                                :style="seatUsage.plan?.color ? { color: seatUsage.plan.color, backgroundColor: `${seatUsage.plan.color}1F` } : undefined"
                                :title="seatUsage.plan?.name || 'Current plan'"
                            >
                                <Icon :icon="planIcon(seatUsage.plan, true)" />
                            </span>
                            <div class="flex-grow-1 min-w-0">
                                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1 font-size-12">
                                    <span class="text-dark fw-medium">
                                        <template v-if="seatUsage.at_limit">
                                            All {{ seatUsage.limit }} login {{ seatUsage.limit === 1 ? 'seat is' : 'seats are' }} currently in use on {{ seatUsage.plan?.name || 'your' }} plan
                                        </template>
                                        <template v-else>
                                            {{ seatUsage.used }} of {{ seatUsage.limit }} login {{ seatUsage.limit === 1 ? 'seat' : 'seats' }} used · {{ seatUsage.remaining }} left on {{ seatUsage.plan?.name || 'your' }} plan
                                        </template>
                                    </span>
                                    <button type="button" class="btn btn-link btn-sm p-0 fw-semibold text-decoration-none" @click="openUpgradeModal">
                                        {{ seatUsage.at_limit ? 'See upgrade options' : 'Compare plans' }}
                                    </button>
                                </div>
                                <div class="progress" style="height: 6px;">
                                    <div
                                        class="progress-bar"
                                        :class="seatUsage.at_limit ? 'bg-warning' : 'bg-primary'"
                                        role="progressbar"
                                        :style="{ width: `${seatPercent}%` }"
                                        :aria-valuenow="seatUsage.used"
                                        aria-valuemin="0"
                                        :aria-valuemax="seatUsage.limit"
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Plan is full on logins: server refused a new login (service providers stay unlimited) -->
                    <div v-if="seatFull" class="alert alert-warning d-flex align-items-start gap-3 mt-3 mb-0" role="alert">
                        <span
                            class="plan-icon flex-shrink-0"
                            :style="seatUsage?.plan?.color ? { color: seatUsage.plan.color, backgroundColor: `${seatUsage.plan.color}1F` } : undefined"
                        >
                            <Icon :icon="planIcon(seatUsage?.plan, true)" />
                        </span>
                        <div class="flex-grow-1 min-w-0">
                            <div class="fw-semibold">{{ seatFull }}</div>
                            <div class="font-size-13">Upgrade your plan to unlock more staff logins, or save {{ form.name || 'this person' }} right now as a login-less service provider.</div>
                            <div class="d-flex flex-wrap gap-2 mt-2">
                                <button type="button" class="btn btn-sm btn-primary" @click="openUpgradeModal">
                                    <Icon icon="ri:vip-crown-2-line" class="me-1" /> Upgrade plan
                                </button>
                                <button type="button" class="btn btn-sm btn-soft-secondary" @click="switchToWorkerMode">
                                    Add as service provider (no login)
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Sign-in details -->
                    <div v-if="form.canSignIn" class="mt-4 border-top pt-4">
                        <label class="form-label mb-2">Sign-in role</label>
                        <RolePicker v-model="form.role" :roles="ASSIGNABLE_ROLES" :meta="ROLE_META" aria-label="Sign-in role" />
                        <small v-if="errors.role" class="text-danger d-block mt-2">{{ errors.role }}</small>

                        <div class="mt-4">
                            <label class="form-label mb-2">Where do they work?</label>
                            <p class="text-muted font-size-13 mb-2">{{ form.role === 'manager'
                                ? 'Managers see every branch. The branches picked here are where they usually work.'
                                : 'They only see sales, stock and shifts for these branches.' }}</p>
                            <BranchScopePicker ref="scopePicker" id="addStaffScope" v-model="form.branch_scope" :branches="branches" :loading="loadingBranches" />
                            <small v-if="errors.branch_scope" class="text-danger d-block mt-2">{{ errors.branch_scope }}</small>
                        </div>

                        <div class="mt-4">
                            <label class="form-label mb-1">Counter PIN <span class="text-muted font-size-13 fw-normal">(optional)</span></label>
                            <p class="text-muted font-size-13 mb-2">
                                {{ form.role === 'manager'
                                    ? 'Managers sign in with a password; a PIN also lets them approve voids at the counter.'
                                    : 'Cashiers and waiters sign in at the counter with a PIN. With a PIN they can start today.' }}
                            </p>
                            <div class="row g-3">
                                <div class="col-sm-6">
                                    <label class="form-label font-size-13" for="staffPin">PIN (4 to 6 digits)</label>
                                    <input id="staffPin" v-model="form.pin" :type="showPin ? 'text' : 'password'" inputmode="numeric" maxlength="6"
                                        class="form-control" :class="{ 'is-invalid': errors.pin }" placeholder="••••" autocomplete="new-password"
                                        @input="form.pin = form.pin.replace(/\D/g, '')" />
                                    <div class="invalid-feedback">{{ errors.pin }}</div>
                                </div>
                                <div class="col-sm-6">
                                    <label class="form-label font-size-13" for="staffPin2">Type it again</label>
                                    <input id="staffPin2" v-model="pinConfirm" :type="showPin ? 'text' : 'password'" inputmode="numeric" maxlength="6"
                                        class="form-control" :class="{ 'is-invalid': errors.pinConfirm }" placeholder="••••" autocomplete="new-password"
                                        @input="pinConfirm = pinConfirm.replace(/\D/g, '')" />
                                    <div class="invalid-feedback">{{ errors.pinConfirm }}</div>
                                </div>
                            </div>
                            <div class="form-check mt-2">
                                <input id="staffShowPin" v-model="showPin" class="form-check-input" type="checkbox" />
                                <label class="form-check-label" for="staffShowPin">Show the PIN</label>
                            </div>
                        </div>
                    </div>

                    <!-- Worker home branch -->
                    <div v-else class="mt-4 border-top pt-4">
                        <label class="form-label" for="workerBranch">Home branch <span class="text-muted">(optional)</span></label>
                        <select id="workerBranch" v-model="form.worker_branch_id" class="form-select" :class="{ 'is-invalid': errors.branch_id }" :disabled="loadingBranches">
                            <option :value="null">Any / not set</option>
                            <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }}</option>
                        </select>
                        <div class="invalid-feedback">{{ errors.branch_id }}</div>
                        <small class="text-muted">Where this worker is usually based.</small>
                    </div>
                </div>
            </div>

            <!-- 3. Service commission tracking -->
            <div class="card">
                <div class="card-body">
                    <div class="d-flex align-items-start justify-content-between gap-3">
                        <div class="min-w-0">
                            <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                                <h4 class="card-title mb-0">Track commissions on services they offer?</h4>
                                <span class="comm-track-tag">Commission tracking</span>
                            </div>
                            <p class="text-muted mb-0">Turn this on if they serve customers and earn commission. PaySol links their name at checkout so every service they complete and every cut earned is tracked automatically.</p>
                        </div>
                        <div class="design-switch flex-shrink-0 mt-1">
                            <input id="performsServices" v-model="form.performsServices" class="form-check-input" type="checkbox" role="switch" />
                        </div>
                    </div>

                    <div v-if="form.performsServices" class="mt-4 border-top pt-4">
                        <!-- Loading -->
                        <div v-if="loadingServices">
                            <SkeletonLoader type="text" :lines="3" height="46px" class="w-100" />
                        </div>

                        <template v-else>
                            <small v-if="errors.services" class="text-danger d-block mb-2">{{ errors.services }}</small>

                            <!-- No services exist yet: we don't leave the page — just explain where to make them -->
                            <div v-if="!services.length" class="text-muted small border rounded p-3 mb-0">
                                <Icon icon="ri:information-line" class="me-1" /> You have no services yet. Create them under Products &amp; Prices first, then assign them here to start tracking commissions.
                            </div>

                            <template v-else>
                                <p class="text-muted font-size-13 mb-2">Pick the services they offer and set the commission they earn on each (flat KSh or %). Leave the rate blank to track using the service's standard commission.</p>
                                <div class="table-responsive">
                                    <table class="table align-middle svc-table mb-2">
                                        <thead>
                                            <tr>
                                                <th>Service offered</th>
                                                <th style="width: 110px;">Price</th>
                                                <th style="width: 116px;">Cut type</th>
                                                <th style="width: 130px;">Commission</th>
                                                <th style="width: 140px;" class="d-none d-md-table-cell">Calculated on</th>
                                                <th style="width: 40px;"></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr v-for="(r, i) in serviceRows" :key="r._key">
                                                <td>
                                                    <SelectSearchBox v-model="r.product_id" :options="serviceOptions(r.product_id)"
                                                        placeholder="Search a service…" input-class="form-control form-select"
                                                        @update:modelValue="(v) => onServicePicked(i, v)" />
                                                </td>
                                                <td>
                                                    <span v-if="r.price != null" class="fw-medium text-dark text-nowrap">KSh {{ Number(r.price).toLocaleString('en-KE') }}</span>
                                                    <span v-else class="text-muted">—</span>
                                                </td>
                                                <td>
                                                    <div class="btn-group w-100" role="group" aria-label="Commission type">
                                                        <button type="button" class="btn" :class="r.type === 'fixed_kes' ? 'btn-primary' : 'btn-outline-light text-muted'" @click="r.type = 'fixed_kes'">KSh</button>
                                                        <button type="button" class="btn" :class="r.type === 'percent' ? 'btn-primary' : 'btn-outline-light text-muted'" @click="r.type = 'percent'">%</button>
                                                    </div>
                                                </td>
                                                <td>
                                                    <input v-model="r.value" type="number" min="0" step="0.01" class="form-control"
                                                        :class="{ 'is-invalid': r.valueError }" :placeholder="r.type === 'percent' ? 'e.g. 10' : 'e.g. 200'" />
                                                </td>
                                                <td class="d-none d-md-table-cell">
                                                    <select v-if="r.type === 'percent'" v-model="r.basis" class="form-select">
                                                        <option value="excl_vat">Without VAT</option>
                                                        <option value="incl_vat">With VAT</option>
                                                    </select>
                                                    <span v-else class="text-muted">—</span>
                                                </td>
                                                <td class="text-end">
                                                    <button type="button" class="btn btn-sm btn-ghost-danger" title="Remove" @click="removeServiceRow(i)"><i class="mdi mdi-close"></i></button>
                                                </td>
                                            </tr>
                                            <tr v-if="!serviceRows.length">
                                                <td colspan="6" class="text-center text-muted small py-3">No services added yet — use “Add a service”.</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                                <button type="button" class="btn btn-sm btn-soft-primary" :disabled="serviceRows.length >= services.length" @click="addServiceRow">
                                    <Icon icon="ri:add-line" /> Add a service
                                </button>
                            </template>
                        </template>
                    </div>
                </div>
            </div>

            <!-- 4. Staff documents -->
            <div class="card">
                <div class="card-body">
                    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                        <h4 class="card-title mb-0">Staff documents <span class="text-muted font-size-13 fw-normal">(optional)</span></h4>
                        <span class="doc-privacy-tag">
                            <Icon icon="ri:lock-2-line" />
                            <span>Owners &amp; managers only</span>
                        </span>
                    </div>
                    <p class="text-muted mb-3">Store ID copies, KRA PIN certificates, contracts, or trade certificates safely with this person's record.</p>

                    <input
                        id="staffDocsInput"
                        type="file"
                        class="d-none"
                        accept="image/png,image/jpeg,image/webp,application/pdf"
                        multiple
                        @change="onDocsPicked"
                    />

                    <!-- Populated document rows stay above the bottom Add bar -->
                    <div v-if="documents.length" class="mb-3">
                        <div class="d-flex align-items-center justify-content-between gap-2 mb-2 font-size-12 text-muted">
                            <span>
                                <strong class="text-dark">{{ documents.length }}</strong>
                                {{ documents.length === 1 ? 'document' : 'documents' }}
                                <template v-if="totalDocBytes"> · {{ prettySize(totalDocBytes) }}</template>
                            </span>
                            <button type="button" class="btn btn-link btn-sm text-danger p-0 text-decoration-none font-size-12" @click="clearAllDocs">
                                Clear all
                            </button>
                        </div>

                        <div class="doc-list">
                            <div v-for="(d, i) in documents" :key="d._key" class="doc-row">
                                <div class="doc-row-main">
                                    <div class="doc-thumb" :class="d.file.type === 'application/pdf' ? 'is-pdf' : 'is-img'">
                                        <img v-if="d.thumbUrl" :src="d.thumbUrl" :alt="d.file.name" class="w-100 h-100 object-fit-cover" />
                                        <Icon v-else :icon="d.file.type === 'application/pdf' ? 'ri:file-pdf-2-fill' : 'ri:image-2-fill'" />
                                    </div>
                                    <div class="flex-grow-1 min-w-0">
                                        <div class="row g-2 align-items-center">
                                            <div class="col-sm-5">
                                                <div class="dropdown">
                                                    <button
                                                        type="button"
                                                        class="form-select doc-field doc-type-btn text-start d-flex align-items-center"
                                                        data-bs-toggle="dropdown"
                                                        aria-expanded="false"
                                                        aria-label="Document type"
                                                    >
                                                        <span class="text-truncate text-dark">{{ docTypeLabel(d.doc_type) }}</span>
                                                    </button>
                                                    <ul class="dropdown-menu w-100 p-1">
                                                        <li v-for="opt in DOC_TYPES" :key="opt.value">
                                                            <a
                                                                href="javascript:void(0);"
                                                                class="dropdown-item rounded py-1 px-2 font-size-13"
                                                                :class="{ active: d.doc_type === opt.value }"
                                                                @click="d.doc_type = opt.value"
                                                            >
                                                                {{ opt.label }}
                                                            </a>
                                                        </li>
                                                    </ul>
                                                </div>
                                            </div>
                                            <div class="col-sm-7">
                                                <input
                                                    v-model.trim="d.label"
                                                    type="text"
                                                    class="form-control doc-field"
                                                    maxlength="80"
                                                    placeholder="Note (e.g. Front of ID)"
                                                    aria-label="Document note"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div class="d-flex align-items-center gap-2 flex-shrink-0">
                                        <label :for="`docReplace-${d._key}`" class="btn btn-white border doc-action-btn mb-0 cursor-pointer">
                                            <Icon icon="ri:refresh-line" />
                                            <span>Replace</span>
                                        </label>
                                        <input
                                            :id="`docReplace-${d._key}`"
                                            type="file"
                                            class="d-none"
                                            accept="image/png,image/jpeg,image/webp,application/pdf"
                                            @change="(ev) => onDocReplaced(i, ev)"
                                        />
                                        <button type="button" class="btn btn-soft-danger doc-action-btn" @click="removeDoc(i)">
                                            <Icon icon="ri:delete-bin-line" />
                                            <span>Remove</span>
                                        </button>
                                    </div>
                                </div>
                                <div class="doc-row-meta">
                                    <span class="d-inline-flex align-items-center gap-1 min-w-0">
                                        <Icon icon="ri:attachment-2" class="flex-shrink-0" />
                                        <span class="text-truncate fw-medium text-dark">{{ d.file.name }}</span>
                                    </span>
                                    <span class="text-muted flex-shrink-0">{{ prettySize(d.file.size) }}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Initial centered dropzone when empty; moves to bottom centered once populated -->
                    <label
                        v-if="!documents.length"
                        for="staffDocsInput"
                        class="doc-dropzone w-100 mb-0"
                        :class="{ 'is-dragging': docDragging }"
                        @dragover.prevent="docDragging = true"
                        @dragleave.prevent="docDragging = false"
                        @drop.prevent="onDocsDropped"
                    >
                        <span class="doc-drop-icon">
                            <Icon icon="ri:upload-cloud-2-line" />
                        </span>
                        <div class="min-w-0 text-center">
                            <div class="fw-semibold text-dark font-size-13">
                                Drop files here or <span class="text-primary">click to browse</span>
                            </div>
                            <div class="text-muted font-size-12">
                                PNG, JPG, WebP or PDF · Up to 5 MB per file · Attach multiple files
                            </div>
                        </div>
                    </label>
                    <div
                        v-else
                        class="doc-bottom-bar"
                        :class="{ 'is-dragging': docDragging }"
                        @dragover.prevent="docDragging = true"
                        @dragleave.prevent="docDragging = false"
                        @drop.prevent="onDocsDropped"
                    >
                        <label for="staffDocsInput" class="btn btn-primary btn-sm d-inline-flex align-items-center gap-1 mb-0 cursor-pointer">
                            <Icon icon="ri:add-line" /> Add another document
                        </label>
                        <span class="text-muted font-size-12">or drop more PNG, JPG, WebP or PDF files here</span>
                    </div>

                    <div v-if="errors.documents" class="alert alert-danger font-size-12 py-2 px-3 mt-2 mb-0" role="alert">
                        {{ errors.documents }}
                    </div>
                </div>
            </div>
        </div>

        <!-- ================= Right: rich sticky summary ================= -->
        <div class="col-xl-4">
            <div class="card staff-add-summary">
                <div class="card-body">
                    <div class="d-flex align-items-center justify-content-between gap-2 mb-3">
                        <h4 class="card-title mb-0">Live Summary</h4>
                        <span class="summary-ready-tag" :class="readinessBadge.tone">
                            <Icon :icon="readinessBadge.icon" />
                            <span>{{ readinessBadge.label }}</span>
                        </span>
                    </div>

                    <!-- Person header -->
                    <div class="summary-identity-box mb-3">
                        <div class="d-flex align-items-center gap-3">
                            <div class="avatar-sm flex-shrink-0">
                                <img
                                    v-if="profilePhotoPreview"
                                    :src="profilePhotoPreview"
                                    alt="Preview"
                                    class="rounded-circle object-fit-cover w-100 h-100"
                                />
                                <span v-else class="avatar-title rounded-circle fw-semibold"
                                    :class="form.canSignIn ? (ROLE_META[form.role]?.tint || 'bg-light text-muted') : 'bg-secondary bg-soft text-secondary'">
                                    <template v-if="form.name?.trim()">{{ initialsOf(form.name) }}</template>
                                    <Icon v-else icon="ri:user-add-line" class="font-size-16" />
                                </span>
                            </div>
                            <div class="min-w-0 flex-grow-1">
                                <div class="fw-semibold text-dark text-truncate">{{ form.name || 'New team member' }}</div>
                                <small class="text-muted text-truncate d-block">
                                    {{ form.job_title || (form.canSignIn ? `${roleLabel(form.role)} (system login)` : 'Service provider · No login') }}
                                </small>
                            </div>
                            <span v-if="profilePhotoFile" class="summary-chip is-green flex-shrink-0">Photo</span>
                        </div>
                    </div>

                    <!-- Contact & branch matrix -->
                    <div class="summary-section mb-3">
                        <div class="summary-section-title">Contact &amp; placement</div>
                        <dl class="summary-kv mb-0">
                            <div>
                                <dt>Phone</dt>
                                <dd :class="form.phone ? '' : 'text-warning-emphasis fw-medium'">{{ form.phone || 'Required' }}</dd>
                            </div>
                            <div>
                                <dt>Email</dt>
                                <dd :class="{ 'text-muted': !form.email }">{{ form.email || 'Not added' }}</dd>
                            </div>
                            <div>
                                <dt>{{ form.canSignIn ? 'Branches' : 'Home branch' }}</dt>
                                <dd>{{ summaryBranchText }}</dd>
                            </div>
                            <div v-if="form.id_number">
                                <dt>National ID</dt>
                                <dd><span class="summary-chip is-neutral"><Icon icon="ri:lock-2-line" /> Private ID saved</span></dd>
                            </div>
                        </dl>
                    </div>

                    <!-- Access & Plan seat impact -->
                    <div class="summary-section mb-3">
                        <div class="summary-section-title">Access &amp; plan seats</div>
                        <dl class="summary-kv mb-0">
                            <div>
                                <dt>Account type</dt>
                                <dd>
                                    <span class="summary-chip" :class="form.canSignIn ? 'is-blue' : 'is-green'">
                                        {{ form.canSignIn ? `${roleLabel(form.role)} login` : 'No login · Provider only' }}
                                    </span>
                                </dd>
                            </div>
                            <div v-if="form.canSignIn">
                                <dt>Activation</dt>
                                <dd>{{ willBeActive ? 'Active right away (PIN set)' : 'Invited (activates by phone)' }}</dd>
                            </div>
                            <div>
                                <dt>Seat impact</dt>
                                <dd>
                                    <template v-if="!form.canSignIn">
                                        <span class="text-success fw-medium">0 seats used · Unlimited</span>
                                    </template>
                                    <template v-else-if="!seatUsage">
                                        <span class="text-muted">Uses 1 login seat</span>
                                    </template>
                                    <template v-else-if="seatUsage.unlimited || seatUsage.limit == null">
                                        <span>Unlimited ({{ seatUsage.plan?.name || 'Plan' }})</span>
                                    </template>
                                    <template v-else-if="seatUsage.at_limit">
                                        <span class="text-warning-emphasis fw-semibold">Full ({{ seatUsage.used }}/{{ seatUsage.limit }}) · </span>
                                        <button
                                            type="button"
                                            class="btn btn-link btn-sm p-0 align-baseline fw-semibold text-primary text-decoration-none"
                                            @click="openUpgradeModal"
                                        >
                                            Upgrade plan
                                        </button>
                                    </template>
                                    <template v-else>
                                        <span>{{ seatUsage.used }} &rarr; {{ seatUsage.used + 1 }} of {{ seatUsage.limit }} seats ({{ seatUsage.plan?.name }})</span>
                                    </template>
                                </dd>
                            </div>
                        </dl>
                    </div>

                    <!-- Service commission tracking -->
                    <div v-if="form.performsServices" class="summary-section mb-3">
                        <div class="summary-section-title d-flex align-items-center justify-content-between">
                            <span>Commission tracking ({{ selectedCount }})</span>
                            <span v-if="cutCount" class="text-primary fw-normal">{{ cutCount }} custom rate{{ cutCount === 1 ? '' : 's' }}</span>
                        </div>
                        <div v-if="!selectedServiceDetails.length" class="font-size-12 text-muted py-1">
                            Pick at least one service to track commissions.
                        </div>
                        <div v-else class="summary-svc-list">
                            <div v-for="item in selectedServiceDetails" :key="item.key" class="summary-svc-item">
                                <div class="min-w-0">
                                    <div class="fw-medium text-dark text-truncate font-size-12">{{ item.name }}</div>
                                    <small v-if="item.price != null" class="text-muted font-size-11">Price KSh {{ Number(item.price).toLocaleString('en-KE') }}</small>
                                </div>
                                <span class="summary-chip" :class="item.isCustom ? 'is-blue' : 'is-neutral'">{{ item.cutText }}</span>
                            </div>
                        </div>
                    </div>

                    <!-- Attached documents -->
                    <div v-if="documents.length" class="summary-section mb-3">
                        <div class="summary-section-title d-flex align-items-center justify-content-between">
                            <span>Private documents ({{ documents.length }})</span>
                            <span class="text-muted fw-normal">{{ prettySize(totalDocBytes) }}</span>
                        </div>
                        <div class="d-flex flex-wrap gap-1 mt-1">
                            <span v-for="(d, i) in documents" :key="i" class="summary-chip is-neutral">
                                <Icon icon="ri:attachment-2" />
                                <span>{{ docTypeLabel(d.doc_type) }}</span>
                            </span>
                        </div>
                    </div>

                    <div class="legal-note" :class="willBeActive ? 'is-success' : 'is-warning'">
                        <template v-if="!form.canSignIn">
                            <b>No login seat used.</b> Ready for service commission tracking as soon as you save.
                        </template>
                        <template v-else-if="willBeActive">
                            <b>Active straight away.</b> Signs in at the counter using phone and PIN.
                        </template>
                        <template v-else>
                            <b>Phone invite on save.</b> Set a counter PIN above if they should sign in today.
                        </template>
                    </div>

                    <div v-if="formErrorSummary" class="alert alert-danger font-size-13 mt-3 mb-0 py-2 px-3" role="alert">
                        <div class="d-flex align-items-start gap-2">
                            <Icon icon="ri:error-warning-line" class="flex-shrink-0 mt-1" />
                            <span>{{ formErrorSummary }}</span>
                        </div>
                    </div>

                    <div class="mt-3 pt-3 border-top">
                        <button
                            type="button"
                            class="btn btn-sm summary-action-btn w-100 d-inline-flex align-items-center justify-content-center gap-1"
                            :class="verifyBtnMeta.buttonClass"
                            @click="verifyModalOpen = true"
                        >
                            <Icon :icon="verifyBtnMeta.icon" />
                            <span>{{ verifyBtnMeta.buttonLabel }}</span>
                        </button>
                    </div>

                    <div class="d-flex gap-2 mt-2">
                        <router-link to="/staff" class="btn btn-white summary-action-btn flex-grow-1 d-inline-flex align-items-center justify-content-center">Cancel</router-link>
                        <button type="submit" class="btn btn-primary summary-action-btn flex-grow-1 d-inline-flex align-items-center justify-content-center" :disabled="saving">
                            <span v-if="saving" class="spinner-border spinner-border-sm me-1"></span>
                            {{ form.canSignIn ? 'Add staff member' : 'Add service provider' }}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </form>

    <StaffPlanUpgradeModal
        ref="upgradeModal"
        :seat-usage="seatUsage"
        :pending-name="form.name"
        :can-fallback-to-worker="true"
        @switch-to-worker="switchToWorkerMode"
        @copied="(msg) => showToast('success', 'Upgrade details copied', msg)"
    />

    <PhoneIdVerifyModal
        :visible="verifyModalOpen"
        :person-name="form.name || 'New team member'"
        :person-label="form.canSignIn ? 'staff member' : 'service provider'"
        :phone="form.phone"
        :id-number="form.id_number"
        :verification="phoneIdVerification"
        @close="verifyModalOpen = false"
        @verified="onPhoneIdVerified"
    />

    <ImageToast :status="toastStatus" :title="toastTitle" :message="toastMessage" :image="toastImage"
        :imageHeight="70" @hide="toastStatus = null" />
</template>

<script setup>
// ---------------------------------------------------------------
// Staff.Add — add one person: a staff login (manager/cashier/waiter) or a
// login-less worker, with their role/title and ID number, the services they
// perform (each with the service's commission or a per-person override), and
// private documents (ID copy, KRA PIN, contract, certificate). claude/30.
//
// Save orchestration:
//   login person        -> POST /tenant/staff {…, id_number, job_title}
//     + performs svc     -> POST /tenant/service-workers { user_id, branch_id,
//                           id_number, job_title, services:[{product_id, commission?}] }
//     + documents        -> POST /tenant/staff/{id}/documents (each)
//   login-less worker    -> POST /tenant/service-workers { name, phone, id_number,
//                           job_title, branch_id, services:[…] }
//     + documents        -> POST /tenant/service-workers/{id}/documents (each)
// The service-assignment and document endpoints 404/405 until Antigravity ships
// them; those parts are skipped with a soft note, the person is still created.
// ---------------------------------------------------------------
import { Icon } from '@iconify/vue'
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'

// API
import StaffAPI from '@/api/staff'
import ServiceWorkersAPI from '@/api/serviceWorkers'
import ProductsAPI from '@/api/products'
import BranchesAPI from '@/api/branches'
import { getPhoneIdStatusMeta } from '@/api/identity'

// Components
import RolePicker from '@/components/Data-tools/Role.Picker.vue'
import BranchScopePicker from '@/components/Data-tools/Branch.Scope.Picker.vue'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import ImageToast from '@/components/ImageToast.vue'
import ImageUploader from '@/components/ImageUploader.vue'
import SelectSearchBox from '@/components/SelectSearchBox.vue'
import StaffPlanUpgradeModal from './components/StaffPlanUpgradeModal.vue'
import PhoneIdVerifyModal from '@/components/Identity/PhoneIdVerifyModal.vue'

// Utils
import { ROLE_META, ASSIGNABLE_ROLES, JOB_TITLES, roleLabel, initialsOf, branchNames, planIcon, dataUrlToFile } from './helpers/staffMeta'
import successImage from '@/assets/images/icons/check.png'
import errorImage from '@/assets/images/icons/error.png'

const router = useRouter()
const route = useRoute()

const DOC_TYPES = [
    { value: 'id_card', label: 'ID copy' },
    { value: 'kra_pin', label: 'KRA PIN' },
    { value: 'contract', label: 'Contract' },
    { value: 'certificate', label: 'Certificate' },
    { value: 'other', label: 'Other' },
]
const MAX_DOC_BYTES = 5 * 1024 * 1024
const ALLOWED_DOC_MIME = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf']

// Form
const form = reactive({
    name: '', phone: '', email: '', id_number: '', job_title: '',
    canSignIn: true, role: 'cashier', branch_scope: [], pin: '',
    worker_branch_id: null, performsServices: false,
})
const pinConfirm = ref('')
const showPin = ref(false)
const errors = ref({})
const saving = ref(false)
const scopePicker = ref(null)
const upgradeModal = ref(null)
const seatFull = ref('')   // set when the plan's staff-login limit is reached (422 user_limit_reached)
const seatUsage = ref(null)
const formErrorSummary = ref('')
const phoneIdVerification = ref(null)
const phoneIdVerificationToken = ref('')
const verifyModalOpen = ref(false)
const verifyBtnMeta = computed(() => getPhoneIdStatusMeta(phoneIdVerification.value))

watch(() => [form.phone, form.id_number], () => {
    phoneIdVerification.value = null
    phoneIdVerificationToken.value = ''
})

function onPhoneIdVerified({ verification, verificationToken, phone, idNumber }) {
    if (phone && !form.phone) form.phone = phone
    if (idNumber && !form.id_number) form.id_number = idNumber
    phoneIdVerification.value = verification || null
    phoneIdVerificationToken.value = verificationToken || ''
}

// Branches
const branches = ref([])
const loadingBranches = ref(true)

// Services
const services = ref([])
const loadingServices = ref(false)
const servicesLoaded = ref(false)
// Each assigned service is a row: a chosen service + this person's cut (figure or %). Add as many
// as needed; the search picks the service and prefills its standard amount, which stays editable.
const serviceRows = ref([])   // [{ _key, product_id, type, value, basis, valueError }]
let svcRowSeq = 0

// Documents & profile photo
const documents = ref([])
const docDragging = ref(false)
let docSeq = 0
const profilePhotoPreview = ref('')
const profilePhotoFile = ref(null)

// Toast
const toastStatus = ref(null)
const toastTitle = ref('')
const toastMessage = ref('')
const toastImage = ref(null)

// ---- Derived ----
const seatPercent = computed(() => {
    const s = seatUsage.value
    if (!s || s.unlimited || !s.limit) return 0
    return Math.min(100, Math.round((s.used / s.limit) * 100))
})

const seatCardPill = computed(() => {
    const s = seatUsage.value
    if (!s) return 'Uses a plan seat'
    if (s.unlimited || s.limit == null) return 'Unlimited logins'
    if (s.at_limit) return `${s.used}/${s.limit} seats full`
    return `${s.used}/${s.limit} seats used`
})

const seatBadgeLabel = computed(() => {
    const s = seatUsage.value
    if (!s) return ''
    const planName = s.plan?.name || ''
    if (s.unlimited || s.limit == null) return planName ? `${planName} plan · Unlimited logins` : 'Unlimited logins'
    if (s.at_limit) return `${planName || 'Plan'}: ${s.used}/${s.limit} login seats full`
    return `${planName || 'Plan'}: ${s.remaining} login ${s.remaining === 1 ? 'seat' : 'seats'} left`
})

const seatBadgeTone = computed(() => {
    const s = seatUsage.value
    if (!s || s.unlimited) return 'is-ok'
    if (s.at_limit) return 'is-full'
    if (s.remaining <= 1) return 'is-warn'
    return 'is-ok'
})

const willBeActive = computed(() => form.canSignIn && /^\d{4,6}$/.test(form.pin))
const selectedCount = computed(() => serviceRows.value.filter((r) => r.product_id).length)
const cutCount = computed(() => serviceRows.value.filter((r) => r.product_id && r.value !== '').length)

const summaryBranchText = computed(() => {
    if (form.canSignIn) return branchNames(form.branch_scope, branches.value)
    if (!form.worker_branch_id) return 'Any / not set'
    return branches.value.find((b) => b.id === form.worker_branch_id)?.name || 'Selected branch'
})

const totalDocBytes = computed(() => documents.value.reduce((sum, d) => sum + (d.file?.size || 0), 0))

function docTypeLabel(type) {
    return DOC_TYPES.find((t) => t.value === type)?.label || 'Document'
}

const selectedServiceDetails = computed(() => {
    return serviceRows.value
        .filter((r) => r.product_id)
        .map((r) => {
            const svc = services.value.find((s) => s.id === r.product_id)
            const price = r.price ?? (svc?.selling_price != null ? Number(svc.selling_price) : null)
            let cutText = 'Service standard'
            let isCustom = false
            if (r.value !== '' && r.value != null && !Number.isNaN(Number(r.value))) {
                isCustom = true
                const val = Number(r.value)
                if (r.type === 'percent') {
                    const est = price != null ? ` · ~KSh ${Math.round((price * val) / 100).toLocaleString('en-KE')}` : ''
                    cutText = `${val}%${est}`
                } else {
                    cutText = `KSh ${val.toLocaleString('en-KE')}`
                }
            }
            return {
                key: r._key,
                name: svc?.name || 'Service',
                price,
                cutText,
                isCustom,
            }
        })
})

const readinessBadge = computed(() => {
    const hasName = !!form.name?.trim()
    const hasPhone = /^\+?[\d\s-]{9,20}$/.test(form.phone || '')
    if (form.canSignIn && seatUsage.value?.at_limit) {
        return { label: 'Seat limit reached', icon: 'ri:vip-crown-2-line', tone: 'is-warn' }
    }
    if (!hasName && !hasPhone) {
        return { label: 'Name & phone needed', icon: 'ri:edit-line', tone: 'is-pending' }
    }
    if (!hasName) {
        return { label: 'Name needed', icon: 'ri:edit-line', tone: 'is-pending' }
    }
    if (!hasPhone) {
        return { label: 'Phone needed', icon: 'ri:edit-line', tone: 'is-pending' }
    }
    if (form.performsServices && selectedCount.value === 0) {
        return { label: 'Pick 1+ service', icon: 'ri:scissors-line', tone: 'is-pending' }
    }
    return { label: 'Ready to save', icon: 'ri:check-line', tone: 'is-ready' }
})
// Services still free to pick in a row (not already chosen in another row) → the search's options
function serviceOptions(currentId) {
    const taken = new Set(serviceRows.value.map((r) => r.product_id).filter((id) => id && id !== currentId))
    return services.value.filter((s) => !taken.has(s.id)).map((s) => ({ label: s.name, value: s.id }))
}

// A service's default commission, read from whatever the row carries
function rawCommission(svc) {
    return svc.commission || svc.service_commission || svc.commission_rule || null
}
function defaultCommissionLabel(svc) {
    const c = rawCommission(svc)
    if (!c || c.value == null) return ''
    const isPct = ['percent', 'percentage'].includes(c.type)
    const main = isPct ? `${Number(c.value)}%` : `KSh ${Number(c.value).toLocaleString('en-KE')}`
    return c.basis === 'incl_vat' ? `${main} (incl. VAT)` : main
}

// ---- Services loading (lazy, first time the toggle is turned on) ----
async function ensureServices() {
    if (servicesLoaded.value || loadingServices.value) return
    loadingServices.value = true
    try {
        const { data } = await ProductsAPI.list({ type: 'service', per_page: 100, is_active: 1 })
        const rows = data.data || data || []
        services.value = rows.filter((r) => r.type === 'service' || r.product_type === 'service')
        servicesLoaded.value = true
    } catch (error) {
        console.error('Error loading services:', error)
        services.value = []
    } finally {
        loadingServices.value = false
    }
}

function addServiceRow() {
    serviceRows.value.push({ _key: ++svcRowSeq, product_id: null, price: null, type: 'fixed_kes', value: '', basis: 'excl_vat', valueError: false })
}
function removeServiceRow(i) { serviceRows.value.splice(i, 1) }
// Picking a service shows its price and prefills this person's cut from the service's standard
// (editable). Price is on the list row; the standard commission only on the detail, so fetch it.
async function onServicePicked(i, productId) {
    const r = serviceRows.value[i]
    if (!r) return
    r.product_id = productId
    r.valueError = false
    if (!productId) { r.price = null; return }
    const listSvc = services.value.find((s) => s.id === productId)
    r.price = listSvc?.selling_price != null ? Number(listSvc.selling_price) : null
    try {
        const { data } = await ProductsAPI.get(productId)
        const d = data.data || {}
        if (d.selling_price != null) r.price = Number(d.selling_price)
        const c = d.commission
        if (c && c.value != null) {
            r.type = c.type === 'percent' || c.type === 'percentage' ? 'percent' : 'fixed_kes'
            r.value = String(c.value)
            // detail uses before_tax/after_tax; the worker-service row uses excl_vat/incl_vat
            r.basis = (c.basis === 'incl_vat' || c.basis === 'after_tax') ? 'incl_vat' : 'excl_vat'
        }
    } catch (e) { /* keep the list price; leave the cut empty to type */ }
}

// ---- Documents ----
function prettySize(bytes) {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
function guessDocType(name = '') {
    const n = name.toLowerCase()
    if (/(^|\b)(id|national)/.test(n)) return 'id_card'
    if (/kra|pin/.test(n)) return 'kra_pin'
    if (/contract|agreement/.test(n)) return 'contract'
    if (/cert/.test(n)) return 'certificate'
    return 'other'
}
function addDocFiles(fileList) {
    const files = Array.from(fileList || [])
    let rejected = ''
    for (const file of files) {
        if (!ALLOWED_DOC_MIME.includes(file.type)) { rejected = `${file.name} isn't a PNG, JPG, WebP or PDF.`; continue }
        if (file.size > MAX_DOC_BYTES) { rejected = `${file.name} is over 5 MB.`; continue }
        const thumbUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : ''
        documents.value.push({ _key: ++docSeq, file, doc_type: guessDocType(file.name), label: '', thumbUrl })
    }
    errors.value = { ...errors.value, documents: rejected || undefined }
}
function onDocsPicked(e) {
    addDocFiles(e.target.files)
    e.target.value = ''
}
function onDocsDropped(e) {
    docDragging.value = false
    addDocFiles(e.dataTransfer?.files)
}
function onDocReplaced(i, e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!ALLOWED_DOC_MIME.includes(file.type)) {
        errors.value = { ...errors.value, documents: `${file.name} isn't a PNG, JPG, WebP or PDF.` }
        return
    }
    if (file.size > MAX_DOC_BYTES) {
        errors.value = { ...errors.value, documents: `${file.name} is over 5 MB.` }
        return
    }
    const row = documents.value[i]
    if (!row) return
    if (row.thumbUrl) URL.revokeObjectURL(row.thumbUrl)
    row.file = file
    row.thumbUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : ''
    errors.value = { ...errors.value, documents: undefined }
}
function removeDoc(i) {
    const item = documents.value[i]
    if (item?.thumbUrl) URL.revokeObjectURL(item.thumbUrl)
    documents.value.splice(i, 1)
}
function clearAllDocs() {
    for (const d of documents.value) {
        if (d.thumbUrl) URL.revokeObjectURL(d.thumbUrl)
    }
    documents.value = []
    errors.value = { ...errors.value, documents: undefined }
}

// ---- Validation ----
function validate() {
    const e = {}
    if (!form.name) e.name = 'Enter their name.'
    if (!/^\+?[\d\s-]{9,20}$/.test(form.phone)) e.phone = 'Enter a phone number like 0712 345 678.'
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'That email doesn\'t look right.'
    if (form.id_number && form.id_number.length > 40) e.id_number = 'That ID number is too long.'

    if (form.canSignIn) {
        if (!form.role) e.role = 'Choose a sign-in role.'
        if (scopePicker.value && !scopePicker.value.isValid()) e.branch_scope = 'Tick at least one branch, or choose All branches.'
        if (form.pin && !/^\d{4,6}$/.test(form.pin)) e.pin = 'A PIN is 4 to 6 digits.'
        if (form.pin && pinConfirm.value !== form.pin) e.pinConfirm = 'The two PINs don\'t match.'
    }

    if (form.performsServices) {
        const chosen = serviceRows.value.filter((r) => r.product_id)
        if (!chosen.length) e.services = 'Add at least one service, or turn this off.'
        const ids = chosen.map((r) => r.product_id)
        if (new Set(ids).size !== ids.length) e.services = 'A service is listed twice — remove the duplicate.'
        for (const r of serviceRows.value) {
            if (!r.product_id || r.value === '') { r.valueError = false; continue }   // blank = service standard
            const v = Number(r.value)
            r.valueError = !(v >= 0 && (r.type !== 'percent' || v <= 100))
            if (r.valueError) e.services = 'Check the cuts — an amount is 0 or more, a percent 0 to 100.'
        }
    }
    errors.value = e
    const list = Object.values(e).filter(Boolean)
    formErrorSummary.value = list[0] || ''
    if (list.length) scrollToFirstError()
    return !list.length
}

async function scrollToFirstError() {
    await nextTick()
    const target = document.querySelector('form .is-invalid, form .text-danger')
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function showToast(status, title, message) {
    toastStatus.value = status
    toastTitle.value = title
    toastMessage.value = message
    toastImage.value = status === 'success' ? successImage : errorImage
}

function openUpgradeModal() {
    upgradeModal.value?.open()
}

function switchToWorkerMode() {
    form.canSignIn = false
    seatFull.value = ''
    formErrorSummary.value = ''
    errors.value = {}
}

// services[] payload for the service-worker call
function servicesPayload() {
    return serviceRows.value.filter((r) => r.product_id).map((r) => {
        const row = { product_id: r.product_id }
        // A set cut (flat KSh or a percentage) is this person's commission for this service; blank = service standard
        if (r.value !== '') row.commission = { type: r.type, value: Number(r.value), basis: r.basis }
        return row
    })
}

const isMissing = (e) => [404, 405].includes(e?.response?.status)

// Upload each document; a missing endpoint is noted, not fatal
async function uploadDocuments(sender, soft) {
    for (const d of documents.value) {
        if (!d.file) continue
        try {
            await sender({ file: d.file, doc_type: d.doc_type, label: d.label })
        } catch (err) {
            if (isMissing(err)) { soft.push('documents'); break }
            console.error('Document upload failed:', err)
        }
    }
}

function onProfilePhotoSelected(dataUrl) {
    if (!dataUrl) return
    const file = dataUrlToFile(dataUrl, `staff-${Date.now()}`)
    if (file.size > 2 * 1024 * 1024) {
        showToast('error', 'Photo too large', 'Profile picture must be 2 MB or smaller.')
        return
    }
    profilePhotoPreview.value = dataUrl
    profilePhotoFile.value = file
}
function onCropperToast({ toastType, toastMessage }) {
    if (toastType === 'success') showToast('success', 'Photo cropped', toastMessage || 'Profile picture ready to save.')
}
function clearProfilePhoto() {
    profilePhotoPreview.value = ''
    profilePhotoFile.value = null
}

// ---- Save ----
async function save() {
    formErrorSummary.value = ''
    if (!validate()) return
    saving.value = true
    seatFull.value = ''
    const soft = []   // parts that couldn't be saved yet (or didn't need to block a created login)

    try {
        let destination = '/staff'
        let addedMode = 'staff'

        if (form.canSignIn) {
            // 1) the login
            const body = { name: form.name, phone: form.phone, role: form.role }
            if (form.email) body.email = form.email
            if (form.branch_scope.length) body.branch_scope = form.branch_scope
            if (form.pin) body.pin = form.pin
            if (form.id_number) body.id_number = form.id_number
            if (form.job_title) body.job_title = form.job_title
            if (phoneIdVerificationToken.value) body.phone_id_verification_token = phoneIdVerificationToken.value
            const { data } = await StaffAPI.create(body)
            const createdStaffId = data.data.encrypted_id || data.data.id
            const createdUserId = data.data.user_id
            destination = `/staff/${createdStaffId}`

            // 2) optional profile photo
            let createdWorkerId = null
            if (profilePhotoFile.value) {
                try {
                    await StaffAPI.uploadPhoto(createdStaffId, profilePhotoFile.value)
                } catch (err) {
                    console.error('Staff profile photo upload failed:', err)
                    soft.push('profile photo')
                }
            }

            // 3) the provider record, only if they perform services
            if (form.performsServices) {
                try {
                    const wb = {
                        user_id: createdUserId, name: form.name, phone: form.phone,
                        branch_id: form.branch_scope[0] || null,
                        services: servicesPayload(),
                    }
                    if (form.id_number) wb.id_number = form.id_number
                    if (form.job_title) wb.job_title = form.job_title
                    if (phoneIdVerificationToken.value) wb.phone_id_verification_token = phoneIdVerificationToken.value
                    const { data: wRes } = await ServiceWorkersAPI.create(wb)
                    createdWorkerId = wRes.data?.id || null
                    if (createdWorkerId && profilePhotoFile.value) {
                        await ServiceWorkersAPI.uploadPhoto(createdWorkerId, profilePhotoFile.value).catch(() => {})
                    }
                } catch (err) {
                    // Login is already saved; never trap the owner on /staff/add to double-submit
                    console.error('Service assignment warning after staff creation:', err)
                    soft.push('service assignments')
                }
            }

            // 4) documents onto the staff person
            if (documents.value.length) {
                await uploadDocuments((doc) => ServiceWorkersAPI.uploadStaffDocument(createdStaffId, doc), soft)
            }
        } else {
            // login-less worker
            addedMode = 'workers'
            const wb = {
                name: form.name, phone: form.phone,
                branch_id: form.worker_branch_id || null,
                services: form.performsServices ? servicesPayload() : [],
            }
            if (form.id_number) wb.id_number = form.id_number
            if (form.job_title) wb.job_title = form.job_title
            if (phoneIdVerificationToken.value) wb.phone_id_verification_token = phoneIdVerificationToken.value
            const { data } = await ServiceWorkersAPI.create(wb)
            const workerId = data.data?.id

            if (profilePhotoFile.value && workerId) {
                try {
                    await ServiceWorkersAPI.uploadPhoto(workerId, profilePhotoFile.value)
                } catch (err) {
                    console.error('Worker profile photo upload failed:', err)
                    soft.push('profile photo')
                }
            }

            if (documents.value.length && workerId) {
                await uploadDocuments((doc) => ServiceWorkersAPI.uploadWorkerDocument(workerId, doc), soft)
            }
            destination = '/staff'
        }

        const q = { added: '1', person: form.name }
        if (addedMode === 'workers') q.tab = 'workers'
        if (soft.length) q.pending = soft.join(',')
        router.push({ path: destination, query: q })
    } catch (error) {
        console.error('Error adding person:', error)
        const data = error.response?.data
        if (data?.code === 'user_limit_reached') {
            // Refresh seat_usage from the server response, show the inline banner, and open the upgrade modal
            if (data.seat_usage) seatUsage.value = data.seat_usage
            const { used, limit } = data.usage || {}
            seatFull.value = data.message || (limit != null
                ? `You've reached your plan's limit of ${limit} staff logins${used != null ? ` (${used} of ${limit} used)` : ''}.`
                : 'You\'ve reached your plan\'s staff-login limit.')
            document.getElementById('accessTypeSection')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
            openUpgradeModal()
        } else if (error.response?.status === 422) {
            const e = {}
            for (const [k, v] of Object.entries(data?.errors || {})) e[k.split('.')[0]] = v[0]
            errors.value = e
            const firstMsg = Object.values(e)[0] || data?.message || 'Please check the highlighted fields.'
            formErrorSummary.value = firstMsg
            showToast('error', 'Could not save', firstMsg)
            scrollToFirstError()
        } else {
            const msg = error.response?.data?.message || 'Please try again.'
            formErrorSummary.value = msg
            showToast('error', 'Could not add this person', msg)
        }
        saving.value = false
    }
}

// ---- Load ----
async function loadInitial() {
    try {
        const [branchRes, staffRes] = await Promise.all([
            BranchesAPI.list(),
            StaffAPI.list({ per_page: 1 }).catch(() => null),
        ])
        branches.value = branchRes.data?.data || []
        if (staffRes?.data?.meta?.seat_usage) {
            seatUsage.value = staffRes.data.meta.seat_usage
        }
    } catch (error) {
        console.error('Error fetching branches:', error)
    } finally {
        loadingBranches.value = false
    }
}

// Load services the first time the toggle flips on, and start with one empty row to fill
watch(() => form.performsServices, async (on) => {
    if (!on) return
    await ensureServices()
    if (!serviceRows.value.length) addServiceRow()
})
// Switching to a worker clears the "plan full on logins" warning
watch(() => form.canSignIn, (on) => { if (!on) seatFull.value = '' })

// Sticky summary needs overflow: visible above it; Skote's .main-content clips with
// overflow: hidden, which kills position: sticky. Lift it while mounted, restore on leave.
let mainContentEl = null
let prevMainOverflow = ''
let prevMainOverflowX = ''
function liftStickyClip(on) {
    if (!mainContentEl) mainContentEl = document.querySelector('.main-content')
    if (!mainContentEl) return
    if (on) {
        prevMainOverflow = mainContentEl.style.overflow
        prevMainOverflowX = mainContentEl.style.overflowX
        mainContentEl.style.overflow = 'visible'
        mainContentEl.style.overflowX = 'clip'
    } else {
        mainContentEl.style.overflow = prevMainOverflow
        mainContentEl.style.overflowX = prevMainOverflowX
    }
}

onMounted(() => {
    liftStickyClip(true)
    if (route.query.mode === 'worker') form.canSignIn = false
    loadInitial()
})
onBeforeUnmount(() => {
    liftStickyClip(false)
    for (const d of documents.value) {
        if (d.thumbUrl) URL.revokeObjectURL(d.thumbUrl)
    }
})
</script>

<style scoped>
/* Switch sized as the design board (Kelvin, 28 Nov 2026): 44 x 24 track, 18px white knob,
   blue #2164F3 on / grey #CED4DA off. Scoped styles, so the shared .design-switch lives here too. */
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
/* Flat UI without drop shadows across Staff Add */
.staff-add-form .card,
.staff-add-form :deep(.card),
.staff-add-form :deep(.dropdown-menu),
.staff-add-form :deep(.vs__dropdown-menu),
.staff-add-form .legal-note {
    box-shadow: none !important;
}
.staff-add-form .card {
    border: 1px solid #e2e8f0;
}
.staff-add-form .btn,
.staff-add-form .form-control,
.staff-add-form .form-select {
    box-shadow: none !important;
}

.design-switch .form-check-input:focus { border: 1px solid #2164f3; box-shadow: none; }
.design-switch .form-check-input:disabled { cursor: not-allowed; opacity: 0.5; }

.svc-list { display: flex; flex-direction: column; gap: 0; border: 1px solid var(--bs-border-color); border-radius: 6px; overflow: hidden; }
.svc-row { display: flex; flex-direction: column; gap: .6rem; padding: .7rem .9rem; border-bottom: 1px solid var(--bs-border-color); transition: background .12s ease; }
.svc-cut { border-top: 1px dashed var(--bs-border-color); padding-top: .6rem; }
.svc-table th { font-size: 11.5px; text-transform: uppercase; color: #74788d; font-weight: 600; }
.svc-table td, .svc-table th { vertical-align: middle; padding: .4rem .45rem; }
.svc-table td:first-child { min-width: 180px; }
/* Keep every control on a row the same height (Kelvin: same-size inputs when on one row) */
.svc-table .form-control, .svc-table .form-select, .svc-table .btn-group .btn { height: 38px; }
.svc-table :deep(.vs__dropdown-toggle) { min-height: 38px; box-shadow: none !important; }
.svc-list .svc-row:last-child { border-bottom: 0; }
.svc-row.is-on { background: rgba(33, 100, 243, 0.04); }
.svc-row .form-check { padding-left: 1.9rem; }

.svc-override { border: 1px solid var(--bs-border-color); border-left: 3px solid #2164F3; border-radius: 6px; padding: .8rem .9rem; background: rgba(33, 100, 243, 0.03); }

.comm-track-tag,
.doc-privacy-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
    background: #f8fafc;
    color: #475569;
    border: 1px solid #cbd5e1;
}

.doc-dropzone {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 0.55rem;
    padding: 1.25rem 1rem;
    border: 1.5px dashed #cbd5e1;
    border-radius: 10px;
    background: #f8fafc;
    cursor: pointer;
    box-shadow: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;
}
.doc-dropzone:hover,
.doc-dropzone.is-dragging {
    border-color: #2164f3;
    background: #eff6ff;
}
.doc-drop-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    background: #eff6ff;
    color: #2164f3;
    flex-shrink: 0;
}

.doc-list { display: flex; flex-direction: column; gap: .65rem; }
.doc-row {
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    background: #fff;
    overflow: visible;
    box-shadow: none;
}
.doc-row-main {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: .75rem;
    padding: .75rem .9rem;
}
.doc-row-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: .75rem;
    padding: .4rem .9rem;
    background: #f8fafc;
    border-top: 1px solid #f1f5f9;
    border-radius: 0 0 7px 7px;
    font-size: 12px;
    color: #64748b;
}
.doc-field {
    height: 38px;
    font-size: 13px;
    line-height: 1.4;
}
.doc-type-btn {
    width: 100%;
    padding-top: 0;
    padding-bottom: 0;
}
.doc-action-btn {
    height: 38px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12.5px;
}
.doc-thumb {
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 7px;
    overflow: hidden;
    font-size: 18px;
    border: 1px solid #e2e8f0;
}
.doc-thumb.is-pdf { background: #fef2f2; color: #dc2626; }
.doc-thumb.is-img { background: #eff6ff; color: #2563eb; }
.doc-bottom-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 0.75rem;
    padding: 0.85rem 1rem;
    border: 1.5px dashed #cbd5e1;
    border-radius: 8px;
    background: #f8fafc;
    transition: border-color 0.15s ease, background-color 0.15s ease;
}
.doc-bottom-bar.is-dragging {
    border-color: #2164f3;
    background: #eff6ff;
}

/* Pinned right-hand summary panel on desktop */
@media (min-width: 1200px) {
    .staff-add-summary {
        position: sticky;
        top: 86px;
        max-height: calc(100dvh - 106px);
        overflow-y: auto;
        overscroll-behavior: contain;
    }
}
@media (max-width: 1199.98px) {
    .staff-add-summary { position: static; }
}

.summary-ready-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
    transition: background-color 150ms cubic-bezier(0.23, 1, 0.32, 1),
        border-color 150ms cubic-bezier(0.23, 1, 0.32, 1),
        color 150ms cubic-bezier(0.23, 1, 0.32, 1);
}

.summary-action-btn {
    touch-action: manipulation;
    transition: transform 120ms cubic-bezier(0.23, 1, 0.32, 1), opacity 150ms ease;
}

.summary-action-btn:active:not(:disabled) {
    transform: scale(0.97);
}

@media (pointer: coarse) {
    .summary-action-btn {
        min-height: 44px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .summary-ready-tag,
    .summary-action-btn {
        transition-property: opacity;
        transform: none !important;
    }
}
.summary-ready-tag.is-ready { background: #ecfdf5; color: #047857; border: 1px solid #6ee7b7; }
.summary-ready-tag.is-warn { background: #fef3c7; color: #92400e; border: 1px solid #f59e0b; }
.summary-ready-tag.is-pending { background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; }

.summary-identity-box {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 0.7rem 0.85rem;
}

.summary-section {
    border-top: 1px solid #f1f5f9;
    padding-top: 0.65rem;
}
.summary-section-title {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: #64748b;
    margin-bottom: 0.45rem;
}

.summary-kv {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    font-size: 12.5px;
}
.summary-kv > div {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;
}
.summary-kv dt {
    color: #64748b;
    font-weight: 500;
    margin: 0;
    flex-shrink: 0;
}
.summary-kv dd {
    color: #1e293b;
    font-weight: 500;
    margin: 0;
    text-align: right;
    min-width: 0;
    word-break: break-word;
}

.summary-svc-list {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
}
.summary-svc-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.4rem 0.55rem;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 6px;
}

.summary-chip {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 1px 7px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
}
.summary-chip.is-blue { background: #eff6ff; color: #1d4ed8; border: 1px solid #93c5fd; }
.summary-chip.is-green { background: #ecfdf5; color: #047857; border: 1px solid #6ee7b7; }
.summary-chip.is-neutral { background: #f8fafc; color: #334155; border: 1px solid #cbd5e1; }

.access-choice-card {
    background: #fff;
    border: 1.5px solid var(--bs-border-color, #dee2e6);
    border-radius: 10px;
    padding: 0.9rem 1rem;
    height: 100%;
    cursor: pointer;
    box-shadow: none;
    transition: border-color 0.15s ease, background-color 0.15s ease;
}
.access-choice-card:hover {
    border-color: #93c5fd;
    background: #f8fbff;
}
.access-choice-card.is-active {
    border: 2px solid #2164f3;
    background: rgba(33, 100, 243, 0.04);
}
.access-choice-card.is-full.is-active {
    border: 2px solid #f59e0b;
    background: #fffbeb;
}

.access-pill,
.seat-status-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
    line-height: 1.4;
    white-space: nowrap;
}
.access-pill.is-blue,
.seat-status-tag.is-ok {
    background: #eff6ff;
    color: #1d4ed8;
    border: 1px solid #93c5fd;
}
.access-pill.is-green {
    background: #ecfdf5;
    color: #047857;
    border: 1px solid #6ee7b7;
}
.access-pill.is-warn,
.seat-status-tag.is-warn,
.seat-status-tag.is-full {
    background: #fef3c7;
    color: #92400e;
    border: 1px solid #f59e0b;
}

.seat-meter-box {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 0.75rem 0.9rem;
}
.plan-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    background: rgba(33, 100, 243, 0.12);
    color: #2164f3;
    flex-shrink: 0;
}

.profile-pic-cont {
    width: 112px;
    height: 112px;
}
.profile-pic-img,
.profile-pic-placeholder {
    width: 112px;
    height: 112px;
    border: 2px solid #e2e8f0;
    font-size: 28px;
}
.profile-pic-cont .profile-pic-btn {
    width: 36px;
    height: 36px;
    position: absolute;
    bottom: 2px;
    right: 2px;
    border: 3px solid #fff;
    font-size: 16px;
    padding: 0;
}
</style>
