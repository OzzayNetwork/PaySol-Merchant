<template>
    <div
        class="bg-white position-relative d-flex flex-column overflow-hidden rpt-sheet"
        :style="{
            width: sheetWidth,
            minHeight: sheetMinHeight,
            fontFamily: fontPairingObj.bodyStack,
            fontSize: fontScaleObj.bodySize,
            paddingLeft: headerStyle === 'left_ribbon' ? '14px' : '0',
        }"
    >
        <!-- Angled Ribbon SVG (Page 1 only) -->
        <svg
            v-if="isFirstPage && headerStyle === 'angled_ribbon'"
            viewBox="0 0 240 92"
            preserveAspectRatio="none"
            style="position: absolute; top: 0; right: 0; width: 220px; height: 80px; pointer-events: none; z-index: 1;"
        >
            <polygon points="62,0 240,0 240,56 116,56" :fill="palette.primary" />
            <polygon points="104,0 240,0 240,36 140,36" :fill="palette.accent" opacity="0.28" />
            <polygon points="146,56 240,56 240,86 174,86" :fill="palette.primary" opacity="0.18" />
        </svg>

        <!-- Left Vertical Ribbon (full edge bar on all pages, corner fold on Page 1) -->
        <template v-if="headerStyle === 'left_ribbon'">
            <div
                style="position: absolute; top: 0; bottom: 0; left: 0; width: 12px; z-index: 2;"
                :style="{ backgroundColor: palette.primary }"
            ></div>
            <svg
                v-if="isFirstPage"
                viewBox="0 0 92 108"
                preserveAspectRatio="none"
                style="position: absolute; top: 0; left: 0; width: 80px; height: 94px; pointer-events: none; z-index: 3;"
            >
                <polygon points="0,0 92,0 0,72" :fill="palette.dark" />
                <polygon points="10,18 68,18 68,66 10,108" :fill="palette.primary" />
                <polygon points="10,18 68,18 68,66" :fill="palette.accent" opacity="0.22" />
            </svg>
        </template>

        <!-- CONTINUATION PAGE RUNNING HEADER (Page 2+) -->
        <div
            v-if="!isFirstPage"
            class="px-4 pt-4 pb-2 d-flex align-items-center justify-content-between gap-3"
        >
            <div
                class="w-100 pb-2 d-flex align-items-center justify-content-between gap-2"
                :style="{ borderBottom: '2px solid ' + palette.primary, fontFamily: fontPairingObj.headingStack }"
            >
                <span class="fw-bold text-uppercase font-size-11 text-truncate" :style="{ color: palette.primary }">
                    {{ reportTitle }}
                </span>
                <span class="fw-bold font-size-11 text-nowrap" :style="{ color: palette.primary }">
                    PAGE | {{ String(pageNumber).padStart(2, '0') }}
                </span>
            </div>
        </div>

        <!-- PAGE 1 HEADER ZONE -->
        <template v-if="isFirstPage">
            <!-- 1. Modern Slash Bar -->
            <div v-if="headerStyle === 'modern_bar'" class="pt-4 pb-2">
                <div class="d-flex align-items-center justify-content-between gap-3">
                    <div class="ps-4 d-flex align-items-center gap-3 min-w-0">
                        <div v-if="logoPosition !== 'none'" class="flex-shrink-0">
                            <img
                                v-if="logoUrl"
                                :src="logoUrl"
                                :alt="businessName"
                                style="max-height: 48px; max-width: 72px; object-fit: contain;"
                            />
                            <div v-else class="rpt-monogram" :style="monogramStyle">{{ initials }}</div>
                        </div>
                        <div class="min-w-0">
                            <div class="fw-bold text-uppercase font-size-16 text-dark text-truncate" :style="headingStyle">
                                {{ businessName }}
                            </div>
                            <div v-if="showBranch && branchName" class="font-size-10 text-muted text-uppercase fw-semibold">
                                {{ branchName }}
                            </div>
                        </div>
                    </div>
                    <div
                        class="flex-grow-1"
                        style="height: 22px; min-width: 140px; max-width: 50%; clip-path: polygon(16px 0, 100% 0, 100% 100%, 0 100%);"
                        :style="{ backgroundColor: palette.primary }"
                    ></div>
                </div>
                <div class="px-4 mt-3 d-flex align-items-end justify-content-between gap-2 pb-2 border-bottom">
                    <div>
                        <div class="fw-bold text-uppercase font-size-14" :style="[headingStyle, { color: palette.primary }]">
                            {{ reportTitle }}
                        </div>
                        <div v-if="reportSubtitle" class="font-size-10 text-muted fst-italic mt-1">{{ reportSubtitle }}</div>
                    </div>
                    <div class="text-end font-size-10 text-muted">
                        <div v-if="contactLine">{{ contactLine }}</div>
                        <div v-if="showKraPin && kraPin">KRA PIN: {{ kraPin }}</div>
                    </div>
                </div>
            </div>

            <!-- 2. Executive Dual Chevron -->
            <div v-else-if="headerStyle === 'dual_chevron'">
                <svg viewBox="0 0 720 44" preserveAspectRatio="none" class="w-100 d-block" style="height: 36px;">
                    <polygon points="0,0 336,0 302,44 0,44" :fill="palette.dark" />
                    <polygon points="354,0 384,0 364,26 334,26" :fill="palette.primary" />
                    <polygon points="402,0 720,0 720,26 382,26" :fill="palette.primary" />
                </svg>
                <div class="px-4 pt-3 pb-2 d-flex align-items-center justify-content-between gap-3 border-bottom">
                    <div class="d-flex align-items-center gap-3 min-w-0">
                        <div v-if="logoPosition !== 'none'" class="flex-shrink-0">
                            <img
                                v-if="logoUrl"
                                :src="logoUrl"
                                :alt="businessName"
                                style="max-height: 48px; max-width: 72px; object-fit: contain;"
                            />
                            <div v-else class="rpt-monogram" :style="monogramStyle">{{ initials }}</div>
                        </div>
                        <div class="min-w-0">
                            <div class="fw-bold text-uppercase font-size-16 text-dark text-truncate" :style="headingStyle">
                                {{ businessName }}
                            </div>
                            <div v-if="showBranch && branchName" class="font-size-10 text-muted text-uppercase fw-semibold">
                                {{ branchName }}
                            </div>
                            <div v-if="contactLine" class="font-size-10 text-muted mt-1">{{ contactLine }}</div>
                        </div>
                    </div>
                    <div class="text-end flex-shrink-0" style="max-width: 45%;">
                        <div class="fw-bold text-uppercase font-size-14" :style="[headingStyle, { color: palette.primary }]">
                            {{ reportTitle }}
                        </div>
                        <div v-if="reportSubtitle" class="font-size-10 text-muted fst-italic mt-1">{{ reportSubtitle }}</div>
                    </div>
                </div>
            </div>

            <!-- 3. Solid Brand Banner -->
            <div
                v-else-if="headerStyle === 'solid_banner'"
                class="p-4 text-white d-flex align-items-center justify-content-between gap-3"
                :style="{ backgroundColor: palette.primary }"
            >
                <div class="d-flex align-items-center gap-3 min-w-0">
                    <div
                        v-if="logoPosition !== 'none'"
                        class="bg-white rounded-2 p-1 d-flex align-items-center justify-content-center flex-shrink-0"
                        style="width: 54px; height: 54px;"
                    >
                        <img
                            v-if="logoUrl"
                            :src="logoUrl"
                            :alt="businessName"
                            style="max-height: 44px; max-width: 44px; object-fit: contain;"
                        />
                        <span v-else class="fw-bold font-size-16" :style="[headingStyle, { color: palette.primary }]">{{ initials }}</span>
                    </div>
                    <div class="min-w-0">
                        <div class="fw-bold text-uppercase font-size-17 text-truncate" :style="headingStyle">
                            {{ businessName }}
                        </div>
                        <div v-if="showBranch && branchName" class="font-size-11 opacity-75 text-uppercase fw-semibold">
                            ({{ branchName }})
                        </div>
                        <div class="font-size-10 opacity-75 mt-1">
                            {{ contactLine }}
                            <span v-if="showKraPin && kraPin"> · KRA PIN: {{ kraPin }}</span>
                        </div>
                    </div>
                </div>
                <div class="text-end flex-shrink-0" style="max-width: 44%;">
                    <div class="fw-bold text-uppercase font-size-14" :style="headingStyle">{{ reportTitle }}</div>
                    <div v-if="reportSubtitle" class="font-size-10 opacity-75 fst-italic mt-1">{{ reportSubtitle }}</div>
                </div>
            </div>

            <!-- 4. Executive Split -->
            <div
                v-else-if="headerStyle === 'left_executive'"
                class="px-4 pt-4 pb-3 d-flex align-items-start justify-content-between gap-3"
                :style="{ borderBottom: '3px solid ' + palette.primary }"
            >
                <div class="d-flex align-items-center gap-3 min-w-0">
                    <div v-if="logoPosition !== 'none'" class="flex-shrink-0">
                        <img
                            v-if="logoUrl"
                            :src="logoUrl"
                            :alt="businessName"
                            style="max-height: 52px; max-width: 72px; object-fit: contain;"
                        />
                        <div v-else class="rpt-monogram" :style="monogramStyle">{{ initials }}</div>
                    </div>
                    <div class="min-w-0">
                        <div class="fw-bold text-uppercase font-size-17" :style="[headingStyle, { color: palette.primary }]">
                            {{ businessName }}
                        </div>
                        <div v-if="showBranch && branchName" class="font-size-11 fw-bold text-dark text-uppercase">
                            ({{ branchName }})
                        </div>
                        <div class="font-size-10 text-muted mt-1">
                            {{ contactLine }}
                            <span v-if="showKraPin && kraPin"> · KRA PIN: {{ kraPin }}</span>
                        </div>
                    </div>
                </div>
                <div class="text-end flex-shrink-0" style="max-width: 44%;">
                    <div class="fw-bold text-uppercase font-size-14" :style="[headingStyle, { color: palette.primary }]">
                        {{ reportTitle }}
                    </div>
                    <div v-if="reportSubtitle" class="font-size-10 text-dark fst-italic mt-1">{{ reportSubtitle }}</div>
                </div>
            </div>

            <!-- 5, 6, 7. Angled Ribbon / Left Ribbon / Classic Centered -->
            <div v-else class="px-4 pt-4 pb-2 position-relative" style="z-index: 2;">
                <div
                    class="d-flex align-items-center justify-content-between gap-3 pb-3"
                    :class="logoPosition === 'center' ? 'flex-column text-center' : ''"
                    :style="{ borderBottom: '2.5px solid ' + palette.primary }"
                >
                    <div v-if="logoPosition === 'left'" style="width: 74px;" class="flex-shrink-0">
                        <img
                            v-if="logoUrl"
                            :src="logoUrl"
                            :alt="businessName"
                            style="max-height: 54px; max-width: 74px; object-fit: contain;"
                        />
                        <div v-else class="rpt-monogram" :style="monogramStyle">{{ initials }}</div>
                    </div>
                    <div v-else-if="logoPosition === 'right'" style="width: 74px;" class="flex-shrink-0"></div>

                    <div class="flex-grow-1 text-center">
                        <div v-if="logoPosition === 'center'" class="mb-2 d-flex justify-content-center">
                            <img
                                v-if="logoUrl"
                                :src="logoUrl"
                                :alt="businessName"
                                style="max-height: 50px; max-width: 84px; object-fit: contain;"
                            />
                            <div v-else class="rpt-monogram" :style="monogramStyle">{{ initials }}</div>
                        </div>
                        <div class="fw-bold text-uppercase font-size-18" :style="[headingStyle, { color: palette.primary }]">
                            {{ businessName }}
                        </div>
                        <div v-if="showBranch && branchName" class="font-size-11 fw-bold text-dark text-uppercase mt-1" :style="headingStyle">
                            ({{ branchName }})
                        </div>
                        <div class="font-size-10 text-muted mt-1">
                            {{ contactLine }}
                            <span v-if="showKraPin && kraPin"><br />KRA PIN: {{ kraPin }}</span>
                        </div>
                        <div v-if="showTagline && tagline" class="font-size-10 text-muted fst-italic mt-1">
                            {{ tagline }}
                        </div>
                    </div>

                    <div v-if="logoPosition === 'right'" style="width: 74px;" class="flex-shrink-0 d-flex justify-content-end">
                        <img
                            v-if="logoUrl"
                            :src="logoUrl"
                            :alt="businessName"
                            style="max-height: 54px; max-width: 74px; object-fit: contain;"
                        />
                        <div v-else class="rpt-monogram" :style="monogramStyle">{{ initials }}</div>
                    </div>
                    <div v-else-if="logoPosition === 'left'" style="width: 74px;" class="flex-shrink-0"></div>
                </div>

                <div class="text-center mt-3 mb-2">
                    <div class="fw-bold text-uppercase font-size-14" :style="[headingStyle, { color: palette.primary }]">
                        {{ reportTitle }}
                    </div>
                    <div v-if="reportSubtitle" class="font-size-10 text-dark fst-italic mt-1">
                        {{ reportSubtitle }}
                    </div>
                </div>
            </div>
        </template>

        <!-- BODY ZONE: SUMMARY REPORT (Page 1) + DETAILED REPORT (Paginated Rows) -->
        <div class="px-4 py-3 flex-grow-1">
            <!-- Summary Report (Page 1 only, when rows exist) -->
            <template v-if="isFirstPage && effectiveSummaryRows.length > 0">
                <div
                    class="text-center fw-bold text-uppercase font-size-11 mb-2"
                    :style="[headingStyle, { color: palette.primary, letterSpacing: '0.55px' }]"
                >
                    SUMMARY REPORT
                </div>
                <table class="w-100 mb-4 rpt-table">
                    <thead>
                        <tr :style="thRowStyle">
                            <th :style="thStyle" style="width: 32px;">#</th>
                            <th :style="thStyle">Payment Category</th>
                            <th :style="thStyle" class="text-center">Transactions</th>
                            <th :style="thStyle" class="text-end">Collected Revenue</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="(row, idx) in effectiveSummaryRows"
                            :key="`sum-${idx}`"
                            :style="{ backgroundColor: idx % 2 === 1 ? '#f8fafc' : '#ffffff', borderBottom: '1px solid #eef2f7' }"
                        >
                            <td :style="tdStyle" class="text-muted">{{ idx + 1 }}.</td>
                            <td :style="tdStyle">{{ row.category }}</td>
                            <td :style="tdStyle" class="text-center rpt-num">{{ Number(row.count || 0).toLocaleString() }}</td>
                            <td :style="tdStyle" class="text-end fw-bold text-dark rpt-num text-nowrap">{{ formatKES(row.amount || 0) }}</td>
                        </tr>
                        <tr :style="totalRowStyle">
                            <td colspan="2" :style="totalTdStyle" class="fw-bold text-dark">REPORT TOTAL</td>
                            <td :style="totalTdStyle" class="text-center fw-bold text-dark rpt-num">{{ totalSummaryCount.toLocaleString() }}</td>
                            <td :style="totalTdStyle" class="text-end fw-bold text-dark rpt-num text-nowrap">{{ formatKES(totalSummaryAmount) }}</td>
                        </tr>
                    </tbody>
                </table>
            </template>

            <!-- Detailed Report -->
            <div
                v-if="isFirstPage"
                class="text-center fw-bold text-uppercase font-size-11 mb-2"
                :style="[headingStyle, { color: palette.primary, letterSpacing: '0.55px' }]"
            >
                DETAILED REPORT
            </div>
            <table class="w-100 mb-2 rpt-table">
                <thead>
                    <tr :style="thRowStyle">
                        <th :style="thStyle" style="width: 30px;">#</th>
                        <th
                            v-for="col in effectiveDetailColumns"
                            :key="col.key"
                            :style="thStyle"
                            :class="{ 'text-end': col.align === 'right' }"
                        >
                            {{ col.label }}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr
                        v-for="(r, idx) in effectiveDetailRows"
                        :key="`det-${rowStartIndex + idx}`"
                        :style="{ backgroundColor: (rowStartIndex + idx) % 2 === 1 ? '#f8fafc' : '#ffffff', borderBottom: '1px solid #eef2f7' }"
                    >
                        <td :style="tdStyle" class="text-muted">{{ rowStartIndex + idx + 1 }}.</td>
                        <td
                            v-for="col in effectiveDetailColumns"
                            :key="`det-${rowStartIndex + idx}-${col.key}`"
                            :style="tdStyle"
                            :class="{ 'text-end fw-bold text-dark text-nowrap rpt-num': col.align === 'right', 'font-monospace': col.mono }"
                        >
                            {{ r[col.key] }}
                        </td>
                    </tr>
                    <tr v-if="effectiveDetailRows.length === 0">
                        <td :colspan="effectiveDetailColumns.length + 1" class="text-center text-muted py-4 fst-italic">
                            No records matched the selected filters.
                        </td>
                    </tr>
                    <!-- Report Total row only on final page -->
                    <tr v-if="isLastPage" :style="totalRowStyle">
                        <td :colspan="effectiveDetailColumns.length" :style="totalTdStyle" class="fw-bold text-dark">
                            {{ totalAllRowsCount.toLocaleString() }} {{ detailTotalLabel }}
                        </td>
                        <td :style="totalTdStyle" class="text-end fw-bold text-dark text-nowrap rpt-num">
                            {{ formatKES(totalDetailAmount) }}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <!-- FOOTER ZONE: Sign-off panel on last page, subtle page counter on intermediate pages -->
        <div v-if="isLastPage" class="mt-auto px-4 py-3" :style="{ backgroundColor: palette.totalBg }">
            <div class="font-size-10 text-dark" style="line-height: 1.65;">
                <div>Prepared By <strong>{{ preparedBy }}</strong></div>
                <div>Prepared On <strong>{{ preparedOn }}</strong></div>
                <div>Source <strong>PaySol POS{{ branchName ? ` — ${branchName}` : '' }}</strong></div>
            </div>
            <div v-if="disclaimer" class="text-center font-size-10 fst-italic fw-bold text-dark my-2">
                *** {{ disclaimer }} ***
            </div>
            <div
                class="pt-2 d-flex align-items-center justify-content-between gap-3"
                :style="{ borderTop: '2px solid ' + palette.primary }"
            >
                <span class="font-size-10 fw-bold" :style="[headingStyle, { color: palette.primary }]">
                    {{ footerLabel }}
                </span>
                <span class="d-inline-flex align-items-center gap-2 font-size-10 text-muted fst-italic flex-shrink-0">
                    <span>Powered By</span>
                    <img :src="paysolLogoUrl" alt="PaySol" style="height: 18px; width: auto;" />
                </span>
            </div>
            <div v-if="totalPages > 1" class="text-end font-size-9 text-muted mt-1">
                Page {{ pageNumber }} of {{ totalPages }}
            </div>
        </div>
        <div v-else class="mt-auto px-4 py-2 d-flex align-items-center justify-content-between font-size-9 text-muted border-top">
            <span>{{ businessName }} · {{ reportTitle }}</span>
            <span>Page {{ pageNumber }} of {{ totalPages }}</span>
        </div>

        <!-- Matching Bottom Accent Bars for Modern Slash Bar & Executive Dual Chevron (last page) -->
        <svg
            v-if="isLastPage && headerStyle === 'modern_bar'"
            viewBox="0 0 720 14"
            preserveAspectRatio="none"
            class="w-100 d-block"
            style="height: 12px;"
        >
            <polygon points="0,0 440,0 426,14 0,14" :fill="palette.primary" />
            <polygon points="452,0 720,0 720,14 438,14" :fill="palette.dark" />
        </svg>
        <svg
            v-else-if="isLastPage && headerStyle === 'dual_chevron'"
            viewBox="0 0 720 32"
            preserveAspectRatio="none"
            class="w-100 d-block"
            style="height: 24px;"
        >
            <polygon points="0,12 316,12 300,32 0,32" :fill="palette.primary" />
            <polygon points="334,12 364,12 348,32 318,32" :fill="palette.primary" />
            <polygon points="402,0 720,0 720,32 376,32" :fill="palette.dark" />
        </svg>
    </div>
</template>

<script setup>
import { computed, watch } from "vue";
import { formatKES } from "@/utils/currency";
import { ensureFontPairingLoaded, getFontPairing, getFontScale } from "@/utils/documentFonts";
import { resolveBrandPalette } from "@/utils/documentPalettes";
import paysolLogoUrl from "@/assets/images/color-log0.svg";

const props = defineProps({
    fullSize: { type: Boolean, default: false },
    orientation: { type: String, default: "portrait" }, // 'portrait' | 'landscape'
    pageNumber: { type: Number, default: 1 },
    totalPages: { type: Number, default: 1 },
    rowStartIndex: { type: Number, default: 0 },
    totalRowsCount: { type: Number, default: null },

    // Design & Style Configuration
    headerStyle: { type: String, default: "angled_ribbon" },
    fontPairing: { type: String, default: "corporate" },
    fontScale: { type: String, default: "standard" },
    paletteId: { type: String, default: "brand_primary" },
    logoPosition: { type: String, default: "left" },
    showBranch: { type: Boolean, default: true },
    showKraPin: { type: Boolean, default: true },
    showTagline: { type: Boolean, default: true },

    // Tenant Branding (Source of Truth)
    primaryColor: { type: String, default: "#1e56a0" },
    accentColor: { type: String, default: "#0f172a" },
    businessName: { type: String, default: "YOUR BUSINESS NAME" },
    branchName: { type: String, default: "" },
    logoUrl: { type: String, default: "" },
    address: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    kraPin: { type: String, default: "" },
    tagline: { type: String, default: "" },

    // Document Content
    reportTitle: { type: String, default: "POS RECEIPTS REPORT" },
    reportSubtitle: { type: String, default: "For The Period 1st Nov 2026 To 26th Nov 2026" },
    footerLabel: { type: String, default: "Confidential · Internal Management Report" },
    disclaimer: {
        type: String,
        default: "The amounts shown on this report reflect recorded POS transactions as at this report generation date.",
    },
    preparedBy: { type: String, default: "Business Owner" },
    preparedOn: { type: String, default: "26 Nov 2026 1:10 PM" },
    summaryRows: { type: Array, default: () => [] },
    detailColumns: { type: Array, default: () => [] },
    detailRows: { type: Array, default: () => [] },
    detailTotalAmount: { type: Number, default: null },
    detailTotalLabel: { type: String, default: "RECEIPTS" },
});

const isFirstPage = computed(() => props.pageNumber <= 1);
const isLastPage = computed(() => props.pageNumber >= props.totalPages);

const sheetWidth = computed(() => {
    if (!props.fullSize) return "100%";
    return props.orientation === "landscape" ? "297mm" : "210mm";
});

const sheetMinHeight = computed(() => {
    if (!props.fullSize) return "760px";
    return props.orientation === "landscape" ? "210mm" : "297mm";
});

const fontPairingObj = computed(() => getFontPairing(props.fontPairing));
const fontScaleObj = computed(() => getFontScale(props.fontScale));
const palette = computed(() => resolveBrandPalette(props.paletteId, props.primaryColor, props.accentColor));

watch(
    () => props.fontPairing,
    (id) => ensureFontPairingLoaded(id),
    { immediate: true }
);

const headingStyle = computed(() => ({
    fontFamily: fontPairingObj.value.headingStack,
}));

const thRowStyle = computed(() => ({
    backgroundColor: palette.value.headerBg,
    borderBottom: `1.5px solid ${palette.value.borderTint}`,
    fontFamily: fontPairingObj.value.headingStack,
}));

const thStyle = computed(() => ({
    padding: `${fontScaleObj.value.cellPadY} ${fontScaleObj.value.cellPadX}`,
    fontSize: fontScaleObj.value.thSize,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.4px",
    color: "#0f172a",
}));

const tdStyle = computed(() => ({
    padding: `${fontScaleObj.value.cellPadY} ${fontScaleObj.value.cellPadX}`,
    fontSize: fontScaleObj.value.tableSize,
    lineHeight: 1.4,
    verticalAlign: "top",
}));

const totalRowStyle = computed(() => ({
    backgroundColor: palette.value.totalBg,
    borderTop: `1.5px solid ${palette.value.borderTint}`,
    borderBottom: `2.5px solid ${palette.value.primary}`,
    fontFamily: fontPairingObj.value.headingStack,
}));

const totalTdStyle = computed(() => ({
    padding: `9px ${fontScaleObj.value.cellPadX}`,
    fontSize: fontScaleObj.value.tableSize,
}));

const initials = computed(() =>
    String(props.businessName || "PS")
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
);

const contactLine = computed(() =>
    [props.address, props.phone, props.email].filter(Boolean).join(" · ") || "Nairobi, Kenya"
);

const monogramStyle = computed(() => ({
    backgroundColor: palette.value.headerBg,
    border: `2px solid ${palette.value.primary}`,
    color: palette.value.primary,
    fontFamily: fontPairingObj.value.headingStack,
}));

const defaultSummaryRows = [
    { category: "Cash Payments", count: 14, amount: 6850 },
    { category: "M-PESA Payments", count: 22, amount: 11600 },
];

const defaultDetailColumns = [
    { key: "receipt_number", label: "Receipt #", mono: true },
    { key: "customer", label: "Customer" },
    { key: "order_type", label: "Order Type" },
    { key: "payment_method", label: "Payment" },
    { key: "paid_amount", label: "Amount Paid", align: "right" },
];

const defaultDetailRows = [
    { receipt_number: "ORD-20261126-0041", customer: "Jane Wanjiku", order_type: "Dine-In", payment_method: "M-PESA", paid_amount: "KES 2,450.00" },
    { receipt_number: "ORD-20261126-0040", customer: "Walk-in", order_type: "Counter Sale", payment_method: "CASH", paid_amount: "KES 950.00" },
    { receipt_number: "ORD-20261126-0039", customer: "Brian Otieno", order_type: "Delivery", payment_method: "SPLIT", paid_amount: "KES 3,200.00" },
];

const effectiveSummaryRows = computed(() =>
    props.summaryRows && props.summaryRows.length > 0 ? props.summaryRows : defaultSummaryRows
);

const totalSummaryCount = computed(() =>
    effectiveSummaryRows.value.reduce((acc, r) => acc + Number(r.count || 0), 0)
);

const totalSummaryAmount = computed(() =>
    effectiveSummaryRows.value.reduce((acc, r) => acc + Number(r.amount || 0), 0)
);

const effectiveDetailColumns = computed(() =>
    props.detailColumns && props.detailColumns.length > 0 ? props.detailColumns : defaultDetailColumns
);

const effectiveDetailRows = computed(() =>
    props.detailRows && props.detailRows.length > 0 ? props.detailRows : defaultDetailRows
);

const totalAllRowsCount = computed(() =>
    props.totalRowsCount !== null ? props.totalRowsCount : effectiveDetailRows.value.length
);

const totalDetailAmount = computed(() =>
    props.detailTotalAmount !== null ? props.detailTotalAmount : 6600
);
</script>

<style scoped>
.rpt-table {
    border-collapse: collapse;
}

.rpt-num {
    font-variant-numeric: tabular-nums;
}

.rpt-monogram {
    width: 48px;
    height: 48px;
    border-radius: 10px;
    font-weight: 800;
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
}
</style>
