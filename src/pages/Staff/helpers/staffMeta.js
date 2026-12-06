// ---------------------------------------------------------------
// Staff helpers (12 Nov 2026): how roles and statuses read and look, shared by
// Staff.List, Staff.Add, Staff.Details and the Role.Picker. Role words follow
// README.md §2 (Proposed); the backend's TenantRole is the authority.
// ---------------------------------------------------------------

// Every role (the owner is set at onboarding, never added here)
export const ROLE_META = {
    owner: {
        label: 'Owner',
        icon: 'ri:vip-crown-2-line', iconActive: 'ri:vip-crown-2-fill',
        tint: 'bg-warning bg-soft text-warning',
        about: 'Runs the business. Sees everything, can change anything.',
    },
    manager: {
        label: 'Manager',
        icon: 'ri:shield-user-line', iconActive: 'ri:shield-user-fill',
        tint: 'bg-primary bg-soft text-primary',
        about: 'Runs shifts and stock, manages staff, approves voids and discounts. Signs in with a password.',
    },
    cashier: {
        label: 'Cashier',
        icon: 'ri:shopping-cart-2-line', iconActive: 'ri:shopping-cart-2-fill',
        tint: 'bg-success bg-soft text-success',
        about: 'Sells at the counter, takes payments, opens and closes their shift. Signs in with a PIN.',
    },
    waiter: {
        label: 'Waiter',
        icon: 'ri:restaurant-2-line', iconActive: 'ri:restaurant-2-fill',
        tint: 'bg-info bg-soft text-info',
        about: 'Opens tabs and adds rounds for their tables. Signs in with a PIN.',
    },
}

// Roles the app can give (POST / PATCH refuse "owner")
export const ASSIGNABLE_ROLES = ['manager', 'cashier', 'waiter']

export const roleLabel = (role) => ROLE_META[role]?.label || role || '—'

// Shared job title presets (used on Add Staff, Staff Details & Role filters)
export const JOB_TITLES = [
    'Barber',
    'Hairstylist',
    'Nail technician',
    'Masseuse',
    'Car washer',
    'Bartender',
    'Waiter',
    'Chef',
    'Mechanic',
    'Cleaner',
    'Attendant',
]

/**
 * Group non-empty job titles case-insensitively for filter dropdowns (`title:<lower>`).
 * Preserves the first non-empty label casing and sorts alphabetically.
 */
export function buildJobTitleOptions(items = [], getTitle = (item) => item?.job_title) {
    const grouped = new Map()
    for (const item of items) {
        const raw = String(getTitle(item) || '').trim()
        if (!raw) continue
        const lower = raw.toLowerCase()
        if (!grouped.has(lower)) {
            grouped.set(lower, { key: `title:${lower}`, raw, label: raw, count: 0 })
        }
        grouped.get(lower).count += 1
    }
    return Array.from(grouped.values()).sort((a, b) => a.label.localeCompare(b.label))
}

// Status at THIS business (the membership), as the API names it
export const STATUS_META = {
    active: { label: 'Active', cls: 'bg-success bg-soft text-success' },
    invited: { label: 'Invited', cls: 'bg-warning bg-soft text-warning' },
    suspended: { label: 'Suspended', cls: 'bg-danger bg-soft text-danger' },
}

export const statusMeta = (status) => STATUS_META[status] || { label: status || '—', cls: 'bg-light text-muted' }

// "Jane Wanjiru" -> "JW"
export function initialsOf(name = '') {
    return String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?'
}

// Branch ids -> "Main, Westlands"; null / [] means every branch
export function branchNames(scope, branches = []) {
    if (!scope || !scope.length) return 'All branches'
    const names = scope.map((id) => branches.find((b) => b.id === id)?.name).filter(Boolean)
    return names.length ? names.join(', ') : `${scope.length} ${scope.length === 1 ? 'branch' : 'branches'}`
}

// Plan icon keys (matches Plan::ICONS on backend & Admin planMeta)
export const PLAN_ICONS = {
    seedling: { icon: 'ri:seedling-line', iconActive: 'ri:seedling-fill' },
    store: { icon: 'ri:store-2-line', iconActive: 'ri:store-2-fill' },
    crown: { icon: 'ri:vip-crown-line', iconActive: 'ri:vip-crown-fill' },
    building: { icon: 'ri:building-line', iconActive: 'ri:building-fill' },
    star: { icon: 'ri:star-line', iconActive: 'ri:star-fill' },
    rocket: { icon: 'ri:rocket-line', iconActive: 'ri:rocket-fill' },
    gem: { icon: 'ri:vip-diamond-line', iconActive: 'ri:vip-diamond-fill' },
    bolt: { icon: 'ri:flashlight-line', iconActive: 'ri:flashlight-fill' },
    shield: { icon: 'ri:shield-star-line', iconActive: 'ri:shield-star-fill' },
    layers: { icon: 'ri:stack-line', iconActive: 'ri:stack-fill' },
}

const PLAN_KEY_FALLBACK = {
    free: 'seedling',
    standard: 'star',
    gold: 'crown',
    enterprise: 'building',
}

export function planIcon(keyOrPlan, active = false) {
    const rawKey = typeof keyOrPlan === 'object' ? (keyOrPlan?.icon || keyOrPlan?.key) : keyOrPlan
    const iconKey = PLAN_ICONS[rawKey] ? rawKey : (PLAN_KEY_FALLBACK[rawKey] || 'crown')
    const entry = PLAN_ICONS[iconKey] || PLAN_ICONS.crown
    return active ? entry.iconActive : entry.icon
}

const PHOTO_MIME_EXT = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
}

export function staffRef(record) {
    return record?.encrypted_id || record?.membership_encrypted_id || record?.id || ''
}

export function workerRef(record) {
    return record?.encrypted_id || record?.worker_encrypted_id || record?.linked_worker_encrypted_id || record?.worker_id || record?.id || ''
}

export function dataUrlToFile(dataUrl, baseName = 'staff-photo') {
    const [header, base64] = String(dataUrl).split(',')
    const mime = header?.match(/:(.*?);/)?.[1] || 'image/jpeg'
    const binary = atob(base64)
    const buffer = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) buffer[i] = binary.charCodeAt(i)
    const ext = PHOTO_MIME_EXT[mime] || 'jpg'
    return new File([buffer], `${baseName}.${ext}`, { type: mime })
}
