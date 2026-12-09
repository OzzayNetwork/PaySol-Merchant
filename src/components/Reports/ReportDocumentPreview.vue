<template>
    <div
        class="position-relative d-flex flex-column overflow-hidden rpt-sheet"
        :class="{
            'bg-white': !(menuMode && (menuLayout === 'cafe_banner_grid' || menuLayout === 'bistro_split' || menuLayout === 'sidebar_timeline' || menuLayout === 'botanical_cards')),
            'is-diagonal-advert': menuMode && menuLayout === 'diagonal_showcase',
            'is-promo-flyer': menuMode && menuLayout === 'promo_photo_grid',
            'is-cafe-banner': menuMode && menuLayout === 'cafe_banner_grid',
            'is-bistro-split': menuMode && menuLayout === 'bistro_split',
            'is-side-mosaic': menuMode && menuLayout === 'side_mosaic_framed',
            'is-sidebar-timeline': menuMode && menuLayout === 'sidebar_timeline',
            'is-botanical-cards': menuMode && menuLayout === 'botanical_cards',
        }"
        :style="{
            width: sheetWidth,
            minHeight: sheetMinHeight,
            fontFamily: fontPairingObj.bodyStack,
            fontSize: fontScaleObj.bodySize,
            backgroundColor: menuMode && menuLayout === 'cafe_banner_grid' ? '#f7f4e4' : menuMode && menuLayout === 'bistro_split' ? '#eae7df' : menuMode && menuLayout === 'sidebar_timeline' ? '#fbfaf7' : menuMode && menuLayout === 'botanical_cards' ? '#efeadd' : undefined,
            paddingLeft: headerStyle === 'left_ribbon' && usesHeaderChrome ? '14px' : '0',
        }"
    >
        <!-- Full-bleed Diagonal Showcase Poster Geometry (Advert Layout) -->
        <svg
            v-if="menuMode && menuLayout === 'diagonal_showcase'"
            viewBox="0 0 800 1130"
            preserveAspectRatio="none"
            style="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0;"
        >
            <polygon v-if="isFirstPage" points="0,0 640,0 0,340" :fill="palette.primary" />
            <polygon v-if="isFirstPage" points="580,0 640,0 0,340 0,312" :fill="palette.accent" opacity="0.35" />
            <polygon points="800,740 800,1130 120,1130" :fill="palette.primary" />
            <polygon points="800,740 800,774 178,1130 120,1130" :fill="palette.dark" opacity="0.22" />
        </svg>

        <!-- Angled Ribbon SVG (Page 1 only, for Header-Pegged layouts) -->
        <svg
            v-if="usesHeaderChrome && isFirstPage && headerStyle === 'angled_ribbon'"
            viewBox="0 0 240 92"
            preserveAspectRatio="none"
            style="position: absolute; top: 0; right: 0; width: 220px; height: 80px; pointer-events: none; z-index: 1;"
        >
            <polygon points="62,0 240,0 240,56 116,56" :fill="palette.primary" />
            <polygon points="104,0 240,0 240,36 140,36" :fill="palette.accent" opacity="0.28" />
            <polygon points="146,56 240,56 240,86 174,86" :fill="palette.primary" opacity="0.18" />
        </svg>

        <!-- Left Vertical Ribbon (full edge bar on all pages, corner fold on Page 1) -->
        <template v-if="usesHeaderChrome && headerStyle === 'left_ribbon'">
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
            v-if="!isFirstPage && usesHeaderChrome"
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

        <!-- ADVERT POSTER HEADERS (Diagonal Showcase & Promo Photo Grid) -->
        <template v-if="menuMode && !usesHeaderChrome && isFirstPage">
            <div v-if="menuLayout === 'diagonal_showcase'" class="px-4 pt-4 pb-3 position-relative text-white" style="z-index: 2;">
                <div class="d-flex align-items-center gap-3 mb-2">
                    <div
                        v-if="logoPosition !== 'none'"
                        class="rounded-circle bg-white p-1 d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
                        style="width: 50px; height: 50px;"
                    >
                        <img
                            v-if="logoUrl"
                            :src="logoUrl"
                            :alt="businessName"
                            style="max-height: 38px; max-width: 38px; object-fit: contain;"
                        />
                        <span v-else class="fw-bold font-size-15" :style="[headingStyle, { color: palette.primary }]">{{ initials }}</span>
                    </div>
                    <div>
                        <div class="font-size-13 fw-semibold opacity-90" :style="headingStyle">
                            {{ businessName }}<span v-if="showBranch && branchName"> · {{ branchName }}</span>
                        </div>
                        <div class="fw-bold text-white lh-1 mt-1" style="font-size: 32px;" :style="headingStyle">
                            {{ reportTitle }}
                        </div>
                    </div>
                </div>
                <div v-if="reportSubtitle" class="font-size-11 text-white opacity-90 fst-italic" style="max-width: 60%;">
                    {{ reportSubtitle }}
                </div>
            </div>

            <div
                v-else-if="menuLayout === 'promo_photo_grid'"
                class="px-4 py-4 text-white position-relative d-flex align-items-center justify-content-between gap-3"
                :style="{ background: `linear-gradient(125deg, ${palette.primary} 0%, ${palette.dark} 100%)`, zIndex: 2 }"
            >
                <div class="d-flex align-items-center gap-3 min-w-0">
                    <div
                        v-if="logoPosition !== 'none'"
                        class="bg-white rounded-3 p-1 d-flex align-items-center justify-content-center flex-shrink-0 shadow-sm"
                        style="width: 54px; height: 54px;"
                    >
                        <img v-if="logoUrl" :src="logoUrl" :alt="businessName" style="max-height: 44px; max-width: 44px; object-fit: contain;" />
                        <span v-else class="fw-bold font-size-16" :style="[headingStyle, { color: palette.primary }]">{{ initials }}</span>
                    </div>
                    <div class="min-w-0">
                        <div class="font-size-12 fw-semibold opacity-85 text-uppercase" :style="headingStyle">
                            {{ businessName }}<span v-if="showBranch && branchName"> · {{ branchName }}</span>
                        </div>
                        <div class="fw-bold lh-sm mt-1" style="font-size: 24px;" :style="headingStyle">{{ reportTitle }}</div>
                        <div v-if="reportSubtitle" class="font-size-11 opacity-85 mt-1">{{ reportSubtitle }}</div>
                    </div>
                </div>
                <div v-if="phone || address" class="text-end font-size-10 opacity-90 flex-shrink-0">
                    <div v-if="phone" class="fw-bold">{{ phone }}</div>
                    <div v-if="address">{{ address }}</div>
                </div>
            </div>

            <!-- Editorial Full-Bleed Color Banner (Corner Café style) -->
            <div
                v-else-if="menuLayout === 'cafe_banner_grid'"
                class="position-relative overflow-hidden text-center d-flex flex-column align-items-center justify-content-center px-5"
                :style="{ backgroundColor: palette.primary, minHeight: '164px', paddingTop: '28px', paddingBottom: '26px', zIndex: 2 }"
            >
                <!-- Left cream vector flourish -->
                <svg
                    viewBox="0 0 180 140"
                    fill="none"
                    style="position: absolute; left: -6px; top: 8px; width: 170px; height: 130px; pointer-events: none; opacity: 0.92;"
                >
                    <path d="M8 92 C28 74, 48 64, 68 68 C78 70, 82 82, 72 88 C62 94, 42 86, 36 96 C30 106, 48 118, 62 114" stroke="#f7f4e4" stroke-width="2.4" stroke-linecap="round" />
                    <path d="M22 44 C30 22, 46 20, 48 44 C56 30, 68 38, 56 58" stroke="#f7f4e4" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
                    <path d="M64 46 C76 28, 108 32, 126 52 C140 68, 134 90, 112 96 C92 100, 74 88, 64 72 Z" stroke="#f7f4e4" stroke-width="2.4" stroke-linejoin="round" />
                    <path d="M78 44 C82 60, 80 78, 76 86 M94 42 C100 60, 98 80, 94 94 M110 46 C116 62, 114 78, 108 92" stroke="#f7f4e4" stroke-width="2" stroke-linecap="round" />
                    <rect x="4" y="102" width="38" height="28" rx="4" transform="rotate(-18 4 102)" stroke="#f7f4e4" stroke-width="2" />
                </svg>
                <!-- Right cream vector flourish -->
                <svg
                    viewBox="0 0 180 140"
                    fill="none"
                    style="position: absolute; right: -4px; top: 14px; width: 170px; height: 130px; pointer-events: none; opacity: 0.92;"
                >
                    <path d="M36 46 C44 28, 68 28, 86 44 C78 56, 62 60, 46 52 Z" fill="#f7f4e4" opacity="0.9" />
                    <circle cx="24" cy="36" r="4" fill="#f7f4e4" />
                    <path d="M12 48 C16 44, 22 46, 20 52 C16 54, 10 52, 12 48 Z" fill="#f7f4e4" />
                    <path d="M46 66 C48 94, 72 108, 96 106 C118 104, 136 88, 136 66 Z" stroke="#f7f4e4" stroke-width="2.4" stroke-linejoin="round" />
                    <path d="M46 66 C74 58, 108 58, 136 66 C110 74, 74 74, 46 66 Z" stroke="#f7f4e4" stroke-width="2" />
                    <path d="M134 72 C148 70, 152 86, 136 90" stroke="#f7f4e4" stroke-width="2.4" stroke-linecap="round" />
                    <path d="M148 64 C162 62, 174 70, 176 82 C164 82, 154 78, 148 86" stroke="#f7f4e4" stroke-width="2.2" stroke-linecap="round" />
                </svg>

                <div class="position-relative" style="z-index: 2;">
                    <div
                        v-if="logoPosition !== 'none' && logoUrl"
                        class="d-inline-flex align-items-center justify-content-center rounded-pill bg-white px-2 py-1 mb-2 shadow-sm"
                    >
                        <img :src="logoUrl" :alt="businessName" style="max-height: 26px; max-width: 72px; object-fit: contain;" />
                    </div>
                    <div
                        class="fw-bold text-uppercase lh-sm"
                        style="color: #f7f4e4; font-size: 16px; letter-spacing: 1px;"
                        :style="{ fontFamily: fontPairingObj.headingStack }"
                    >
                        {{ businessName }}<span v-if="showBranch && branchName"> · {{ branchName }}</span>
                    </div>
                    <div
                        class="fw-bold text-uppercase lh-1 mt-1"
                        style="color: #f7f4e4; font-size: 46px; font-weight: 900; letter-spacing: 2px;"
                        :style="headingStyle"
                    >
                        {{ reportTitle }}
                    </div>
                    <div v-if="reportSubtitle" class="font-size-11 mt-2" style="color: #f7f4e4; opacity: 0.9;">
                        {{ reportSubtitle }}
                    </div>
                </div>
            </div>
        </template>

        <!-- PAGE 1 HEADER ZONE (Standard & Header-Pegged Layouts) -->
        <template v-if="isFirstPage && usesHeaderChrome">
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

        <!-- BODY ZONE: MENU / ADVERT LAYOUTS OR CORPORATE REPORT TABLE -->
        <div
            class="flex-grow-1 position-relative d-flex flex-column"
            :class="menuMode && (menuLayout === 'side_mosaic_framed' || menuLayout === 'sidebar_timeline' || menuLayout === 'botanical_cards') ? 'p-0' : 'px-4 py-3'"
            style="z-index: 2;"
        >
            <!-- CUSTOM MENU & ADVERT LAYOUTS -->
            <template v-if="menuMode && menuLayout !== 'corporate_table'">
                <!-- 1. Classic Dotted Menu -->
                <div v-if="menuLayout === 'classic_dotted'" class="d-flex flex-column gap-3">
                    <div v-if="menuPageSections.length === 0" class="text-center text-muted py-5 fst-italic">
                        No items matched the selected filters.
                    </div>
                    <div v-for="sec in menuPageSections" :key="sec.key" class="rpt-menu-section">
                        <div
                            class="px-2 py-1 mb-2 d-flex align-items-center justify-content-between rounded-1"
                            :style="{ backgroundColor: palette.headerBg, borderLeft: '4px solid ' + palette.primary }"
                        >
                            <span class="fw-bold text-uppercase font-size-12" :style="[headingStyle, { color: palette.primary }]">
                                {{ sec.label }}
                            </span>
                            <span class="font-size-10 text-muted">{{ sec.items.length }}</span>
                        </div>
                        <div class="d-flex flex-column gap-2">
                            <div v-for="item in sec.items" :key="item.id" class="pb-1 border-bottom border-light">
                                <div class="d-flex align-items-baseline gap-2">
                                    <img
                                        v-if="menuOpts.showImages && item.image_url"
                                        :src="item.image_url"
                                        :alt="item.name"
                                        class="rounded flex-shrink-0"
                                        style="width: 24px; height: 24px; object-fit: cover; align-self: center;"
                                    />
                                    <span class="rpt-num text-muted fw-semibold font-size-11">{{ item._menuNum }}.</span>
                                    <span class="fw-bold text-dark">{{ item.name }}</span>
                                    <span v-if="item.size_label" class="font-size-10 text-muted">({{ item.size_label }})</span>
                                    <span v-if="item.service_duration_min" class="font-size-10 text-muted">· {{ item.service_duration_min }} min</span>
                                    <span class="flex-grow-1" style="border-bottom: 1.5px dotted #cbd5e1; min-width: 24px;"></span>
                                    <span v-if="menuOpts.showPrices" class="fw-bold rpt-num text-nowrap" :style="{ color: palette.primary }">{{ safeMoney(item.selling_price) }}</span>
                                </div>
                                <div v-if="menuOpts.showDescriptions && itemSummaryText(item)" class="font-size-10 text-muted mt-1">
                                    {{ itemSummaryText(item) }}
                                </div>
                                <div v-if="menuOpts.showPrices && ((menuOpts.showPackPrices && item.packs?.length) || (menuOpts.showPriceRanges && item.price_ranges?.length))" class="font-size-10 text-dark mt-1 d-flex flex-wrap gap-2">
                                    <template v-if="menuOpts.showPackPrices && item.packs?.length">
                                        <span
                                            v-for="pk in item.packs"
                                            :key="pk.id"
                                            class="badge bg-light text-dark border fw-medium"
                                        >
                                            {{ pk.name }}: {{ safeMoney(pk.selling_price) }}
                                        </span>
                                    </template>
                                    <template v-if="menuOpts.showPriceRanges && item.price_ranges?.length">
                                        <span
                                            v-for="(pr, prIdx) in item.price_ranges"
                                            :key="pr.id || prIdx"
                                            class="badge bg-light text-dark border fw-medium"
                                        >
                                            {{ formatPriceRangeText(pr) }}
                                        </span>
                                    </template>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 2. Two-Column Editorial Menu -->
                <div v-else-if="menuLayout === 'two_column_menu'" class="rpt-cols-2">
                    <div v-if="menuPageSections.length === 0" class="text-center text-muted py-5 fst-italic" style="grid-column: 1 / -1;">
                        No items matched the selected filters.
                    </div>
                    <div
                        v-for="sec in menuPageSections"
                        :key="sec.key"
                        class="rounded-2 border p-3 rpt-menu-section bg-white"
                        :style="{ borderTop: '3px solid ' + palette.primary }"
                    >
                        <div class="d-flex align-items-center justify-content-between pb-2 mb-2 border-bottom">
                            <span class="fw-bold text-uppercase font-size-12" :style="[headingStyle, { color: palette.primary }]">
                                {{ sec.label }}
                            </span>
                            <span class="font-size-10 text-muted">{{ sec.items.length }}</span>
                        </div>
                        <div class="d-flex flex-column gap-2">
                            <div v-for="item in sec.items" :key="item.id" class="d-flex align-items-start gap-2 pb-2 border-bottom border-light">
                                <img
                                    v-if="menuOpts.showImages && item.image_url"
                                    :src="item.image_url"
                                    :alt="item.name"
                                    class="rounded-circle flex-shrink-0 border"
                                    style="width: 34px; height: 34px; object-fit: cover;"
                                />
                                <div class="flex-grow-1 min-w-0">
                                    <div class="d-flex align-items-baseline justify-content-between gap-2">
                                        <span class="fw-bold text-dark font-size-11"><span class="rpt-num text-muted fw-semibold me-1">{{ item._menuNum }}.</span>{{ item.name }}</span>
                                        <span v-if="menuOpts.showPrices" class="fw-bold font-size-11 rpt-num text-nowrap" :style="{ color: palette.primary }">
                                            {{ safeMoney(item.selling_price) }}
                                        </span>
                                    </div>
                                    <div v-if="item.size_label || item.service_duration_min" class="font-size-9 text-muted">
                                        {{ [item.size_label, item.service_duration_min ? `${item.service_duration_min} min` : null].filter(Boolean).join(' · ') }}
                                    </div>
                                    <div v-if="menuOpts.showDescriptions && itemSummaryText(item)" class="font-size-10 text-muted mt-0.5">
                                        {{ itemSummaryText(item) }}
                                    </div>
                                    <div v-if="menuOpts.showPrices && menuOpts.showPackPrices && item.packs?.length" class="font-size-9 text-dark mt-1">
                                        {{ item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`).join(' · ') }}
                                    </div>
                                    <div v-if="menuOpts.showPrices && menuOpts.showPriceRanges && item.price_ranges?.length" class="font-size-9 text-muted mt-0.5">
                                        {{ item.price_ranges.map(formatPriceRangeText).join(' · ') }}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 3. Editorial Banner Menu (Full-bleed banner over borderless 2-col cream grid) -->
                <div
                    v-else-if="menuLayout === 'cafe_banner_grid'"
                    :class="activeColsClass"
                    style="row-gap: 28px; column-gap: 34px; padding-top: 8px;"
                >
                    <div v-if="menuPageSections.length === 0" class="text-center text-muted py-5 fst-italic" style="grid-column: 1 / -1;">
                        No items matched the selected filters.
                    </div>
                    <div v-for="sec in menuPageSections" :key="sec.key" class="rpt-menu-section">
                        <div
                            class="text-center fw-bold text-uppercase mb-3"
                            style="font-size: 16px; font-weight: 800; letter-spacing: 0.7px;"
                            :style="[headingStyle, { color: palette.primary }]"
                        >
                            {{ sec.label }}
                        </div>
                        <div class="d-flex flex-column gap-3">
                            <div v-for="item in sec.items" :key="item.id">
                                <div class="d-flex align-items-baseline justify-content-between gap-3">
                                    <span
                                        class="fw-bold text-uppercase lh-sm"
                                        style="font-size: 12px; font-weight: 800; letter-spacing: 0.25px;"
                                        :style="{ color: palette.primary }"
                                    >
                                        <span class="rpt-num fw-semibold me-1" style="opacity: 0.68;">{{ item._menuNum }}.</span>{{ item.name }}<span v-if="item.size_label" class="fw-semibold text-none opacity-75"> ({{ item.size_label }})</span>
                                    </span>
                                    <span
                                        v-if="menuOpts.showPrices"
                                        class="fw-bold rpt-num text-nowrap"
                                        style="font-size: 12.5px; font-weight: 800;"
                                        :style="{ color: palette.primary }"
                                    >
                                        {{ safeMoney(item.selling_price) }}
                                    </span>
                                </div>
                                <div
                                    v-if="item.service_duration_min || (menuOpts.showDescriptions && itemSummaryText(item))"
                                    class="font-size-10 mt-0.5 lh-sm"
                                    style="max-width: 80%; color: #364136;"
                                >
                                    {{ [item.service_duration_min ? `${item.service_duration_min} min` : null, menuOpts.showDescriptions ? itemSummaryText(item) : null].filter(Boolean).join(' · ') }}
                                </div>
                                <div v-if="menuOpts.showPrices && menuOpts.showPackPrices && item.packs?.length" class="font-size-10 mt-1 fw-semibold" :style="{ color: palette.dark }">
                                    {{ item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`).join(' · ') }}
                                </div>
                                <div v-if="menuOpts.showPrices && menuOpts.showPriceRanges && item.price_ranges?.length" class="font-size-9 mt-0.5" style="color: #4b5563;">
                                    {{ item.price_ranges.map(formatPriceRangeText).join(' · ') }}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 4. Classic Bistro Split (Parchment 2-Column Newspaper Editorial Menu) -->
                <div v-else-if="menuLayout === 'bistro_split'" class="rpt-bistro-split">
                    <div class="rpt-bistro-left">
                        <div v-if="isFirstPage" class="pb-3 mb-2">
                            <div
                                class="text-uppercase"
                                :style="{
                                    fontFamily: '\'Playfair Display\', Georgia, serif',
                                    fontWeight: 900,
                                    fontSize: bistroTitleMeta.fontSize,
                                    lineHeight: bistroTitleMeta.lineHeight,
                                    letterSpacing: bistroTitleMeta.letterSpacing,
                                    color: '#141414',
                                }"
                            >
                                <div v-for="(line, lIdx) in bistroTitleMeta.lines" :key="`bt-${lIdx}`">{{ line }}</div>
                            </div>
                            <div v-if="reportSubtitle" class="font-size-10 fst-italic mt-2" style="color: #444;">
                                {{ reportSubtitle }}
                            </div>
                        </div>

                        <div v-for="sec in bistroColumns.left" :key="sec.key" class="rpt-bistro-sec mb-4">
                            <div class="rpt-bistro-hdr">
                                {{ sec.label }}.
                            </div>
                            <div class="d-flex flex-column gap-2">
                                <div v-for="item in sec.items" :key="item.id">
                                    <div class="d-flex align-items-baseline justify-content-between gap-2">
                                        <span class="fw-bold font-size-11 lh-sm" style="color: #141414;">
                                            <span class="rpt-num fw-semibold me-1" style="opacity: 0.65;">{{ item._menuNum }}.</span>{{ item.name }}<span v-if="item.size_label" class="fw-normal opacity-75"> ({{ item.size_label }})</span>
                                        </span>
                                        <span v-if="menuOpts.showPrices" class="fw-bold font-size-11 rpt-num text-nowrap" style="color: #141414;">
                                            {{ safeMoney(item.selling_price) }}
                                        </span>
                                    </div>
                                    <div
                                        v-if="item.service_duration_min || (menuOpts.showDescriptions && itemSummaryText(item))"
                                        class="mt-0.5 lh-sm"
                                        style="font-size: 9.5px; color: #2b2b2b; max-width: 82%;"
                                    >
                                        {{ [item.service_duration_min ? `${item.service_duration_min} min` : null, menuOpts.showDescriptions ? itemSummaryText(item) : null].filter(Boolean).join(' · ') }}
                                    </div>
                                    <div v-if="menuOpts.showPrices && menuOpts.showPackPrices && item.packs?.length" class="mt-0.5 fw-semibold" style="font-size: 9.5px; color: #141414;">
                                        {{ item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`).join(' · ') }}
                                    </div>
                                    <div v-if="menuOpts.showPrices && menuOpts.showPriceRanges && item.price_ranges?.length" class="mt-0.5" style="font-size: 9px; color: #444;">
                                        {{ item.price_ranges.map(formatPriceRangeText).join(' · ') }}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="rpt-bistro-right">
                        <div v-for="(sec, rIdx) in bistroColumns.right" :key="sec.key" class="rpt-bistro-sec mb-4">
                            <template v-if="sec.isInverted">
                                <div
                                    class="fw-bold px-2 py-1 mb-2"
                                    style="background-color: #141414; color: #eae7df; font-size: 14px;"
                                    :style="{ fontFamily: '\'Playfair Display\', Georgia, serif' }"
                                >
                                    {{ sec.label }}.
                                </div>
                                <div style="border-bottom: 1px solid #141414; margin-bottom: 10px;"></div>
                            </template>
                            <div v-else class="rpt-bistro-hdr">
                                {{ sec.label }}.
                            </div>

                            <!-- Compact 2-col split grid (e.g. Drinks. at bottom right) -->
                            <div v-if="sec.isCompactSplit" class="rpt-bistro-drinks">
                                <div class="rpt-bistro-drinks-col pe-2">
                                    <div v-for="item in sec.items.slice(0, Math.ceil(sec.items.length / 2))" :key="item.id" class="d-flex align-items-baseline justify-content-between gap-2 py-0.5">
                                        <span class="fw-bold font-size-10 text-truncate" style="color: #141414;">
                                            <span class="rpt-num fw-semibold me-1" style="opacity: 0.65;">{{ item._menuNum }}.</span>{{ item.name }}<span v-if="item.size_label" class="fw-normal opacity-75"> ({{ item.size_label }})</span>
                                        </span>
                                        <span v-if="menuOpts.showPrices" class="fw-bold font-size-10 rpt-num text-nowrap" style="color: #141414;">
                                            {{ safeMoney(item.selling_price) }}
                                        </span>
                                    </div>
                                </div>
                                <div class="rpt-bistro-drinks-col ps-2">
                                    <div v-for="item in sec.items.slice(Math.ceil(sec.items.length / 2))" :key="item.id" class="d-flex align-items-baseline justify-content-between gap-2 py-0.5">
                                        <span class="fw-bold font-size-10 text-truncate" style="color: #141414;">
                                            <span class="rpt-num fw-semibold me-1" style="opacity: 0.65;">{{ item._menuNum }}.</span>{{ item.name }}<span v-if="item.size_label" class="fw-normal opacity-75"> ({{ item.size_label }})</span>
                                        </span>
                                        <span v-if="menuOpts.showPrices" class="fw-bold font-size-10 rpt-num text-nowrap" style="color: #141414;">
                                            {{ safeMoney(item.selling_price) }}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div v-else class="d-flex flex-column gap-2">
                                <div v-for="item in sec.items" :key="item.id">
                                    <div class="d-flex align-items-baseline justify-content-between gap-2">
                                        <span class="fw-bold font-size-11 lh-sm" style="color: #141414;">
                                            <span class="rpt-num fw-semibold me-1" style="opacity: 0.65;">{{ item._menuNum }}.</span>{{ item.name }}<span v-if="item.size_label" class="fw-normal opacity-75"> ({{ item.size_label }})</span>
                                        </span>
                                        <span v-if="menuOpts.showPrices" class="fw-bold font-size-11 rpt-num text-nowrap" style="color: #141414;">
                                            {{ safeMoney(item.selling_price) }}
                                        </span>
                                    </div>
                                    <div
                                        v-if="item.service_duration_min || (menuOpts.showDescriptions && itemSummaryText(item))"
                                        class="mt-0.5 lh-sm"
                                        style="font-size: 9.5px; color: #2b2b2b; max-width: 82%;"
                                    >
                                        {{ [item.service_duration_min ? `${item.service_duration_min} min` : null, menuOpts.showDescriptions ? itemSummaryText(item) : null].filter(Boolean).join(' · ') }}
                                    </div>
                                    <div v-if="menuOpts.showPrices && menuOpts.showPackPrices && item.packs?.length" class="mt-0.5 fw-semibold" style="font-size: 9.5px; color: #141414;">
                                        {{ item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`).join(' · ') }}
                                    </div>
                                    <div v-if="menuOpts.showPrices && menuOpts.showPriceRanges && item.price_ranges?.length" class="mt-0.5" style="font-size: 9px; color: #444;">
                                        {{ item.price_ranges.map(formatPriceRangeText).join(' · ') }}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 5. Fresh Mosaic & Framed (Single customizable full-height left photo + botanical corners + framed boxes) -->
                <div v-else-if="menuLayout === 'side_mosaic_framed'" class="rpt-mosaic-shell flex-grow-1">
                    <!-- Left Full-Height Customizable Background Photo -->
                    <div class="rpt-mosaic-strip" :style="{ backgroundColor: palette.primary }">
                        <img
                            v-if="mosaicSingleImageUrl"
                            :src="mosaicSingleImageUrl"
                            :alt="businessName"
                            class="rpt-mosaic-bg-img"
                        />
                        <div
                            v-else
                            class="w-100 h-100 d-flex align-items-center justify-content-center"
                            :style="{ background: `linear-gradient(180deg, ${palette.primary} 0%, ${palette.dark} 100%)` }"
                        ></div>
                        <div class="rpt-mosaic-scrim"></div>
                        <div class="rpt-mosaic-vert-text">
                            {{ (reportSubtitle || tagline || 'FRESH & DELICIOUS').toUpperCase() }}
                        </div>
                    </div>

                    <!-- Right Crisp Framed Menu Area -->
                    <div class="rpt-mosaic-main position-relative d-flex flex-column p-4">
                        <!-- Subtle olive botanical corner sprigs -->
                        <svg viewBox="0 0 120 60" fill="none" style="position: absolute; top: 4px; left: 10px; width: 105px; height: 52px; pointer-events: none; opacity: 0.75;">
                            <path d="M4 12 C28 18, 52 24, 96 14" stroke="#a39d62" stroke-width="1.2" />
                            <path d="M22 16 C28 6, 36 8, 30 18 M42 18 C48 6, 56 10, 48 20 M64 17 C70 7, 78 12, 70 20 M80 15 C86 8, 92 12, 84 18 M30 18 C24 28, 34 30, 38 19 M52 19 C48 30, 58 30, 62 19" stroke="#a39d62" stroke-width="1.1" />
                        </svg>
                        <svg viewBox="0 0 80 80" fill="none" style="position: absolute; top: 76px; right: 18px; width: 64px; height: 64px; pointer-events: none; opacity: 0.72;">
                            <path d="M46 14 C36 26, 20 34, 24 52 C28 66, 48 70, 60 58 C70 46, 62 28, 46 14 Z" stroke="#a39d62" stroke-width="1.2" />
                            <path d="M46 14 L52 6 M42 18 C36 34, 34 50, 42 63 M50 20 C56 36, 54 50, 48 62" stroke="#a39d62" stroke-width="1" />
                        </svg>

                        <div class="d-flex justify-content-end mb-2 font-size-9 text-uppercase fw-semibold" style="color: #646b5e; letter-spacing: 0.7px;">
                            {{ [showBranch && branchName ? branchName : null, phone || 'OPEN DAILY'].filter(Boolean).join(' | ') }}
                        </div>

                        <div class="mb-3">
                            <div
                                class="fw-bold text-uppercase lh-1"
                                style="font-size: 32px; letter-spacing: 1px; color: #363932;"
                                :style="headingStyle"
                            >
                                {{ reportTitle }}
                            </div>
                            <div class="font-size-10 text-muted mt-1">{{ businessName }}</div>
                        </div>

                        <div v-if="menuPageSections.length === 0" class="text-center text-muted py-5 fst-italic">
                            No items matched the selected filters.
                        </div>

                        <!-- Full-width top 1–2 framed sections + bottom split pair -->
                        <div class="d-flex flex-column gap-3 flex-grow-1 position-relative" style="z-index: 2;">
                            <div
                                v-for="(sec, sIdx) in mosaicRows.top"
                                :key="sec.key"
                                class="rpt-mosaic-box"
                            >
                                <div class="rpt-mosaic-box-hdr">
                                    <span class="rpt-mosaic-box-title" :style="headingStyle">{{ sec.label }}</span>
                                    <span class="rpt-mosaic-box-line"></span>
                                    <span v-if="sIdx === 1" class="rpt-mosaic-stars">★ ★ ★ ★ ★</span>
                                </div>
                                <div class="rpt-mosaic-grid-2">
                                    <div v-for="item in sec.items" :key="item.id">
                                        <div class="d-flex align-items-baseline justify-content-between gap-2">
                                            <span class="fw-bold text-uppercase font-size-10" style="color: #363932;">
                                                <span class="rpt-num fw-semibold me-1" style="opacity: 0.65;">{{ item._menuNum }}.</span>{{ item.name }}<span v-if="item.size_label" class="fw-normal text-muted text-none"> ({{ item.size_label }})</span>
                                            </span>
                                            <span v-if="menuOpts.showPrices" class="fw-bold font-size-10 rpt-num text-nowrap" style="color: #363932;">
                                                {{ safeMoney(item.selling_price) }}
                                            </span>
                                        </div>
                                        <div v-if="menuOpts.showDescriptions && itemSummaryText(item)" class="font-size-9 text-muted lh-sm mt-0.5">
                                            {{ itemSummaryText(item) }}
                                        </div>
                                        <div v-if="menuOpts.showPrices && menuOpts.showPackPrices && item.packs?.length" class="font-size-9 fw-semibold mt-0.5" style="color: #6b673c;">
                                            {{ item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`).join(' · ') }}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div v-if="mosaicRows.bottom.length" class="rpt-mosaic-bottom-pair">
                                <div
                                    v-for="sec in mosaicRows.bottom"
                                    :key="sec.key"
                                    class="rpt-mosaic-box"
                                >
                                    <div class="rpt-mosaic-box-hdr">
                                        <span class="rpt-mosaic-box-title" :style="headingStyle">{{ sec.label }}</span>
                                        <span class="rpt-mosaic-box-line"></span>
                                    </div>
                                    <div class="d-flex flex-column gap-2">
                                        <div v-for="item in sec.items" :key="item.id">
                                            <div class="d-flex align-items-baseline justify-content-between gap-2">
                                                <span class="fw-bold text-uppercase font-size-10" style="color: #363932;">
                                                    <span class="rpt-num fw-semibold me-1" style="opacity: 0.65;">{{ item._menuNum }}.</span>{{ item.name }}<span v-if="item.size_label" class="fw-normal text-muted text-none"> ({{ item.size_label }})</span>
                                                </span>
                                                <span v-if="menuOpts.showPrices" class="fw-bold font-size-10 rpt-num text-nowrap" style="color: #363932;">
                                                    {{ safeMoney(item.selling_price) }}
                                                </span>
                                            </div>
                                            <div v-if="menuOpts.showDescriptions && itemSummaryText(item)" class="font-size-9 text-muted lh-sm mt-0.5">
                                                {{ itemSummaryText(item) }}
                                            </div>
                                            <div v-if="menuOpts.showPrices && menuOpts.showPackPrices && item.packs?.length" class="font-size-9 fw-semibold mt-0.5" style="color: #6b673c;">
                                                {{ item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`).join(' · ') }}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="mt-3 pt-2 d-flex align-items-center justify-content-between font-size-9 text-muted">
                            <span>{{ footerLabel }}<span v-if="menuOpts.showVatNote"> · Prices in KSh</span></span>
                            <span class="d-inline-flex align-items-center gap-1">
                                <span>Powered by</span>
                                <img :src="paysolLogoUrl" alt="PaySol" style="height: 13px; width: auto; opacity: 0.75;" />
                            </span>
                        </div>
                    </div>
                </div>

                <!-- 6. Botanical Leaf & Ticket Cards (Warm cream + top/bottom edge bars + swappable illustration placeholder) -->
                <div v-else-if="menuLayout === 'botanical_cards'" class="rpt-botanical-shell flex-grow-1">
                    <!-- Top Forest Bar -->
                    <div class="rpt-botanical-bar" :style="{ backgroundColor: palette.primary }">
                        <span>{{ [address, showBranch && branchName ? branchName : null, phone].filter(Boolean).join(' · ') || businessName }}</span>
                    </div>

                    <!-- Top Header + Swappable Botanical Illustration Placeholder Zone -->
                    <div class="rpt-botanical-hero position-relative text-center px-4 pt-4 pb-3">
                        <template v-if="menuOpts.sidebarImage">
                            <img :src="menuOpts.sidebarImage" alt="Menu illustration" class="rpt-botanical-custom-top-l" />
                            <img :src="menuOpts.sidebarImage" alt="Menu illustration" class="rpt-botanical-custom-top-r" />
                        </template>
                        <template v-else>
                            <!-- Left Palm & Monstera Placeholder SVG -->
                            <svg viewBox="0 0 180 150" fill="none" class="rpt-botanical-leaf-tl">
                                <g :stroke="palette.primary" stroke-width="1.35" stroke-linecap="round">
                                    <path d="M-8 10 C32 22, 68 48, 102 82" />
                                    <path d="M12 14 C16 42, 12 70, 2 92 M28 19 C34 46, 28 74, 18 98 M44 26 C52 50, 48 76, 36 100 M62 35 C72 56, 70 80, 58 102 M80 46 C94 64, 92 84, 80 102" />
                                    <path d="M4 72 C24 62, 56 76, 62 104 C66 124, 42 142, 16 138 C-4 134, -8 96, 4 72 Z" fill="#dfe5d7" />
                                    <path d="M12 104 L46 92 M18 118 L52 108 M10 88 L42 78" />
                                </g>
                            </svg>
                            <!-- Right Palm & Monstera Placeholder SVG -->
                            <svg viewBox="0 0 180 150" fill="none" class="rpt-botanical-leaf-tr">
                                <g :stroke="palette.primary" stroke-width="1.35" stroke-linecap="round">
                                    <path d="M188 10 C148 22, 112 48, 78 82" />
                                    <path d="M168 14 C164 42, 168 70, 178 92 M152 19 C146 46, 152 74, 162 98 M136 26 C128 50, 132 76, 144 100 M118 35 C108 56, 110 80, 122 102 M100 46 C86 64, 88 84, 100 102" />
                                    <path d="M176 72 C156 62, 124 76, 118 104 C114 124, 138 142, 164 138 C184 134, 188 96, 176 72 Z" fill="#dfe5d7" />
                                    <path d="M168 104 L134 92 M162 118 L128 108 M170 88 L138 78" />
                                </g>
                            </svg>
                        </template>

                        <div class="position-relative d-inline-flex flex-column align-items-center" style="z-index: 2;">
                            <svg viewBox="0 0 260 32" style="width: 220px; height: 26px; overflow: visible;">
                                <path :id="`bot-arch-biz-${pageNumber}`" d="M 26,28 Q 130,6 234,28" fill="none" />
                                <text :fill="palette.primary" font-size="11.5" font-weight="800" letter-spacing="1.6" text-anchor="middle" :style="{ fontFamily: fontPairingObj.headingStack }">
                                    <textPath :href="`#bot-arch-biz-${pageNumber}`" startOffset="50%">{{ String(businessName || 'RESTAURANT').toUpperCase() }}</textPath>
                                </text>
                            </svg>
                            <div v-if="showBranch && branchName || tagline" class="font-size-9 fw-bold text-uppercase mb-1" :style="{ color: palette.primary, letterSpacing: '1px' }">
                                {{ (showBranch && branchName ? branchName : tagline).toUpperCase() }}
                            </div>
                            <div
                                class="fw-bold text-uppercase lh-1"
                                :style="[headingStyle, { color: palette.primary, fontSize: '42px', fontWeight: 900, letterSpacing: '2px', textShadow: '2.5px 2.5px 0 #c59e6d' }]"
                            >
                                {{ reportTitle }}
                            </div>
                            <div v-if="reportSubtitle" class="font-size-10 fw-bold text-uppercase mt-2" :style="{ color: palette.primary, letterSpacing: '1.4px' }">
                                {{ reportSubtitle }}
                            </div>
                        </div>
                    </div>

                    <!-- Asymmetric 2-Column Ivory Cards over Warm Cream -->
                    <div class="px-4 position-relative flex-grow-1" style="z-index: 2;">
                        <div v-if="menuPageSections.length === 0" class="text-center text-muted py-5 fst-italic bg-white rounded-2 border">
                            No items matched the selected filters.
                        </div>
                        <div v-else class="rpt-botanical-grid">
                            <!-- Left Column Card -->
                            <div class="rpt-botanical-card">
                                <template v-for="(sec, lIdx) in botanicalColumns.left" :key="sec.key">
                                    <div v-if="lIdx > 0" class="my-3 d-flex justify-content-center">
                                        <svg viewBox="0 0 120 12" style="width: 112px; height: 10px;" fill="none">
                                            <path d="M2 6 L12 2 L22 10 L32 2 L42 10 L52 2 L62 10 L72 2 L82 10 L92 2 L102 10 L112 2 L118 6" stroke="#c59e6d" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
                                        </svg>
                                    </div>
                                    <div class="rpt-botanical-arch-wrap">
                                        <svg viewBox="0 0 240 30" style="width: 196px; height: 24px; overflow: visible;">
                                            <path :id="`bot-l-${pageNumber}-${lIdx}`" d="M 24,26 Q 120,6 216,26" fill="none" />
                                            <text :fill="palette.primary" font-size="13.5" font-weight="900" letter-spacing="1.2" text-anchor="middle" :style="{ fontFamily: fontPairingObj.headingStack }">
                                                <textPath :href="`#bot-l-${pageNumber}-${lIdx}`" startOffset="50%">{{ String(sec.label).toUpperCase() }}</textPath>
                                            </text>
                                        </svg>
                                    </div>
                                    <div class="d-flex flex-column gap-2">
                                        <div v-for="item in sec.items" :key="item.id">
                                            <div class="d-flex align-items-baseline justify-content-between gap-2">
                                                <span class="fw-bold text-uppercase font-size-10 lh-sm" :style="{ color: palette.primary }">
                                                    <span class="rpt-num fw-semibold me-1" style="opacity: 0.65;">{{ item._menuNum }}.</span>{{ item.name }}<span v-if="item.size_label" class="fw-normal text-none opacity-75"> ({{ item.size_label }})</span>
                                                </span>
                                                <span v-if="menuOpts.showPrices" class="fw-bold font-size-10 rpt-num text-nowrap" :style="{ color: palette.primary }">
                                                    {{ safeMoney(item.selling_price) }}
                                                </span>
                                            </div>
                                            <div v-if="menuOpts.showDescriptions && itemSummaryText(item)" class="font-size-9 lh-sm mt-0.5" style="color: #5b635a; max-width: 84%;">
                                                {{ itemSummaryText(item) }}
                                            </div>
                                            <div v-if="menuOpts.showPrices && menuOpts.showPackPrices && item.packs?.length" class="font-size-9 fw-semibold mt-0.5" style="color: #9e784a;">
                                                {{ item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`).join(' · ') }}
                                            </div>
                                            <div v-if="menuOpts.showPrices && menuOpts.showPriceRanges && item.price_ranges?.length" class="font-size-9 mt-0.5" style="color: #6b7280;">
                                                {{ item.price_ranges.map(formatPriceRangeText).join(' · ') }}
                                            </div>
                                        </div>
                                    </div>
                                </template>
                            </div>

                            <!-- Right Column Stack (Highlights Ticket + Framed Category + Bottom Ivory Card) -->
                            <div class="d-flex flex-column gap-3">
                                <div class="rpt-botanical-card">
                                    <!-- Warm Tan Notched Ticket Banner -->
                                    <div class="rpt-botanical-ticket mb-3">
                                        <div class="fw-bold text-uppercase font-size-10 text-center text-white mb-1" style="letter-spacing: 1px;">
                                            MENU AT A GLANCE
                                        </div>
                                        <div class="rpt-botanical-ticket-meta">
                                            <span>{{ totalAllRowsCount }} items listed</span>
                                            <span>{{ menuPageSections.length }} {{ menuPageSections.length === 1 ? 'section' : 'sections' }}</span>
                                            <span v-if="menuOpts.showPrices && botanicalMinPrice !== null" class="fw-bold">From {{ safeMoney(botanicalMinPrice) }}</span>
                                        </div>
                                    </div>

                                    <!-- Chamfered Notched Section Frame -->
                                    <div v-if="botanicalColumns.topRight" class="rpt-botanical-framed" :style="{ borderColor: palette.primary }">
                                        <div class="rpt-botanical-framed-hdr">
                                            <span class="rpt-botanical-framed-rule"></span>
                                            <span class="fw-bold text-uppercase font-size-11 px-2" :style="[headingStyle, { color: palette.primary, letterSpacing: '1px' }]">
                                                {{ botanicalColumns.topRight.label }}
                                            </span>
                                            <span class="rpt-botanical-framed-rule"></span>
                                        </div>
                                        <div class="d-flex flex-column gap-1.5">
                                            <div v-for="item in botanicalColumns.topRight.items" :key="item.id">
                                                <div class="d-flex align-items-baseline justify-content-between gap-2">
                                                    <span class="fw-bold text-uppercase font-size-10 lh-sm" :style="{ color: palette.primary }">
                                                        <span class="rpt-num fw-semibold me-1" style="opacity: 0.65;">{{ item._menuNum }}.</span>{{ item.name }}<span v-if="item.size_label" class="fw-normal text-none opacity-75"> ({{ item.size_label }})</span>
                                                    </span>
                                                    <span v-if="menuOpts.showPrices" class="fw-bold font-size-10 rpt-num text-nowrap" :style="{ color: palette.primary }">
                                                        {{ safeMoney(item.selling_price) }}
                                                    </span>
                                                </div>
                                                <div v-if="menuOpts.showPrices && menuOpts.showPackPrices && item.packs?.length" class="font-size-9 fw-semibold" style="color: #9e784a;">
                                                    {{ item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`).join(' · ') }}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- Bottom Right Card -->
                                <div v-if="botanicalColumns.bottomRight.length" class="rpt-botanical-card flex-grow-1">
                                    <template v-for="(sec, rIdx) in botanicalColumns.bottomRight" :key="sec.key">
                                        <div v-if="rIdx > 0" class="my-3 d-flex justify-content-center">
                                            <svg viewBox="0 0 120 12" style="width: 112px; height: 10px;" fill="none">
                                                <path d="M2 6 L12 2 L22 10 L32 2 L42 10 L52 2 L62 10 L72 2 L82 10 L92 2 L102 10 L112 2 L118 6" stroke="#c59e6d" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
                                            </svg>
                                        </div>
                                        <div class="rpt-botanical-arch-wrap">
                                            <svg viewBox="0 0 240 30" style="width: 196px; height: 24px; overflow: visible;">
                                                <path :id="`bot-r-${pageNumber}-${rIdx}`" d="M 24,26 Q 120,6 216,26" fill="none" />
                                                <text :fill="palette.primary" font-size="13.5" font-weight="900" letter-spacing="1.2" text-anchor="middle" :style="{ fontFamily: fontPairingObj.headingStack }">
                                                    <textPath :href="`#bot-r-${pageNumber}-${rIdx}`" startOffset="50%">{{ String(sec.label).toUpperCase() }}</textPath>
                                                </text>
                                            </svg>
                                        </div>
                                        <div class="d-flex flex-column gap-1.5">
                                            <div v-for="item in sec.items" :key="item.id">
                                                <div class="d-flex align-items-baseline justify-content-between gap-2">
                                                    <span class="fw-bold text-uppercase font-size-10 lh-sm" :style="{ color: palette.primary }">
                                                        <span class="rpt-num fw-semibold me-1" style="opacity: 0.65;">{{ item._menuNum }}.</span>{{ item.name }}<span v-if="item.size_label" class="fw-normal text-none opacity-75"> ({{ item.size_label }})</span>
                                                    </span>
                                                    <span v-if="menuOpts.showPrices" class="fw-bold font-size-10 rpt-num text-nowrap" :style="{ color: palette.primary }">
                                                        {{ safeMoney(item.selling_price) }}
                                                    </span>
                                                </div>
                                                <div v-if="menuOpts.showDescriptions && itemSummaryText(item)" class="font-size-9 lh-sm mt-0.5" style="color: #5b635a; max-width: 84%;">
                                                    {{ itemSummaryText(item) }}
                                                </div>
                                                <div v-if="menuOpts.showPrices && menuOpts.showPackPrices && item.packs?.length" class="font-size-9 fw-semibold mt-0.5" style="color: #9e784a;">
                                                    {{ item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`).join(' · ') }}
                                                </div>
                                            </div>
                                        </div>
                                    </template>
                                </div>
                            </div>
                        </div>
                        <div class="text-center fst-italic font-size-9 mt-2 pb-1" :style="{ color: palette.primary, opacity: 0.78 }">
                            {{ footerLabel }}<span v-if="menuOpts.showVatNote"> · All prices in KSh</span>
                        </div>
                    </div>

                    <!-- Bottom Botanical Illustration Placeholder Zone + Footer Bar -->
                    <div class="rpt-botanical-bottom-art position-relative mt-auto">
                        <img v-if="menuOpts.sidebarImage" :src="menuOpts.sidebarImage" alt="Menu footer illustration" class="rpt-botanical-custom-bottom" />
                        <svg v-else viewBox="0 0 800 92" preserveAspectRatio="xMidYMax slice" fill="none" style="width: 100%; height: 74px; display: block;">
                            <g :stroke="palette.primary" stroke-width="1.35" stroke-linecap="round">
                                <!-- Left palm fronds & monstera -->
                                <path d="M-10 92 C40 60, 100 34, 156 18" />
                                <path d="M24 72 C14 48, 22 26, 36 16 M48 58 C42 36, 52 16, 68 10 M74 44 C72 24, 84 10, 102 8 M100 32 C102 16, 116 8, 134 10" />
                                <path d="M180 92 C164 62, 182 32, 222 28 C258 24, 276 54, 256 92 Z" fill="#dfe5d7" />
                                <path d="M218 92 L222 36 M218 68 L194 56 M220 56 L244 46" />
                                <!-- Center fan palm -->
                                <path d="M400 92 L310 26 M400 92 L334 16 M400 92 L362 8 M400 92 L386 4 M400 92 L414 4 M400 92 L438 8 M400 92 L466 16 M400 92 L490 26" />
                                <!-- Right monstera & palm fronds -->
                                <path d="M544 92 C524 54, 542 24, 578 28 C618 32, 636 62, 620 92 Z" fill="#dfe5d7" />
                                <path d="M582 92 L578 36 M582 68 L606 56 M580 56 L556 46" />
                                <path d="M810 92 C760 60, 700 34, 644 18" />
                                <path d="M776 72 C786 48, 778 26, 764 16 M752 58 C758 36, 748 16, 732 10 M726 44 C728 24, 716 10, 698 8 M700 32 C698 16, 684 8, 666 10" />
                            </g>
                        </svg>
                    </div>
                    <div class="rpt-botanical-bar justify-content-between px-4" :style="{ backgroundColor: palette.primary }">
                        <span>{{ email || phone || businessName }}</span>
                        <span class="d-inline-flex align-items-center gap-1">
                            <span style="opacity: 0.85;">Powered by</span>
                            <img :src="paysolLogoUrl" alt="PaySol" style="height: 12px; width: auto; filter: brightness(0) invert(1); opacity: 0.9;" />
                        </span>
                    </div>
                </div>

                <!-- 7. Botanical Sidebar & Timeline (Left vertical brand colour band + botanical SVG + dotted timeline) -->
                <div v-else-if="menuLayout === 'sidebar_timeline'" class="rpt-timeline-shell flex-grow-1">
                    <!-- Full-bleed Left Botanical Colour Sidebar -->
                    <div class="rpt-tl-sidebar" :style="{ backgroundColor: palette.primary }">
                        <!-- Subtle hand-drawn botanical background pattern -->
                        <svg viewBox="0 0 240 900" preserveAspectRatio="xMidYMid slice" fill="none" style="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; opacity: 0.2;">
                            <g :stroke="palette.dark" stroke-width="2">
                                <path d="M-10 80 C60 60, 120 110, 180 40 M20 140 C80 120, 110 180, 160 220" />
                                <ellipse cx="95" cy="110" rx="48" ry="26" transform="rotate(-24 95 110)" />
                                <ellipse cx="95" cy="110" rx="30" ry="15" transform="rotate(-24 95 110)" />
                                <path d="M170 240 C130 280, 140 340, 190 360 C230 340, 220 270, 170 240 Z" />
                                <path d="M170 240 L186 356 M40 420 C90 380, 160 410, 180 470 C130 510, 60 490, 40 420 Z" />
                                <circle cx="75" cy="610" r="56" />
                                <circle cx="75" cy="610" r="36" />
                                <path d="M150 680 C120 740, 160 820, 210 860 M130 740 L185 720 M142 785 L202 770" />
                                <ellipse cx="60" cy="830" rx="52" ry="28" transform="rotate(18 60 830)" />
                            </g>
                        </svg>
                        <div class="rpt-tl-vert-wrap">
                            <div class="rpt-tl-vert-title" :style="headingStyle">
                                {{ reportTitle }}
                            </div>
                        </div>
                    </div>

                    <!-- Right Dotted-Timeline Editorial List -->
                    <div class="rpt-tl-main d-flex flex-column p-4">
                        <div class="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                            <div class="fw-bold font-size-12 text-dark" :style="headingStyle">
                                {{ businessName }}<span v-if="showBranch && branchName"> · {{ branchName }}</span>
                            </div>
                            <div v-if="phone || address" class="font-size-10 text-muted">
                                {{ [phone, address].filter(Boolean).join(' · ') }}
                            </div>
                        </div>

                        <div v-if="menuPageSections.length === 0" class="text-center text-muted py-5 fst-italic">
                            No items matched the selected filters.
                        </div>

                        <div class="rpt-tl-track flex-grow-1">
                            <div v-for="sec in menuPageSections" :key="sec.key" class="rpt-tl-sec">
                                <div class="rpt-tl-cat-row">
                                    <span class="rpt-tl-bar" :style="{ backgroundColor: palette.headerBg }"></span>
                                    <span class="rpt-tl-dot" style="background-color: #141414;"></span>
                                    <span class="rpt-tl-cat-name">{{ sec.label }}</span>
                                </div>
                                <div class="rpt-tl-cat-dots"></div>

                                <div class="rpt-tl-items">
                                    <div v-for="item in sec.items" :key="item.id" class="mb-2">
                                        <div class="d-flex align-items-baseline justify-content-between gap-2">
                                            <span class="fw-bold text-uppercase font-size-10 text-dark">
                                                <span class="rpt-num fw-semibold text-muted me-1">{{ item._menuNum }}.</span>{{ item.name }}<span v-if="item.size_label" class="fw-normal text-muted text-none"> ({{ item.size_label }})</span>
                                            </span>
                                            <span v-if="menuOpts.showPrices" class="fw-bold font-size-10 rpt-num text-nowrap text-dark">
                                                {{ safeMoney(item.selling_price) }}
                                            </span>
                                        </div>
                                        <div v-if="menuOpts.showDescriptions && itemSummaryText(item)" class="font-size-9 text-muted lh-sm mt-0.5" style="max-width: 82%;">
                                            {{ itemSummaryText(item) }}
                                        </div>
                                        <div v-if="menuOpts.showPrices && menuOpts.showPackPrices && item.packs?.length" class="font-size-9 fw-semibold mt-0.5" :style="{ color: palette.primary }">
                                            {{ item.packs.map((pk) => `${pk.name}: ${safeMoney(pk.selling_price)}`).join(' · ') }}
                                        </div>
                                        <div v-if="menuOpts.showPrices && menuOpts.showPriceRanges && item.price_ranges?.length" class="font-size-9 text-muted mt-0.5">
                                            {{ item.price_ranges.map(formatPriceRangeText).join(' · ') }}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="mt-3 pt-2 border-top d-flex align-items-center justify-content-between font-size-9 text-muted">
                            <span>{{ footerLabel }}<span v-if="menuOpts.showVatNote"> · Prices in KSh</span></span>
                            <span class="d-inline-flex align-items-center gap-1">
                                <span>Powered by</span>
                                <img :src="paysolLogoUrl" alt="PaySol" style="height: 13px; width: auto; opacity: 0.75;" />
                            </span>
                        </div>
                    </div>
                </div>

                <!-- 7. Compact Counter Board -->
                <div v-else-if="menuLayout === 'compact_board'" :class="activeColsClass">
                    <div v-for="sec in menuPageSections" :key="sec.key" class="border rounded-1 p-2 rpt-menu-section bg-white">
                        <div class="fw-bold text-uppercase font-size-10 pb-1 mb-1 border-bottom" :style="[headingStyle, { color: palette.primary }]">
                            {{ sec.label }}
                        </div>
                        <div v-for="item in sec.items" :key="item.id" class="d-flex align-items-baseline justify-content-between gap-2 py-0.5 border-bottom border-light">
                            <span class="text-dark font-size-10 text-truncate">
                                <span class="rpt-num text-muted fw-semibold me-1">{{ item._menuNum }}.</span>{{ item.name }}<span v-if="item.size_label" class="text-muted"> ({{ item.size_label }})</span>
                            </span>
                            <span v-if="menuOpts.showPrices" class="fw-bold font-size-10 rpt-num text-nowrap" :style="{ color: palette.primary }">
                                {{ safeMoney(item.selling_price) }}
                            </span>
                        </div>
                    </div>
                </div>

                <!-- 4. Diagonal Photo Showcase (Advert Poster matching uploaded Menu List) -->
                <div v-else-if="menuLayout === 'diagonal_showcase'" class="d-flex flex-column gap-4 pt-2">
                    <div v-if="effectiveDetailRows.length === 0" class="text-center text-muted py-5 fst-italic">
                        No items selected for this poster.
                    </div>
                    <div
                        v-for="(item, idx) in effectiveDetailRows"
                        :key="`diag-${item.id || idx}`"
                        class="d-flex align-items-center gap-4 px-2 py-2 rounded-3"
                        :class="{ 'flex-row-reverse text-end': idx % 2 === 1 }"
                        style="background: rgba(255, 255, 255, 0.92); backdrop-filter: blur(2px); page-break-inside: avoid; break-inside: avoid;"
                    >
                        <div
                            v-if="menuOpts.showImages"
                            class="rounded-circle overflow-hidden shadow flex-shrink-0 d-flex align-items-center justify-content-center"
                            :style="{
                                width: '132px',
                                height: '132px',
                                border: '4px solid ' + palette.primary,
                                backgroundColor: palette.headerBg,
                            }"
                        >
                            <img
                                v-if="item.image_url"
                                :src="item.image_url"
                                :alt="item.name"
                                style="width: 100%; height: 100%; object-fit: cover;"
                            />
                            <span v-else class="fw-bold font-size-22" :style="[headingStyle, { color: palette.primary }]">
                                {{ itemInitials(item.name) }}
                            </span>
                        </div>
                        <div class="flex-grow-1 min-w-0">
                            <div class="font-size-10 fw-bold text-uppercase mb-1" :style="{ color: palette.primary, letterSpacing: '0.5px' }">
                                #{{ rowStartIndex + idx + 1 }}<template v-if="item.category_name || item.type_label"> · {{ item.category_name || item.type_label }}</template><span v-if="item.size_label"> · {{ item.size_label }}</span>
                            </div>
                            <div class="fw-bold text-dark font-size-17 lh-sm" :style="headingStyle">{{ item.name }}</div>
                            <p v-if="menuOpts.showDescriptions && itemSummaryText(item)" class="font-size-11 text-muted mb-2 mt-1 lh-sm">
                                {{ itemSummaryText(item) }}
                            </p>
                            <div v-if="menuOpts.showPrices" class="fw-bold font-size-18 rpt-num" :style="[headingStyle, { color: palette.primary }]">
                                {{ safeMoney(item.selling_price) }}
                            </div>
                            <div v-if="menuOpts.showPrices && ((menuOpts.showPackPrices && item.packs?.length) || (menuOpts.showPriceRanges && item.price_ranges?.length))" class="d-flex flex-wrap gap-1 mt-1" :class="{ 'justify-content-end': idx % 2 === 1 }">
                                <template v-if="menuOpts.showPackPrices && item.packs?.length">
                                    <span
                                        v-for="pk in item.packs"
                                        :key="pk.id"
                                        class="badge rounded-pill font-size-10 fw-semibold"
                                        :style="{ backgroundColor: palette.headerBg, color: palette.primary }"
                                    >
                                        {{ pk.name }}: {{ safeMoney(pk.selling_price) }}
                                    </span>
                                </template>
                                <template v-if="menuOpts.showPriceRanges && item.price_ranges?.length">
                                    <span
                                        v-for="(pr, prIdx) in item.price_ranges"
                                        :key="pr.id || prIdx"
                                        class="badge rounded-pill font-size-10 fw-semibold bg-light text-dark border"
                                    >
                                        {{ formatPriceRangeText(pr) }}
                                    </span>
                                </template>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 5. Promo Photo Flyer Grid (Advert Cards) -->
                <div v-else-if="menuLayout === 'promo_photo_grid'" :class="activeColsClass">
                    <div
                        v-for="(item, idx) in effectiveDetailRows"
                        :key="`promo-${item.id || idx}`"
                        class="rounded-3 border bg-white overflow-hidden shadow-sm d-flex flex-column rpt-menu-section"
                    >
                        <div
                            v-if="menuOpts.showImages"
                            class="position-relative d-flex align-items-center justify-content-center"
                            :style="{ height: '132px', backgroundColor: palette.headerBg }"
                        >
                            <img
                                v-if="item.image_url"
                                :src="item.image_url"
                                :alt="item.name"
                                style="width: 100%; height: 100%; object-fit: cover;"
                            />
                            <span v-else class="fw-bold font-size-24" :style="[headingStyle, { color: palette.primary }]">
                                {{ itemInitials(item.name) }}
                            </span>
                            <span
                                v-if="menuOpts.showPrices"
                                class="position-absolute bottom-0 end-0 m-2 px-2 py-1 rounded-2 text-white fw-bold font-size-12 rpt-num shadow-sm"
                                :style="{ backgroundColor: palette.primary }"
                            >
                                {{ safeMoney(item.selling_price) }}
                            </span>
                        </div>
                        <div class="p-3 d-flex flex-column flex-grow-1">
                            <div class="d-flex align-items-start justify-content-between gap-2">
                                <div class="fw-bold text-dark font-size-13 lh-sm" :style="headingStyle"><span class="rpt-num text-muted fw-semibold me-1">{{ rowStartIndex + idx + 1 }}.</span>{{ item.name }}</div>
                                <span v-if="menuOpts.showPrices" class="fw-bold font-size-13 rpt-num text-nowrap" :style="{ color: palette.primary }">
                                    {{ safeMoney(item.selling_price) }}
                                </span>
                            </div>
                            <div class="font-size-10 text-muted mt-0.5">
                                {{ [item.category_name, item.size_label, item.service_duration_min ? `${item.service_duration_min} min` : null].filter(Boolean).join(' · ') }}
                            </div>
                            <div v-if="menuOpts.showDescriptions && itemSummaryText(item)" class="font-size-10 text-muted mt-2 flex-grow-1">
                                {{ itemSummaryText(item) }}
                            </div>
                            <div v-if="menuOpts.showPrices && ((menuOpts.showPackPrices && item.packs?.length) || (menuOpts.showPriceRanges && item.price_ranges?.length))" class="mt-2 pt-2 border-top d-flex flex-wrap gap-1">
                                <template v-if="menuOpts.showPackPrices && item.packs?.length">
                                    <span v-for="pk in item.packs" :key="pk.id" class="badge bg-light text-dark border font-size-9">
                                        {{ pk.name }}: {{ safeMoney(pk.selling_price) }}
                                    </span>
                                </template>
                                <template v-if="menuOpts.showPriceRanges && item.price_ranges?.length">
                                    <span v-for="(pr, prIdx) in item.price_ranges" :key="pr.id || prIdx" class="badge bg-light text-dark border font-size-9">
                                        {{ formatPriceRangeText(pr) }}
                                    </span>
                                </template>
                            </div>
                        </div>
                    </div>
                </div>
            </template>

            <!-- GENERIC HEADER-PEGGED TABLE (Receipts, Suppliers, & Generic Price List) -->
            <template v-else>
                <!-- Summary Report (Page 1 only, when rows exist) -->
                <!-- Customer documents (9 Dec 2026): who it's for and the document's facts -->
                <div v-if="isFirstPage && beforeDetailHtml" class="rpt-doc-html" v-html="beforeDetailHtml"></div>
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

                <!-- Detailed Report / Price List Table -->
                <div
                    v-if="isFirstPage && !menuMode && detailHeading"
                    class="text-center fw-bold text-uppercase font-size-11 mb-2"
                    :style="[headingStyle, { color: palette.primary, letterSpacing: '0.55px' }]"
                >
                    {{ detailHeading }}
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
                                <!-- col.html: trusted, already-escaped HTML from the caller (name + detail line) -->
                                <span v-if="col.html" v-html="r[col.key]"></span>
                                <template v-else>{{ formatCellValue(r, col) }}</template>
                            </td>
                        </tr>
                        <tr v-if="effectiveDetailRows.length === 0">
                            <td :colspan="effectiveDetailColumns.length + 1" class="text-center text-muted py-4 fst-italic">
                                No records matched the selected filters.
                            </td>
                        </tr>
                        <!-- Footer row only on final page -->
                        <tr v-if="isLastPage && detailTotalRow" :style="totalRowStyle">
                            <td :colspan="effectiveDetailColumns.length" :style="totalTdStyle" class="fw-bold text-dark">
                                {{ totalAllRowsCount.toLocaleString() }} {{ detailTotalLabel }}
                            </td>
                            <td :style="totalTdStyle" class="text-end fw-bold text-dark text-nowrap rpt-num">
                                <template v-if="menuMode && detailTotalAmount === null">
                                    {{ menuOpts.showVatNote ? 'All prices in KSh' : '' }}
                                </template>
                                <template v-else>{{ formatKES(totalDetailAmount) }}</template>
                            </td>
                        </tr>
                    </tbody>
                </table>
                <!-- Totals, notes and terms of a customer document (last page) -->
                <div v-if="isLastPage && afterDetailHtml" class="rpt-doc-html" v-html="afterDetailHtml"></div>
                <!-- Signature lines: one tick in the design, the same on every document (9 Dec 2026) -->
                <div v-if="isLastPage && showSignature && !menuMode" class="rpt-sig-row">
                    <div v-for="label in effectiveSignatureLabels" :key="label" class="rpt-sig-box">
                        <div class="rpt-sig-label" :style="[headingStyle, { color: palette.primary }]">{{ label }}</div>
                        <div class="rpt-sig-line"><span>Name</span></div>
                        <div class="rpt-sig-line"><span>Signature</span></div>
                        <div class="rpt-sig-line"><span>Date</span></div>
                    </div>
                </div>
            </template>
        </div>

        <!-- FOOTER ZONE -->
        <div
            v-if="isLastPage && menuMode && menuLayout === 'bistro_split'"
            class="mt-auto px-4 pb-3 pt-2 position-relative"
            style="z-index: 2;"
        >
            <div style="border-top: 1px solid #141414;" class="pt-2 d-flex align-items-center justify-content-between gap-3 flex-wrap">
                <span class="fw-bold font-size-10" style="color: #141414;">
                    {{ businessName }}<span v-if="showBranch && branchName"> · {{ branchName }}</span>
                </span>
                <span class="text-center fst-italic font-size-9" style="color: #2b2b2b;">
                    {{ [address, phone].filter(Boolean).join(' · ') || 'Thank you for visiting us' }}
                    <span v-if="menuOpts.showVatNote"> · All prices in KSh</span>
                </span>
                <span class="d-inline-flex align-items-center gap-2 font-size-9" style="color: #141414;">
                    <span v-if="email">{{ email }}</span>
                    <span v-else>{{ footerLabel }}</span>
                    <img :src="paysolLogoUrl" alt="PaySol" style="height: 13px; width: auto; opacity: 0.7;" />
                </span>
            </div>
        </div>
        <div
            v-else-if="isLastPage && !(menuMode && (menuLayout === 'side_mosaic_framed' || menuLayout === 'sidebar_timeline' || menuLayout === 'botanical_cards'))"
            class="mt-auto px-4 py-3 position-relative"
            style="z-index: 2;"
            :style="{
                backgroundColor: menuMode && menuLayout === 'diagonal_showcase'
                    ? 'rgba(255,255,255,0.92)'
                    : menuMode && menuLayout === 'cafe_banner_grid'
                      ? '#efebd6'
                      : palette.totalBg,
            }"
        >
            <div v-if="!menuMode || !menuOpts.isCustomerMenu" class="font-size-10 text-dark" style="line-height: 1.65;">
                <div>Prepared By <strong>{{ preparedBy }}</strong></div>
                <div>Prepared On <strong>{{ preparedOn }}</strong></div>
                <div>Source <strong>PaySol POS{{ branchName ? ` — ${branchName}` : '' }}</strong></div>
            </div>
            <div v-if="menuMode && menuOpts.isCustomerMenu && menuOpts.showVatNote" class="text-center font-size-10 fw-semibold text-dark mb-2">
                All prices in Kenyan Shillings (KSh) · Inclusive of VAT where applicable.
            </div>
            <div v-else-if="disclaimer && (!menuMode || !menuOpts.isCustomerMenu)" class="text-center font-size-10 fst-italic fw-bold text-dark my-2">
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
        <div v-else class="mt-auto px-4 py-2 d-flex align-items-center justify-content-between font-size-9 text-muted border-top position-relative" style="z-index: 2; background: rgba(255,255,255,0.9);">
            <span>{{ businessName }} · {{ reportTitle }}</span>
            <span>Page {{ pageNumber }} of {{ totalPages }}</span>
        </div>

        <!-- Matching Bottom Accent Bars for Modern Slash Bar & Executive Dual Chevron (last page) -->
        <svg
            v-if="usesHeaderChrome && isLastPage && headerStyle === 'modern_bar'"
            viewBox="0 0 720 14"
            preserveAspectRatio="none"
            class="w-100 d-block"
            style="height: 12px;"
        >
            <polygon points="0,0 440,0 426,14 0,14" :fill="palette.primary" />
            <polygon points="452,0 720,0 720,14 438,14" :fill="palette.dark" />
        </svg>
        <svg
            v-else-if="usesHeaderChrome && isLastPage && headerStyle === 'dual_chevron'"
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
import { getMenuLayout, getPaperSize, resolveBrandPalette } from "@/utils/documentPalettes";
import paysolLogoUrl from "@/assets/images/color-log0.svg";

const props = defineProps({
    fullSize: { type: Boolean, default: false },
    orientation: { type: String, default: "portrait" }, // 'portrait' | 'landscape'
    paperSize: { type: String, default: "a4" }, // a4 | a5 | a3 | letter | social_square | social_story
    menuMode: { type: Boolean, default: false },
    menuLayout: { type: String, default: "corporate_table" },
    menuOptions: { type: Object, default: () => ({}) },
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

    // Customer documents (9 Dec 2026: quotations first). documentMode turns off the sample rows the
    // empty preview shows, so a quotation never borrows the receipts demo.
    documentMode: { type: Boolean, default: false },
    detailHeading: { type: String, default: "DETAILED REPORT" },
    beforeDetailHtml: { type: String, default: "" },
    afterDetailHtml: { type: String, default: "" },
    detailTotalRow: { type: Boolean, default: true },
    showSignature: { type: Boolean, default: false },
    signatureLabels: { type: Array, default: () => [] },
});

// The business names its boxes (Kelvin, 9 Dec 2026: the signer isn't always who prepared it)
const effectiveSignatureLabels = computed(() => {
    const named = (props.signatureLabels || []).map((l) => String(l || "").trim()).filter(Boolean).slice(0, 3);
    return named.length ? named : ["Authorised by", "Received by"];
});

const isFirstPage = computed(() => props.pageNumber <= 1);
const isLastPage = computed(() => props.pageNumber >= props.totalPages);

const activeMenuLayoutObj = computed(() => getMenuLayout(props.menuLayout));
const usesHeaderChrome = computed(() => !props.menuMode || activeMenuLayoutObj.value.usesHeaderDesign !== false);

const menuOpts = computed(() => ({
    isCustomerMenu: props.menuOptions?.isCustomerMenu !== false,
    showPrices: props.menuOptions?.showPrices !== false,
    showDescriptions: props.menuOptions?.showDescriptions !== false,
    showPackPrices: props.menuOptions?.showPackPrices !== false,
    showPriceRanges: props.menuOptions?.showPriceRanges !== false,
    showImages: props.menuOptions?.showImages !== false,
    showVatNote: props.menuOptions?.showVatNote !== false,
    sidebarImage: props.menuOptions?.sidebarImage || "",
    groupBy: props.menuOptions?.groupBy || "category",
}));

const activePaper = computed(() => getPaperSize(props.paperSize));
const isLandscapeSheet = computed(
    () => props.orientation === "landscape" && activePaper.value.supportsLandscape
);

const sheetWidth = computed(() => {
    if (!props.fullSize) return "100%";
    return `${isLandscapeSheet.value ? activePaper.value.heightMm : activePaper.value.widthMm}mm`;
});

const sheetMinHeight = computed(() => {
    if (!props.fullSize) return "760px";
    return `${isLandscapeSheet.value ? activePaper.value.widthMm : activePaper.value.heightMm}mm`;
});

const activeColsClass = computed(() =>
    isLandscapeSheet.value || props.paperSize === "a3" ? "rpt-cols-3" : "rpt-cols-2"
);

const menuPageSections = computed(() => {
    if (!props.menuMode) return [];
    const items = Array.isArray(props.detailRows) ? props.detailRows : [];
    const byKey = new Map();
    const gb = menuOpts.value.groupBy;
    let seq = Number(props.rowStartIndex || 0);

    for (const item of items) {
        let key = "all";
        let label = "Price List";
        if (gb === "family") {
            key = String(item.family_id || "individual");
            label = item.family_name || "Individual Items";
        } else if (gb === "type") {
            key = String(item.type || "goods");
            label = item.type_label || "Items";
        } else if (gb !== "none") {
            key = String(item.tenant_category_id || item.category_id || item.category_name || "uncategorised");
            label = item.category_name || "Uncategorised";
        }
        if (!byKey.has(key)) byKey.set(key, { key, label, items: [] });
        byKey.get(key).items.push({ ...item, _menuNum: ++seq });
    }

    return Array.from(byKey.values());
});

const bistroTitleMeta = computed(() => {
    const raw = String(props.reportTitle || "MENU").trim().toUpperCase();
    if (raw === "MENU") {
        return { lines: ["ME", "NU"], fontSize: "76px", lineHeight: 0.86, letterSpacing: "-2px" };
    }
    const words = raw.split(/\s+/).filter(Boolean);
    if (words.length === 1) {
        if (raw.length <= 6) {
            const mid = Math.ceil(raw.length / 2);
            return { lines: [raw.slice(0, mid), raw.slice(mid)], fontSize: "68px", lineHeight: 0.88, letterSpacing: "-1.5px" };
        }
        return { lines: [raw], fontSize: "38px", lineHeight: 0.95, letterSpacing: "-0.5px" };
    }
    if (words.length === 2) {
        const longest = Math.max(words[0].length, words[1].length);
        return { lines: words, fontSize: longest <= 6 ? "48px" : "36px", lineHeight: 0.92, letterSpacing: "-1px" };
    }
    const half = Math.ceil(words.length / 2);
    return {
        lines: [words.slice(0, half).join(" "), words.slice(half).join(" ")],
        fontSize: "28px",
        lineHeight: 0.98,
        letterSpacing: "-0.5px",
    };
});

const bistroColumns = computed(() => {
    const secs = menuPageSections.value;
    if (secs.length === 0) return { left: [], right: [] };
    if (secs.length === 1) {
        const only = secs[0];
        if (only.items.length <= 5) {
            return { left: [], right: [{ ...only, isInverted: false, isCompactSplit: false }] };
        }
        const half = Math.ceil(only.items.length / 2);
        return {
            left: [{ key: `${only.key}-more`, label: `${only.label} (Cont.)`, items: only.items.slice(half) }],
            right: [{ ...only, items: only.items.slice(0, half), isInverted: false, isCompactSplit: false }],
        };
    }

    const left = [];
    const right = [];
    secs.forEach((sec, idx) => {
        if (idx % 2 === 0) right.push({ ...sec, isInverted: false, isCompactSplit: false });
        else left.push({ ...sec });
    });

    if (right.length >= 2) {
        right[1].isInverted = true;
    }
    if (right.length >= 3) {
        const last = right[right.length - 1];
        if (last.items.length >= 4) {
            last.isCompactSplit = true;
        }
    }
    return { left, right };
});

const mosaicSingleImageUrl = computed(() => {
    if (menuOpts.value.sidebarImage) return menuOpts.value.sidebarImage;
    const items = Array.isArray(props.detailRows) ? props.detailRows : [];
    return items.find((i) => Boolean(i.image_url))?.image_url || "";
});

const mosaicRows = computed(() => {
    const secs = menuPageSections.value;
    if (secs.length <= 2) return { top: secs, bottom: [] };
    if (secs.length === 3) return { top: secs.slice(0, 1), bottom: secs.slice(1, 3) };
    return { top: secs.slice(0, secs.length - 2), bottom: secs.slice(-2) };
});

const botanicalColumns = computed(() => {
    const secs = menuPageSections.value;
    if (secs.length === 0) return { left: [], topRight: null, bottomRight: [] };
    if (secs.length === 1) {
        const only = secs[0];
        if (only.items.length <= 5) return { left: [only], topRight: null, bottomRight: [] };
        const mid = Math.ceil(only.items.length / 2);
        return {
            left: [{ ...only, items: only.items.slice(0, mid) }],
            topRight: { ...only, key: `${only.key}-r`, label: `${only.label} (Cont.)`, items: only.items.slice(mid) },
            bottomRight: [],
        };
    }
    if (secs.length === 2) {
        return { left: [secs[0]], topRight: secs[1], bottomRight: [] };
    }
    const left = [];
    const bottomRight = [];
    const topRight = secs[1];
    left.push(secs[0]);
    bottomRight.push(secs[2]);
    secs.slice(3).forEach((sec, idx) => {
        if (idx % 2 === 0) left.push(sec);
        else bottomRight.push(sec);
    });
    return { left, topRight, bottomRight };
});

const botanicalMinPrice = computed(() => {
    const items = Array.isArray(props.detailRows) ? props.detailRows : [];
    const prices = items.map((i) => Number(i.selling_price)).filter((n) => Number.isFinite(n) && n > 0);
    return prices.length ? Math.min(...prices) : null;
});

function safeMoney(val) {
    if (val === null || val === undefined || val === "") return "—";
    if (typeof val === "number") return Number.isFinite(val) ? formatKES(val) : "—";
    const s = String(val).trim();
    if (/^(kes|ksh)\b/i.test(s)) return s;
    const n = Number(s.replace(/,/g, ""));
    return Number.isFinite(n) && s !== "" ? formatKES(n) : s;
}

function formatCellValue(row, col) {
    const val = row?.[col.key];
    if (col.format === "currency") {
        return val !== null && val !== undefined && val !== "" ? safeMoney(val) : "—";
    }
    if (col.format === "percent") {
        return val !== null && val !== undefined && val !== "" ? `${val}%` : "—";
    }
    return val ?? "";
}

function formatPriceRangeText(pr) {
    const minQ = pr.from ?? pr.min_quantity ?? pr.min_qty ?? 1;
    const maxQ = pr.to ?? pr.max_quantity ?? pr.max_qty;
    const price = pr.price ?? pr.selling_price;
    const label = maxQ ? `${minQ}–${maxQ}` : `${minQ}+`;
    return `${label}: ${safeMoney(price)}`;
}

function itemSummaryText(item) {
    if (item.description) return item.description;
    if (Array.isArray(item.components) && item.components.length > 0) {
        return item.components.map((c) => `${c.name} ${c.quantity} ${c.unit || ""}`.trim()).join(" · ");
    }
    return "";
}

function itemInitials(name) {
    return String(name || "PS")
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

const fontPairingObj = computed(() => getFontPairing(props.fontPairing));
const fontScaleObj = computed(() => getFontScale(props.fontScale));
const palette = computed(() => resolveBrandPalette(props.paletteId, props.primaryColor, props.accentColor));

watch(
    () => props.fontPairing,
    (id) => ensureFontPairingLoaded(id),
    { immediate: true }
);

watch(
    () => props.menuLayout,
    (layout) => {
        if (layout === "bistro_split") ensureFontPairingLoaded("elegant_business");
    },
    { immediate: true }
);

const headingStyle = computed(() =>
    fontPairingObj.value.isScript
        ? {
              fontFamily: fontPairingObj.value.headingStack,
              fontWeight: 400,
              textTransform: "none",
              letterSpacing: "0.01em",
          }
        : {
              fontFamily: fontPairingObj.value.headingStack,
          }
);

const thRowStyle = computed(() => ({
    backgroundColor: palette.value.headerBg,
    borderBottom: `1.5px solid ${palette.value.borderTint}`,
    fontFamily: fontPairingObj.value.isScript
        ? fontPairingObj.value.bodyStack
        : fontPairingObj.value.headingStack,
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
    props.summaryRows && props.summaryRows.length > 0 ? props.summaryRows : props.documentMode ? [] : defaultSummaryRows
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
    props.detailRows && props.detailRows.length > 0 ? props.detailRows : props.documentMode ? [] : defaultDetailRows
);

const totalAllRowsCount = computed(() =>
    props.totalRowsCount !== null ? props.totalRowsCount : effectiveDetailRows.value.length
);

const totalDetailAmount = computed(() =>
    props.detailTotalAmount !== null ? props.detailTotalAmount : 6600
);
</script>

<style scoped>
/* Customer-document pieces and signature lines (9 Dec 2026) */
.rpt-doc-html {
    font-size: 11px;
}
.rpt-sig-row {
    display: flex;
    gap: 28px;
    margin-top: 22px;
}
.rpt-sig-box {
    flex: 1;
}
.rpt-sig-label {
    font-size: 10px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    margin-bottom: 4px;
}
.rpt-sig-line {
    border-bottom: 1px solid #94a3b8;
    height: 24px;
    display: flex;
    align-items: flex-end;
}
.rpt-sig-line span {
    font-size: 9px;
    color: #64748b;
    padding-bottom: 2px;
}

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

.rpt-cols-2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
    align-items: start;
}

.rpt-cols-3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
    align-items: start;
}

.rpt-menu-section {
    page-break-inside: avoid;
    break-inside: avoid;
}

.rpt-bistro-split {
    display: grid;
    grid-template-columns: 45% minmax(0, 1fr);
    align-items: stretch;
    margin-top: 4px;
}

.rpt-bistro-left {
    padding-right: 20px;
    border-right: 1px solid #141414;
}

.rpt-bistro-right {
    padding-left: 20px;
}

.rpt-bistro-sec {
    page-break-inside: avoid;
    break-inside: avoid;
}

.rpt-bistro-hdr {
    font-family: 'Playfair Display', Georgia, serif;
    font-size: 15px;
    font-weight: 700;
    color: #141414;
    border-top: 1px solid #141414;
    border-bottom: 1px solid #141414;
    padding: 5px 0;
    margin-bottom: 10px;
}

.rpt-bistro-drinks {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
}

.rpt-bistro-drinks-col:first-child {
    border-right: 1px solid #141414;
}

/* 5. Fresh Mosaic & Framed */
.rpt-mosaic-shell {
    display: grid;
    grid-template-columns: 22% minmax(0, 1fr);
    min-height: 100%;
}

.rpt-mosaic-strip {
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: #dcd8ca;
}

.rpt-mosaic-bg-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}

.rpt-mosaic-scrim {
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, rgba(15, 23, 42, 0.08) 0%, rgba(15, 23, 42, 0.42) 100%);
    pointer-events: none;
}

.rpt-mosaic-vert-text {
    position: absolute;
    right: 6px;
    bottom: 18px;
    writing-mode: vertical-rl;
    transform: rotate(180deg);
    font-size: 28px;
    font-weight: 800;
    letter-spacing: 3px;
    color: rgba(255, 255, 255, 0.94);
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
    pointer-events: none;
    white-space: nowrap;
}

.rpt-mosaic-box {
    border: 1px solid #c9c3a5;
    border-top: 0;
    padding: 0 12px 12px 12px;
}

.rpt-mosaic-box-hdr {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: -7px -12px 8px -12px;
}

.rpt-mosaic-box-title {
    font-size: 13px;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.7px;
    color: #363932;
    padding-left: 12px;
}

.rpt-mosaic-box-line {
    flex: 1;
    height: 1px;
    background: #c9c3a5;
}

.rpt-mosaic-stars {
    font-size: 10px;
    color: #a39d62;
    letter-spacing: 3px;
    padding-right: 12px;
}

.rpt-mosaic-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 18px;
}

.rpt-mosaic-bottom-pair {
    display: grid;
    grid-template-columns: 56% minmax(0, 1fr);
    gap: 12px;
    align-items: stretch;
}

/* 6. Botanical Sidebar & Timeline */
.rpt-timeline-shell {
    display: grid;
    grid-template-columns: 31% minmax(0, 1fr);
    min-height: 100%;
}

.rpt-tl-sidebar {
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
}

.rpt-tl-vert-wrap {
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    padding: 24px 8px;
}

.rpt-tl-vert-title {
    writing-mode: vertical-rl;
    transform: rotate(180deg);
    font-size: 48px;
    font-weight: 900;
    letter-spacing: 3px;
    line-height: 1;
    color: #ffffff;
    text-transform: uppercase;
    white-space: nowrap;
}

.rpt-tl-track {
    position: relative;
}

.rpt-tl-track::before {
    content: "";
    position: absolute;
    left: 26px;
    top: 12px;
    bottom: 8px;
    border-left: 1.5px dotted #cbd5e1;
}

.rpt-tl-sec {
    position: relative;
    margin-bottom: 18px;
    page-break-inside: avoid;
    break-inside: avoid;
}

.rpt-tl-cat-row {
    position: relative;
    display: flex;
    align-items: center;
    min-height: 28px;
}

.rpt-tl-bar {
    position: absolute;
    left: 0;
    top: 2px;
    width: 148px;
    height: 24px;
    border-radius: 2px;
}

.rpt-tl-dot {
    position: relative;
    z-index: 2;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    margin-left: 23px;
    margin-right: 26px;
    flex-shrink: 0;
}

.rpt-tl-cat-name {
    position: relative;
    z-index: 2;
    font-family: 'Space Mono', 'Playfair Display', Georgia, monospace;
    font-size: 16px;
    font-weight: 700;
    color: #1e293b;
}

.rpt-tl-cat-dots {
    margin-left: 56px;
    margin-top: 4px;
    margin-bottom: 8px;
    width: 140px;
    border-bottom: 1.5px dotted #cbd5e1;
}

.rpt-tl-items {
    padding-left: 56px;
}

/* 6b. Botanical Leaf & Ticket Cards */
.rpt-botanical-shell {
    display: flex;
    flex-direction: column;
    min-height: 100%;
    background-color: #efeadd;
    overflow: hidden;
}

.rpt-botanical-bar {
    min-height: 26px;
    padding: 4px 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #f7f4e9;
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.5px;
}

.rpt-botanical-hero {
    min-height: 122px;
    overflow: hidden;
}

.rpt-botanical-leaf-tl,
.rpt-botanical-leaf-tr {
    position: absolute;
    top: -4px;
    width: 158px;
    height: 132px;
    pointer-events: none;
    opacity: 0.9;
}

.rpt-botanical-leaf-tl {
    left: -8px;
}

.rpt-botanical-leaf-tr {
    right: -8px;
}

.rpt-botanical-custom-top-l,
.rpt-botanical-custom-top-r {
    position: absolute;
    top: 8px;
    width: 118px;
    height: 102px;
    object-fit: cover;
    border-radius: 10px;
    opacity: 0.88;
    pointer-events: none;
}

.rpt-botanical-custom-top-l {
    left: 16px;
}

.rpt-botanical-custom-top-r {
    right: 16px;
    transform: scaleX(-1);
}

.rpt-botanical-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
    align-items: stretch;
}

.rpt-botanical-card {
    background-color: #f7f5ee;
    border: 1px solid #e4decb;
    border-radius: 4px;
    padding: 16px 16px 14px 16px;
    box-shadow: 0 1px 2px rgba(31, 41, 35, 0.04);
}

.rpt-botanical-arch-wrap {
    display: flex;
    justify-content: center;
    margin-bottom: 6px;
}

.rpt-botanical-ticket {
    background-color: #c59d6c;
    border-radius: 3px;
    padding: 8px 10px;
}

.rpt-botanical-ticket-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    font-size: 9px;
    color: rgba(255, 255, 255, 0.95);
    border-top: 1px solid rgba(255, 255, 255, 0.35);
    padding-top: 4px;
}

.rpt-botanical-framed {
    border: 1.25px solid;
    border-radius: 4px;
    padding: 10px 12px 12px 12px;
    background-color: rgba(255, 255, 255, 0.35);
}

.rpt-botanical-framed-hdr {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 8px;
}

.rpt-botanical-framed-rule {
    flex: 1;
    height: 1px;
    background-color: #c59e6d;
}

.rpt-botanical-custom-bottom {
    width: 100%;
    height: 70px;
    object-fit: cover;
    display: block;
    opacity: 0.9;
}
</style>
