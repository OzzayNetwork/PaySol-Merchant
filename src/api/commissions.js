import { tenantClient } from './index'

/**
 * Service Commissions overview, agreed rate editing, history & payout reports.
 * Owner and manager only (`tenant.role:owner,manager`).
 */
export default {
    // Payout reports (completed jobs)
    list(params = {}) {
        return tenantClient.get('/reports/commissions', { params })
    },
    workerBreakdown(workerId, params = {}) {
        return tenantClient.get(`/reports/commissions/${workerId}`, { params })
    },
    workerActivity(workerId, params = {}) {
        return tenantClient.get(`/reports/commissions/${workerId}/activity`, { params })
    },
    exportCsv(params = {}) {
        return tenantClient.get('/reports/commissions/export', { params, responseType: 'blob' })
    },

    // Agreed commission matrix / rate management & immutable change log
    serviceCommissions(params = {}) {
        return tenantClient.get('/service-commissions', { params })
    },
    saveRate(body) {
        return tenantClient.patch('/service-commissions', body)
    },
    history(params = {}) {
        return tenantClient.get('/service-commissions/history', { params })
    },
}
