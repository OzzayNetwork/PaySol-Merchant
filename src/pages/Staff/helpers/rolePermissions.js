/**
 * Shared helpers for People → Roles & Permissions (Role View, Matrix View & Staff Access).
 *
 * Mirrors Paysol.Admin's `rolePermissions.js` while adapting modules, icons, and
 * per-person owner overrides (`can_give_discounts`, `can_approve_discounts`,
 * `can_manage_products`, `can_see_costs`) to PaySol Business rules.
 */

const SECTIONS = [
    { key: 'selling', label: 'Selling & Counter POS', modules: ['selling'] },
    { key: 'discounts', label: 'Discounts & Approvals', modules: ['discounts'] },
    { key: 'products', label: 'Products & Pricing', modules: ['products'] },
    { key: 'inventory', label: 'Stock & Suppliers', modules: ['inventory'] },
    { key: 'people', label: 'People, Commissions & Riders', modules: ['people'] },
    { key: 'business', label: 'Oversight & Business Settings', modules: ['business'] },
]

export const OWNER_ROLE = 'owner'

export const PERMISSION_NOTES = {
    'sales.refund_void': 'Audit logged',
    'discounts.settings': 'Owner only',
    'staff.permissions.manage': 'Owner only',
    'products.costs.view': 'Strict financial guard',
}

export const OVERRIDE_COLUMNS = [
    {
        key: 'can_give_discounts',
        label: 'Give discounts',
        shortLabel: 'Discounts',
        help: 'Let them apply manual discounts at the counter within your business limit.',
    },
    {
        key: 'can_approve_discounts',
        label: 'Approve discounts',
        shortLabel: 'Approvals',
        help: 'Let them approve cashier requests for discounts above normal limits.',
    },
    {
        key: 'can_manage_products',
        label: 'Manage products',
        shortLabel: 'Products',
        help: 'Add, edit, re-price, pack, or stop selling items. Default ON for managers.',
    },
    {
        key: 'can_see_costs',
        label: 'See buying costs',
        shortLabel: 'Costs',
        help: 'See buying prices, supplier costs, margins, profit, and stock value.',
    },
]

/**
 * Group permissions into ordered business sections. Unknown modules get a trailing section.
 */
export function groupPermissions(permissions = []) {
    const sections = SECTIONS.map((s) => ({ ...s, permissions: [] }))
    const byModule = {}
    sections.forEach((s) => s.modules.forEach((m) => (byModule[m] = s)))

    permissions.forEach((p) => {
        let section = byModule[p.module]
        if (!section) {
            section = { key: p.module, label: capitalise(p.module), modules: [p.module], permissions: [] }
            sections.push(section)
            byModule[p.module] = section
        }
        section.permissions.push(p)
    })

    return sections.filter((s) => s.permissions.length > 0)
}

/** True when the role has the permission enabled by default. */
export function roleHas(role, permissionName) {
    const list = role?.permissions || []
    return list.includes('*') || list.includes(permissionName)
}

/** True when the role doesn't grant it by default, but the Owner can toggle it per staff member. */
export function roleConfigurable(role, permissionName) {
    if (roleHas(role, permissionName)) return false
    const list = role?.configurable_permissions || []
    return list.includes(permissionName)
}

/** Count of permissions granted by default for a role within a permission list. */
export function grantedCount(role, permissions = []) {
    return permissions.filter((p) => roleHas(role, p.name)).length
}

/** Two-letter badge for a business role: "Owner" -> "OW", "Cashier" -> "CA". */
export function roleInitials(role) {
    const words = String(role?.display_name || role?.name || '?').split(/[\s_]+/).filter(Boolean)
    const letters = words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)
    return letters.toUpperCase()
}

export function overrideCountLabel(role, perm) {
    if (!perm?.override_key) return 0
    return Number(role?.override_counts?.[perm.override_key] || 0)
}

function capitalise(text = '') {
    return text.charAt(0).toUpperCase() + text.slice(1)
}
