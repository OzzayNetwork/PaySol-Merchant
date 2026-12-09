<template>
    <div
        id="quotationDetailsModal"
        ref="modalEl"
        class="modal fade"
        tabindex="-1"
        aria-hidden="true"
    >
        <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div class="modal-content">
                <div class="modal-header align-items-start">
                    <div class="min-w-0">
                        <h5 class="modal-title font-monospace fw-bold mb-1">
                            {{ q?.quotation_number || 'Quotation' }}
                        </h5>
                        <span
                            v-if="q"
                            class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                            :style="{ backgroundColor: `color-mix(in srgb, ${sm.tone} 14%, #fff)`, color: sm.tone }"
                        >
                            <Icon :icon="sm.icon" />{{ sm.label }}
                        </span>
                    </div>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>

                <!-- Tabs (9 Dec 2026): Details · History · Customer, the receipt pop-up's underline tabs -->
                <div v-if="q && !loading" class="px-3 border-bottom bg-white">
                    <div v-tab-ink class="d-flex align-items-center gap-1">
                        <button type="button" class="qd-tab" :class="{ 'is-active': tab === 'details' }" @click="tab = 'details'">
                            <Icon icon="ri:file-list-3-line" class="font-size-14" />
                            <span>Details</span>
                            <span class="badge rounded-pill font-size-10 ms-1" :class="tab === 'details' ? 'bg-primary-subtle text-primary' : 'bg-light text-muted'">
                                {{ (q.items || []).length }}
                            </span>
                        </button>
                        <button type="button" class="qd-tab" :class="{ 'is-active': tab === 'history' }" @click="tab = 'history'">
                            <Icon icon="ri:history-line" class="font-size-14" />
                            <span>History</span>
                            <span v-if="historyEvents.length" class="badge rounded-pill font-size-10 ms-1" :class="tab === 'history' ? 'bg-primary-subtle text-primary' : 'bg-light text-muted'">
                                {{ historyEvents.length }}
                            </span>
                        </button>
                        <button v-if="q.customer_id" type="button" class="qd-tab" :class="{ 'is-active': tab === 'customer' }" @click="openCustomerTab">
                            <Icon icon="ri:user-3-line" class="font-size-14" />
                            <span>Customer</span>
                        </button>
                    </div>
                </div>

                <div class="modal-body">
                    <div v-if="loading" class="py-4">
                        <SkeletonLoader type="text" :lines="6" height="14px" />
                    </div>

                    <div v-else-if="error" class="text-center py-4">
                        <Icon icon="ri:error-warning-line" class="text-danger fs-1 mb-2" />
                        <p class="text-muted mb-3">{{ error }}</p>
                        <button type="button" class="btn btn-white btn-sm" @click="reload">Try again</button>
                    </div>

                    <template v-else-if="q && tab === 'details'">
                        <!-- Parties & dates -->
                        <div class="row g-3 mb-3">
                            <div class="col-sm-6">
                                <p class="text-muted font-size-11 text-uppercase fw-bold mb-1">For</p>
                                <div class="fw-semibold text-dark">{{ q.customer_name || 'Walk-in' }}</div>
                                <div v-if="q.customer_phone" class="text-muted font-size-12">{{ q.customer_phone }}</div>
                            </div>
                            <div class="col-sm-6 text-sm-end">
                                <div class="font-size-13">
                                    <span class="text-muted">Issued:</span>
                                    <span class="fw-semibold text-dark ms-1">{{ q.issue_date ? formatDate(q.issue_date) : '—' }}</span>
                                </div>
                                <div class="font-size-13">
                                    <span class="text-muted">Valid until:</span>
                                    <span class="fw-semibold ms-1" :class="String(q.effective_status) === 'expired' ? 'text-danger' : 'text-dark'">
                                        {{ q.valid_until ? formatDate(q.valid_until) : '—' }}
                                    </span>
                                </div>
                                <div v-if="q.branch_name" class="font-size-12 text-muted mt-1">{{ q.branch_name }}</div>
                            </div>
                        </div>

                        <!-- Lines + totals: the shared standard (components/Documents/LineItemsTable.vue) -->
                        <LineItemsTable :items="q.items || []" :totals="q" />

                        <!-- Formatted notes/terms: sanitised to bold/italic/underline/lists only -->
                        <div v-if="q.notes" class="mt-3">
                            <p class="text-muted font-size-11 text-uppercase fw-bold mb-1">Notes</p>
                            <div class="rt-view" v-html="safeNotes"></div>
                        </div>
                        <div v-if="q.terms" class="mt-3">
                            <p class="text-muted font-size-11 text-uppercase fw-bold mb-1">Terms</p>
                            <div class="rt-view text-muted" v-html="safeTerms"></div>
                        </div>
                        <div v-if="q.converted_order_number" class="alert alert-soft-success mt-3 mb-0 font-size-13">
                            <Icon icon="ri:checkbox-circle-line" class="me-1" />
                            Converted to sale <strong>{{ q.converted_order_number }}</strong>.
                        </div>
                    </template>

                    <!-- History: every step of this quotation, newest first (built by the server from the log) -->
                    <template v-else-if="q && tab === 'history'">
                        <div v-if="historyEvents.length" class="d-flex flex-column">
                            <div v-for="(ev, idx) in historyEvents" :key="idx" class="d-flex gap-3">
                                <div class="d-flex flex-column align-items-center flex-shrink-0" style="width: 30px">
                                    <span class="qd-hist-dot" :style="{ backgroundColor: ev.meta.tint, color: ev.meta.color }">
                                        <Icon :icon="ev.meta.icon" class="font-size-14" />
                                    </span>
                                    <span v-if="idx < historyEvents.length - 1" class="qd-hist-line"></span>
                                </div>
                                <div class="flex-grow-1 min-w-0 pb-3">
                                    <div class="d-flex justify-content-between gap-2">
                                        <span class="fw-semibold text-dark font-size-13">{{ ev.what }}</span>
                                        <span class="font-size-11 text-muted text-nowrap">{{ formatEventTime(ev.at) }}</span>
                                    </div>
                                    <div v-if="ev.who" class="font-size-12 text-muted">{{ ev.who }}</div>
                                    <div v-if="ev.note" class="mt-1 bg-light rounded-2 px-2 py-1 font-size-12 text-dark d-inline-block">{{ ev.note }}</div>
                                </div>
                            </div>
                        </div>
                        <div v-else class="text-center text-muted font-size-12 py-4">
                            <Icon icon="ri:history-line" class="fs-3 d-block mx-auto mb-2 opacity-50" />
                            No history recorded for this quotation yet.
                        </div>
                    </template>

                    <!-- Customer (simplified 9 Dec 2026, canvas "Quotations: Customer tab"): centred profile with a
                         progress ring to the next tier, three figures, the tier's gradient loyalty card, contact at the bottom -->
                    <template v-else-if="q && tab === 'customer'">
                        <div v-if="cust.loading" class="py-2 d-flex flex-column align-items-center gap-3">
                            <SkeletonLoader type="circle" width="104px" height="104px" />
                            <div class="w-50"><SkeletonLoader type="text" :lines="2" height="14px" /></div>
                            <SkeletonLoader width="100%" height="64px" custom-radius="10px" />
                            <SkeletonLoader width="100%" height="200px" custom-radius="22px" />
                            <SkeletonLoader type="text" :lines="4" height="14px" class="w-100" />
                        </div>
                        <div v-else-if="cust.error" class="text-center text-muted py-4 font-size-13">
                            <Icon icon="ri:user-unfollow-line" class="fs-3 d-block mx-auto mb-2 opacity-50" />
                            {{ cust.error }}
                        </div>
                        <div v-else-if="cust.data" class="qd-cx">
                            <!-- 1. Who: initials inside a ring that fills toward the next tier -->
                            <div class="text-center">
                                <div class="qd-ring" :title="ringTitle">
                                    <svg class="qd-ring-svg" viewBox="0 0 104 104" aria-hidden="true">
                                        <defs>
                                            <linearGradient :id="ringGradId" x1="0" y1="0" x2="1" y2="1">
                                                <stop offset="0" :stop-color="tierLook.ring[0]" />
                                                <stop offset="1" :stop-color="tierLook.ring[1]" />
                                            </linearGradient>
                                        </defs>
                                        <circle cx="52" cy="52" :r="RING_R" fill="none" stroke="#eef2f7" stroke-width="6" />
                                        <circle
                                            cx="52"
                                            cy="52"
                                            :r="RING_R"
                                            fill="none"
                                            :stroke="`url(#${ringGradId})`"
                                            stroke-width="6"
                                            stroke-linecap="round"
                                            :stroke-dasharray="`${ringDash} ${RING_C}`"
                                        />
                                    </svg>
                                    <div class="qd-ring-face">{{ initialsOf(cust.data.name) }}</div>
                                    <span class="qd-ring-badge" :class="`qd-lc-${loyalty.tier.key}`" :title="`${loyalty.tier.label} member`">
                                        <TierEmblem :tier="loyalty.tier.key" :size="16" />
                                    </span>
                                </div>
                                <div class="fw-bold text-dark font-size-18 mt-2 text-truncate">{{ cust.data.name }}</div>
                                <div class="text-muted font-size-12 mt-1">{{ whoLine }}</div>
                                <div class="text-muted font-size-11 mt-1">
                                    <template v-if="loyalty.isMax">Top tier reached</template>
                                    <template v-else><b class="text-dark">{{ loyalty.pct }}%</b> of the way to {{ loyalty.next.label }}</template>
                                </div>
                                <div class="d-flex justify-content-center flex-wrap gap-2 mt-2">
                                    <span
                                        class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1"
                                        :style="{ backgroundColor: `color-mix(in srgb, ${risk.tone} 14%, #fff)`, color: risk.tone }"
                                    >
                                        <Icon :icon="risk.icon" />{{ risk.label }}
                                    </span>
                                    <!-- Visit streak (from the server, worked out from paid sales) -->
                                    <span
                                        v-if="streak && streak.current > 0"
                                        class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1 qd-streak"
                                        :class="{ 'is-risk': streak.at_risk }"
                                        :title="streakTitle"
                                    >
                                        <Icon icon="ri:fire-fill" />{{ streakLabel }}
                                    </span>
                                    <span
                                        v-else-if="streak && streak.slipping"
                                        class="badge font-size-11 fw-semibold px-2 py-1 rounded-1 d-inline-flex align-items-center gap-1 qd-streak is-broken"
                                        :title="streakTitle"
                                    >
                                        <Icon icon="ri:fire-line" />Missed last {{ streakUnit }} after {{ streak.last_run }} in a row
                                    </span>
                                </div>
                            </div>

                            <!-- 2. Three figures -->
                            <div class="qd-figs">
                                <div class="qd-fig">
                                    <small>Spent</small>
                                    <b class="ledger-day-num">{{ kes(insights?.total_spend) }}</b>
                                </div>
                                <div class="qd-fig">
                                    <small>Visits</small>
                                    <b class="ledger-day-num">{{ Number(insights?.total_orders || 0).toLocaleString('en-KE') }}</b>
                                </div>
                                <div class="qd-fig">
                                    <small>Owes</small>
                                    <b class="ledger-day-num" :class="owedNow > 0 ? 'text-danger' : ''">{{ kes(owedNow) }}</b>
                                </div>
                            </div>

                            <!-- 2b. Visits grid: GitHub-style, one square per week, last 12 months.
                                 Behind a switch so the tab stays light; the choice is remembered on this device -->
                            <div v-if="streak && (streak.weeks || []).length" class="border rounded-3">
                                <div class="d-flex align-items-center justify-content-between gap-2 px-3 py-2">
                                    <span class="d-flex align-items-center gap-2 fw-semibold font-size-13 text-dark">
                                        <Icon icon="ri:calendar-2-line" class="text-primary" />Visits by week
                                    </span>
                                    <label class="form-check form-switch design-switch mb-0 cursor-pointer" title="Show or hide the visits grid">
                                        <input v-model="showVisits" class="form-check-input" type="checkbox" role="switch" aria-label="Show visits by week" />
                                    </label>
                                </div>
                                <div v-if="showVisits" class="border-top px-3 pt-3 pb-3">
                                    <VisitWeeksGrid :weeks="streak.weeks" :streak="streak" title="" />
                                </div>
                            </div>

                            <!-- 3. Loyalty card: the tier's own gradient, its emblem, points and the way to the next tier -->
                            <div class="qd-lc" :class="`qd-lc-${loyalty.tier.key}`">
                                <TierEmblem :tier="loyalty.tier.key" :size="58" class="d-block mx-auto mb-1" />
                                <div class="qd-lc-pts ledger-day-num">{{ loyalty.points.toLocaleString('en-KE') }} points</div>
                                <div class="qd-lc-tier">{{ loyalty.tier.label }} member</div>
                                <div class="qd-lc-rows">
                                    <div><span>Customer no.</span><b>{{ cust.data.customer_number || '—' }}</b></div>
                                    <div v-if="loyalty.isMax"><span>Tier</span><b>Top tier</b></div>
                                    <div v-else><span>Next tier</span><b>{{ loyalty.next.label }} at {{ loyalty.next.min.toLocaleString('en-KE') }}</b></div>
                                    <div v-if="streak && streak.longest > 0">
                                        <span>Best streak</span><b>{{ streak.longest }} {{ streakUnit }}{{ streak.longest === 1 ? '' : 's' }} in a row</b>
                                    </div>
                                </div>
                                <div class="qd-lc-pill">
                                    <span class="qd-lc-pill-fill" :style="{ width: loyalty.pct + '%' }"></span>
                                    <span class="qd-lc-pill-text">
                                        <Icon icon="ri:flashlight-fill" />
                                        <template v-if="loyalty.isMax">Top tier reached</template>
                                        <template v-else>{{ loyalty.toNext.toLocaleString('en-KE') }} points to {{ loyalty.next.label }}</template>
                                    </span>
                                    <button type="button" class="qd-lc-pill-go" title="Open full profile" aria-label="Open full profile" @click="openFullProfile">
                                        <Icon icon="ri:arrow-right-s-line" :style="{ color: tierLook.arrow }" />
                                    </button>
                                </div>
                            </div>

                            <!-- 4. Contact, at the bottom -->
                            <div>
                                <div class="qd-cx-label">Contact</div>
                                <div class="border rounded-3 overflow-hidden">
                                    <div class="qd-crow">
                                        <span class="qd-cicon"><Icon icon="ri:phone-line" /></span>
                                        <div class="flex-grow-1 min-w-0">
                                            <div class="qd-ck">Phone</div>
                                            <div class="qd-cv">{{ cust.data.phone || 'Not given' }}</div>
                                        </div>
                                        <a v-if="cust.data.phone" :href="`tel:${cust.data.phone}`" class="qd-iconbtn" title="Call" aria-label="Call">
                                            <Icon icon="ri:phone-line" />
                                        </a>
                                        <a v-if="waLink" :href="waLink" target="_blank" rel="noopener" class="qd-iconbtn text-success" title="WhatsApp" aria-label="WhatsApp">
                                            <Icon icon="ri:whatsapp-line" />
                                        </a>
                                    </div>
                                    <div class="qd-crow">
                                        <span class="qd-cicon"><Icon icon="ri:mail-line" /></span>
                                        <div class="flex-grow-1 min-w-0">
                                            <div class="qd-ck">Email</div>
                                            <div class="qd-cv text-truncate">{{ cust.data.email || 'Not given' }}</div>
                                        </div>
                                        <a v-if="cust.data.email" :href="`mailto:${cust.data.email}`" class="qd-iconbtn" title="Send email" aria-label="Send email">
                                            <Icon icon="ri:send-plane-line" />
                                        </a>
                                    </div>
                                    <div v-if="isOrg && cust.data.contact_person_name" class="qd-crow">
                                        <span class="qd-cicon"><Icon icon="ri:user-line" /></span>
                                        <div class="flex-grow-1 min-w-0">
                                            <div class="qd-ck">Contact person</div>
                                            <div class="qd-cv">
                                                {{ [cust.data.contact_person_name, cust.data.contact_person_role, cust.data.contact_person_phone].filter(Boolean).join(' · ') }}
                                            </div>
                                        </div>
                                    </div>
                                    <div v-if="cust.data.tax_pin" class="qd-crow">
                                        <span class="qd-cicon"><Icon icon="ri:file-list-2-line" /></span>
                                        <div class="flex-grow-1 min-w-0">
                                            <div class="qd-ck">KRA PIN</div>
                                            <div class="qd-cv font-monospace">{{ cust.data.tax_pin }}</div>
                                        </div>
                                    </div>
                                    <div class="qd-crow">
                                        <span class="qd-cicon"><Icon icon="ri:calendar-line" /></span>
                                        <div class="flex-grow-1 min-w-0">
                                            <div class="qd-ck">Last visit</div>
                                            <div class="qd-cv">{{ lastVisit }}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="text-center">
                                <button type="button" class="btn btn-link fw-semibold text-decoration-none p-0" @click="openFullProfile">
                                    Open full profile <Icon icon="ri:arrow-right-line" />
                                </button>
                            </div>
                        </div>
                    </template>
                </div>

                <!-- Print options (9 Dec 2026): asked after Print, so each printout chooses its signature lines.
                     Starts from the business default (Business › Documents); doesn't change it. -->
                <div v-if="showPrintOptions" class="qd-print-veil" @click.self="showPrintOptions = false">
                    <div class="qd-print-card" role="dialog" aria-modal="true" aria-labelledby="qdPrintTitle">
                        <div class="d-flex align-items-center gap-2 mb-1">
                            <span class="qd-print-icon"><Icon icon="ri:printer-line" /></span>
                            <h6 id="qdPrintTitle" class="mb-0 fw-semibold text-dark font-size-15">Print quotation</h6>
                        </div>
                        <p class="text-muted font-size-12 mb-3">{{ q?.quotation_number }} · the business's document header and design.</p>

                        <label class="form-check form-switch design-switch mb-1 cursor-pointer">
                            <input v-model="printSignature" class="form-check-input" type="checkbox" role="switch" />
                            <span class="font-size-13 text-dark fw-medium">Signature lines</span>
                        </label>
                        <div class="text-muted font-size-12 mb-3 ps-1">
                            <template v-if="printSignature">Boxes: {{ signatureNames.join(' · ') }}, each with name, signature and date.</template>
                            <template v-else>No signature boxes on this printout.</template>
                            <div>The default is set in Business › Documents.</div>
                        </div>

                        <div class="d-flex justify-content-end gap-2">
                            <button type="button" class="btn btn-white qd-btn" @click="showPrintOptions = false">Cancel</button>
                            <button type="button" class="btn btn-primary qd-btn d-inline-flex align-items-center gap-2" @click="confirmPrint">
                                <Icon icon="ri:printer-line" /> <span>Print</span>
                            </button>
                        </div>
                    </div>
                </div>

                <div v-if="q && !loading" class="modal-footer flex-wrap gap-2 justify-content-between">
                    <div class="d-flex flex-wrap gap-2">
                        <button type="button" class="btn btn-white qd-btn d-inline-flex align-items-center gap-2" @click="openPrintOptions">
                            <Icon icon="ri:printer-line" /> <span>Print</span>
                        </button>
                        <!-- Customise (9 Dec 2026): the Design Studio with this quotation in it -->
                        <button
                            type="button"
                            class="btn btn-white qd-btn d-inline-flex align-items-center gap-2"
                            title="Change the header design, fonts, colours and signature lines, then print"
                            @click="openDesigner"
                        >
                            <Icon icon="ri:palette-line" /> <span>Customise</span>
                        </button>
                        <button
                            v-if="editable"
                            type="button"
                            class="btn btn-white qd-btn d-inline-flex align-items-center gap-2"
                            @click="emitEdit"
                        >
                            <Icon icon="ri:edit-line" /> <span>Edit</span>
                        </button>
                    </div>
                    <div class="d-flex flex-wrap gap-2">
                        <button
                            v-if="status === 'draft'"
                            type="button"
                            class="btn btn-soft-primary qd-btn d-inline-flex align-items-center gap-2"
                            :disabled="busy"
                            @click="act('send', 'Quotation marked as sent.')"
                        >
                            <Icon icon="ri:send-plane-line" /> <span>Mark sent</span>
                        </button>
                        <button
                            v-if="status === 'draft' || status === 'sent'"
                            type="button"
                            class="btn btn-soft-success qd-btn d-inline-flex align-items-center gap-2"
                            :disabled="busy"
                            @click="act('accept', 'Quotation accepted.')"
                        >
                            <Icon icon="ri:checkbox-circle-line" /> <span>Accept</span>
                        </button>
                        <button
                            v-if="status === 'draft' || status === 'sent'"
                            type="button"
                            class="btn btn-soft-danger qd-btn d-inline-flex align-items-center gap-2"
                            :disabled="busy"
                            @click="act('decline', 'Quotation declined.')"
                        >
                            <Icon icon="ri:close-circle-line" /> <span>Decline</span>
                        </button>
                        <button
                            v-if="status === 'accepted'"
                            type="button"
                            class="btn btn-primary qd-btn d-inline-flex align-items-center gap-2"
                            :disabled="busy"
                            @click="convert"
                        >
                            <Icon icon="ri:exchange-funds-line" /> <span>Convert to sale</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
        <!-- Design Studio for the printed quotation: header design, fonts, colours, paper, signature lines.
             Saving keeps the design for every printed document; the quotation's own footer and note
             come from Business › Documents. -->
        <DocumentDesignerModal
            v-if="designDoc"
            :open="designerOpen"
            orientation="portrait"
            :branding="designBranding"
            :entitlements="q?.branding?.entitlements || null"
            :report-title="designDoc.title"
            :report-subtitle="designDoc.subtitle"
            :prepared-by="designDoc.preparedBy"
            :prepared-on="designDoc.preparedOn"
            :summary-rows="[]"
            :detail-columns="designDoc.columns"
            :detail-rows="designDoc.rows"
            :detail-total-amount="Number(q?.total || 0)"
            detail-total-label="LINES"
            document-mode
            :detail-heading="designDoc.detailHeading"
            :before-detail-html="designDoc.before"
            :after-detail-html="designDoc.after"
            :detail-total-row="false"
            :document-footer-label="designDoc.footerLabel"
            :document-disclaimer="designDoc.disclaimer"
            @close="designerOpen = false"
            @preferences-saved="onDesignSaved"
        />
    </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { Icon } from '@iconify/vue'
import QuotationsAPI from '@/api/quotations'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import { linesSummary, kes } from '@/utils/lineItems'
import CustomersAPI from '@/api/customers'
import { initialsOf, riskTierMeta, loyaltyStanding } from '@/pages/Customers/helpers/customerMeta'
import TierEmblem from '@/components/Loyalty/TierEmblem.vue'
import VisitWeeksGrid from '@/components/Customers/VisitWeeksGrid.vue'
import { useRouter } from 'vue-router'
import { printLineItemsDocument, buildLineItemsDocument } from '@/utils/lineItemsPrint'
import DocumentDesignerModal from '@/components/Documents/DocumentDesignerModal.vue'
import LineItemsTable from '@/components/Documents/LineItemsTable.vue'
import { formatDate } from '@/utils/dates'
import { statusMeta } from '../helpers/quotationMeta'
import { useAuthStore } from '@/stores/auth'
import { sanitizeRichText } from '@/utils/richText'

const emit = defineEmits(['changed', 'edit', 'toast'])

const auth = useAuthStore()
const modalEl = ref(null)
let modalInstance = null

const q = ref(null)
const currentId = ref(null)
const loading = ref(false)
const error = ref('')
const busy = ref(false)

const status = computed(() => String(q.value?.effective_status || q.value?.status || '').toLowerCase())
const sm = computed(() => statusMeta(status.value))
const editable = computed(() => status.value === 'draft' || status.value === 'sent')
const safeNotes = computed(() => sanitizeRichText(q.value?.notes))
const safeTerms = computed(() => sanitizeRichText(q.value?.terms))

// Line helpers shared with LineItemsTable, used here for the printout
const allTaxInclusive = computed(() => linesSummary(q.value?.items || []).taxInclusive)

async function open(id) {
    currentId.value = id
    q.value = null
    tab.value = 'details'
    showPrintOptions.value = false
    error.value = ''
    ensureModal()
    modalInstance?.show()
    await reload()
}

function ensureModal() {
    if (!modalInstance && modalEl.value && window.bootstrap?.Modal) {
        modalInstance = window.bootstrap.Modal.getOrCreateInstance(modalEl.value)
    }
}

function close() {
    modalInstance?.hide()
}

async function reload() {
    if (!currentId.value) return
    loading.value = true
    error.value = ''
    try {
        const { data } = await QuotationsAPI.get(currentId.value)
        q.value = data?.quotation || data?.data || data
        // Each opened quotation starts from the business's default for signature lines
        printSignature.value = q.value?.branding?.report?.show_signature === true
    } catch (err) {
        error.value = err.response?.data?.message || 'Could not load this quotation.'
    } finally {
        loading.value = false
    }
}

function emitEdit() {
    if (currentId.value) emit('edit', currentId.value)
    close()
}

async function act(action, successMsg) {
    busy.value = true
    try {
        await QuotationsAPI[action](currentId.value)
        emit('toast', { status: 'success', title: 'Done', message: successMsg })
        emit('changed')
        await reload()
    } catch (err) {
        emit('toast', { status: 'error', title: 'Could not complete', message: err.response?.data?.message || 'Something went wrong.' })
    } finally {
        busy.value = false
    }
}

async function convert() {
    if (!window.confirm(`Convert ${q.value?.quotation_number} into a sale? This creates a sales order.`)) return
    busy.value = true
    try {
        const { data } = await QuotationsAPI.convert(currentId.value)
        const orderNo = data?.order?.order_number
        emit('toast', { status: 'success', title: 'Converted', message: orderNo ? `Sale ${orderNo} created.` : 'Converted to a sale.' })
        emit('changed')
        await reload()
    } catch (err) {
        emit('toast', { status: 'error', title: 'Could not convert', message: err.response?.data?.message || 'Something went wrong.' })
    } finally {
        busy.value = false
    }
}

// The printed quotation's content (9 Dec 2026): the business's document header and saved design
// (same engine as the reports), lines indexed with # and no photos (Kelvin: paper doesn't need the
// images), what prints chosen in Business › Documents (print_options); signature boxes are the business's own
function quotationDocConfig() {
    const doc = q.value
    const valid = doc.valid_until ? formatDate(doc.valid_until) : ''
    const po = doc.print_options || {}
    return {
        branding: doc.branding,
        fallback: { businessName: auth.tenant?.name },
        title: 'Quotation',
        subtitle: [doc.quotation_number, valid ? `Valid until ${valid}` : ''].filter(Boolean).join(' · '),
        party: {
            heading: 'Quotation for',
            lines: [doc.customer_name || 'Customer', doc.customer_phone, doc.customer?.email, doc.customer?.tax_pin ? `KRA PIN: ${doc.customer.tax_pin}` : ''],
        },
        facts: [
            { label: 'Quotation no.', value: doc.quotation_number },
            { label: 'Issued', value: doc.issue_date ? formatDate(doc.issue_date) : '' },
            { label: 'Valid until', value: valid },
        ],
        items: doc.items || [],
        totals: doc,
        notes: [
            { title: 'Notes', html: doc.notes ? sanitizeRichText(doc.notes) : '' },
            { title: 'Terms', html: doc.terms ? sanitizeRichText(doc.terms) : '' },
        ],
        options: {
            showDescriptions: po.show_descriptions !== false,
            showDiscounts: po.show_discounts !== false,
            showLineDetails: po.show_line_details !== false,
        },
        preparedBy: doc.created_by?.name || auth.user?.name || 'Staff',
        preparedOn: doc.issue_date ? formatDate(doc.issue_date) : new Date().toLocaleDateString('en-GB'),
        disclaimer: `This is a quotation, not a receipt. Prices are in KES${allTaxInclusive.value ? ' and include VAT' : ''}${valid ? ` and hold until ${valid}` : ''}`,
        footerLabel: po.footer || 'Quotation · Thank you for considering us',
    }
}

// Signature lines on this printout; the switch beside Print, defaulting to the business's setting
const printSignature = ref(false)

function printQuotation() {
    if (!q.value) return
    printLineItemsDocument({ ...quotationDocConfig(), showSignature: printSignature.value })
}

// Print asks first (Kelvin, 9 Dec 2026): signature lines for this printout, starting from the default
const showPrintOptions = ref(false)
const signatureNames = computed(() => {
    const l = q.value?.branding?.report?.signature_labels
    return Array.isArray(l) && l.length ? l : ['Authorised by', 'Received by']
})
function openPrintOptions() {
    if (!q.value) return
    printSignature.value = q.value?.branding?.report?.show_signature === true
    showPrintOptions.value = true
}
function confirmPrint() {
    showPrintOptions.value = false
    printQuotation()
    // Log the print so it shows in History; never block printing on it
    const sig = printSignature.value
    QuotationsAPI.printed?.(q.value.id, { signature: sig })
        ?.then(() => {
            q.value.history = [
                ...(q.value.history || []),
                { kind: 'printed', what: 'Printed', who: auth.user?.name || null, note: sig ? 'With signature lines' : null, at: new Date().toISOString() },
            ]
        })
        .catch(() => {})
}

// ── Tabs (9 Dec 2026) ──
const tab = ref('details')

// History: newest first, icon and colour by kind (same look as the receipt pop-up)
const HISTORY_KINDS = {
    created: { icon: 'ri:file-add-line', color: '#2164f3', tint: '#e9f0fe' },
    updated: { icon: 'ri:edit-line', color: '#495057', tint: '#f1f2f4' },
    sent: { icon: 'ri:send-plane-line', color: '#2164f3', tint: '#e9f0fe' },
    accepted: { icon: 'ri:checkbox-circle-line', color: '#198754', tint: '#e8f5ee' },
    declined: { icon: 'ri:close-circle-line', color: '#dc3545', tint: '#fcebec' },
    converted: { icon: 'ri:shopping-bag-3-line', color: '#198754', tint: '#e8f5ee' },
    printed: { icon: 'ri:printer-line', color: '#495057', tint: '#f1f2f4' },
    expired: { icon: 'ri:time-line', color: '#b7791f', tint: '#fff6da' },
}
const historyEvents = computed(() =>
    (q.value?.history || [])
        .slice()
        .reverse()
        .map((ev) => ({ ...ev, meta: HISTORY_KINDS[ev.kind] || HISTORY_KINDS.updated }))
)
function formatEventTime(ts) {
    if (!ts) return ''
    const d = new Date(ts)
    if (isNaN(d.getTime())) return ''
    return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })
}

// ── Customer tab (simplified 9 Dec 2026) ──
// Loaded the first time the tab opens: the profile, with insights and the visit streak
const router = useRouter()
const cust = reactive({ loading: false, error: '', data: null, forId: null })
async function openCustomerTab() {
    tab.value = 'customer'
    const id = q.value?.customer_id
    if (!id || cust.forId === id) return
    cust.loading = true
    cust.error = ''
    cust.data = null
    try {
        const c = await CustomersAPI.get(id)
        cust.data = c.data?.customer || c.data?.data || null
        cust.forId = id
    } catch (e) {
        cust.error = e?.response?.status === 403
            ? "You can't see this customer's details."
            : e?.response?.data?.message || "Couldn't load the customer."
    } finally {
        cust.loading = false
    }
}

const isOrg = computed(() => cust.data?.customer_type === 'business')
const risk = computed(() => riskTierMeta(cust.data?.effective_risk_tier || cust.data?.risk_tier))
const loyalty = computed(() => loyaltyStanding(cust.data?.loyalty_points))
const insights = computed(() => cust.data?.insights || null)
// What they owe now: unpaid credit sales + open tabs
const owedNow = computed(() => Number(cust.data?.outstanding_balance || 0) + Number(cust.data?.active_tab_balance || 0))

// Ring colours and the card's arrow colour per tier (the card gradients live in the styles, .qd-lc-*)
const TIER_LOOK = {
    bronze: { ring: ['#b45309', '#d9a074'], arrow: '#c2410c' },
    silver: { ring: ['#64748b', '#94a3b8'], arrow: '#475569' },
    gold: { ring: ['#ca8a04', '#facc15'], arrow: '#b45309' },
    platinum: { ring: ['#0284c7', '#67e8f9'], arrow: '#0369a1' },
}
const tierLook = computed(() => TIER_LOOK[loyalty.value.tier.key] || TIER_LOOK.bronze)

// Progress ring: the arc is the share of the way from this tier to the next (full at the top tier)
const RING_R = 44
const RING_C = +(2 * Math.PI * RING_R).toFixed(1)
const ringGradId = `qd-ring-${Math.random().toString(36).slice(2, 8)}`
const ringDash = computed(() => +((RING_C * loyalty.value.pct) / 100).toFixed(1))
const ringTitle = computed(() =>
    loyalty.value.isMax
        ? `${loyalty.value.tier.label}: top tier`
        : `${loyalty.value.pct}% of the way from ${loyalty.value.tier.label} to ${loyalty.value.next.label}`,
)

// Visits grid switch (9 Dec 2026): hidden by default so the tab doesn't feel crowded.
// Remembered per browser; storage can be missing or blocked, so every read and write is guarded.
const VISITS_KEY = 'paysol.quotation.showVisits'
function readShowVisits() {
    try {
        return localStorage.getItem(VISITS_KEY) === '1'
    } catch {
        return false
    }
}
const showVisits = ref(readShowVisits())
watch(showVisits, (v) => {
    try {
        localStorage.setItem(VISITS_KEY, v ? '1' : '0')
    } catch {
        /* storage unavailable: the switch still works for this visit */
    }
})

// Visit streak from the API: weeks (or months) in a row with a paid sale
const streak = computed(() => cust.data?.streak || null)
const streakUnit = computed(() => (streak.value?.period === 'month' ? 'month' : 'week'))
const streakLabel = computed(() => {
    const n = Number(streak.value?.current || 0)
    return `${n} ${streakUnit.value}${n === 1 ? '' : 's'} in a row`
})
const streakTitle = computed(() => {
    const s = streak.value
    if (!s) return ''
    if (s.slipping) return `Came ${s.last_run} ${streakUnit.value}s in a row, then missed last ${streakUnit.value}.`
    if (s.at_risk) return `Not seen yet this ${streakUnit.value}: a visit before it ends keeps the streak going.`
    return `Seen this ${streakUnit.value}. Best: ${s.longest} in a row.`
})

// "Organisation · CUS-0042 · customer since Mar 2026"
const whoLine = computed(() => {
    const c = cust.data || {}
    const since = c.created_at ? new Date(c.created_at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : ''
    return [isOrg.value ? 'Organisation' : 'Person', c.customer_number, since ? `customer since ${since}` : '']
        .filter(Boolean)
        .join(' · ')
})

// WhatsApp needs the number in international form: 0712… → 254712…
const waLink = computed(() => {
    let d = String(cust.data?.phone || '').replace(/\D+/g, '')
    if (!d) return ''
    if (d.startsWith('0')) d = `254${d.slice(1)}`
    else if (d.length === 9) d = `254${d}`
    return `https://wa.me/${d}`
})
function openFullProfile() {
    const id = cust.data?.id
    if (!id) return
    close()
    router.push({ path: '/customers', query: { open: id } })
}

const lastVisit = computed(() => {
    const at = cust.data?.last_visit_at
    if (!at) return 'Not yet'
    const days = Math.floor((Date.now() - new Date(at).getTime()) / 864e5)
    const ago = days <= 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`
    return `${shortDate(at, true)} · ${ago}`
})

// "12 Nov" (or "12 Nov 2025" when not this year)
function shortDate(v, withYear = false) {
    const d = new Date(v)
    if (isNaN(d.getTime())) return ''
    const sameYear = d.getFullYear() === new Date().getFullYear()
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(withYear || !sameYear ? { year: 'numeric' } : {}) })
}

// The Studio opens with the switch as it is now; saving there makes it the business's default
const designBranding = computed(() => {
    const b = q.value?.branding || {}
    return { ...b, report: { ...(b.report || {}), show_signature: printSignature.value } }
})

// Customise: open the Design Studio on this quotation
const designerOpen = ref(false)
const designDoc = ref(null)
function openDesigner() {
    if (!q.value) return
    designDoc.value = buildLineItemsDocument(quotationDocConfig())
    designerOpen.value = true
}
// Saved in the studio: keep the new design for the next Print without reloading
function onDesignSaved(payload) {
    if (!q.value?.branding) return
    const r = { ...(q.value.branding.report || {}) }
    for (const [k, v] of Object.entries(payload || {})) {
        if (k.startsWith('report_')) r[k.slice(7)] = v
    }
    q.value.branding = { ...q.value.branding, report: r }
    if (typeof r.show_signature === 'boolean') printSignature.value = r.show_signature
}

defineExpose({ open, close })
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

/* Footer actions (9 Dec 2026): Kelvin asked for larger buttons; 44px is a comfortable tap target */
.qd-btn {
    min-height: 44px;
    padding: 0 18px;
    font-size: 14px;
    font-weight: 500;
    border-radius: 6px;
}
.qd-btn :deep(svg) {
    font-size: 18px;
}

/* Saved formatted notes/terms */
.rt-view {
    font-size: 13px;
    line-height: 1.55;
}
.rt-view :deep(p) {
    margin: 0 0 6px;
}
.rt-view :deep(p:last-child) {
    margin-bottom: 0;
}
.rt-view :deep(ul),
.rt-view :deep(ol) {
    padding-left: 1.3rem;
    margin: 0 0 6px;
}

/* Tabs, history, customer and print options (9 Dec 2026) */
.qd-tab {
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    padding: 10px 14px;
    font-size: 13px;
    font-weight: 600;
    color: #64748b;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    margin-bottom: -1px;
    transition: color 0.15s ease, border-color 0.15s ease;
}
.qd-tab:hover {
    color: #1e293b;
}
.qd-tab.is-active {
    color: #2164f3;
    border-bottom-color: #2164f3;
}
.qd-hist-dot {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.qd-hist-line {
    flex: 1;
    width: 2px;
    min-height: 12px;
    background-color: #edf0f5;
}
/* ── Customer tab (simplified 9 Dec 2026) ── */
.qd-cx {
    display: flex;
    flex-direction: column;
    gap: 18px;
    max-width: 600px;
    margin: 0 auto;
}
.qd-cx-label {
    font-size: 11px;
    font-weight: 700;
    color: #6b6f80;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    margin-bottom: 8px;
}
/* Avatar with its progress ring */
.qd-ring {
    position: relative;
    width: 104px;
    height: 104px;
    margin: 0 auto;
}
.qd-ring-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
}
.qd-ring-svg circle {
    transition: stroke-dasharray 0.6s ease;
}
.qd-ring-face {
    position: absolute;
    inset: 13px;
    border-radius: 50%;
    background: #f0f5ff;
    color: #2164f3;
    font-weight: 700;
    font-size: 26px;
    display: flex;
    align-items: center;
    justify-content: center;
}
.qd-ring-badge {
    position: absolute;
    right: 2px;
    bottom: 2px;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: 3px solid #fff;
    display: flex;
    align-items: center;
    justify-content: center;
}
/* Streak chip: orange flame while alive, amber when not yet seen this period, grey when just broken */
.qd-streak {
    background-color: #fff1e6;
    color: #c2410c;
}
.qd-streak.is-risk {
    background-color: #fff8e1;
    color: #b7791f;
}
.qd-streak.is-broken {
    background-color: #f1f5f9;
    color: #64748b;
}
/* Three figures */
.qd-figs {
    display: flex;
    border: 1px solid #eef2f7;
    border-radius: 10px;
    padding: 12px 0;
}
.qd-fig {
    flex: 1;
    text-align: center;
    padding: 4px 8px;
    min-width: 0;
}
.qd-fig + .qd-fig {
    border-left: 1px solid #e5e7eb;
}
.qd-fig small {
    display: block;
    font-size: 11px;
    color: #6b6f80;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    font-weight: 600;
}
.qd-fig b {
    display: block;
    font-size: 17px;
    color: #212529;
    margin-top: 2px;
}
/* Loyalty card: flat gradient in the tier's colour, one soft highlight, no shadows */
.qd-lc {
    position: relative;
    overflow: hidden;
    border-radius: 22px;
    padding: 26px 22px 18px;
    color: #fff;
    text-align: center;
}
.qd-lc::before {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(120% 80% at 85% 10%, rgba(255, 255, 255, 0.35), transparent 55%);
    pointer-events: none;
}
.qd-lc > * {
    position: relative;
}
.qd-lc-bronze {
    background: linear-gradient(135deg, #9a3412 0%, #b45309 45%, #c2703d 80%, #d9a074 100%);
}
.qd-lc-silver {
    background: linear-gradient(135deg, #64748b 0%, #7c8ba1 45%, #94a3b8 80%, #cbd5e1 100%);
}
.qd-lc-gold {
    background: linear-gradient(135deg, #b45309 0%, #ca8a04 45%, #eab308 80%, #facc15 100%);
}
.qd-lc-platinum {
    background: linear-gradient(135deg, #0369a1 0%, #0284c7 40%, #0ea5e9 75%, #67e8f9 100%);
}
.qd-lc-pts {
    font-size: 32px;
    font-weight: 700;
    line-height: 1.1;
}
.qd-lc-tier {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    opacity: 0.92;
    margin-top: 4px;
}
.qd-lc-rows {
    margin-top: 18px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-size: 13px;
    text-align: left;
}
.qd-lc-rows > div {
    display: flex;
    justify-content: space-between;
    gap: 12px;
}
.qd-lc-pill {
    position: relative;
    margin-top: 18px;
    height: 48px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.22);
    border: 1px solid rgba(255, 255, 255, 0.35);
    overflow: hidden;
    display: flex;
    align-items: center;
    padding: 0 6px 0 18px;
}
.qd-lc-pill-fill {
    position: absolute;
    inset: 0 auto 0 0;
    background: rgba(255, 255, 255, 0.28);
    transition: width 0.6s ease;
}
.qd-lc-pill-text {
    position: relative;
    flex: 1;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    font-size: 14px;
    text-align: left;
}
.qd-lc-pill-go {
    position: relative;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 0;
    background: #fff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
}
/* Contact rows */
.qd-crow {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 11px 16px;
    font-size: 13px;
}
.qd-crow + .qd-crow {
    border-top: 1px solid #eef2f7;
}
.qd-cicon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: #f0f5ff;
    color: #2164f3;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 16px;
}
.qd-ck {
    font-size: 11px;
    color: #6b6f80;
}
.qd-cv {
    color: #212529;
    font-weight: 600;
}
.qd-iconbtn {
    width: 36px;
    height: 36px;
    border: 1px solid #e5e7eb;
    background: #fff;
    border-radius: 8px;
    color: #495057;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 16px;
}
.qd-iconbtn:hover {
    background: #f8f9fa;
}
.qd-print-veil {
    position: absolute;
    inset: 0;
    z-index: 5;
    background: rgba(18, 20, 24, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    border-radius: inherit;
}
.qd-print-card {
    width: 100%;
    max-width: 380px;
    background: #fff;
    border-radius: 10px;
    padding: 20px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}
.qd-print-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: #f0f5ff;
    color: #2164f3;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 17px;
}
</style>
