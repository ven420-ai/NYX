import api from './api';
import { formatPaymentMethod } from '../utils/formatters';

function normalizePaymentMethodsPayload(payload) {
  if (!payload) return [];

  if (Array.isArray(payload)) {
    return payload.map((item) => {
      const key = String(item.payment_method || item.method || item.key || 'unknown').toLowerCase();
      const success = Number(item.success || 0);
      const failed = Number(item.failed || 0);
      const abandoned = Number(item.abandoned || 0);
      const total = success + failed + abandoned;
      return {
        key,
        method: formatPaymentMethod(key),
        success,
        failed,
        abandoned,
        total,
        successRate: total > 0 ? Number(((success / total) * 100).toFixed(2)) : 0,
      };
    });
  }

  // Backend returns pandas DataFrame.to_dict(): { status: { payment_method: count } }
  const statuses = ['success', 'failed', 'abandoned'];
  const methodsSet = new Set();

  statuses.forEach((status) => {
    const bucket = payload[status];
    if (bucket && typeof bucket === 'object') {
      Object.keys(bucket).forEach((method) => methodsSet.add(method));
    }
  });

  if (methodsSet.size === 0) {
    Object.values(payload).forEach((bucket) => {
      if (bucket && typeof bucket === 'object') {
        Object.keys(bucket).forEach((method) => methodsSet.add(method));
      }
    });
  }

  return Array.from(methodsSet)
    .map((methodKey) => {
      const success = Number(payload.success?.[methodKey] || 0);
      const failed = Number(payload.failed?.[methodKey] || 0);
      const abandoned = Number(payload.abandoned?.[methodKey] || 0);
      const total = success + failed + abandoned;
      return {
        key: String(methodKey).toLowerCase(),
        method: formatPaymentMethod(methodKey),
        success,
        failed,
        abandoned,
        total,
        successRate: total > 0 ? Number(((success / total) * 100).toFixed(2)) : 0,
      };
    })
    .sort((a, b) => b.total - a.total);
}

export async function getRevenueOverview() {
  const { data } = await api.get('/analytics/revenue');
  return data;
}

export async function getTopCustomers() {
  const { data } = await api.get('/analytics/top-customers');
  return Array.isArray(data) ? data : [];
}

export async function getPaymentMethods() {
  const { data } = await api.get('/analytics/payment-methods');
  return normalizePaymentMethodsPayload(data);
}

export async function getDailyRevenue() {
  const { data } = await api.get('/analytics/daily-revenue');
  if (!Array.isArray(data)) return [];
  return [...data].sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

export async function getCustomerMetrics() {
  const { data } = await api.get('/analytics/customer-metrics');
  return data;
}

export function deriveRevenueGrowth(dailyRevenue) {
  if (!Array.isArray(dailyRevenue) || dailyRevenue.length < 2) {
    return null;
  }
  const midpoint = Math.floor(dailyRevenue.length / 2);
  const firstHalf = dailyRevenue.slice(0, midpoint);
  const secondHalf = dailyRevenue.slice(midpoint);

  const firstAvg =
    firstHalf.reduce((sum, d) => sum + Number(d.revenue || 0), 0) / firstHalf.length;
  const secondAvg =
    secondHalf.reduce((sum, d) => sum + Number(d.revenue || 0), 0) / secondHalf.length;

  if (!firstAvg) return null;
  const pct = ((secondAvg - firstAvg) / firstAvg) * 100;
  return {
    growthPercent: Number(pct.toFixed(2)),
    firstPeriodAvg: Number(firstAvg.toFixed(2)),
    secondPeriodAvg: Number(secondAvg.toFixed(2)),
  };
}
