const statusDefinition = require('../../../shared/orderStatuses.json');
const ORDER_STATUSES = new Set(statusDefinition.values);
const normalizeStatus = (value) => String(value || '').trim().toLowerCase().replace(/\s+/g, '_');
const statusFilterFor = (value) => { const status = normalizeStatus(value); return status === 'out_for_delivery' ? { $in: ['out_for_delivery', 'out for delivery'] } : status; };
const transitions = {
  pending: ['confirmed', 'packed', 'cancelled'],
  paid: ['confirmed', 'packed', 'cancelled'],
  processing: ['packed', 'cancelled'],
  confirmed: ['packed', 'cancelled'],
  packed: ['shipped', 'cancelled'],
  shipped: ['out_for_delivery', 'delivered'],
  out_for_delivery: ['delivered'],
  delivered: ['out_for_delivery', 'shipped', 'packed', 'confirmed'],
  cancelled: ['pending']
};
const canTransitionOrderStatus = (from, to) => {
  const normalizedFrom = normalizeStatus(from);
  const normalizedTo = normalizeStatus(to);
  return normalizedFrom === normalizedTo || Boolean(transitions[normalizedFrom]?.includes(normalizedTo));
};
module.exports = { ORDER_STATUSES, normalizeStatus, statusFilterFor, canTransitionOrderStatus };
