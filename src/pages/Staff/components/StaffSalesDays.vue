<template>
    <!-- Loading skeleton matching Table / Activity.Days / Daily totals / Calendar -->
    <template v-if="loading && !orders.length && !daily.length">
        <div v-if="viewMode === 'table'">
            <div class="table-responsive d-none d-md-block">
                <table class="table verticle-middle mb-0 doc-table">
                    <thead class="table-light text-nowrap">
                        <tr>
                            <th>Receipt #</th>
                            <th>Date &amp; Time</th>
                            <th>Customer</th>
                            <th>Order Type</th>
                            <th>Items</th>
                            <th>Payment</th>
                            <th class="text-end">Amount Paid</th>
                            <th class="text-end">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="n in 6" :key="`srtbl-sk-${n}`">
                            <td>
                                <SkeletonLoader type="text" width="110px" height="14px" class="mb-2" />
                                <SkeletonLoader type="rectangle" width="96px" height="18px" custom-radius="4px" />
                            </td>
                            <td><SkeletonLoader type="text" width="108px" height="12px" /></td>
                            <td>
                                <SkeletonLoader type="text" width="120px" height="13px" class="mb-1" />
                                <SkeletonLoader type="text" width="84px" height="10px" />
                            </td>
                            <td><SkeletonLoader type="rectangle" width="82px" height="22px" custom-radius="4px" /></td>
                            <td>
                                <SkeletonLoader type="text" width="138px" height="12px" class="mb-1" />
                                <SkeletonLoader type="text" width="76px" height="10px" />
                            </td>
                            <td><SkeletonLoader type="rectangle" width="58px" height="18px" custom-radius="4px" /></td>
                            <td class="text-end"><SkeletonLoader type="text" width="78px" height="14px" class="ms-auto" /></td>
                            <td class="text-end">
                                <div class="d-inline-flex gap-2">
                                    <SkeletonLoader type="rectangle" width="58px" height="26px" custom-radius="4px" />
                                    <SkeletonLoader type="rectangle" width="68px" height="26px" custom-radius="4px" />
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div class="d-md-none p-3 d-flex flex-column gap-2">
                <div v-for="n in 4" :key="`srtbl-msk-${n}`" class="p-3 rounded-2 bg-white rcp-mobile-card">
                    <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <div class="flex-grow-1">
                            <SkeletonLoader type="text" width="130px" height="14px" class="mb-1" />
                            <SkeletonLoader type="text" width="170px" height="11px" />
                        </div>
                        <SkeletonLoader type="text" width="78px" height="16px" />
                    </div>
                    <div class="d-flex gap-2 pt-2 border-top">
                        <SkeletonLoader type="rectangle" width="82px" height="20px" custom-radius="4px" />
                        <SkeletonLoader type="rectangle" width="64px" height="20px" custom-radius="4px" />
                    </div>
                </div>
            </div>
        </div>
        <div v-else class="trail-list py-0">
            <ScheduleMonthCalendar v-if="viewMode === 'calendar'" :day-map="dailyBucketMap" :loading="true" />
            <div v-else-if="viewMode === 'summary'" class="activity-day-box">
                <div v-for="r in 4" :key="`sssk-sum-${r}`" class="ledger-day-row">
                    <SkeletonLoader type="circle" width="38px" height="38px" />
                    <div>
                        <SkeletonLoader width="142px" height="13px" custom-radius="4px" class="mb-2" />
                        <SkeletonLoader width="185px" height="11px" custom-radius="4px" />
                    </div>
                    <SkeletonLoader class="ledger-col-share" width="52px" height="18px" custom-radius="4px" />
                    <div class="ledger-col-sales text-end">
                        <SkeletonLoader width="70px" height="13px" custom-radius="4px" class="ms-auto mb-1" />
                        <SkeletonLoader width="52px" height="10px" custom-radius="4px" class="ms-auto" />
                    </div>
                    <div class="text-end">
                        <SkeletonLoader width="76px" height="13px" custom-radius="4px" class="ms-auto mb-1" />
                        <SkeletonLoader width="56px" height="10px" custom-radius="4px" class="ms-auto" />
                    </div>
                    <SkeletonLoader width="40px" height="12px" custom-radius="4px" class="ms-auto" />
                </div>
            </div>
            <template v-else>
                <div v-for="d in 2" :key="`sssk-d-${d}`" class="activity-day">
                    <div class="d-flex align-items-baseline justify-content-between gap-2 px-1">
                        <SkeletonLoader width="132px" height="14px" custom-radius="4px" />
                        <SkeletonLoader width="170px" height="12px" custom-radius="4px" />
                    </div>
                    <div class="activity-day-box">
                        <div v-for="r in 2" :key="`sssk-r-${d}-${r}`" class="ledger-day-row">
                            <SkeletonLoader type="circle" width="38px" height="38px" />
                            <div>
                                <SkeletonLoader width="54%" height="13px" custom-radius="4px" class="mb-2" />
                                <SkeletonLoader width="48%" height="11px" custom-radius="4px" />
                            </div>
                            <SkeletonLoader class="ledger-col-share" width="60px" height="20px" custom-radius="4px" />
                            <div class="ledger-col-sales text-end">
                                <SkeletonLoader width="56px" height="18px" custom-radius="4px" class="ms-auto" />
                            </div>
                            <div class="text-end">
                                <SkeletonLoader width="76px" height="13px" custom-radius="4px" class="ms-auto mb-1" />
                                <SkeletonLoader width="58px" height="10px" custom-radius="4px" class="ms-auto" />
                            </div>
                            <SkeletonLoader width="36px" height="12px" custom-radius="4px" class="ms-auto" />
                        </div>
                    </div>
                </div>
            </template>
        </div>
    </template>

    <!-- 0. Classic Receipts Table View (exact replica of /receipts Receipts.List.vue) -->
    <div v-else-if="viewMode === 'table'">
        <div class="table-responsive d-none d-md-block">
            <table class="table verticle-middle table-hover mb-0 doc-table">
                <thead class="table-light text-nowrap">
                    <tr>
                        <th class="sortable" @click="emit('sort', 'order_number')">
                            Receipt #
                            <i v-if="sortBy === 'order_number'" :class="sortIcon" class="ms-1"></i>
                            <i v-else class="mdi mdi-unfold-more-horizontal ms-1 text-muted opacity-50"></i>
                        </th>
                        <th class="sortable" @click="emit('sort', 'created_at')">
                            Date &amp; Time
                            <i v-if="sortBy === 'created_at'" :class="sortIcon" class="ms-1"></i>
                            <i v-else class="mdi mdi-unfold-more-horizontal ms-1 text-muted opacity-50"></i>
                        </th>
                        <th>Customer</th>
                        <th class="sortable" @click="emit('sort', 'fulfilment_method')">
                            Order Type
                            <i v-if="sortBy === 'fulfilment_method'" :class="sortIcon" class="ms-1"></i>
                            <i v-else class="mdi mdi-unfold-more-horizontal ms-1 text-muted opacity-50"></i>
                        </th>
                        <th>Items</th>
                        <th>Payment</th>
                        <th class="text-end sortable" @click="emit('sort', 'paid_amount')">
                            Amount Paid
                            <i v-if="sortBy === 'paid_amount'" :class="sortIcon" class="ms-1"></i>
                            <i v-else class="mdi mdi-unfold-more-horizontal ms-1 text-muted opacity-50"></i>
                        </th>
                        <th class="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <tr
                        v-for="rcp in orders"
                        :key="`tbl-r-${rcp.id}`"
                        class="rcp-row"
                        @click="emit('open-receipt', rcp)"
                    >
                        <td>
                            <div class="font-monospace fw-bold text-dark font-size-13">
                                {{ rcp.receipt_number || rcp.order_number }}
                            </div>
                            <PaymentStatusBadges :order="rcp" class="mt-1" />
                        </td>
                        <td class="text-nowrap font-size-12 text-muted">
                            {{ formatReceiptTime(rcp.created_at) }}
                        </td>
                        <td>
                            <div class="fw-semibold text-dark font-size-13 text-truncate" style="max-width: 170px;">
                                {{ rcp.customer?.name || 'Walk-in' }}
                            </div>
                            <div v-if="rcp.customer?.phone" class="font-size-11 text-muted">
                                {{ rcp.customer.phone }}
                            </div>
                        </td>
                        <td class="text-nowrap">
                            <span
                                class="badge font-size-11 fw-semibold d-inline-flex align-items-center gap-1 px-2 py-1 rounded-1"
                                :style="{
                                    backgroundColor: getOrderTypeBadge(rcp).bg,
                                    color: getOrderTypeBadge(rcp).color,
                                    border: '1px solid ' + getOrderTypeBadge(rcp).border,
                                }"
                            >
                                <Icon :icon="getOrderTypeBadge(rcp).icon" class="font-size-13" />
                                <span>{{ getOrderTypeBadge(rcp).label }}</span>
                            </span>
                        </td>
                        <td style="max-width: 220px;">
                            <div
                                v-if="getItemsPreview(rcp).length"
                                class="min-w-0"
                                :title="formatItemsTooltip(rcp)"
                            >
                                <div class="d-flex align-items-center gap-1 min-w-0">
                                    <span class="font-size-12 text-dark fw-medium text-truncate">
                                        {{ formatItemsInline(rcp) }}
                                    </span>
                                    <span
                                        v-if="getExtraItemsCount(rcp) > 0"
                                        class="badge bg-light text-muted border font-size-10 fw-semibold flex-shrink-0"
                                    >
                                        +{{ getExtraItemsCount(rcp) }}
                                    </span>
                                </div>
                                <div class="font-size-11 text-muted rcp-num mt-1">
                                    {{ rcp.items_count || 0 }} item{{ (rcp.items_count || 0) === 1 ? '' : 's' }} · {{ formatQty(itemQtyOf(rcp)) }} qty
                                </div>
                            </div>
                            <span v-else class="font-size-12 text-muted rcp-num">
                                {{ rcp.items_count || 0 }} ({{ formatQty(itemQtyOf(rcp)) }} qty)
                            </span>
                        </td>
                        <td>
                            <div class="d-flex align-items-center flex-wrap gap-1">
                                <span
                                    v-if="rcp.is_split_payment || (rcp.payments || []).length > 1"
                                    class="badge bg-primary-subtle text-primary border border-primary-subtle font-size-10 fw-semibold"
                                >
                                    Split ({{ (rcp.payments || []).length }})
                                </span>
                                <span
                                    v-for="m in paymentMethodsOf(rcp)"
                                    :key="`pm-${rcp.id}-${m}`"
                                    class="badge font-size-10 fw-semibold text-uppercase"
                                    :class="methodBadgeClass(m)"
                                >
                                    {{ formatMethod(m) }}
                                </span>
                            </div>
                        </td>
                        <td class="text-end text-nowrap rcp-num">
                            <div class="fw-bold text-dark font-size-13">{{ formatKES(rcp.paid_amount ?? rcp.total_amount) }}</div>
                            <div v-if="Number(rcp.outstanding_balance) > 0" class="font-size-11 text-danger">
                                Bal: {{ formatKES(rcp.outstanding_balance) }}
                            </div>
                        </td>
                        <td class="text-end text-nowrap" @click.stop>
                            <div class="d-inline-flex align-items-center gap-2">
                                <button
                                    type="button"
                                    class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
                                    title="View Receipt"
                                    @click="emit('open-receipt', rcp)"
                                >
                                    <Icon icon="ri:eye-line" class="font-size-14 text-primary" />
                                    <span>View</span>
                                </button>
                                <button
                                    type="button"
                                    class="btn btn-sm btn-white d-inline-flex align-items-center gap-1"
                                    title="Reprint Receipt"
                                    @click="emit('reprint-receipt', rcp)"
                                >
                                    <Icon icon="ri:printer-line" class="font-size-14" />
                                    <span class="d-none d-xl-inline">Reprint</span>
                                </button>
                                <button
                                    type="button"
                                    class="btn btn-sm btn-white d-inline-flex align-items-center"
                                    title="Download PDF"
                                    aria-label="Download PDF"
                                    @click="emit('pdf-receipt', rcp)"
                                >
                                    <Icon icon="ri:file-pdf-2-line" class="font-size-14 text-danger" />
                                </button>
                            </div>
                        </td>
                    </tr>
                </tbody>
                <tfoot>
                    <tr>
                        <td colspan="4" class="fw-bold text-dark">
                            <span>Totals ({{ orders.length }} {{ orders.length === 1 ? 'receipt' : 'receipts' }})</span>
                            <small v-if="lastPage > 1" class="text-muted fw-normal d-block">
                                This page · All filtered: {{ totalCount }} receipts
                            </small>
                        </td>
                        <td class="rcp-num">
                            <div class="fw-bold text-dark font-size-12">{{ formatQty(tableTotals.itemsQty) }} qty</div>
                            <div v-if="tableTotals.discountAmount > 0" class="font-size-12 text-warning fw-semibold">
                                Disc -{{ formatKES(tableTotals.discountAmount) }}
                            </div>
                        </td>
                        <td class="font-size-12 text-muted">
                            <span v-if="tableTotals.discountedCount > 0">
                                {{ tableTotals.discountedCount }} discounted
                            </span>
                        </td>
                        <td class="text-end text-nowrap rcp-num">
                            <div class="fw-bold text-dark font-size-13">{{ formatKES(tableTotals.paidAmount) }}</div>
                            <div v-if="tableTotals.outstandingAmount > 0" class="font-size-12 text-danger">
                                Bal: {{ formatKES(tableTotals.outstandingAmount) }}
                            </div>
                            <div v-else-if="lastPage > 1 && Number(periodSummary?.total_paid_amount || 0) > 0" class="font-size-12 text-muted fw-normal">
                                Period: {{ formatKES(periodSummary.total_paid_amount) }}
                            </div>
                        </td>
                        <td></td>
                    </tr>
                </tfoot>
            </table>
        </div>

        <!-- Mobile Cards View (< 768px matching Receipts.List.vue) -->
        <div class="d-md-none p-3 d-flex flex-column gap-2">
            <div
                v-for="rcp in orders"
                :key="`tbl-m-${rcp.id}`"
                class="p-3 rounded-2 bg-white rcp-mobile-card"
                @click="emit('open-receipt', rcp)"
            >
                <div class="d-flex justify-content-between align-items-start gap-2">
                    <div class="min-w-0">
                        <div class="font-monospace fw-bold text-dark font-size-13">
                            {{ rcp.receipt_number || rcp.order_number }}
                        </div>
                        <div class="font-size-12 text-muted mt-1">
                            {{ rcp.customer?.name || 'Walk-in' }} · {{ formatReceiptTime(rcp.created_at) }}
                        </div>
                    </div>
                    <div class="text-end flex-shrink-0 rcp-num">
                        <div class="fw-bold text-dark font-size-14">{{ formatKES(rcp.paid_amount ?? rcp.total_amount) }}</div>
                        <PaymentStatusBadges :order="rcp" compact class="mt-1 justify-content-end" />
                    </div>
                </div>

                <div class="d-flex align-items-center justify-content-between gap-2 mt-2 pt-2 border-top font-size-11 text-muted">
                    <div class="d-flex align-items-center flex-wrap gap-1">
                        <span
                            class="badge d-inline-flex align-items-center gap-1 fw-semibold"
                            :style="{
                                backgroundColor: getOrderTypeBadge(rcp).bg,
                                color: getOrderTypeBadge(rcp).color,
                                border: '1px solid ' + getOrderTypeBadge(rcp).border,
                            }"
                        >
                            <Icon :icon="getOrderTypeBadge(rcp).icon" class="font-size-12" />
                            <span>{{ getOrderTypeBadge(rcp).label }}</span>
                        </span>
                        <span
                            v-for="m in paymentMethodsOf(rcp)"
                            :key="`pm-m-${rcp.id}-${m}`"
                            class="badge text-uppercase"
                            :class="methodBadgeClass(m)"
                        >
                            {{ formatMethod(m) }}
                        </span>
                    </div>
                    <span>{{ itemQtyOf(rcp) }} items</span>
                </div>

                <div class="d-flex align-items-center gap-2 mt-2 pt-2 border-top" @click.stop>
                    <button
                        type="button"
                        class="btn btn-sm btn-white flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1"
                        @click="emit('open-receipt', rcp)"
                    >
                        <Icon icon="ri:eye-line" class="font-size-14 text-primary" />
                        <span>View</span>
                    </button>
                    <button
                        type="button"
                        class="btn btn-sm btn-white flex-grow-1 d-inline-flex align-items-center justify-content-center gap-1"
                        @click="emit('reprint-receipt', rcp)"
                    >
                        <Icon icon="ri:printer-line" class="font-size-14" />
                        <span>Reprint</span>
                    </button>
                    <button
                        type="button"
                        class="btn btn-sm btn-white d-inline-flex align-items-center justify-content-center"
                        title="Download PDF"
                        @click="emit('pdf-receipt', rcp)"
                    >
                        <Icon icon="ri:file-pdf-2-line" class="font-size-14 text-danger" />
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- 1. Daily totals (full-period Nairobi day buckets from meta.summary.daily) -->
    <div v-else-if="viewMode === 'summary'" class="trail-list py-0">
        <div class="activity-day">
            <div class="d-flex flex-wrap align-items-baseline justify-content-between gap-2 px-1">
                <span class="fw-semibold text-black font-size-14">Daily totals</span>
                <span class="text-muted font-size-12">
                    {{ summaryDayRows.length }} {{ summaryDayRows.length === 1 ? 'day' : 'days' }} with receipts
                </span>
            </div>
            <div class="activity-day-box">
                <div v-for="day in summaryDayRows" :key="`sdsum-${day.key}`" class="ledger-day-row">
                    <span
                        class="ledger-day-icon"
                        :class="{ 'is-split': day.voidedCount > 0 || day.flaggedCount > 0 }"
                        :title="day.voidedCount || day.flaggedCount ? 'Contains voided or flagged receipts' : 'Daily sales total'"
                    >
                        <Icon icon="ri:calendar-check-line" />
                    </span>

                    <span class="min-w-0 d-flex flex-column gap-1">
                        <span class="d-flex align-items-baseline gap-2 min-w-0">
                            <span class="fw-semibold text-black text-truncate font-size-13">
                                {{ day.label }}<template v-if="day.sublabel"> · {{ day.sublabel }}</template>
                            </span>
                            <span class="text-muted font-size-12 text-nowrap flex-shrink-0">
                                {{ day.receiptsCount }} {{ day.receiptsCount === 1 ? 'receipt' : 'receipts' }}
                            </span>
                        </span>
                        <span class="text-muted font-size-12 text-truncate">
                            {{ day.itemsSold }} items
                            <template v-if="day.discountedCount > 0"> · {{ day.discountedCount }} discounted</template>
                            <template v-if="day.voidedCount > 0"> · <span class="text-danger">{{ day.voidedCount }} voided</span></template>
                            <template v-if="day.flaggedCount > 0"> · <span class="text-warning">{{ day.flaggedCount }} flagged</span></template>
                            <span class="ledger-mobile-meta">
                                <template v-if="day.discountAmount > 0"> · Disc -{{ formatKES(day.discountAmount) }}</template>
                            </span>
                        </span>
                    </span>

                    <span class="ledger-col-share text-end text-nowrap">
                        <span v-if="day.flaggedCount > 0" class="badge bg-danger-subtle text-danger rounded-1 font-size-11">
                            {{ day.flaggedCount }} flagged
                        </span>
                        <span v-else-if="day.voidedCount > 0" class="badge bg-warning-subtle text-warning rounded-1 font-size-11">
                            {{ day.voidedCount }} voided
                        </span>
                        <span v-else class="badge bg-success-subtle text-success rounded-1 font-size-11">All clear</span>
                    </span>

                    <span class="ledger-col-sales text-end text-nowrap">
                        <template v-if="day.discountAmount > 0">
                            <span class="d-block text-warning font-size-13 ledger-day-num">-{{ formatKES(day.discountAmount) }}</span>
                            <span class="d-block text-muted font-size-11">Discounts</span>
                        </template>
                        <template v-else>
                            <span class="d-block text-muted font-size-13">—</span>
                            <span class="d-block text-muted font-size-11">Discounts</span>
                        </template>
                    </span>

                    <span class="text-end text-nowrap">
                        <span class="d-block fw-semibold text-dark font-size-13 ledger-day-num">{{ formatKES(day.salesValue) }}</span>
                        <span class="d-block text-muted font-size-11">Daily sales</span>
                    </span>

                    <span class="text-end text-muted font-size-12 activity-time">
                        {{ day.receiptsCount }} rcpt
                    </span>
                </div>
            </div>
        </div>
    </div>

    <!-- 2. Calendar schedule view + selected day receipts -->
    <div v-else-if="viewMode === 'calendar'" class="trail-list py-0">
        <ScheduleMonthCalendar
            v-model:selected-day-key="selectedDayKey"
            :day-map="dailyBucketMap"
            :week-starts-on="weekStartsOn"
            :reference-date="referenceDate"
            :cell-title="(cell) => `${cell.fullDate} · ${cell.bucket.receiptsCount} receipts · ${formatKES(cell.bucket.salesValue)}`"
            @month-change="activeMonthPrefix = $event"
        >
            <template #summary>
                <template v-if="calendarMonthTotals.receipts > 0">
                    <span>{{ calendarMonthTotals.activeDays }} {{ calendarMonthTotals.activeDays === 1 ? 'active day' : 'active days' }}</span>
                    <span class="mx-1">·</span>
                    <span>{{ calendarMonthTotals.receipts }} {{ calendarMonthTotals.receipts === 1 ? 'receipt' : 'receipts' }}</span>
                    <span class="mx-1">·</span>
                    <span class="fw-semibold text-dark">{{ formatKES(calendarMonthTotals.sales) }}</span>
                </template>
                <span v-else>No receipts recorded in this month</span>
            </template>

            <template #day-badge="{ bucket }">
                <span class="ledger-cal-jobcount">{{ bucket.receiptsCount }}</span>
            </template>

            <template #event="{ bucket }">
                <span class="ledger-cal-event-comm">{{ formatKES(bucket.salesValue, { decimals: 0 }) }}</span>
                <span class="ledger-cal-event-sub">
                    {{ bucket.receiptsCount }} {{ bucket.receiptsCount === 1 ? 'receipt' : 'receipts' }} · {{ bucket.itemsSold }} items
                </span>
            </template>

            <template #compact="{ bucket }">
                {{ formatCompactKes(bucket.salesValue) }}
            </template>
        </ScheduleMonthCalendar>

        <div v-if="selectedDayKey && selectedCalendarSummary" class="activity-day">
            <div class="d-flex flex-wrap align-items-baseline justify-content-between gap-2 px-1">
                <div class="min-w-0">
                    <span class="fw-semibold text-black font-size-14">{{ selectedCalendarSummary.label }}</span>
                    <span v-if="selectedCalendarSummary.sublabel" class="text-muted fw-normal font-size-12 ms-1">· {{ selectedCalendarSummary.sublabel }}</span>
                </div>
                <div class="text-muted font-size-12 d-inline-flex flex-wrap align-items-center gap-1 ledger-day-num">
                    <span>{{ selectedCalendarSummary.receiptsCount }} {{ selectedCalendarSummary.receiptsCount === 1 ? 'receipt' : 'receipts' }}</span>
                    <span aria-hidden="true">·</span>
                    <span>{{ selectedCalendarSummary.itemsSold }} items</span>
                    <span aria-hidden="true">·</span>
                    <span class="fw-semibold text-dark">{{ formatKES(selectedCalendarSummary.salesValue) }}</span>
                </div>
            </div>

            <div class="activity-day-box">
                <template v-if="selectedDayLoading">
                    <div v-for="n in 2" :key="`sdcal-sk-${n}`" class="ledger-day-row">
                        <SkeletonLoader type="circle" width="38px" height="38px" />
                        <div>
                            <SkeletonLoader width="120px" height="13px" custom-radius="4px" class="mb-2" />
                            <SkeletonLoader width="160px" height="11px" custom-radius="4px" />
                        </div>
                        <SkeletonLoader class="ledger-col-share" width="58px" height="20px" custom-radius="4px" />
                        <SkeletonLoader class="ledger-col-sales" width="60px" height="18px" custom-radius="4px" />
                        <SkeletonLoader width="74px" height="13px" custom-radius="4px" class="ms-auto" />
                        <SkeletonLoader width="36px" height="12px" custom-radius="4px" class="ms-auto" />
                    </div>
                </template>
                <div v-else-if="!selectedDayReceipts.length" class="p-3 text-center text-muted font-size-13">
                    No individual receipts loaded for this day.
                </div>
                <template v-else>
                    <StaffSalesReceiptRow
                        v-for="o in selectedDayReceipts"
                        :key="`cal-o-${o.id}`"
                        :order="o"
                        @open="emit('open-receipt', $event)"
                    />
                </template>
            </div>
        </div>
        <div v-else-if="selectedDayEmptyLabel" class="border rounded-2 px-3 py-3 text-center text-muted font-size-13 bg-white">
            No receipts handled on <strong class="text-dark">{{ selectedDayEmptyLabel }}</strong>. Pick any highlighted day above to inspect receipts.
        </div>
    </div>

    <!-- 3. Receipt by receipt (default itemized days matching Activity.Days) -->
    <div v-else class="trail-list py-0">
        <div v-for="day in groupedOrderDays" :key="`ord-d-${day.key}`" class="activity-day">
            <div class="d-flex flex-wrap align-items-baseline justify-content-between gap-2 px-1">
                <div class="min-w-0">
                    <span class="fw-semibold text-black font-size-14">{{ day.label }}</span>
                    <span v-if="day.sublabel" class="text-muted fw-normal font-size-12 ms-1">· {{ day.sublabel }}</span>
                </div>
                <div class="text-muted font-size-12 d-inline-flex flex-wrap align-items-center gap-1 ledger-day-num">
                    <span>{{ day.items.length }} {{ day.items.length === 1 ? 'receipt' : 'receipts' }}</span>
                    <span aria-hidden="true">·</span>
                    <span>{{ day.totalQty }} items</span>
                    <span aria-hidden="true">·</span>
                    <span class="fw-semibold text-dark">{{ formatKES(day.totalAmount) }}</span>
                </div>
            </div>

            <div class="activity-day-box">
                <StaffSalesReceiptRow
                    v-for="o in day.items"
                    :key="`o-${o.id}`"
                    :order="o"
                    @open="emit('open-receipt', $event)"
                />
            </div>
        </div>
    </div>
</template>

<script setup>
// ---------------------------------------------------------------
// StaffSalesDays — renders Staff Sales & Receipts across three modes:
// Receipt by receipt (detailed), Daily totals (summary), and Calendar
// monthly schedule matching CompletedJobLedgerDays & Activity.Days.
// ---------------------------------------------------------------
import { ref, computed, watch } from 'vue'
import { Icon } from '@iconify/vue'
import { format, parseISO, isValid } from 'date-fns'

// Components
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import ScheduleMonthCalendar from '@/components/Data-tools/ScheduleMonthCalendar.vue'
import PaymentStatusBadges from '@/components/Payments/PaymentStatus.Badges.vue'
import StaffSalesReceiptRow from './StaffSalesReceiptRow.vue'

// Utils
import { formatKES } from '@/utils/currency'
import { formatDateTime } from '@/utils/dates'
import { getOrderTypeBadge } from '@/utils/orderTypes'
import { formatCompactKes } from '@/utils/trendSeries'
import { dayKey, dayLabel } from '@/pages/ActivityLog/helpers/activityMeta'

const props = defineProps({
    orders: { type: Array, default: () => [] },
    daily: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    viewMode: { type: String, default: 'detailed' },
    weekStartsOn: { type: Number, default: 1 },
    referenceDate: { type: [Date, String], default: null },
    selectedDayReceipts: { type: Array, default: () => [] },
    selectedDayLoading: { type: Boolean, default: false },
    sortBy: { type: String, default: 'created_at' },
    sortOrder: { type: String, default: 'desc' },
    lastPage: { type: Number, default: 1 },
    totalCount: { type: Number, default: 0 },
    periodSummary: { type: Object, default: null },
})

const emit = defineEmits(['select-day', 'open-receipt', 'reprint-receipt', 'pdf-receipt', 'sort'])

const sortIcon = computed(() =>
    props.sortOrder === 'asc' ? 'mdi mdi-arrow-up text-primary' : 'mdi mdi-arrow-down text-primary',
)

function formatReceiptTime(ts) {
    if (!ts) return '—'
    const d = new Date(ts)
    if (Number.isNaN(d.getTime())) return '—'
    return d.toLocaleString('en-GB', {
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    })
}

const NAIROBI_TZ = 'Africa/Nairobi'
const weekdayFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: NAIROBI_TZ,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
})

function itemQtyOf(order) {
    return order?.items_quantity_sum ?? order?.items_sum_quantity ?? order?.items_count ?? (order?.items?.length || 0)
}

function formatQty(qty) {
    const n = Number(qty || 0)
    return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)))
}

function getItemsPreview(rcp) {
    if (Array.isArray(rcp?.items_preview) && rcp.items_preview.length) return rcp.items_preview
    if (Array.isArray(rcp?.items) && rcp.items.length) {
        return rcp.items.map((i) => ({ name: i.product_name || i.name, quantity: i.quantity }))
    }
    return []
}

function formatItemsInline(rcp) {
    const preview = getItemsPreview(rcp).slice(0, 2)
    return preview.map((i) => `${formatQty(i.quantity)}× ${i.name}`).join(', ')
}

function getExtraItemsCount(rcp) {
    const totalCount = Number(rcp?.items_count || getItemsPreview(rcp).length || 0)
    return Math.max(0, totalCount - 2)
}

function formatItemsTooltip(rcp) {
    const preview = getItemsPreview(rcp)
    const lines = preview.map((i) => `${formatQty(i.quantity)}× ${i.name}`)
    const extra = Math.max(0, Number(rcp?.items_count || 0) - preview.length)
    if (extra > 0) lines.push(`+${extra} more item${extra === 1 ? '' : 's'}`)
    return lines.join('\n')
}

const tableTotals = computed(() => {
    let itemsQty = 0
    let discountAmount = 0
    let discountedCount = 0
    let paidAmount = 0
    let outstandingAmount = 0
    for (const o of props.orders || []) {
        itemsQty += Number(itemQtyOf(o) || 0)
        const disc = Number(o?.discount_amount || 0)
        discountAmount += disc
        if (disc > 0 || Number(o?.bill_discount_amount || 0) > 0) discountedCount += 1
        paidAmount += Number(o?.paid_amount ?? o?.total_amount ?? 0)
        outstandingAmount += Number(o?.outstanding_balance || 0)
    }
    return {
        itemsQty: Math.round(itemsQty * 100) / 100,
        discountAmount,
        discountedCount,
        paidAmount,
        outstandingAmount,
    }
})

function paymentMethodsOf(rcp) {
    if (Array.isArray(rcp?.payment_methods) && rcp.payment_methods.length) return rcp.payment_methods
    return [...new Set((rcp?.payments || []).map((p) => p.method).filter(Boolean))]
}

function formatMethod(m) {
    const v = String(m || '').toLowerCase()
    if (v === 'mpesa') return 'M-PESA'
    if (v === 'cash') return 'Cash'
    if (v === 'card') return 'Card'
    if (v === 'bank') return 'Bank'
    if (v === 'credit') return 'Credit'
    return v.toUpperCase()
}

function methodBadgeClass(m) {
    const v = String(m || '').toLowerCase()
    if (v === 'cash') return 'bg-warning-subtle text-warning'
    if (v === 'mpesa') return 'bg-success-subtle text-success'
    if (v === 'card' || v === 'bank') return 'bg-info-subtle text-info'
    return 'bg-secondary-subtle text-secondary'
}

function buildDayMeta(iso) {
    const dt = parseISO(String(iso))
    if (!isValid(dt)) return { label: 'Other dates', sublabel: '' }
    const label = dayLabel(dt.toISOString())
    const sublabel = (label === 'Today' || label === 'Yesterday')
        ? weekdayFormatter.format(dt)
        : ''
    return { label, sublabel }
}

const groupedOrderDays = computed(() => {
    const sorted = [...(props.orders || [])].sort(
        (a, b) => Date.parse(b?.created_at || 0) - Date.parse(a?.created_at || 0),
    )
    const byKey = new Map()

    for (const o of sorted) {
        const hasValidDate = !!(o?.created_at && Number.isFinite(Date.parse(o.created_at)))
        const key = hasValidDate ? dayKey(o.created_at) : 'undated'

        if (!byKey.has(key)) {
            const label = hasValidDate ? dayLabel(o.created_at) : 'Other dates'
            const sublabel = hasValidDate && (label === 'Today' || label === 'Yesterday')
                ? weekdayFormatter.format(new Date(o.created_at))
                : ''
            byKey.set(key, {
                key,
                label,
                sublabel,
                items: [],
                totalQty: 0,
                totalAmount: 0,
            })
        }

        const bucket = byKey.get(key)
        bucket.items.push(o)
        bucket.totalQty = Math.round((bucket.totalQty + Number(itemQtyOf(o) || 0)) * 100) / 100
        bucket.totalAmount += Number(o?.total_amount || 0)
    }

    return Array.from(byKey.values())
})

// Full-period daily summary buckets for Daily totals & Calendar (falls back to groupedOrderDays if daily omitted)
const summaryDayRows = computed(() => {
    if (Array.isArray(props.daily) && props.daily.length) {
        return [...props.daily]
            .filter((d) => d?.date)
            .sort((a, b) => String(b.date).localeCompare(String(a.date)))
            .map((d) => {
                const { label, sublabel } = buildDayMeta(d.date)
                return {
                    key: d.date,
                    label,
                    sublabel,
                    receiptsCount: Number(d.receipts_count || 0),
                    salesValue: Number(d.sales_value_kes || 0),
                    discountAmount: Number(d.discount_amount_kes || 0),
                    discountedCount: Number(d.discounted_count || 0),
                    itemsSold: Math.round(Number(d.items_sold || 0) * 100) / 100,
                    voidedCount: Number(d.voided_count || 0),
                    flaggedCount: Number(d.flagged_count || 0),
                }
            })
    }

    return groupedOrderDays.value.map((d) => ({
        key: d.key,
        label: d.label,
        sublabel: d.sublabel,
        receiptsCount: d.items.length,
        salesValue: d.totalAmount,
        discountAmount: d.items.reduce((s, o) => s + Number(o.discount_amount || 0), 0),
        discountedCount: d.items.filter((o) => Number(o.discount_amount || 0) > 0).length,
        itemsSold: d.totalQty,
        voidedCount: d.items.filter((o) => o.order_status === 'voided').length,
        flaggedCount: d.items.filter((o) => o.verification_status === 'flagged').length,
    }))
})

const dailyBucketMap = computed(() => {
    const m = new Map()
    for (const d of summaryDayRows.value) m.set(d.key, d)
    return m
})

const selectedDayKey = ref('')
const activeMonthPrefix = ref('')

watch(selectedDayKey, (nextKey) => {
    emit('select-day', nextKey)
})

const calendarMonthTotals = computed(() => {
    const prefix = activeMonthPrefix.value || ''
    let activeDays = 0
    let receipts = 0
    let sales = 0
    for (const d of summaryDayRows.value) {
        if (prefix && d.key.startsWith(prefix)) {
            activeDays++
            receipts += d.receiptsCount
            sales += d.salesValue
        }
    }
    return { activeDays, receipts, sales }
})

const selectedCalendarSummary = computed(() =>
    selectedDayKey.value ? (dailyBucketMap.value.get(selectedDayKey.value) || null) : null,
)

const selectedDayEmptyLabel = computed(() => {
    if (!selectedDayKey.value || selectedCalendarSummary.value) return ''
    const dt = parseISO(selectedDayKey.value)
    return isValid(dt) ? format(dt, 'EEE, d MMM yyyy') : ''
})
</script>
