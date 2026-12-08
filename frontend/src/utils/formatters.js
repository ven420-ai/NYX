const PAYMENT_METHOD_LABELS = {
  upi: 'UPI',
  card: 'Cards',
  netbanking: 'NetBanking',
  wallet: 'Wallets',
};

export function formatCurrency(value, { currency = 'INR', compact = false, maximumFractionDigits } = {}) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return '—';
  }

  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  const defaultDigits = compact ? 1 : numeric % 1 === 0 ? 0 : 2;
  const maxDigits = maximumFractionDigits ?? defaultDigits;

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: maxDigits,
  }).format(numeric);
}

export function formatNumber(value, { compact = false, maximumFractionDigits = 0 } = {}) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return '—';
  }

  return new Intl.NumberFormat('en-IN', {
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits,
  }).format(numeric);
}

export function formatPercentage(value, digits = 2) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return '—';
  }
  return `${numeric.toFixed(digits)}%`;
}

export function formatPaymentMethod(method) {
  if (!method) return 'Unknown';
  const normalized = String(method).toLowerCase();
  return PAYMENT_METHOD_LABELS[normalized] || normalized.toUpperCase();
}

export function formatDate(dateString, options = { month: 'short', day: 'numeric' }) {
  if (!dateString) return '—';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) {
    return String(dateString);
  }
  return new Intl.DateTimeFormat('en-IN', options).format(parsed);
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) {
    return String(dateString);
  }
  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

export function maskCredential(value) {
  if (!value || typeof value !== 'string') return 'Configured';
  if (value.length <= 8) return '••••••••';
  return `${value.slice(0, 4)}••••${value.slice(-4)}`;
}

export function extractErrorMessage(error, fallback = 'An unexpected error occurred.') {
  if (!error) return fallback;
  if (typeof error === 'string') return error;
  if (error.userMessage) return error.userMessage;
  const detail = error.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((item) => item?.msg || JSON.stringify(item)).join(', ');
  }
  if (error.response?.data?.error) return error.response.data.error;
  if (error.response?.data?.message) return error.response.data.message;
  if (error.message) return error.message;
  return fallback;
}
