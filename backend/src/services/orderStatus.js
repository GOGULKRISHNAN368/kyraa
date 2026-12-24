const statusDefinition = require('../../../shared/orderStatuses.json');
const ORDER_STATUSES = new Set(statusDefinition.values);
const normalizeStatus = (value) => String(value || '').trim().toLowerCase().replace(/\s+/g, '_');
const statusFilterFor = (value) => { const status = normalizeStatus(value); return status === 'out_for_delivery' ? { $in: ['out_for_delivery', 'out for delivery'] } : status; };
module.exports = { ORDER_STATUSES, normalizeStatus, statusFilterFor };
