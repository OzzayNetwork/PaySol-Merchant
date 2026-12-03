const STORAGE_KEY = 'psSidebarTheme';

export function getSavedSidebarTheme() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'light' || saved === 'dark') {
            return saved;
        }
    } catch {
        // Ignore storage restrictions
    }
    return 'dark';
}

export function applySidebarTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    if (typeof document !== 'undefined' && document.body) {
        document.body.setAttribute('data-sidebar', next);
    }
    try {
        localStorage.setItem(STORAGE_KEY, next);
    } catch {
        // Ignore storage restrictions
    }
    return next;
}
