import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Bot, IndianRupee, RotateCw, Users } from 'lucide-react';
import { useNyx } from '../context/useNyx';
import {
  getCustomerMetrics,
  getDailyRevenue,
  getPaymentMethods,
  getRevenueOverview,
} from '../services/analyticsService';
import {
  getCampaignRecommendations,
  getGrowthOpportunities,
  getRecoveryOpportunities,
} from '../services/mlService';
import {
  extractErrorMessage,
  formatCurrency,
  formatNumber,
  formatPercentage,
} from '../utils/formatters';
import Button from '../components/common/Button';
import ErrorState from '../components/common/ErrorState';
import PageHeader from '../components/common/PageHeader';
import { SkeletonCard, SkeletonChart, SkeletonTable } from '../components/common/Loading';
import StatCard from '../components/dashboard/StatCard';
import RevenueChart from '../components/dashboard/RevenueChart';
import PaymentChart from '../components/dashboard/PaymentChart';
import RecentTransactions from '../components/dashboard/RecentTransactions';
import AgentActivityCard from '../components/dashboard/AgentActivityCard';

export default function DashboardPage() {
  const { settings, searchQuery, agentExecution, pendingActions } = useNyx();
  const currency = settings.currency;
  const compact = settings.compactNumbers;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [revenueOverview, setRevenueOverview] = useState(null);
  const [dailyRevenue, setDailyRevenue] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [customerMetrics, setCustomerMetrics] = useState(null);
  const [recoveryOpportunities, setRecoveryOpportunities] = useState([]);
  const [growthOpportunities, setGrowthOpportunities] = useState([]);
  const [campaigns, setCampaigns] = useState([]);

  const [errors, setErrors] = useState({});

  const applyDashboardResults = useCallback((results) => {
    const nextErrors = {};

    if (results[0].status === 'fulfilled') setRevenueOverview(results[0].value);
    else nextErrors.revenue = extractErrorMessage(results[0].reason);

    if (results[1].status === 'fulfilled') setDailyRevenue(results[1].value);
    else nextErrors.daily = extractErrorMessage(results[1].reason);

    if (results[2].status === 'fulfilled') setPaymentMethods(results[2].value);
    else nextErrors.methods = extractErrorMessage(results[2].reason);

    if (results[3].status === 'fulfilled') setCustomerMetrics(results[3].value);
    else nextErrors.customerMetrics = extractErrorMessage(results[3].reason);

    if (results[4].status === 'fulfilled') setRecoveryOpportunities(results[4].value);
    else nextErrors.recovery = extractErrorMessage(results[4].reason);

    if (results[5].status === 'fulfilled') setGrowthOpportunities(results[5].value);
    else nextErrors.growth = extractErrorMessage(results[5].reason);

    if (results[6].status === 'fulfilled') setCampaigns(results[6].value);
    else nextErrors.campaigns = extractErrorMessage(results[6].reason);

    setErrors(nextErrors);
  }, []);

  const fetchDashboardBatch = () =>
    Promise.allSettled([
      getRevenueOverview(),
      getDailyRevenue(),
      getPaymentMethods(),
      getCustomerMetrics(),
      getRecoveryOpportunities(),
      getGrowthOpportunities(),
      getCampaignRecommendations(),
    ]);

  const loadDashboard = useCallback(async () => {
    setRefreshing(true);
    const results = await fetchDashboardBatch();
    applyDashboardResults(results);
    setLoading(false);
    setRefreshing(false);
  }, [applyDashboardResults]);

  useEffect(() => {
    let active = true;
    (async () => {
      const results = await fetchDashboardBatch();
      if (!active) return;
      applyDashboardResults(results);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [applyDashboardResults]);

  const coreUnavailable =
    !loading &&
    errors.revenue &&
    errors.daily &&
    errors.methods &&
    errors.customerMetrics;

  return (
    <div className="space-y-6 min-w-0">
      {/* Executive Header Row */}
      <PageHeader
        title={`Welcome back, ${settings.ownerName}`}
        description={`${settings.merchantName} • Live payment telemetry, recovery ML, and AI agent intelligence`}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={RotateCw}
              loading={refreshing}
              onClick={loadDashboard}
            >
              Sync Telemetry
            </Button>
            <Link to="/agents">
              <Button variant="gold" size="sm" icon={Bot}>
                Run NYX Agents
              </Button>
            </Link>
          </>
        }
      />

      {coreUnavailable && (
        <ErrorState
          title="NYX Backend Unreachable"
          message={errors.revenue}
          onRetry={loadDashboard}
          retrying={refreshing}
        />
      )}

      {/* TOP SECTION: 3-Column Responsive Grid (Left: Monthly Revenue | Center: 3 Stacked KPIs | Right: Payment Methods & Outcomes) */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 items-stretch">
          <div className="md:col-span-2 lg:col-span-5 min-w-0">
            <SkeletonChart height="h-80" />
          </div>
          <div className="md:col-span-1 lg:col-span-3 min-w-0 flex flex-col gap-4">
            <SkeletonCard lines={2} className="flex-1" />
            <SkeletonCard lines={2} className="flex-1" />
            <SkeletonCard lines={2} className="flex-1" />
          </div>
          <div className="md:col-span-1 lg:col-span-4 min-w-0">
            <SkeletonChart height="h-80" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 items-stretch">
          {/* LEFT: Monthly Revenue Chart + Trend + Date Range Selector */}
          <div className="md:col-span-2 lg:col-span-5 min-w-0 flex">
            {errors.daily ? (
              <ErrorState
                title="Monthly Revenue Unavailable"
                message={errors.daily}
                onRetry={loadDashboard}
                className="w-full"
              />
            ) : (
              <RevenueChart data={dailyRevenue} currency={currency} className="w-full" />
            )}
          </div>

          {/* CENTER: 3 Stacked KPI Cards (Total Revenue, Active Customers, Total Transactions) */}
          <div className="md:col-span-1 lg:col-span-3 min-w-0 flex flex-col gap-4">
            <StatCard
              className="flex-1"
              title="Total Revenue"
              value={
                revenueOverview
                  ? formatCurrency(revenueOverview.total_revenue, { currency, compact })
                  : 'Unavailable'
              }
              comparison={
                revenueOverview
                  ? `${formatPercentage(revenueOverview.success_rate, 1)} pass`
                  : undefined
              }
              trend="up"
              subtitle="Settled payments"
              icon={IndianRupee}
              accent="gold"
            />

            <StatCard
              className="flex-1"
              title="Active Customers"
              value={
                customerMetrics
                  ? formatNumber(customerMetrics.total_paying_customers, { compact })
                  : 'Unavailable'
              }
              comparison={
                customerMetrics
                  ? `${customerMetrics.purchase_frequency}x freq`
                  : undefined
              }
              trend="up"
              subtitle={
                customerMetrics
                  ? `AOV ${formatCurrency(customerMetrics.average_order_value, {
                      currency,
                      compact,
                    })}`
                  : 'Paying accounts'
              }
              icon={Users}
              accent="default"
            />

            <StatCard
              className="flex-1"
              title="Total Transactions"
              value={
                revenueOverview
                  ? formatNumber(revenueOverview.total_transactions, { compact })
                  : 'Unavailable'
              }
              comparison={
                revenueOverview
                  ? `${formatNumber(revenueOverview.successful_payments, { compact })} passed`
                  : undefined
              }
              trend="neutral"
              subtitle={
                revenueOverview
                  ? `${formatNumber(revenueOverview.failed_payments)} failed • ${formatNumber(
                      revenueOverview.abandoned_payments
                    )} dropped`
                  : 'All attempts'
              }
              icon={Activity}
              accent="dark"
            />
          </div>

          {/* RIGHT: Payment Methods Chart + Successful vs Failed Analytics */}
          <div className="md:col-span-1 lg:col-span-4 min-w-0 flex">
            {errors.methods ? (
              <ErrorState
                title="Payment Methods Unavailable"
                message={errors.methods}
                onRetry={loadDashboard}
                className="w-full"
              />
            ) : (
              <PaymentChart
                data={paymentMethods}
                revenueOverview={revenueOverview}
                currency={currency}
                className="w-full"
              />
            )}
          </div>
        </div>
      )}

      {/* BOTTOM SECTION: 2-Column Responsive Grid (Left: Recent Transactions | Right: Recent AI Agent Activity) */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 min-w-0">
            <SkeletonTable rows={6} />
          </div>
          <div className="lg:col-span-5 min-w-0">
            <SkeletonTable rows={6} />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 items-stretch">
          {/* BOTTOM LEFT: Recent Transactions Data Table */}
          <div className="lg:col-span-7 min-w-0 flex">
            {errors.recovery ? (
              <ErrorState
                title="Transactions Queue Unavailable"
                message={errors.recovery}
                onRetry={loadDashboard}
                className="w-full"
              />
            ) : (
              <RecentTransactions
                transactions={recoveryOpportunities}
                currency={currency}
                searchQuery={searchQuery}
                limit={7}
                className="w-full"
              />
            )}
          </div>

          {/* BOTTOM RIGHT: Recent AI Agent Activity */}
          <div className="lg:col-span-5 min-w-0 flex">
            <AgentActivityCard
              agentExecution={agentExecution}
              pendingActionsCount={pendingActions.length}
              campaigns={campaigns}
              growthOpportunities={growthOpportunities}
              recoveryOpportunities={recoveryOpportunities}
              revenueOverview={revenueOverview}
              currency={currency}
              className="w-full"
            />
          </div>
        </div>
      )}
    </div>
  );
}
