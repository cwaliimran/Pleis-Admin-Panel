import { Order } from '../../types/types';

export const DATE_BASIS_OPTIONS = [
  { value: 'order_created_at', label: 'Order placed · order_created_at' },
  { value: 'order_delivered_at', label: 'Delivered · order_delivered_at' },
  { value: 'order_paid_at', label: 'Paid · order_paid_at' },
  { value: 'order_closed_at', label: 'Closed · order_closed_at' },
  { value: 'customer_notified_at', label: 'Customer notified · customer_notified_at' },
];

export const matchesSearch = (order: Order, query: string): boolean => {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return true;

  const fields = [order.orderReference, order.transactionRef, order.locationLabel, order.handledBy];
  return fields.some((field) => field?.toLowerCase().includes(trimmed));
};

export const matchesDateRange = (order: Order, basis: string, from: string, to: string): boolean => {
  if (basis !== 'order_created_at') return true;
  return (!from || order.createdAtIso >= from) && (!to || order.createdAtIso <= to);
};
