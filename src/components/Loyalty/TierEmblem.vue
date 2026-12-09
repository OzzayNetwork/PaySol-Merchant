<template>
    <!--
        Loyalty tier emblem (9 Dec 2026, canvas "Quotations: Customer tab"):
        Bronze = medal, Silver = shield with a star, Gold = crown, Platinum = diamond.
        Flat artwork in the tier's own shades (no shadows), shown on the gradient loyalty
        card and in the small badge on the avatar's progress ring.
    -->
    <svg :width="size" :height="size" viewBox="0 0 64 64" aria-hidden="true" class="tier-emblem">
        <defs>
            <linearGradient :id="gid" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" :stop-color="pal[0]" />
                <stop offset=".55" :stop-color="pal[1]" />
                <stop offset="1" :stop-color="pal[2]" />
            </linearGradient>
        </defs>

        <!-- Bronze: a medal on a ribbon -->
        <g v-if="key === 'bronze'">
            <path d="M18 4h10l6 14-7 4zM46 4H36l-6 14 7 4z" fill="#fff" opacity=".75" />
            <circle cx="32" cy="40" r="20" :fill="fill" />
            <circle cx="32" cy="40" r="13.5" fill="none" :stroke="pal[2]" stroke-width="2" opacity=".55" />
            <path d="M32 31l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z" :fill="pal[2]" opacity=".8" />
        </g>

        <!-- Silver: a shield with a star -->
        <g v-else-if="key === 'silver'">
            <path d="M32 3l24 8v18c0 16-10.4 27.6-24 32C18.4 56.6 8 45 8 29V11z" :fill="fill" />
            <path d="M32 3l24 8v18c0 16-10.4 27.6-24 32z" fill="#fff" opacity=".25" />
            <path d="M32 19l3.6 7.4 8.1 1.1-5.9 5.6 1.5 8-7.3-3.9-7.3 3.9 1.5-8-5.9-5.6 8.1-1.1z" :fill="pal[2]" opacity=".85" />
        </g>

        <!-- Gold: a crown -->
        <g v-else-if="key === 'gold'">
            <path d="M6 20l14 12 12-22 12 22 14-12-6 30H12z" :fill="fill" />
            <rect x="12" y="52" width="40" height="7" rx="3" :fill="fill" />
            <circle cx="6" cy="19" r="4" fill="#fff" />
            <circle cx="32" cy="9" r="4" fill="#fff" />
            <circle cx="58" cy="19" r="4" fill="#fff" />
            <circle cx="32" cy="38" r="4.5" :fill="pal[2]" opacity=".8" />
        </g>

        <!-- Platinum: a diamond -->
        <g v-else>
            <path d="M16 8h32l12 16-28 34L4 24z" :fill="fill" />
            <path
                d="M4 24h56M22 8l-6 16 16 34 16-34-6-16M16 24l16-16 16 16"
                fill="none"
                :stroke="pal[2]"
                stroke-width="1.6"
                stroke-linejoin="round"
                opacity=".55"
            />
            <path d="M16 8h16L16 24H4z" fill="#fff" opacity=".45" />
        </g>
    </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
    /** Tier key: bronze | silver | gold | platinum */
    tier: { type: String, default: 'bronze' },
    /** Width and height in px */
    size: { type: [Number, String], default: 58 },
})

// Light → mid → deep shade of each tier, matching the loyalty card gradients (.qd-lc-* in QuotationDetailsModal)
const PALETTES = {
    bronze: ['#fff7ed', '#fdba74', '#c2410c'],
    silver: ['#ffffff', '#e2e8f0', '#94a3b8'],
    gold: ['#fffbeb', '#fde047', '#f59e0b'],
    platinum: ['#ecfeff', '#a5f3fc', '#0ea5e9'],
}

const key = computed(() => (PALETTES[props.tier] ? props.tier : 'bronze'))
const pal = computed(() => PALETTES[key.value])

// Each instance needs its own gradient id, or two emblems on one page share the first one's colours
const gid = `tier-${Math.random().toString(36).slice(2, 9)}`
const fill = `url(#${gid})`
</script>
