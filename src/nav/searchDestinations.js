// ---------------------------------------------------------------
// searchDestinations — the pages, tabs and actions the universal search can
// take you to ("Pages & actions") within the active business, so a user
// finds a place instantly without hunting through the sidebar.
//
// Only real destinations in router/index.js are listed.
// kind:  'page'   opens a page
//        'tab'    opens a page on one of its tabs or views
//        'action' opens the page and starts the action (e.g. /staff/add, /products/add)
// ---------------------------------------------------------------

export const KIND_LABELS = {
    page: 'Page',
    tab: 'Tab',
    action: 'Action',
};

const RAW_DESTINATIONS = [
    // Your business
    {
        key: 'home',
        label: 'Home',
        to: '/',
        kind: 'page',
        crumb: 'Your business',
        icon: 'ri:home-5-line',
        roles: null,
        keywords: ['home', 'dashboard', 'start', 'overview', 'summary', 'today', 'pulse'],
        description: 'Business welcome, setup checklist and stats',
    },

    // Selling
    {
        key: 'sell-counter',
        label: 'Counter (POS)',
        to: '/sell',
        kind: 'page',
        crumb: 'Selling',
        icon: 'ri:shopping-cart-2-line',
        roles: ['owner', 'manager', 'cashier', 'waiter'],
        keywords: ['counter', 'pos', 'till', 'sell', 'cart', 'checkout', 'ring up', 'cash register'],
        description: 'Ring up sales, scan items and take payments',
    },
    {
        key: 'sell-tabs',
        label: 'Open Tabs & Bills',
        to: '/sell/tabs',
        kind: 'page',
        crumb: 'Selling',
        icon: 'ri:file-list-3-line',
        roles: ['owner', 'manager', 'cashier', 'waiter'],
        keywords: ['open tabs', 'bills', 'orders', 'split payment', 'rounds', 'table'],
        description: 'Manage active tables and ongoing customer orders',
    },
    {
        key: 'sell-tables',
        label: 'Floor & Tables',
        to: '/sell/tables',
        kind: 'page',
        crumb: 'Selling',
        icon: 'ri:restaurant-2-line',
        roles: ['owner', 'manager', 'cashier', 'waiter'],
        keywords: ['tables', 'floor', 'floor plan', 'layout', 'booths', 'seating', 'dine in', 'restaurant', 'bar tables', 'sections'],
        description: 'View floor layout, manage tables and open table tabs',
    },
    {
        key: 'sell-receipts',
        label: 'Sales › Receipts',
        to: '/sell/receipts',
        kind: 'page',
        crumb: 'Selling › Sales',
        icon: 'ri:bill-line',
        roles: ['owner', 'manager', 'cashier', 'waiter'],
        keywords: ['receipts', 'reprint', 'sales', 'proof of purchase', 'past sales', 'pdf', 'mpesa'],
        description: 'Look up past receipts, verify payments, download PDF, reprint or issue returns',
    },
    {
        key: 'sell-credit-notes',
        label: 'Sales › Credit Notes',
        to: '/sell/credit-notes',
        kind: 'page',
        crumb: 'Selling › Sales',
        icon: 'ri:refund-2-line',
        roles: ['owner', 'manager'],
        keywords: ['credit notes', 'return notes', 'returns', 'refunds', 'damaged', 'expired', 'crn', 'sales returns'],
        description: 'Issue and track return notes, customer refunds and damaged or expired stock disposals',
    },
    {
        key: 'sell-shifts',
        label: 'Counter Shifts',
        to: '/shifts',
        kind: 'page',
        crumb: 'Selling',
        icon: 'ri:time-line',
        roles: ['owner', 'manager', 'cashier'],
        keywords: ['shift', 'counter shifts', 'cash count', 'clock in', 'clock out', 'float', 'drawer', 'till balance'],
        description: 'Open or close counter shifts, count the till and audit cash sessions',
    },

    // Products & Stock
    {
        key: 'products-list',
        label: 'Products & Prices',
        to: '/products',
        kind: 'page',
        crumb: 'Products & stock',
        icon: 'ri:price-tag-3-line',
        roles: ['owner', 'manager'],
        keywords: ['products', 'prices', 'inventory', 'items', 'barcodes', 'skus', 'packs', 'family', 'selling prices'],
        description: 'Manage all items, product families, barcodes, prices and packs',
    },
    {
        key: 'products-add',
        label: 'Add a Product',
        to: '/products/add',
        kind: 'action',
        crumb: 'Products & stock › Products',
        icon: 'ri:add-box-line',
        roles: ['owner', 'manager'],
        keywords: ['add product', 'new product', 'create item', 'scan barcode', 'upload product', 'new item'],
        description: 'Add a new product with barcode, price, family and opening stock',
    },
    {
        key: 'products-export',
        label: 'Export Price List & Menu',
        to: '/products?export=1',
        kind: 'action',
        crumb: 'Products & stock › Products',
        icon: 'ri:file-download-line',
        roles: ['owner', 'manager'],
        keywords: ['export price list', 'download menu', 'menu pdf', 'advert poster', 'catalogue excel', 'csv', 'price sheet'],
        description: 'Download a branded customer menu, advert poster, or price list in PDF, Excel or CSV',
    },
    {
        key: 'products-labels',
        label: 'Bulk Print Barcode Labels',
        to: '/products?labels=1',
        kind: 'action',
        crumb: 'Products & stock › Products',
        icon: 'ri:barcode-box-line',
        roles: ['owner', 'manager'],
        keywords: ['barcode labels', 'price tags', 'stickers', 'print labels', 'thermal labels', 'shelf tags', 'bulk print'],
        description: 'Print shelf price tags and barcode stickers for multiple items or packs',
    },
    {
        key: 'stock-levels',
        label: 'Stock Levels',
        to: '/stock',
        kind: 'page',
        crumb: 'Products & stock › Stock',
        icon: 'ri:archive-2-line',
        roles: ['owner', 'manager'],
        keywords: ['stock levels', 'quantities', 'inventory count', 'reorder alerts', 'low stock'],
        description: 'Current counts, reorder points and stock valuation across branches',
    },
    {
        key: 'stock-receive',
        label: 'Receive Goods',
        to: '/stock/receive',
        kind: 'action',
        crumb: 'Products & stock › Stock',
        icon: 'ri:inbox-archive-line',
        roles: ['owner', 'manager'],
        keywords: ['receive goods', 'supplier delivery', 'stock intake', 'add stock', 'restock'],
        description: 'Record incoming supplier deliveries, bonus stock and invoices',
    },
    {
        key: 'stock-movements',
        label: 'Stock Movements',
        to: '/stock/movements',
        kind: 'page',
        crumb: 'Products & stock › Stock',
        icon: 'ri:swap-line',
        roles: ['owner', 'manager'],
        keywords: ['stock movements', 'ledger', 'history', 'audit trail', 'stock in', 'stock out'],
        description: 'Audit history of all stock additions, deductions, transfers and sales',
    },
    {
        key: 'stock-adjust',
        label: 'Counts & Adjustments',
        to: '/stock/adjust',
        kind: 'page',
        crumb: 'Products & stock › Stock',
        icon: 'ri:edit-box-line',
        roles: ['owner', 'manager'],
        keywords: ['stock count', 'adjustments', 'wastage', 'damage', 'spoilage', 'stocktake', 'variance'],
        description: 'Record stocktakes, damages, wastage and manual stock adjustments',
    },
    {
        key: 'stock-transfers',
        label: 'Stock Transfers',
        to: '/stock/transfers',
        kind: 'page',
        crumb: 'Products & stock › Stock',
        icon: 'ri:arrow-left-right-line',
        roles: ['owner', 'manager'],
        keywords: ['transfers', 'inter-branch', 'move stock', 'dispatch', 'branch transfer'],
        description: 'Move stock between branches and confirm received transfers',
    },
    {
        key: 'suppliers-list',
        label: 'All Suppliers',
        to: '/suppliers',
        kind: 'page',
        crumb: 'Products & stock › Suppliers',
        icon: 'ri:truck-line',
        roles: ['owner', 'manager'],
        keywords: ['suppliers', 'vendors', 'distributors', 'wholesalers', 'contacts', 'deliveries'],
        description: 'Vendor directory, delivery history, contacts and payment terms',
    },
    {
        key: 'suppliers-prices',
        label: 'Supplier Prices',
        to: '/suppliers/prices',
        kind: 'page',
        crumb: 'Products & stock › Suppliers',
        icon: 'ri:exchange-funds-line',
        roles: ['owner', 'manager'],
        keywords: ['supplier prices', 'price comparison', 'buying cost', 'vendor rates', 'cheapest supplier', 'landed cost'],
        description: 'Compare buying costs across suppliers and spot price increases',
    },

    // People
    {
        key: 'staff-list',
        label: 'Staff & Team',
        to: '/staff',
        kind: 'page',
        crumb: 'People',
        icon: 'ri:team-line',
        roles: ['owner', 'manager'],
        keywords: ['staff', 'team', 'employees', 'cashiers', 'waiters', 'managers', 'workers', 'crew', 'users', 'service providers', 'no login', 'deactivated'],
        description: 'All team accounts and service providers, login types, statuses, and deactivations',
    },
    {
        key: 'staff-tab-logins',
        label: 'System Logins',
        to: '/staff?tab=staff',
        kind: 'tab',
        crumb: 'People › Staff & Team',
        icon: 'ri:shield-user-line',
        roles: ['owner', 'manager'],
        keywords: ['system logins', 'users', 'accounts', 'pin', 'suspend', 'deactivate account'],
        description: 'View team members with POS or dashboard login accounts',
    },
    {
        key: 'staff-tab-providers',
        label: 'Service Providers',
        to: '/staff?tab=workers',
        kind: 'tab',
        crumb: 'People › Staff & Team',
        icon: 'ri:tools-line',
        roles: ['owner', 'manager'],
        keywords: ['service providers', 'workers', 'attendants', 'technicians', 'barbers', 'stylists', 'mechanics', 'no login'],
        description: 'Manage service providers assigned at the counter (with or without login)',
    },
    {
        key: 'staff-tab-commissions',
        label: 'Agreed Service Commissions',
        to: '/staff?tab=commissions',
        kind: 'tab',
        crumb: 'People › Staff & Team',
        icon: 'ri:scissors-2-line',
        roles: ['owner', 'manager'],
        keywords: ['agreed commissions', 'service rates', 'commission rates', 'rate history', 'barber cut', 'change commission', 'commission matrix'],
        description: 'Compare and update agreed commissions per staff member & service, with full change history',
    },
    {
        key: 'staff-add',
        label: 'Add Staff Member',
        to: '/staff/add',
        kind: 'action',
        crumb: 'People › Staff',
        icon: 'ri:user-add-line',
        roles: ['owner', 'manager'],
        keywords: ['add staff', 'invite staff', 'new cashier', 'new waiter', 'new manager', 'create pin'],
        description: 'Invite a cashier, waiter or manager and assign a PIN',
    },
    {
        key: 'staff-add-provider',
        label: 'Add Service Provider',
        to: '/staff/add?mode=worker',
        kind: 'action',
        crumb: 'People › Staff',
        icon: 'ri:tools-line',
        roles: ['owner', 'manager'],
        keywords: ['add provider', 'new service provider', 'add worker', 'attendant without login'],
        description: 'Add a service provider (optionally without a system login)',
    },
    {
        key: 'roles-list',
        label: 'Roles & Permissions',
        to: '/roles',
        kind: 'page',
        crumb: 'People',
        icon: 'ri:shield-keyhole-line',
        roles: ['owner', 'manager'],
        keywords: ['roles', 'permissions', 'role view', 'access control', 'owner', 'manager', 'cashier', 'waiter', 'capabilities'],
        description: 'Inspect business roles, what each role can do, and per-staff overrides',
    },
    {
        key: 'roles-matrix',
        label: 'Permission Matrix',
        to: '/roles?view=matrix',
        kind: 'tab',
        crumb: 'People › Roles & Permissions',
        icon: 'ri:grid-line',
        roles: ['owner', 'manager'],
        keywords: ['matrix view', 'role matrix', 'permission matrix', 'compare roles', 'capabilities table'],
        description: 'Compare every permission side-by-side across Owner, Manager, Cashier and Waiter',
    },
    {
        key: 'roles-overrides',
        label: 'Per-Staff Access Overrides',
        to: '/roles?view=overrides',
        kind: 'tab',
        crumb: 'People › Roles & Permissions',
        icon: 'ri:user-settings-line',
        roles: ['owner', 'manager'],
        keywords: ['staff overrides', 'give discounts', 'approve discounts', 'see costs', 'manage products', 'staff access'],
        description: 'Toggle per-staff discount, product management, and buying-cost access',
    },
    {
        key: 'customers-list',
        label: 'Customers',
        to: '/customers',
        kind: 'page',
        crumb: 'People',
        icon: 'ri:group-line',
        roles: ['owner', 'manager'],
        keywords: ['customers', 'crm', 'clients', 'members', 'loyalty', 'debtors', 'tabs', 'regulars', 'customer book', 'contacts'],
        description: 'Your customer book — loyalty points, open tabs, outstanding balances and delivery addresses',
    },
    {
        key: 'customers-add',
        label: 'Add Customer',
        to: '/customers?add=1',
        kind: 'action',
        crumb: 'People › Customers',
        icon: 'ri:user-add-line',
        roles: ['owner', 'manager'],
        keywords: ['add customer', 'new customer', 'register client', 'create customer'],
        description: 'Register a new POS customer with contact, KRA PIN and delivery address',
    },
    {
        key: 'riders-list',
        label: 'Riders & Delivery Fleet',
        to: '/riders',
        kind: 'page',
        crumb: 'People',
        icon: 'ri:e-bike-2-line',
        roles: ['owner', 'manager'],
        keywords: ['riders', 'delivery', 'boda', 'courier', 'vehicles', 'number plates', 'fleet', 'glovo', 'sendy', 'uber package'],
        description: 'Manage in-house and courier delivery riders, vehicle plates and dispatches',
    },
    {
        key: 'riders-add',
        label: 'Add Delivery Rider',
        to: '/riders?add=1',
        kind: 'action',
        crumb: 'People › Riders',
        icon: 'ri:e-bike-2-line',
        roles: ['owner', 'manager'],
        keywords: ['add rider', 'new rider', 'register boda', 'add motorbike plate', 'courier'],
        description: 'Register a reusable delivery rider or link an existing staff member',
    },

    // Money
    {
        key: 'money-check',
        label: 'Money Check',
        to: '/money-check',
        kind: 'page',
        crumb: 'Money',
        icon: 'ri:scales-3-line',
        roles: ['owner', 'manager'],
        soon: true,
        keywords: ['money check', 'cash audit', 'voids', 'overrides', 'discrepancies', 'reconciliation'],
        description: 'Compare expected cash vs actual counts and review voids',
    },
    {
        key: 'mpesa-payments',
        label: 'M-Pesa Payments',
        to: '/mpesa',
        kind: 'page',
        crumb: 'Money',
        icon: 'ri:smartphone-line',
        roles: ['owner', 'manager'],
        soon: true,
        keywords: ['mpesa', 'safaricom', 'lipa na mpesa', 'mobile money', 'transactions', 'receipt code'],
        description: 'Live M-Pesa receipts verified by Safaricom',
    },
    {
        key: 'payment-methods',
        label: 'How You Get Paid',
        to: '/payment-methods',
        kind: 'page',
        crumb: 'Money',
        icon: 'ri:bank-card-line',
        roles: ['owner', 'manager'],
        keywords: ['payment methods', 'tills', 'paybills', 'bank account', 'card machine'],
        description: 'Connected M-Pesa till numbers and bank accounts',
    },

    // Oversight
    {
        key: 'activity-log',
        label: 'Activity Log',
        to: '/activity-log',
        kind: 'page',
        crumb: 'Oversight',
        icon: 'ri:history-line',
        roles: ['owner', 'manager'],
        keywords: ['activity log', 'history', 'audit', 'events', 'timeline', 'who did what', 'changes'],
        description: 'Track all sign-ins, product edits, staff changes and sales',
    },

    // Business settings
    {
        key: 'branches',
        label: 'Branches & Locations',
        to: '/branches',
        kind: 'page',
        crumb: 'Business',
        icon: 'ri:store-2-line',
        roles: ['owner', 'manager'],
        keywords: ['branches', 'stores', 'locations', 'outlets', 'addresses'],
        description: 'Manage shop branches and counter locations',
    },
    {
        key: 'business-details',
        label: 'Business Details',
        to: '/business',
        kind: 'page',
        crumb: 'Business',
        icon: 'ri:building-2-line',
        roles: ['owner', 'manager'],
        keywords: ['business details', 'name', 'kra pin', 'receipt header', 'logo', 'location', 'document designer'],
        description: 'Shop profile, KRA PIN, branding and receipt header settings',
    },
    {
        key: 'plan-billing',
        label: 'Plan & Billing',
        to: '/billing',
        kind: 'page',
        crumb: 'Business',
        icon: 'ri:vip-crown-2-line',
        roles: ['owner'],
        soon: true,
        keywords: ['plan', 'billing', 'subscription', 'upgrade', 'invoices', 'pricing'],
        description: 'Subscription status, renewal and available features',
    },

    // Reports
    {
        key: 'reports-commissions',
        label: 'Commissions Report',
        to: '/reports/commissions',
        kind: 'page',
        crumb: 'Reports',
        icon: 'ri:money-dollar-circle-line',
        roles: ['owner', 'manager'],
        keywords: ['commissions', 'service commissions', 'barber pay', 'stylist commissions', 'payouts', 'staff earnings', 'services completed'],
        description: 'View per-person services, sales value, commission cuts and payout ledgers',
    },

    // Testing / Development
    {
        key: 'test-page',
        label: 'Component Reference',
        to: '/test-page',
        kind: 'page',
        crumb: 'Development',
        icon: 'ri:flask-line',
        roles: ['owner', 'manager'],
        keywords: ['test page', 'components', 'widgets', 'dev reference', 'testing'],
        description: 'Interactive catalog of all PaySol UI components',
    },
];

/**
 * Filter destinations by current role.
 */
export function destinationsFor(role = 'waiter') {
    return RAW_DESTINATIONS.filter(d => !d.roles || d.roles.includes(role));
}

/**
 * Match destinations against typed text.
 */
export function matchDestinations(q = '', destinations = [], limit = 5) {
    const s = q.trim().toLowerCase();
    if (!s) return [];

    const scored = [];
    for (const d of destinations) {
        let score = 0;
        const labelLower = d.label.toLowerCase();
        if (labelLower === s) score += 100;
        else if (labelLower.startsWith(s)) score += 50;
        else if (labelLower.includes(s)) score += 30;

        for (const kw of d.keywords || []) {
            const kwLower = kw.toLowerCase();
            if (kwLower === s) score += 40;
            else if (kwLower.startsWith(s)) score += 20;
            else if (kwLower.includes(s)) score += 10;
        }

        if (d.crumb && d.crumb.toLowerCase().includes(s)) score += 5;
        if (d.description && d.description.toLowerCase().includes(s)) score += 5;

        if (score > 0) {
            scored.push({ destination: d, score });
        }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map(item => item.destination);
}
