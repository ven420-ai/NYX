import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Crown,
  IndianRupee,
  RotateCw,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useNyx } from '../context/useNyx';
import {
  deriveRevenueGrowth,
  getCustomerMetrics,
  getDailyRevenue,
  getPaymentMethods,
  getRevenueOverview,
  getTopCustomers,
} from '../services/analyticsService';
import {
  extractErrorMessage,
  formatCurrency,
  formatNumber,
  formatPercentage,
} from '../utils/formatters';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import ErrorState from '../components/common/ErrorState';
import PageHeader from '../components/common/PageHeader';
import { SkeletonCard, SkeletonChart } from '../components/common/Loading';
import AnalyticsCard from '../components/analytics/AnalyticsCard';
import AnalyticsChart from '../components/analytics/AnalyticsChart';
import TopCustomers from '../components/dashboard/TopCustomers';

const TIME_WINDOWS = [
  { key: 'all', label: 'Full History' },
  { key: '60', label: '60 Days' },
  { key: '30', label: '30 Days' },
  { key: '14', label: '14 Days' },
];

function CustomerSpendTooltip({ active, payload, label, currency }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-[#211914] text-[#FFFDF9] px-3 py-2 shadow-xl border border-[#49372B] text-xs">
      <p className="font-mono text-[#B7A58D]">{label}</p>
      <p className="font-semibold text-[#E9D8B8] tabular-nums mt-0.5">
        {formatCurrency(payload[0]?.value, { currency })}
      </p>
    </div>
  );
}

export default function AnalyticsPage() {
  const { settings, searchQuery } = useNyx();
  const currency = settings.currency;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [windowKey, setWindowKey] = useState('all');
  const [selectedMethodFilter, setSelectedMethodFilter] = useState('all');

  const [revenueOverview, setRevenueOverview] = useState(null);
  const [dailyRevenue, setDailyRevenue] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);
  const [customerMetrics, setCustomerMetrics] = useState(null);
  const [error, setError] = useState(null);

  const fetchAnalyticsBatch = () =>
    Promise.all([
      getRevenueOverview(),
      getDailyRevenue(),
      getPaymentMethods(),
      getTopCustomers(),
      getCustomerMetrics(),
    ]);

  const loadAnalytics = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const [rev, daily, methods, customers, metrics] = await fetchAnalyticsBatch();
      setRevenueOverview(rev);
      setDailyRevenue(daily);
      setPaymentMethods(methods);
      setTopCustomers(customers);
      setCustomerMetrics(metrics);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load financial analytics.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [rev, daily, methods, customers, metrics] = await fetchAnalyticsBatch();
        if (!active) return;
        setRevenueOverview(rev);
        setDailyRevenue(daily);
        setPaymentMethods(methods);
        setTopCustomers(customers);
        setCustomerMetrics(metrics);
        setError(null);
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, 'Failed to load financial analytics.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filteredDaily = useMemo(() => {
    if (windowKey === 'all') return dailyRevenue;
    return dailyRevenue.slice(-Number(windowKey));
  }, [dailyRevenue, windowKey]);

  // Derive monthly revenue strictly by grouping real daily revenue points
  const monthlyRevenue = useMemo(() => {
    const map = new Map();
    dailyRevenue.forEach((row) => {
      const monthKey = String(row.date).slice(0, 7);
      map.set(monthKey, (map.get(monthKey) || 0) + Number(row.revenue || 0));
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, total]) => {
        const [yr, mo] = month.split('-');
        const label =
          yr && mo
            ? new Intl.DateTimeFormat('en-IN', {
                month: 'short',
                year: '2-digit',
              }).format(new Date(Number(yr), Number(mo) - 1, 1))
            : month;
        return {
          month,
          monthLabel: label,
          revenue: Number(total.toFixed(2)),
        };
      });
  }, [dailyRevenue]);

  const growthStats = useMemo(
    () => deriveRevenueGrowth(filteredDaily),
    [filteredDaily]
  );

  const filteredMethods = useMemo(() => {
    if (selectedMethodFilter === 'all') return paymentMethods;
    return paymentMethods.filter((m) => m.key === selectedMethodFilter);
  }, [paymentMethods, selectedMethodFilter]);

  const windowTotalRevenue = useMemo(
    () => filteredDaily.reduce((s, d) => s + Number(d.revenue || 0), 0),
    [filteredDaily]
  );

  return (
    <div className="space-y-6 min-w-0">
      {/* Header Controls */}
      <PageHeader
        title="Financial & Revenue Telemetry"
        description="Settled cashflow, daily & monthly aggregations, payment method yield, and top accounts."
        icon={BarChart3}
        actions={
          <>
            <div className="inline-flex flex-wrap items-center p-1 rounded-xl bg-[#FFFDF9] border border-[#E5DCCE]">
              {TIME_WINDOWS.map((win) => (
                <button
                  key={win.key}
                  type="button"
                  onClick={() => setWindowKey(win.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    windowKey === win.key
                      ? 'bg-[#30251E] text-[#FFFDF9]'
                      : 'text-[#807568] hover:text-[#30251E]'
                  }`}
                >
                  {win.label}
                </button>
              ))}
            </div>

            <Button
              variant="secondary"
              size="sm"
              icon={RotateCw}
              loading={refreshing}
              onClick={loadAnalytics}
            >
              Refresh
            </Button>
          </>
        }
      />

      {error && (
        <ErrorState
          title="Analytics Data Unavailable"
          message={error}
          onRetry={loadAnalytics}
          retrying={refreshing}
        />
      )}

      {loading ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} lines={2} />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <SkeletonChart />
            <SkeletonChart />
          </div>
        </>
      ) : (
        <>
          {/* Summary KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <AnalyticsCard
              label="Total Settled Revenue"
              value={formatCurrency(revenueOverview?.total_revenue, { currency })}
              sublabel={`${formatNumber(revenueOverview?.successful_payments)} successful orders`}
              badge={
                revenueOverview
                  ? `${formatPercentage(revenueOverview.success_rate, 1)} pass`
                  : undefined
              }
              icon={IndianRupee}
            />
            <AnalyticsCard
              label="Selected Window Volume"
              value={formatCurrency(windowTotalRevenue, { currency })}
              sublabel={`${filteredDaily.length} active revenue days`}
              badge={
                growthStats
                  ? `${growthStats.growthPercent >= 0 ? '+' : ''}${growthStats.growthPercent}%`
                  : undefined
              }
              icon={TrendingUp}
            />
            <AnalyticsCard
              label="Average Order Value"
              value={formatCurrency(customerMetrics?.average_order_value, { currency })}
              sublabel="Across settled checkouts"
              badge={
                customerMetrics
                  ? `${customerMetrics.purchase_frequency}x freq`
                  : undefined
              }
              icon={ShoppingBag}
            />
            <AnalyticsCard
              label="Paying Customer Base"
              value={formatNumber(customerMetrics?.total_paying_customers)}
              sublabel={`At-risk pool: ${formatCurrency(
                revenueOverview?.potential_recovery,
                { currency, compact: true }
              )}`}
              icon={Users}
            />
          </div>

          {/* Daily & Monthly Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 min-w-0">
              <AnalyticsChart
                title="Daily Revenue Velocity"
                subtitle="Exact daily settlement timeline from /analytics/daily-revenue"
                icon={TrendingUp}
                type="line"
                data={filteredDaily}
                currency={currency}
              />
            </div>

            <div className="lg:col-span-5 min-w-0">
              <AnalyticsChart
                title="Monthly Revenue Rollup"
                subtitle="Grouped directly from backend daily revenue dates"
                icon={Calendar}
                type="monthlyBar"
                data={monthlyRevenue}
                currency={currency}
              />
            </div>
          </div>

          {/* Payment Method Breakdown + Top Customers Bar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 min-w-0">
              <AnalyticsChart
                title="Payment Method Reliability"
                subtitle="Transaction counts by rail and settlement status"
                icon={BarChart3}
                type="methods"
                data={filteredMethods}
                action={
                  <select
                    value={selectedMethodFilter}
                    onChange={(e) => setSelectedMethodFilter(e.target.value)}
                    aria-label="Filter payment method"
                    className="h-8 px-2.5 rounded-lg bg-[#F5F0E8] border border-[#E5DCCE] text-xs text-[#30251E] focus:outline-none focus:border-[#C3A16A]"
                  >
                    <option value="all">All Methods</option>
                    {paymentMethods.map((m) => (
                      <option key={m.key} value={m.key}>
                        {m.method}
                      </option>
                    ))}
                  </select>
                }
              />

              {/* Payment Method Table */}
              <Card
                className="mt-5"
                title="Payment Method Conversion Ledger"
                subtitle="Exact volume and success yield per payment rail"
              >
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#E5DCCE] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#807568]">
                        <th className="py-2.5 pr-3">Method</th>
                        <th className="py-2.5 px-3 text-right">Total</th>
                        <th className="py-2.5 px-3 text-right">Success</th>
                        <th className="py-2.5 px-3 text-right">Failed</th>
                        <th className="py-2.5 px-3 text-right">Abandoned</th>
                        <th className="py-2.5 pl-3 text-right">Approval Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DCCE]/60 tabular-nums">
                      {filteredMethods.map((m) => (
                        <tr key={m.key} className="hover:bg-[#F5F0E8]/60">
                          <td className="py-2.5 pr-3 font-semibold text-[#30251E]">
                            {m.method}
                          </td>
                          <td className="py-2.5 px-3 text-right text-[#49372B]">
                            {formatNumber(m.total)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-medium text-[#547B60]">
                            {formatNumber(m.success)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-medium text-[#A85E52]">
                            {formatNumber(m.failed)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-medium text-[#B58B4A]">
                            {formatNumber(m.abandoned)}
                          </td>
                          <td className="py-2.5 pl-3 text-right font-semibold text-[#211914]">
                            {formatPercentage(m.successRate, 2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-5 space-y-5 min-w-0">
              <Card
                title="Top Customers Spend Distribution"
                subtitle="Revenue concentration across highest-value customer IDs"
                icon={Crown}
              >
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={topCustomers.slice(0, 8)}
                      layout="vertical"
                      margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5DCCE" horizontal={false} />
                      <XAxis
                        type="number"
                        tickFormatter={(v) =>
                          formatCurrency(v, { currency, compact: true, maximumFractionDigits: 0 })
                        }
                        tick={{ fontSize: 10, fill: '#807568' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="customer_id"
                        tick={{ fontSize: 11, fill: '#30251E' }}
                        axisLine={false}
                        tickLine={false}
                        width={76}
                      />
                      <Tooltip content={<CustomerSpendTooltip currency={currency} />} />
                      <Bar
                        dataKey="total_spent"
                        fill="#30251E"
                        radius={[0, 6, 6, 0]}
                        barSize={16}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <TopCustomers
                customers={topCustomers}
                currency={currency}
                searchQuery={searchQuery}
                limit={10}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
