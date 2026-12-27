import { formatDate, formatMoney } from './format.js';

export function toCsv(orders) {
  const rows = orders.map((order) =>
    [order.id, order.customer, formatMoney(order.totalCents), formatDate(order.createdAt)].join(','));
  return ['id,customer,total,date', ...rows].join('\n');
}
