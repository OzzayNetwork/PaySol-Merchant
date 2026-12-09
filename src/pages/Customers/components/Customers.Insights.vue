<!--
  Customers.Insights (8 Dec 2026) — charts on People › Customers, shown by the
  List | Insights switcher's Insights view. (The growth + top-customers row that sat
  under the stats was removed on 8 Dec at Kelvin's request.)

  From GET /customers/insights. Every chart speaks: axes use month names
  (Mar, Apr… with the year when the range spans two), tooltips read as
  short tooltips: the full month, then one figure per row ("March 2026 · Registered KSh 1.8M").

  Insights view, one chart type per question:
    • Three headline cards in words, each with a tiny trend line
    • Walk-ins vs registered: Share (100% columns) · Spend (columns) · Per sale (lines)
    • How recently they came in (donut)
    • Birthdays through the year (polar wheel) + who's in the picked month
    • Coming back vs first time (area + dashed line) + the period's ring
    • Do new customers come back? (cohort grid; rows follow the range: latest 7 days / 8 weeks / 6 months)
  Timeline charts adapt (9 Dec): ≤31 days by day (optionally summed Mon–Sun via byWeekday),
  ≤92 days by week, longer by month. The three cards compare with the period just before.
    • Who registers customers: cards in words for teams of 1–3, lollipops above that
    • Money owed by age (stacked bar) + who owes the most
    • People vs organisations (donut), gender (bars)
    • Loyalty tiers (today): customers per tier with 90-day avg spend + who is close to the next tier

  Emits so the page can jump to the table with a filter applied:
    open-customer(customer) · filter({ birthMonth } | { type } | { gender } | { loyalty })
-->
<template>
    <div>
        <!-- Error -->
        <div v-if="error && !data" class="card flat-card">
            <div class="card-body text-center p-5">
                <Icon icon="ri:error-warning-line" class="text-danger fs-1 mb-2" />
                <p class="text-muted mb-3">{{ error }}</p>
                <button type="button" class="btn btn-white" @click="$emit('retry')">Try again</button>
            </div>
        </div>

        <template v-else>
            <!-- Insights view (inside the main card) -->
            <template v-if="true">
            <!-- Three headline cards, in the app's own stat-card style (mini-stats-wid + round tone-chip,
                 like the cards at the top of the page) with the project's ? help tip; a slim trend under each -->
            <div class="row g-3 mb-3">
                <div v-for="c in headlineCards" :key="c.key" class="col-md-6 col-xl-4">
                    <div class="card mini-stats-wid flat-card mb-0 h-100">
                        <div class="card-body">
                            <div class="d-flex align-items-center">
                                <div class="flex-grow-1 min-w-0">
                                    <p class="text-muted fw-medium mb-1 font-size-13 d-flex align-items-center gap-1">
                                        <span class="text-truncate">{{ c.title }}</span>
                                        <FieldHelpTip :title="c.title" :clue="c.subtitle" :text="c.plain" />
                                    </p>
                                    <template v-if="loading && !data">
                                        <SkeletonLoader type="text" width="55%" height="22px" class="my-1" />
                                        <SkeletonLoader type="text" width="70%" height="11px" />
                                    </template>
                                    <template v-else>
                                        <h4 class="mb-0 text-truncate font-size-20 fw-bold ledger-day-num text-dark">{{ c.value }}{{ c.unit }}</h4>
                                        <p class="font-size-12 mb-0 mt-1 text-muted text-truncate d-flex align-items-center gap-1">
                                            <template v-if="c.delta">
                                                <Icon :icon="c.delta.up ? 'ri:arrow-up-line' : 'ri:arrow-down-line'" :class="c.delta.up ? 'text-success' : 'text-danger'" />
                                                <span>{{ c.delta.text }} vs {{ c.compare }}</span>
                                            </template>
                                            <span v-else>{{ c.note }}</span>
                                        </p>
                                    </template>
                                </div>
                                <span class="avatar-sm flex-shrink-0 ms-2">
                                    <span class="avatar-title rounded-circle tone-chip font-size-22" :style="{ '--tone': c.tone }">
                                        <Icon :icon="c.icon" />
                                    </span>
                                </span>
                            </div>
                            <HighchartBasic v-if="data && c.chart" class="mt-2" :options="c.chart" :height="54" :label="`${c.title} by month`" />
                        </div>
                    </div>
                </div>
            </div>

            <!-- Walk-ins vs registered + how recently they came in -->
            <div class="row g-3 mb-3">
                <div class="col-xl-8">
                    <div class="card flat-card mb-0 h-100">
                        <div class="card-body">
                            <div class="d-flex align-items-start justify-content-between gap-2 flex-wrap mb-2">
                                <div>
                                    <h5 class="font-size-15 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                                        <Icon icon="ri:walk-line" class="text-primary" />Walk-ins vs registered customers
                                        <span v-if="data" class="badge bg-light text-muted border fw-medium font-size-11 ms-1">{{ byLabel }}</span>
                                    </h5>
                                    <p class="text-muted font-size-12 mb-0">Sales with no customer picked are walk-ins. Point at a bar to read it.</p>
                                </div>
                                <div class="ps-segmented" role="tablist" aria-label="What to compare">
                                    <button
                                        v-for="m in WALK_MODES"
                                        :key="m.key"
                                        type="button"
                                        class="ps-segmented-btn"
                                        :class="{ 'is-active': walkMode === m.key }"
                                        @click="walkMode = m.key"
                                    >{{ m.label }}</button>
                                </div>
                            </div>
                            <!-- The two totals, given room: period once above, a divider between, a rule before the chart.
                                 They double as the legend, so the chart itself has none. -->
                            <div v-if="data" class="ins-figs mt-3 mb-3 pb-3">
                                <div class="text-muted font-size-12 mb-2">{{ periodLabel }}</div>
                                <div class="d-flex flex-wrap align-items-stretch">
                                    <div class="ins-fig pe-4">
                                        <div class="text-muted font-size-13 mb-1"><span class="ins-dot me-2" :style="{ background: C.reg }"></span>Registered</div>
                                        <div class="fs-4 fw-bold text-dark ins-num lh-sm">{{ kes(walkTotals.regAmt) }}</div>
                                        <div class="text-muted font-size-12 mt-1">{{ plural(walkTotals.regN, 'sale', 'sales') }} · {{ kes(walkTotals.regAvg) }} each</div>
                                    </div>
                                    <div class="ins-fig ps-4">
                                        <div class="text-muted font-size-13 mb-1"><span class="ins-dot me-2" :style="{ background: '#8a97ad' }"></span>Walk-ins</div>
                                        <div class="fs-4 fw-bold text-dark ins-num lh-sm">{{ kes(walkTotals.walkAmt) }}</div>
                                        <div class="text-muted font-size-12 mt-1">{{ plural(walkTotals.walkN, 'sale', 'sales') }} · {{ kes(walkTotals.walkAvg) }} each</div>
                                    </div>
                                </div>
                            </div>
                            <SkeletonLoader v-if="loading && !data" width="100%" height="260px" custom-radius="8px" />
                            <HighchartBasic v-else :key="`walk-${walkMode}-${granularity}-${weekdayMode}`" :options="walkOptions" :height="260" label="Walk-ins versus registered customers chart" />
                        </div>
                    </div>
                </div>

                <div class="col-xl-4">
                    <div class="card flat-card mb-0 h-100">
                        <div class="card-body d-flex flex-column">
                            <h5 class="font-size-15 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                                <Icon icon="ri:pulse-line" class="text-primary" />How recently they came in
                            </h5>
                            <p class="text-muted font-size-12 mb-2">By each customer's last visit.</p>
                            <SkeletonLoader v-if="loading && !data" width="100%" height="220px" custom-radius="8px" />
                            <template v-else>
                                <HighchartBasic :options="recencyOptions" :height="200" label="Customer recency chart" />
                                <div class="d-flex flex-column gap-1 mt-1">
                                    <div v-for="s in recencyRows" :key="s.key" class="d-flex align-items-center justify-content-between font-size-13">
                                        <span class="d-flex align-items-center gap-2">
                                            <span class="ins-dot" :style="{ background: s.color }"></span>{{ s.label }}
                                            <small class="text-muted">{{ s.hint }}</small>
                                        </span>
                                        <span class="fw-semibold text-dark ins-num">{{ num(s.value) }}</span>
                                    </div>
                                </div>
                                <div v-if="data.recency.dormant > 0" class="ins-tip mt-3">
                                    <Icon icon="ri:lightbulb-flash-line" class="flex-shrink-0" />
                                    <span>{{ num(data.recency.dormant) }} {{ data.recency.dormant === 1 ? 'customer hasn’t' : 'customers haven’t' }} been in for 3+ months. A win-back offer could bring them back.</span>
                                </div>
                            </template>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Birthdays wheel + who's in the picked month -->
            <div class="row g-3 mb-3">
                <div class="col-xl-7">
                    <div class="card flat-card mb-0 h-100">
                        <div class="card-body">
                            <h5 class="font-size-15 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                                <Icon icon="ri:cake-2-line" class="text-primary" />Birthdays through the year
                            </h5>
                            <p class="text-muted font-size-12 mb-1">January is at the top, the year runs clockwise. Click a month to see who.</p>
                            <SkeletonLoader v-if="loading && !data" width="100%" height="300px" custom-radius="8px" />
                            <template v-else>
                                <HighchartBasic :options="birthdayWheel" :height="320" label="Birthdays by month wheel" />
                                <p v-if="!birthdaysTotal" class="text-muted font-size-12 mb-0">No birthdays saved yet. Add them when registering customers.</p>
                            </template>
                        </div>
                    </div>
                </div>
                <div class="col-xl-5">
                    <div class="card flat-card mb-0 h-100">
                        <div class="card-body d-flex flex-column">
                            <div class="d-flex align-items-start justify-content-between gap-2 mb-2">
                                <div>
                                    <h5 class="font-size-15 fw-bold text-dark mb-1">Birthdays in {{ MONTH_FULL[pickedMonth - 1] }}</h5>
                                    <p class="text-muted font-size-12 mb-0">
                                        {{ num(birthdayCounts[pickedMonth - 1]) }} {{ birthdayCounts[pickedMonth - 1] === 1 ? 'customer' : 'customers' }}
                                        <template v-if="pickedMonth === thisMonth"> · this month</template>
                                    </p>
                                </div>
                                <button type="button" class="btn btn-sm btn-white border text-nowrap" @click="emit('filter', { birthMonth: pickedMonth })">
                                    Open the list
                                </button>
                            </div>
                            <SkeletonLoader v-if="bdayLoading" type="text" :lines="5" height="16px" />
                            <div v-else-if="!bdayPeople.length" class="text-center text-muted font-size-13 py-4 my-auto">
                                <Icon icon="ri:cake-line" class="fs-2 d-block mx-auto mb-1 opacity-50" />
                                No birthdays saved for {{ MONTH_FULL[pickedMonth - 1] }}.
                            </div>
                            <div v-else class="d-flex flex-column">
                                <a
                                    v-for="p in bdayPeople"
                                    :key="p.id"
                                    href="javascript:void(0);"
                                    class="ins-top text-reset text-decoration-none d-flex align-items-center justify-content-between gap-2"
                                    @click="emit('open-customer', p)"
                                >
                                    <span class="d-flex align-items-center gap-2 min-w-0">
                                        <span class="ins-date">{{ p.birth_day }}<small>{{ MONTH_SHORT[pickedMonth - 1] }}</small></span>
                                        <!-- Name, then tier and gender on a small line under it (9 Dec 2026) -->
                                        <span class="min-w-0">
                                            <span class="d-block fw-semibold text-dark text-truncate font-size-13">{{ p.name }}</span>
                                            <span class="d-flex align-items-center gap-1 font-size-12 text-muted text-truncate">
                                                <Icon :icon="tierOf(p).icon" :style="{ color: tierOf(p).color }" />
                                                <span :style="{ color: tierOf(p).key === 'none' ? undefined : tierOf(p).color }" class="fw-medium">{{ tierOf(p).label }}</span>
                                                <span>·</span>
                                                <span>{{ p.customer_type === 'business' ? 'Organisation' : (p.gender ? genderText(p.gender) : 'Gender not given') }}</span>
                                            </span>
                                        </span>
                                    </span>
                                    <small class="text-muted text-nowrap">{{ p.phone }}</small>
                                </a>
                                <a
                                    v-if="bdayAll.length > bdayPeople.length"
                                    href="javascript:void(0);"
                                    class="font-size-12 text-decoration-none mt-1"
                                    @click="emit('filter', { birthMonth: pickedMonth })"
                                >+{{ num(bdayAll.length - bdayPeople.length) }} more · open the list</a>
                            </div>

                        </div>
                    </div>
                </div>
            </div>

            <!-- New vs returning -->
            <div class="row g-3 mb-3">
                <div class="col-12">
                    <div class="card flat-card mb-0">
                        <div class="card-body">
                            <div class="row g-3 align-items-center">
                                <div class="col-lg-9">
                                    <h5 class="font-size-15 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                                        <Icon icon="ri:repeat-line" class="text-primary" />Coming back vs first time
                                        <span v-if="data" class="badge bg-light text-muted border fw-medium font-size-11 ms-1">{{ byLabel }}</span>
                                    </h5>
                                    <p class="text-muted font-size-12 mb-2">Registered customers who bought, {{ weekdayMode ? 'added up by weekday' : periodLabel }}.</p>
                                    <SkeletonLoader v-if="loading && !data" width="100%" height="240px" custom-radius="8px" />
                                    <HighchartBasic v-else :key="`buyers-${granularity}-${weekdayMode}`" :options="buyersOptions" :height="250" label="Returning and first-time buyers chart" />
                                </div>
                                <div class="col-lg-3 text-center">
                                    <HighchartBasic v-if="data" :options="comebackRing" :height="170" :label="`${buyersNow.repeatPct ?? 0}% came back`" />
                                    <p class="text-muted font-size-12 mb-0 mt-2" v-html="buyersNow.sentence"></p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Do new customers come back? + who registers customers -->
            <div class="row g-3 mb-3">
                <div class="col-xl-7">
                    <div class="card flat-card mb-0 h-100">
                        <div class="card-body">
                            <h5 class="font-size-15 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                                <Icon icon="ri:grid-line" class="text-primary" />Do new customers come back?
                                <span v-if="data" class="badge bg-light text-muted border fw-medium font-size-11 ms-1">{{ cohortUnit.chip }}</span>
                            </h5>
                            <p class="text-muted font-size-12 mb-3">Each row is the customers registered that {{ cohortUnit.one }}. Each box is how many of them bought again that many {{ cohortUnit.many }} later.<template v-if="data && cohortUnit.one === 'day'"> Daily groups are small, so read single days with care.</template></p>
                            <SkeletonLoader v-if="loading && !data" type="text" :lines="6" height="18px" />
                            <!-- A plain grid reads best here (Kelvin, 8 Dec). Rows follow the range (9 Dec): latest 7 days, 8 weeks or 6 months -->
                            <div v-else class="table-responsive">
                                <table class="ins-cohort">
                                    <thead>
                                        <tr>
                                            <th class="text-start">Registered in</th>
                                            <th v-for="o in cohortCols" :key="`h-${o}`">{{ o === 0 ? `Same ${cohortUnit.one}` : `${o} ${o === 1 ? cohortUnit.one : cohortUnit.many} later` }}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="r in data.retention" :key="r.period || r.month">
                                            <th class="text-start text-nowrap">
                                                {{ cohortRowLabel(r.period || r.month) }}
                                                <small class="text-muted d-block fw-normal">{{ num(r.size) }} {{ r.size === 1 ? 'customer' : 'customers' }}</small>
                                            </th>
                                            <td v-for="o in cohortCols" :key="`${r.month}-${o}`">
                                                <span
                                                    v-if="r.cells[o]"
                                                    class="ins-cell"
                                                    :style="cohortStyle(r.cells[o].pct)"
                                                    :title="cohortTip(r, r.cells[o])"
                                                >{{ r.cells[o].pct === null ? '—' : `${Math.round(r.cells[o].pct)}%` }}</span>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="col-xl-5">
                    <div class="card flat-card mb-0 h-100">
                        <div class="card-body">
                            <h5 class="font-size-15 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                                <Icon icon="ri:user-star-line" class="text-primary" />Who registers customers
                            </h5>
                            <p class="text-muted font-size-12 mb-3">Of the sales each person rang up ({{ periodLabel }}), how many had a customer attached.</p>
                            <SkeletonLoader v-if="loading && !data" type="text" :lines="5" height="18px" />
                            <div v-else-if="!staffRows.length" class="text-center text-muted font-size-13 py-4">
                                <Icon icon="ri:team-line" class="fs-2 d-block mx-auto mb-1 opacity-50" />
                                No sales or sign-ups in this period yet.
                            </div>
                            <template v-else>
                                <!-- Small teams (often two people): plain bars, then each person in words.
                                     Bigger teams: a lollipop per person against the team line. -->
                                <HighchartBasic :options="staffOptions" :height="Math.max(140, staffRows.length * (staffRows.length <= 3 ? 52 : 38) + 50)" label="Customer registration by staff chart" />
                                <div v-if="staffRows.length <= 3" class="d-flex flex-column gap-1 mt-2">
                                    <small v-for="s in staffRows" :key="s.user_id" class="text-muted d-flex gap-2">
                                        <span class="ins-dot flex-shrink-0 mt-1" :style="{ background: s.tone }"></span>
                                        <span><b class="text-dark">{{ s.name }}:</b> <span v-html="s.sentence"></span></span>
                                    </small>
                                </div>
                            </template>
                            <div v-if="staffFlag" class="ins-tip mt-3">
                                <Icon icon="ri:error-warning-line" class="flex-shrink-0" />
                                <span v-html="staffFlag"></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Money owed by age + who owes the most -->
            <div class="row g-3 mb-3">
                <div class="col-xl-7">
                    <div class="card flat-card mb-0 h-100">
                        <div class="card-body">
                            <h5 class="font-size-15 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                                <Icon icon="ri:hourglass-line" class="text-primary" />Money owed, by how long
                            </h5>
                            <p class="text-muted font-size-12 mb-3">Unpaid credit sales and open tabs, today. The older it is, the harder it is to collect.</p>
                            <SkeletonLoader v-if="loading && !data" width="100%" height="160px" custom-radius="8px" />
                            <template v-else>
                                <div class="fs-4 fw-bold text-dark ins-num mb-2">{{ kes(owedTotal) }} <small class="text-muted fw-normal font-size-13">owed in all</small></div>
                                <HighchartBasic :options="owedOptions" :height="110" label="Money owed by age chart" />
                                <div class="row g-2 mt-1">
                                    <div v-for="b in owedRows" :key="b.key" class="col-4">
                                        <div class="text-muted font-size-12"><span class="ins-dot me-1" :style="{ background: b.color }"></span>{{ b.label }}</div>
                                        <div class="fw-bold text-dark ins-num">{{ kes(b.value) }}</div>
                                    </div>
                                </div>
                            </template>
                        </div>
                    </div>
                </div>
                <div class="col-xl-5">
                    <div class="card flat-card mb-0 h-100">
                        <div class="card-body">
                            <h5 class="font-size-15 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                                <Icon icon="ri:hand-coin-line" class="text-primary" />Owe the most
                            </h5>
                            <p class="text-muted font-size-12 mb-3">Click a name to open their details.</p>
                            <SkeletonLoader v-if="loading && !data" type="text" :lines="5" height="16px" />
                            <div v-else-if="!data.top_debtors.length" class="text-center text-muted font-size-13 py-4">
                                <Icon icon="ri:checkbox-circle-line" class="fs-2 d-block mx-auto mb-1 text-success" />
                                Nobody owes you anything right now.
                            </div>
                            <div v-else class="d-flex flex-column">
                                <a
                                    v-for="d in data.top_debtors"
                                    :key="d.id"
                                    href="javascript:void(0);"
                                    class="ins-top text-reset text-decoration-none d-flex align-items-center justify-content-between gap-2"
                                    @click="emit('open-customer', { id: d.id, name: d.name })"
                                >
                                    <span class="min-w-0">
                                        <span class="fw-semibold text-dark text-truncate d-block font-size-13">{{ d.name }}</span>
                                        <small :class="(d.oldest_days || 0) > 30 ? 'text-danger' : 'text-muted'">{{ owedSince(d.oldest_days) }}</small>
                                    </span>
                                    <span class="fw-bold text-dark ins-num font-size-13 flex-shrink-0">{{ kes(d.amount) }}</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Mix -->
            <div class="row g-3 mb-3">
                <div class="col-md-6">
                    <div class="card flat-card mb-0 h-100">
                        <div class="card-body">
                            <h5 class="font-size-15 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                                <Icon icon="ri:group-line" class="text-primary" />People and organisations
                            </h5>
                            <p class="text-muted font-size-12 mb-2">Click a slice to list them.</p>
                            <SkeletonLoader v-if="loading && !data" width="100%" height="200px" custom-radius="8px" />
                            <template v-else>
                                <HighchartBasic :options="mixOptions" :height="200" label="People and organisations chart" />
                                <div v-if="data.industries.length" class="mt-2">
                                    <div class="text-muted font-size-12 mb-1">Organisations by industry</div>
                                    <div class="d-flex flex-wrap gap-1">
                                        <span v-for="ind in data.industries" :key="ind.industry" class="badge bg-light text-dark border fw-medium font-size-11">
                                            {{ ind.industry }} · {{ ind.count }}
                                        </span>
                                    </div>
                                </div>
                            </template>
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card flat-card mb-0 h-100">
                        <div class="card-body">
                            <h5 class="font-size-15 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                                <Icon icon="ri:user-heart-line" class="text-primary" />Gender
                            </h5>
                            <p class="text-muted font-size-12 mb-2">People only. Click a bar to list them.</p>
                            <SkeletonLoader v-if="loading && !data" width="100%" height="200px" custom-radius="8px" />
                            <template v-else>
                                <HighchartBasic :options="genderOptions" :height="190" label="Gender chart" />
                                <p v-if="genderUnknownPct >= 50" class="text-muted font-size-12 mb-0 mt-2">
                                    {{ genderUnknownPct }}% haven't said. Ask at the counter or add it when you next edit their details.
                                </p>
                            </template>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Loyalty tiers (9 Dec 2026): always today, since points are a running balance.
                 Tiers come from the API's ladder; click a tier to list those customers. -->
            <div class="row g-3 mt-0">
                <div class="col-12">
                    <div class="card flat-card mb-0">
                        <div class="card-body">
                            <div class="d-flex align-items-start justify-content-between gap-3 flex-wrap">
                                <div>
                                    <h5 class="font-size-15 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                                        <Icon icon="ri:award-line" class="text-primary" />Loyalty tiers
                                        <span class="badge bg-light text-muted border fw-medium font-size-11 ms-1">Today</span>
                                    </h5>
                                    <p class="text-muted font-size-12 mb-0">Where your customers sit on the points ladder. Click a tier to list them.</p>
                                </div>
                                <div v-if="data?.loyalty" class="d-flex gap-4">
                                    <div>
                                        <div class="text-muted font-size-12">Members with points</div>
                                        <div class="fs-5 fw-bold text-dark ins-num lh-sm">{{ num(data.loyalty.members) }} <small class="text-muted fw-normal font-size-12">of {{ num(data.loyalty.customers) }}</small></div>
                                    </div>
                                    <div>
                                        <div class="text-muted font-size-12">Points held</div>
                                        <div class="fs-5 fw-bold text-dark ins-num lh-sm">{{ num(data.loyalty.points_held) }}</div>
                                    </div>
                                </div>
                            </div>
                            <SkeletonLoader v-if="loading && !data" width="100%" height="180px" custom-radius="8px" class="mt-3" />
                            <div v-else-if="data?.loyalty" class="row g-4 mt-1">
                                <div class="col-lg-7">
                                    <div class="ins-tier-row text-muted font-size-11 mb-1">
                                        <span>Tier</span><span>Customers</span><span class="text-end">Avg spend, 90 days</span>
                                    </div>
                                    <a
                                        v-for="t in loyaltyRows"
                                        :key="t.key"
                                        href="javascript:void(0);"
                                        class="ins-tier-row ins-tier-link text-reset text-decoration-none"
                                        :title="`${t.label} · ${plural(t.count, 'customer', 'customers')} · ${kes(t.avg)} avg`"
                                        @click="emit('filter', { loyalty: t.key })"
                                    >
                                        <span class="font-size-13" :class="t.key === 'none' ? 'text-muted' : 'text-dark fw-medium'">
                                            <Icon :icon="t.icon" class="me-1" :style="{ color: t.color }" />{{ t.label }}
                                            <small class="text-muted fw-normal ms-1">{{ t.range }}</small>
                                        </span>
                                        <span class="d-flex align-items-center gap-2 min-w-0">
                                            <span class="ins-tier-bar" :style="{ width: t.w, background: t.color }"></span>
                                            <b class="text-dark font-size-13">{{ num(t.count) }}</b>
                                            <small class="text-muted">{{ t.pct }}%</small>
                                        </span>
                                        <span class="text-end font-size-13" :class="t.key === 'none' ? 'text-muted' : 'text-dark'">{{ kes(t.avg) }}</span>
                                    </a>
                                </div>
                                <div class="col-lg-5">
                                    <div class="ins-near h-100">
                                        <div class="fw-semibold text-dark font-size-13">Close to the next tier</div>
                                        <div class="text-muted font-size-12 mb-3">A nudge now could move them up.</div>
                                        <div v-if="!nearNext.length" class="text-muted font-size-13 py-3">
                                            <Icon icon="ri:seedling-line" class="me-1" />No one is within reach of the next tier yet.
                                        </div>
                                        <a
                                            v-for="c in nearNext"
                                            :key="c.id"
                                            href="javascript:void(0);"
                                            class="d-block text-reset text-decoration-none mb-3"
                                            @click="emit('open-customer', { id: c.id, name: c.name })"
                                        >
                                            <span class="d-flex justify-content-between gap-2 font-size-13">
                                                <span class="text-dark text-truncate">{{ c.name }}</span>
                                                <span class="text-muted font-size-12 text-nowrap">{{ num(c.points_to_next) }} pts to {{ c.nextLabel }}</span>
                                            </span>
                                            <span class="ins-bar d-block mt-1"><span class="ins-bar-fill d-block" :style="{ width: `${c.progress_pct}%`, background: c.color }"></span></span>
                                        </a>
                                        <div class="text-muted font-size-11 mt-1">1 point per KES 100 spent</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            </template>
        </template>
    </div>
</template>


<script setup>
import { ref, computed, toRefs, watch } from 'vue'
import { Icon } from '@iconify/vue'
import SkeletonLoader from '@/components/Loaders/SkeletonLoader.vue'
import HighchartBasic from '@/components/Charts/Highchart.Basic.vue'
import FieldHelpTip from '@/components/Guidance/FieldHelpTip.vue'
import CustomersAPI from '@/api/customers'
import { formatKES } from '@/utils/currency'
import { PRIMARY, HEAT, TIP_BOX, tipRow, tipTitle, shortTip, speakingTooltip } from '@/utils/chartTips'

// The page fetches GET /customers/insights once and renders this twice:
// section="top" (growth chart + top customers, under the stat cards) and
// section="more" (the Insights view inside the main card).
const props = defineProps({
    section: { type: String, default: 'more' }, // the Insights view (the growth / top-customers row was removed 8 Dec)
    data: { type: Object, default: null },
    loading: { type: Boolean, default: false },
    error: { type: String, default: '' },
    // Up to 31 days: add up the days by weekday (Mon–Sun) instead of one bar per date
    byWeekday: { type: Boolean, default: false },
})
const emit = defineEmits(['open-customer', 'filter', 'retry'])
const { data, loading, error, byWeekday } = toRefs(props)

// One colour per idea, used the same way on every chart
// Colours checked with the dataviz validator (8 Dec 2026): every pair shown together passes
// colour-blind separation, normal-vision separation and 3:1 contrast on white. Ordered
// ramps (money owed by age, recency, cohorts) are one hue, light to dark.
const C = {
    reg: PRIMARY, walk: '#c5d0e3',                 // registered vs walk-ins: primary / a subtle grey-blue (Kelvin, 8 Dec)
    back: '#6a4ce2', first: '#00866b',             // coming back / first time: violet / teal
    org: '#00866b',                                // organisations (people stay blue)
    female: '#c2185b', male: PRIMARY, pnts: '#e8590c',
    neutral: '#6b7280',                            // "not given" / "never visited": a grey that still clears 3:1
    owed: ['#f0954a', '#d9480f', '#8a2c06'],       // this week → 8–30 days → over a month
    recency: ['#0f4a96', '#338ced', '#84b9f3'],    // active → cooling → dormant
    bday: PRIMARY, bdayBase: '#c5d0e3',            // birthdays: this month primary, other months subtle
    above: PRIMARY, below: '#e8590c',              // staff at/above vs below the team
    track: '#eef0f4',
}
// Cohort heat ramp: HEAT from utils/chartTips.js
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTH_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const thisMonth = new Date().getMonth() + 1

const num = (v) => Number(v || 0).toLocaleString('en-KE')
const kes = (v) => formatKES(Number(v || 0), { showDecimals: false })
// Axis ticks: KES 6K, KES 1.2M
const kesAxis = (v) => formatKES(Number(v || 0), { showDecimals: false, compactNotation: true })
const plural = (n, one, many) => `${num(n)} ${Number(n) === 1 ? one : many}`

// "2026-03" → "Mar" on an axis ("Mar 2025" when the range spans two years); "March 2026" in words
function monthLabel(key, withYear = false) {
    const [y, m] = String(key).split('-').map(Number)
    return withYear ? `${MONTH_SHORT[m - 1]} ${y}` : MONTH_SHORT[m - 1]
}
function monthFull(key) {
    const [y, m] = String(key).split('-').map(Number)
    return `${MONTH_FULL[m - 1]} ${y}`
}
// ---- Time buckets (9 Dec 2026): the API groups by day (≤31 days), week (≤92) or month ----
// Keys: month "2026-03", day/week "2026-12-03" (a week is keyed by its first day), weekday "wd:1".
const DOW_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DOW_PLURAL = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays']
const parseDay = (key) => { const [y, m, d] = String(key).split('-').map(Number); return new Date(y, m - 1, d) }
const granularity = computed(() => data.value?.granularity || 'month')
const weekdayMode = computed(() => byWeekday.value && granularity.value === 'day')
const weekStartDow = computed(() => ({ monday: 1, sunday: 0, saturday: 6 })[data.value?.week_starts_on] ?? 1)

// Add up daily rows by weekday, Monday (or the business's week start) first
function byDow(rows, sumKeys, finish) {
    const order = Array.from({ length: 7 }, (_, k) => (weekStartDow.value + k) % 7)
    const acc = Object.fromEntries(order.map((d) => [d, Object.fromEntries(sumKeys.map((k) => [k, 0]))]))
    rows.forEach((r) => { const d = parseDay(r.period || r.month).getDay(); sumKeys.forEach((k) => { acc[d][k] += Number(r[k] || 0) }) })
    return order.map((d) => finish({ period: `wd:${d}`, month: `wd:${d}`, ...acc[d] }))
}
// The series every timeline chart draws from (data as sent, or summed by weekday)
const series = computed(() => {
    const d = data.value || {}
    if (!weekdayMode.value) return { walkins: d.walkins || [], buyers: d.buyers || [], acquisition: d.acquisition || [] }
    return {
        walkins: byDow(d.walkins || [], ['walkin_sales', 'walkin_amount', 'registered_sales', 'registered_amount'], (r) => ({
            ...r,
            walkin_avg: r.walkin_sales ? r.walkin_amount / r.walkin_sales : 0,
            registered_avg: r.registered_sales ? r.registered_amount / r.registered_sales : 0,
        })),
        buyers: byDow(d.buyers || [], ['active', 'first_time', 'returning'], (r) => r),
        acquisition: byDow(d.acquisition || [], ['new'], (r) => r),
    }
})
const bucketKeys = computed(() => series.value.walkins.map((r) => r.period || r.month))
const spansYears = computed(() => {
    const k = bucketKeys.value
    return granularity.value === 'month' && k.length > 0 && k[0].slice(0, 4) !== k[k.length - 1].slice(0, 4)
})
// Axis label: Mon / Tue 3 / 2 Dec / Mar (Mar 2025 when months span two years)
function axisLabel(key) {
    if (String(key).startsWith('wd:')) return DOW_SHORT[Number(key.slice(3))]
    if (granularity.value === 'month') return monthLabel(key, spansYears.value)
    const dt = parseDay(key)
    return granularity.value === 'week' ? `${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]}` : `${DOW_SHORT[dt.getDay()]} ${dt.getDate()}`
}
// Tooltip title: Mondays / Tue 3 Dec / Week of 2 Dec / Dec 2026
function periodTip(key) {
    if (String(key).startsWith('wd:')) return DOW_PLURAL[Number(key.slice(3))]
    if (granularity.value === 'month') return monthLabel(key, true)
    const dt = parseDay(key)
    const dm = `${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]}`
    return granularity.value === 'week' ? `Week of ${dm}` : `${DOW_SHORT[dt.getDay()]} ${dm}`
}
const labels = computed(() => bucketKeys.value.map(axisLabel))
// "By day" / "By week" / "By month" / "By weekday" chip on the adaptive charts
const byLabel = computed(() => (weekdayMode.value ? 'By weekday' : { day: 'By day', week: 'By week', month: 'By month' }[granularity.value]))
// The picked period in words, e.g. "3 – 9 Dec 2026", "10 Nov – 9 Dec 2026", "1 Jan 2025 – 9 Dec 2026"
const periodLabel = computed(() => {
    const f = data.value?.from, t = data.value?.to
    if (!f || !t) return ''
    const a = parseDay(f), b = parseDay(t)
    const tail = `${b.getDate()} ${MONTH_SHORT[b.getMonth()]} ${b.getFullYear()}`
    if (f === t) return tail
    if (a.getFullYear() !== b.getFullYear()) return `${a.getDate()} ${MONTH_SHORT[a.getMonth()]} ${a.getFullYear()} – ${tail}`
    return a.getMonth() === b.getMonth() ? `${a.getDate()} – ${tail}` : `${a.getDate()} ${MONTH_SHORT[a.getMonth()]} – ${tail}`
})
// What the cards compare against: "the 7 days before" / "the period before"
const compareLabel = computed(() => {
    const f = data.value?.from, t = data.value?.to
    if (!f || !t) return 'the period before'
    const days = Math.round((parseDay(t) - parseDay(f)) / 86400000) + 1
    return days <= 92 ? `the ${days} ${days === 1 ? 'day' : 'days'} before` : 'the period before'
})

// Tooltips: column title on top, one line per item, figure in bold (shared rules: utils/chartTips.js)
// "Dec 2026": short month + year keeps tooltips on one line
const monthTip = (key) => periodTip(key)




// ---- Walk-ins vs registered ----
const WALK_MODES = [
    { key: 'share', label: 'Share' },
    { key: 'spend', label: 'Spend' },
    { key: 'avg', label: 'Per sale' },
]
const walkMode = ref('spend')
const walkTotals = computed(() => {
    const w = series.value.walkins
    const t = w.reduce((s, r) => ({
        walkN: s.walkN + r.walkin_sales, walkAmt: s.walkAmt + r.walkin_amount,
        regN: s.regN + r.registered_sales, regAmt: s.regAmt + r.registered_amount,
    }), { walkN: 0, walkAmt: 0, regN: 0, regAmt: 0 })
    return { ...t, walkAvg: t.walkN ? t.walkAmt / t.walkN : 0, regAvg: t.regN ? t.regAmt / t.regN : 0 }
})
// Walk-ins tooltip: one line, the month then both groups' figures for the view shown
function walkSentence(r) {
    if (!(r.walkin_amount + r.registered_amount)) return shortTip(monthTip(r.period || r.month), ['<div>No sales</div>'])
    const mode = walkMode.value
    const total = r.walkin_amount + r.registered_amount
    const val = (amt, avg) => (mode === 'share' ? `${Math.round((amt / total) * 100)}%` : mode === 'avg' ? kes(avg) : kes(amt))
    return shortTip(monthTip(r.period || r.month), [
        tipRow('Registered', val(r.registered_amount, r.registered_avg), C.reg),
        tipRow('Walk-ins', val(r.walkin_amount, r.walkin_avg), '#8a97ad'),
    ])
}
const walkOptions = computed(() => {
    const w = series.value.walkins
    const mode = walkMode.value
    const base = {
        legend: { enabled: false },
        xAxis: { categories: labels.value, crosshair: { color: '#f1f3f7' } },
        tooltip: speakingTooltip((i) => walkSentence(w[i])),
    }
    if (mode === 'share') {
        return {
            ...base,
            chart: { type: 'column' },
            yAxis: { min: 0, max: 100, labels: { format: '{value}%' } },
            plotOptions: { column: { stacking: 'percent', borderRadius: 3, borderWidth: 0, pointPadding: 0.1, groupPadding: 0.1 } },
            series: [
                { name: 'Walk-ins', data: w.map((r) => r.walkin_amount), color: C.walk },
                { name: 'Registered', data: w.map((r) => r.registered_amount), color: C.reg },
            ],
        }
    }
    // Per sale: side-by-side bars like Spend (the design keeps this card as bars in every mode)
    if (mode === 'avg') {
        return {
            ...base,
            chart: { type: 'column' },
            yAxis: { min: 0, labels: { formatter() { return kesAxis(this.value) } } },
            plotOptions: { column: { borderRadius: 4, borderWidth: 0, pointPadding: 0.06, groupPadding: 0.16 } },
            series: [
                { name: 'Registered, per sale', data: w.map((r) => r.registered_avg), color: C.reg },
                { name: 'Walk-in, per sale', data: w.map((r) => r.walkin_avg), color: C.walk },
            ],
        }
    }
    return {
        ...base,
        chart: { type: 'column' },
        yAxis: { min: 0, labels: { formatter() { return kesAxis(this.value) } } },
        plotOptions: { column: { borderRadius: 4, borderWidth: 0, pointPadding: 0.06, groupPadding: 0.16 } },
        // Registered first, then walk-ins, as on the design
        series: [
            { name: 'Registered', data: w.map((r) => r.registered_amount), color: C.reg },
            { name: 'Walk-ins', data: w.map((r) => r.walkin_amount), color: C.walk },
        ],
    }
})

// ---- Recency ----
const recencyRows = computed(() => {
    const r = data.value?.recency || {}
    return [
        { key: 'active', label: 'Active', hint: 'last 30 days', value: r.active || 0, color: C.recency[0], say: 'came in during the last 30 days' },
        { key: 'cooling', label: 'Cooling', hint: '31–90 days', value: r.cooling || 0, color: C.recency[1], say: 'last came in 1 to 3 months ago' },
        { key: 'dormant', label: 'Dormant', hint: '90+ days', value: r.dormant || 0, color: C.recency[2], say: 'haven’t been in for over 3 months' },
        { key: 'never', label: 'Never visited', hint: '', value: r.never || 0, color: C.neutral, say: 'were registered but have no visit recorded' },
    ]
})
function donut(points, centerTitle, onClick, say) {
    const total = points.reduce((s, p) => s + p.y, 0)
    return {
        chart: {
            type: 'pie',
            events: {
                render() {
                    const c = this
                    const x = c.plotLeft + c.plotWidth / 2
                    const y = c.plotTop + c.plotHeight / 2
                    if (!c.centerLabel) c.centerLabel = c.renderer.text('', 0, 0).css({ textAlign: 'center' }).attr({ align: 'center', zIndex: 5 }).add()
                    c.centerLabel.attr({
                        text: `<span style="font-size:20px;font-weight:700;fill:#343a40">${num(total)}</span><br/><span style="font-size:11px;fill:#74788d">${centerTitle}</span>`,
                        x,
                        y: y - 4,
                    })
                },
            },
        },
        tooltip: {
            formatter() {
                const pt = this.point || this
                const pct = total ? Math.round((pt.y / total) * 100) : 0
                return `<div style="${TIP_BOX}">${tipTitle(pt.name)}<b style="color:#212529">${num(pt.y)}</b> (${pct}%)</div>`
            },
        },
        plotOptions: {
            pie: {
                innerSize: '68%', borderWidth: 2, borderColor: '#fff', borderRadius: 4,
                dataLabels: { enabled: false }, showInLegend: false, cursor: onClick ? 'pointer' : undefined,
                point: { events: onClick ? { click() { onClick(this) } } : {} },
            },
        },
        series: [{ name: centerTitle, data: total ? points : [{ name: 'None yet', y: 1, color: C.track }] }],
    }
}
const recencyOptions = computed(() => donut(
    recencyRows.value.map((s) => ({ name: s.label, y: s.value, color: s.color, say: s.say })),
    'customers',
))

// ---- New vs returning ----
const buyersNow = computed(() => {
    const c = data.value?.period?.current
    if (!c || !c.buyers) return { repeatPct: null, sentence: 'No registered customers bought in this period.' }
    return {
        repeatPct: Math.round(c.returning_pct),
        sentence: `Of the <b>${plural(c.buyers, 'registered customer', 'registered customers')}</b> who bought (${periodLabel.value}), <b>${num(c.returning)}</b> had bought before.`,
    }
})
// The picked period's coming-back rate as a Highcharts ring: coming back vs first time
const comebackRing = computed(() => {
    const c = data.value?.period?.current || { buyers: 0, returning: 0, first_time: 0 }
    const last = { active: c.buyers, returning: c.returning, first_time: c.first_time }
    const pct = buyersNow.value.repeatPct
    return {
        chart: {
            type: 'pie',
            events: {
                render() {
                    const c = this
                    if (!c.centerLabel) c.centerLabel = c.renderer.text('', 0, 0).attr({ align: 'center', zIndex: 5 }).add()
                    c.centerLabel.attr({
                        text: `<span style="font-size:22px;font-weight:700;fill:#343a40">${pct === null ? '—' : `${pct}%`}</span><br/><span style="font-size:11px;fill:#495057">came back</span>`,
                        x: c.plotLeft + c.plotWidth / 2,
                        y: c.plotTop + c.plotHeight / 2 - 4,
                    })
                },
            },
        },
        tooltip: {
            formatter() {
                const pt = this.point || this
                return `<div style="${TIP_BOX}">${tipTitle(pt.name)}<b style="color:#212529">${num(pt.y)}</b></div>`
            },
        },
        plotOptions: { pie: { innerSize: '72%', borderWidth: 2, borderColor: '#fff', dataLabels: { enabled: false } } },
        series: [{
            name: 'Buyers',
            data: last.active
                ? [{ name: 'Coming back', y: last.returning, color: C.back }, { name: 'First time', y: last.first_time, color: C.first }]
                : [{ name: 'None yet', y: 1, color: C.track }],
        }],
    }
})

const buyersOptions = computed(() => {
    const b = series.value.buyers
    return {
        chart: { type: 'areaspline' },
        legend: { align: 'right', verticalAlign: 'top' },
        xAxis: { categories: labels.value, crosshair: { color: '#f1f3f7' } },
        yAxis: { min: 0, allowDecimals: false },
        tooltip: speakingTooltip((i) => {
            const r = b[i]
            return shortTip(monthTip(r.period || r.month), [tipRow('Coming back', num(r.returning), C.back), tipRow('First time', num(r.first_time), C.first)])
        }),
        plotOptions: {
            areaspline: { lineWidth: 2.5, marker: { enabled: b.length <= 12, radius: 3, fillColor: '#fff', lineWidth: 2, lineColor: null } },
        },
        series: [
            {
                name: 'Coming back', data: b.map((r) => r.returning), color: C.back,
                fillColor: { linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 }, stops: [[0, 'rgba(106,76,226,.22)'], [1, 'rgba(106,76,226,0)']] },
            },
            { type: 'spline', name: 'First time', data: b.map((r) => r.first_time), color: C.first, dashStyle: 'ShortDash' },
        ],
    }
})

// ---- Headline cards ----
// Mini chart for a headline card: no axes, speaking tooltip, kind = area | bars | dots
function miniChart(kind, values, color, say, colors) {
    const base = {
        chart: { spacing: [4, 0, 2, 0] },
        legend: { enabled: false },
        xAxis: { visible: false, categories: labels.value },
        yAxis: { visible: false, min: 0, maxPadding: 0.1 },
        tooltip: { ...speakingTooltip(say, false), outside: true },
    }
    if (kind === 'bars') {
        return {
            ...base,
            plotOptions: { column: { borderRadius: 6, borderWidth: 0, pointPadding: 0.12, groupPadding: 0.04 } },
            series: [{ type: 'column', name: 'trend', data: values.map((y, k) => ({ y, color: colors[k] })) }],
        }
    }
    if (kind === 'dots') {
        return {
            ...base,
            plotOptions: {
                spline: { lineWidth: 2.5, marker: { enabled: true, radius: 4.5, symbol: 'circle', lineWidth: 2, lineColor: '#fff' } },
                column: { pointWidth: 2, borderWidth: 0, enableMouseTracking: false },
            },
            series: [
                // Thin stems under each point, like the reference's dotted drops
                { type: 'column', name: 'stem', data: values, color: `${color}40` },
                { type: 'spline', name: 'trend', data: values, color },
            ],
        }
    }
    return {
        ...base,
        plotOptions: {
            areaspline: {
                lineWidth: 2, marker: { enabled: false, states: { hover: { enabled: true, radius: 4 } } },
                fillColor: { linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 }, stops: [[0, `${color}38`], [1, `${color}00`]] },
            },
        },
        series: [{ type: 'areaspline', name: 'trend', data: values, color }],
    }
}
// "up 8%" / "down 3 pts" against last month; null when there's nothing to compare
function deltaOf(cur, prev, points = false) {
    if (prev === null || prev === undefined || cur === null || cur === undefined) return null
    if (points) {
        const d = Math.round(cur - prev)
        return d === 0 ? { text: 'no change', up: true } : { text: `${d > 0 ? 'up' : 'down'} ${Math.abs(d)} pts`, up: d > 0 }
    }
    if (!prev) return null
    const pct = Math.round(((cur - prev) / prev) * 1000) / 10
    return pct === 0 ? { text: 'no change', up: true } : { text: `${pct > 0 ? 'up' : 'down'} ${Math.abs(pct)}%`, up: pct > 0 }
}

const headlineCards = computed(() => {
    const w = series.value.walkins
    const b = series.value.buyers
    const a = series.value.acquisition
    const cur = data.value?.period?.current || {}
    const prev = data.value?.period?.previous || {}
    const cmp = compareLabel.value
    const cards = []

    // 1. Per sale: what a registered customer spent per sale in the period
    cards.push({
        key: 'walk', title: 'Per sale', subtitle: 'Registered customers', compare: cmp,
        icon: 'ri:shopping-basket-2-line', tone: C.reg,
        value: cur.registered_avg ? kes(cur.registered_avg) : '—', delta: deltaOf(cur.registered_avg, prev.registered_avg), note: 'no sales in this period',
        plain: cur.registered_avg && cur.walkin_avg ? `Registered ${kes(cur.registered_avg)} a sale · walk-ins ${kes(cur.walkin_avg)}` : 'Average sale for registered customers.',
        chart: w.length ? miniChart('area', w.map((r) => r.registered_avg), C.reg,
            (i) => shortTip(monthTip(w[i].period || w[i].month), [tipRow('Per sale', kes(w[i].registered_avg))])) : null,
    })

    // 2. Coming back: share of the period's registered buyers who had bought before
    const rate = (r) => (r.active ? Math.round((r.returning / r.active) * 100) : 0)
    const backPct = cur.returning_pct === null || cur.returning_pct === undefined ? null : Math.round(cur.returning_pct)
    const prevPct = prev.returning_pct === null || prev.returning_pct === undefined ? null : Math.round(prev.returning_pct)
    cards.push({
        key: 'back', title: 'Coming back', subtitle: 'Buyers who had bought before', compare: cmp,
        icon: 'ri:repeat-line', tone: C.back,
        value: backPct === null ? '—' : String(backPct), unit: backPct === null ? '' : '%', delta: deltaOf(backPct, prevPct, true), note: 'no buyers in this period',
        plain: 'Share of registered buyers in this period who had bought before.',
        // Latest bucket in full colour, earlier ones lighter; all the same by weekday
        chart: b.length ? miniChart('bars', b.map(rate), C.back,
            (i) => shortTip(monthTip(b[i].period || b[i].month), [tipRow('Came back', `${rate(b[i])}%`)]),
            b.map((_, k) => (weekdayMode.value || k === b.length - 1 ? C.back : '#a99bf0'))) : null,
    })

    // 3. New customers registered in the period
    cards.push({
        key: 'new', title: 'New customers', subtitle: 'Registered in this period', compare: cmp,
        icon: 'ri:user-add-line', tone: C.first,
        value: num(cur.new_customers || 0), delta: deltaOf(cur.new_customers ?? null, prev.new_customers ?? null), note: 'nothing to compare yet',
        plain: 'Customers registered in the picked period.',
        chart: a.length ? miniChart('dots', a.map((r) => r.new), C.first,
            (i) => shortTip(monthTip(a[i].period || a[i].month), [tipRow('New', num(a[i].new))])) : null,
    })
    return cards
})

// ---- Birthdays wheel ----
const birthdayCounts = computed(() => data.value?.birthdays_by_month || Array(12).fill(0))
const birthdaysTotal = computed(() => birthdayCounts.value.reduce((s, n) => s + n, 0))
const pickedMonth = ref(thisMonth)
const birthdayWheel = computed(() => {
    const counts = birthdayCounts.value
    const picked = pickedMonth.value
    return {
        chart: { polar: true, type: 'column' },
        legend: { enabled: false },
        pane: { size: '92%', innerSize: '30%', startAngle: 0, endAngle: 360 },
        xAxis: {
            categories: MONTH_SHORT,
            tickmarkPlacement: 'on',
            lineWidth: 0,
            gridLineWidth: 0,
            labels: {
                distance: 12,
                style: { fontSize: '11px', fontWeight: '600', color: '#74788d' },
            },
        },
        yAxis: { min: 0, visible: false, endOnTick: false, maxPadding: 0.05 },
        tooltip: {
            formatter() {
                const pt = this.point || this
                return `<div style="${TIP_BOX}">${tipTitle(MONTH_FULL[pt.index])}<b style="color:#212529">${num(pt.y)}</b> ${pt.y === 1 ? 'birthday' : 'birthdays'}</div>`
            },
        },
        plotOptions: {
            column: {
                pointPadding: 0.02, groupPadding: 0, borderWidth: 2, borderColor: '#fff', cursor: 'pointer',
                point: { events: { click() { pickedMonth.value = this.index + 1 } } },
            },
        },
        series: [{
            name: 'Birthdays',
            data: counts.map((y, i) => ({
                y,
                // This month and the month you picked in primary; the rest subtle
                color: i + 1 === thisMonth || i + 1 === picked ? C.bday : C.bdayBase,
                borderColor: i + 1 === picked && i + 1 !== thisMonth ? '#1747b5' : '#fff',
                borderWidth: i + 1 === picked ? 3 : 2,
            })),
        }],
    }
})
// Who has a birthday in the picked month (first 8, in date order)
const bdayPeople = computed(() => bdayAll.value.slice(0, 6))
const bdayLoading = ref(false)
// The picked month's birthdays: all of them (for the breakdown), the first 6 in date order for the list
const bdayAll = ref([])
async function loadBirthdays() {
    bdayLoading.value = true
    try {
        const { data: res } = await CustomersAPI.list({ birth_month: pickedMonth.value, limit: 100 })
        bdayAll.value = res?.data || []
    } catch {
        bdayAll.value = []
    } finally {
        bdayLoading.value = false
    }
}
watch(pickedMonth, loadBirthdays, { immediate: true })

// A customer's loyalty tier from the server's ladder (falls back to the usual cut-offs before insights load)
const DEFAULT_LADDER = [{ key: 'platinum', label: 'Platinum', min: 5000 }, { key: 'gold', label: 'Gold', min: 2000 }, { key: 'silver', label: 'Silver', min: 500 }, { key: 'bronze', label: 'Bronze', min: 1 }]
function tierOf(c) {
    const pts = Number(c?.loyalty_points || 0)
    const rung = (data.value?.loyalty?.ladder || DEFAULT_LADDER).find((t) => pts >= t.min)
    return rung ? { key: rung.key, label: rung.label, ...TIER_LOOK[rung.key] } : { key: 'none', label: 'No points', ...TIER_LOOK.none, color: '#6b7280' }
}
const GENDER_TEXT = { male: 'Male', female: 'Female', prefer_not_to_say: 'Prefer not to say' }
const genderText = (g) => GENDER_TEXT[g] || 'Gender not given'

// ---- Do new customers come back? ----
const cohortCols = computed(() => {
    const r = data.value?.retention || []
    const max = r.reduce((m, row) => Math.max(m, row.cells.length), 0)
    return Array.from({ length: max }, (_, i) => i)
})
// Box colour from the one-hue blue ramp (darker = more came back); text flips to white on the two darkest steps (both clear 4.5:1)
function cohortStyle(pct) {
    if (pct === null || pct === undefined) return { background: '#f6f8fb', color: '#6b7280' }
    const step = pct >= 60 ? 4 : pct >= 40 ? 3 : pct >= 25 ? 2 : pct >= 10 ? 1 : 0
    return { background: HEAT[step], color: step >= 3 ? '#fff' : '#1e293b' }
}
// Cohort unit follows the range: day (latest 7), week (latest 8) or month (latest 6); never weekdays
const cohortUnit = computed(() => {
    const u = data.value?.retention_unit || 'month'
    return { day: { one: 'day', many: 'days', chip: 'By day' }, week: { one: 'week', many: 'weeks', chip: 'By week' } }[u]
        || { one: 'month', many: 'months', chip: 'By month' }
})
// Row label: Tue 3 Dec / Week of 2 Dec / December 2026
function cohortRowLabel(key) {
    const u = data.value?.retention_unit || 'month'
    if (u === 'month') return monthFull(key)
    const dt = parseDay(key)
    const dm = `${dt.getDate()} ${MONTH_SHORT[dt.getMonth()]}`
    return u === 'week' ? `Week of ${dm}` : `${DOW_SHORT[dt.getDay()]} ${dm}`
}
function cohortTip(row, cell) {
    if (!row.size) return `${cohortRowLabel(row.period || row.month)}: nobody registered`
    return `${num(cell.customers)} of ${num(row.size)} bought (${cell.pct === null ? '—' : `${Math.round(cell.pct)}%`})`
}

// ---- Who registers customers ----
// Works for a team of two: under four people we show cards in words, not a chart.
const staffRows = computed(() => {
    const list = data.value?.staff || []
    const withSales = list.filter((s) => s.sales > 0)
    const avg = withSales.length ? withSales.reduce((s, r) => s + (r.capture_pct || 0), 0) / withSales.length : 0
    return list.map((s) => {
        const pct = s.capture_pct
        const tone = pct === null ? C.neutral : pct >= avg ? C.above : C.below
        const parts = []
        if (s.sales) parts.push(`Attached a customer to <b>${num(s.sales_with_customer)} of ${plural(s.sales, 'sale', 'sales')}</b>`)
        else parts.push('Rang up no sales')
        parts.push(s.registered ? `registered ${plural(s.registered, 'new customer', 'new customers')}` : 'registered nobody new')
        let line = `${parts.join(' and ')}.`
        if (s.never_bought) line += ` ${num(s.never_bought)} of those ${s.never_bought === 1 ? 'hasn’t' : 'haven’t'} bought anything yet.`
        return { ...s, tone, sentence: line }
    })
})
const staffAvg = computed(() => {
    const withSales = staffRows.value.filter((s) => s.sales > 0)
    return withSales.length ? withSales.reduce((s, r) => s + (r.capture_pct || 0), 0) / withSales.length : 0
})
// A sign-up that never buys can mean a padded count: flag when it's most of someone's sign-ups
const staffFlag = computed(() => {
    const s = staffRows.value.find((r) => r.registered >= 5 && r.never_bought / r.registered >= 0.6)
    return s ? `<b>${s.name}</b> registered ${num(s.registered)} customers, but ${num(s.never_bought)} have never bought. Worth a quick look at those sign-ups.` : ''
})
const staffOptions = computed(() => {
    const rows = staffRows.value
    const avg = Math.round(staffAvg.value)
    const small = rows.length <= 3
    const tip = speakingTooltip((i) => {
        const r = rows[i]
        return shortTip(r.name, [tipRow('With a customer', `${num(r.sales_with_customer)} of ${num(r.sales)}`), tipRow('New sign-ups', num(r.registered))])
    }, false)
    const base = {
        chart: { type: 'bar' },
        legend: { enabled: false },
        xAxis: { categories: rows.map((r) => r.name), labels: { style: { fontSize: '12px', color: '#343a40' } } },
        yAxis: {
            min: 0, max: 100, labels: { format: '{value}%' },
            // A team line only means something with 2+ people
            plotLines: rows.length >= 2 ? [{ value: avg, color: '#495057', dashStyle: 'Dash', width: 1, zIndex: 5, label: { text: `Team ${avg}%`, align: 'right', style: { fontSize: '11px', color: '#495057' } } }] : [],
        },
        tooltip: tip,
    }
    // Small team: plain bars with the % on the end
    if (small) {
        return {
            ...base,
            plotOptions: { bar: { borderRadius: 4, borderWidth: 0, pointWidth: 22, dataLabels: { enabled: true, format: '{y:.0f}%', style: { fontWeight: '600', color: '#343a40', textOutline: 'none' } } } },
            series: [{ name: 'Sales with a customer', data: rows.map((r) => ({ y: r.capture_pct || 0, color: r.tone })) }],
        }
    }
    // Bigger team: lollipops (thin stem + dot)
    return {
        ...base,
        plotOptions: { bar: { pointWidth: 4, borderWidth: 0, borderRadius: 2 }, scatter: { marker: { radius: 8, symbol: 'circle', lineWidth: 2, lineColor: '#fff' } } },
        series: [
            { type: 'bar', name: 'stem', data: rows.map((r) => ({ y: r.capture_pct || 0, color: r.tone })) },
            { type: 'scatter', name: 'dot', data: rows.map((r, i) => ({ x: i, y: r.capture_pct || 0, color: r.tone })) },
        ],
    }
})

// ---- Money owed by age ----
const owedRows = computed(() => {
    const o = data.value?.owed_by_age || {}
    return [
        { key: 'd0_7', label: 'This week', value: o.d0_7 || 0, color: C.owed[0], say: 'owed for a week or less' },
        { key: 'd8_30', label: '8–30 days', value: o.d8_30 || 0, color: C.owed[1], say: 'owed for 8 to 30 days' },
        { key: 'over_30', label: 'Over a month', value: o.over_30 || 0, color: C.owed[2], say: 'owed for more than a month' },
    ]
})
const owedTotal = computed(() => owedRows.value.reduce((s, r) => s + r.value, 0))
const owedOptions = computed(() => {
    const total = owedTotal.value
    return {
        chart: { type: 'bar', spacing: [0, 0, 0, 0] },
        legend: { enabled: false },
        xAxis: { visible: false, categories: ['Owed'] },
        yAxis: { visible: false, min: 0, max: total || 1 },
        tooltip: {
            formatter() {
                const pt = this.point || this
                const pct = total ? Math.round((pt.y / total) * 100) : 0
                return `<div style="${TIP_BOX}">${tipTitle(pt.series.name)}<b style="color:#212529">${kes(pt.y)}</b> (${pct}%)</div>`
            },
        },
        plotOptions: { bar: { stacking: 'normal', borderWidth: 2, borderColor: '#fff', borderRadius: 6, pointWidth: 34 } },
        // Stack order: oldest on the right, so it reads left-to-right like time passing
        series: total
            ? owedRows.value.slice().reverse().map((r) => ({ name: r.label, data: [r.value], color: r.color, say: r.say }))
            : [{ name: 'Nothing owed', data: [1], color: C.track, enableMouseTracking: false }],
    }
})
function owedSince(days) {
    if (days === null || days === undefined) return ''
    if (days === 0) return 'Since today'
    if (days === 1) return 'Since yesterday'
    if (days < 30) return `Oldest unpaid: ${days} days ago`
    const m = Math.floor(days / 30)
    return `Oldest unpaid: over ${m === 1 ? 'a month' : `${m} months`} ago`
}


// ---- Mix ----
const mixOptions = computed(() => {
    const t = data.value?.by_type || {}
    return donut([
        { name: 'People', y: t.individual || 0, color: PRIMARY, filter: { type: 'individual' } },
        { name: 'Organisations', y: t.business || 0, color: C.org, filter: { type: 'business' } },
    ], 'customers', (p) => p.options.filter && emit('filter', p.options.filter))
})
const genderOptions = computed(() => {
    const g = data.value?.by_gender || {}
    const rows = [
        { name: 'Female', y: g.female || 0, color: C.female, filter: { gender: 'female' }, say: 'are women' },
        { name: 'Male', y: g.male || 0, color: C.male, filter: { gender: 'male' }, say: 'are men' },
        { name: 'Prefer not to say', y: g.prefer_not_to_say || 0, color: C.pnts, filter: { gender: 'prefer_not_to_say' }, say: 'preferred not to say' },
        { name: 'Not given', y: g.unspecified || 0, color: C.neutral, filter: { gender: 'unspecified' }, say: 'haven’t been asked yet' },
    ]
    const total = rows.reduce((s, r) => s + r.y, 0)
    return {
        chart: { type: 'bar' },
        legend: { enabled: false },
        xAxis: { categories: rows.map((r) => r.name), labels: { style: { fontSize: '12px', color: '#343a40' } } },
        yAxis: { min: 0, allowDecimals: false, gridLineWidth: 0, labels: { enabled: false } },
        tooltip: {
            formatter() {
                const r = rows[(this.point || this).index]
                const pct = total ? Math.round((r.y / total) * 100) : 0
                return `<div style="${TIP_BOX}">${tipTitle(r.name)}<b style="color:#212529">${num(r.y)}</b> (${pct}%)</div>`
            },
        },
        plotOptions: {
            bar: {
                borderRadius: 4, borderWidth: 0, pointPadding: 0.12, groupPadding: 0.08, cursor: 'pointer',
                dataLabels: { enabled: true, style: { fontWeight: '600', textOutline: 'none', color: '#495057' } },
                point: { events: { click() { emit('filter', rows[this.index].filter) } } },
            },
        },
        series: [{ name: 'People', data: rows.map((r) => ({ y: r.y, color: r.color })) }],
    }
})
// ---- Loyalty tiers (today) ----
// Look of each tier (matches the drawer's badges, darkened to read on white); counts and cut-offs come from the API
const TIER_LOOK = {
    platinum: { color: '#0284c7', icon: 'ri:vip-diamond-line' },
    gold: { color: '#b7791f', icon: 'ri:vip-crown-2-line' },
    silver: { color: '#64748b', icon: 'ri:medal-2-line' },
    bronze: { color: '#b45309', icon: 'ri:medal-line' },
    none: { color: '#ced4da', icon: 'ri:user-line' },
}
const loyaltyRows = computed(() => {
    const L = data.value?.loyalty
    if (!L) return []
    const ladder = L.ladder || []
    const max = Math.max(1, ...L.tiers.map((t) => t.count))
    const total = Math.max(1, L.customers || 0)
    return L.tiers.map((t) => {
        const i = ladder.findIndex((x) => x.key === t.key)
        const rung = ladder[i]
        const above = ladder[i - 1]
        const range = !rung ? '' : above ? `${num(rung.min)}–${num(above.min - 1)}` : `${num(rung.min)}+`
        return {
            ...t,
            label: rung ? rung.label : 'No points yet',
            range,
            avg: t.avg_spend_90d,
            pct: Math.round((t.count / total) * 100),
            w: `${Math.max(t.count ? 3 : 0, Math.round((t.count / max) * 70))}%`,
            ...(TIER_LOOK[t.key] || TIER_LOOK.none),
        }
    })
})
const nearNext = computed(() => {
    const L = data.value?.loyalty
    if (!L) return []
    return (L.near_next || []).map((c) => ({
        ...c,
        nextLabel: (L.ladder || []).find((x) => x.key === c.next_tier)?.label || c.next_tier,
        color: (TIER_LOOK[c.next_tier] || TIER_LOOK.none).color,
    }))
})

const genderUnknownPct = computed(() => {
    const g = data.value?.by_gender || {}
    const total = (g.female || 0) + (g.male || 0) + (g.prefer_not_to_say || 0) + (g.unspecified || 0)
    return total ? Math.round(((g.unspecified || 0) / total) * 100) : 0
})
</script>

<style scoped>
.ins-num {
    font-variant-numeric: tabular-nums;
}
.ins-dot {
    width: 9px;
    height: 9px;
    border-radius: 3px;
    display: inline-block;
}
.ins-tip {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    font-size: 12px;
    color: #92400e;
    background: color-mix(in srgb, #f59e0b 10%, #fff);
    border: 1px solid color-mix(in srgb, #f59e0b 28%, #fff);
    border-radius: 8px;
    padding: 8px 10px;
    margin-top: auto;
}
.ins-top {
    display: block;
    padding: 6px 8px;
    margin: 0 -8px;
    border-radius: 6px;
}
.ins-top:hover {
    background: #f6f8fb;
}
.ins-rank {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
    color: #495057;
    background: #eef0f4;
}
.ins-rank.is-first {
    color: #fff;
    background: #f59e0b;
}
.ins-bar {
    height: 5px;
    border-radius: 999px;
    background: #eef2f7;
    overflow: hidden;
    margin-bottom: 2px;
}
.ins-bar-fill {
    height: 100%;
    border-radius: 999px;
    background: #2164f3;
    transition: width 0.6s cubic-bezier(0.23, 1, 0.32, 1);
}
.ins-date {
    width: 36px;
    flex-shrink: 0;
    text-align: center;
    font-weight: 700;
    font-size: 15px;
    line-height: 1;
    color: #1747b5;
    background: color-mix(in srgb, #2164f3 10%, #fff);
    border-radius: 8px;
    padding: 4px 0;
}
.ins-date small {
    display: block;
    font-size: 9px;
    font-weight: 600;
    text-transform: uppercase;
}
.ins-cohort {
    width: 100%;
    border-collapse: separate;
    border-spacing: 4px;
    font-size: 12px;
}
.ins-cohort thead th {
    font-weight: 600;
    color: #495057;
    text-align: center;
    white-space: nowrap;
}
.ins-cohort tbody th {
    font-weight: 600;
    color: #343a40;
    padding-right: 8px;
}
.ins-cell {
    display: block;
    min-width: 54px;
    padding: 8px 4px;
    border-radius: 6px;
    text-align: center;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    cursor: default;
}
.ins-figs {
    border-bottom: 1px solid #eff2f7;
}
.ins-fig + .ins-fig {
    border-left: 1px solid #eff2f7;
}
.ins-fig .ins-dot {
    width: 9px;
    height: 9px;
}
.ins-tier-row {
    display: grid;
    grid-template-columns: 170px minmax(0, 1fr) 130px;
    gap: 12px;
    align-items: center;
    padding: 7px 8px;
    border-radius: 6px;
}
.ins-tier-link:hover {
    background: #f6f8fb;
}
.ins-tier-bar {
    display: inline-block;
    height: 18px;
    border-radius: 0 4px 4px 0;
    flex-shrink: 0;
}
.ins-near {
    border-left: 1px solid #eff2f7;
    padding-left: 22px;
}
@media (max-width: 991.98px) {
    .ins-near {
        border-left: 0;
        padding-left: 0;
        border-top: 1px solid #eff2f7;
        padding-top: 16px;
    }
    .ins-tier-row {
        grid-template-columns: 130px minmax(0, 1fr) 100px;
    }
}
</style>
