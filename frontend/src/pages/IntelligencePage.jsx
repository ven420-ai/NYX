import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  Cpu,
  Megaphone,
  Plus,
  RefreshCw,
  RotateCw,
  ShieldCheck,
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
  getCampaignRecommendations,
  getGrowthOpportunities,
  getRecoveryOpportunities,
  getRetentionAnalysis,
  predictRecovery,
} from '../services/mlService';
import {
  extractErrorMessage,
  formatCurrency,
  formatNumber,
  formatPaymentMethod,
  formatPercentage,
} from '../utils/formatters';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { SkeletonCard, SkeletonTable } from '../components/common/Loading';

const PAYMENT_OPTIONS = [
  { value: 'upi', label: 'UPI' },
  { value: 'card', label: 'Card' },
  { value: 'netbanking', label: 'NetBanking' },
  { value: 'wallet', label: 'Wallet' },
];

function CohortTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-[#211914] text-[#FFFDF9] px-3 py-2 shadow-xl border border-[#49372B] text-xs">
      <p className="font-semibold text-[#E9D8B8]">{label}</p>
      <p className="tabular-nums mt-0.5">{formatNumber(payload[0]?.value)} customers</p>
    </div>
  );
}

export default function IntelligencePage() {
  const navigate = useNavigate();
  const {
    settings,
    searchQuery,
    createMerchantAction,
    generateCampaignActions,
    addNotification,
  } = useNyx();
  const currency = settings.currency;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [recoveryOps, setRecoveryOps] = useState([]);
  const [growthOps, setGrowthOps] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [retention, setRetention] = useState(null);
  const [errors, setErrors] = useState({});

  // Recovery ML Predictor state
  const [predictAmount, setPredictAmount] = useState('2500');
  const [predictMethod, setPredictMethod] = useState('upi');
  const [predicting, setPredicting] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [predictionError, setPredictionError] = useState(null);

  // Filters
  const [methodFilter, setMethodFilter] = useState('all');
  const [minProb, setMinProb] = useState(0);
  const [queuingAll, setQueuingAll] = useState(false);
  const [queuingIdx, setQueuingIdx] = useState(null);

  const applyIntelligenceResults = useCallback((results) => {
    const nextErrors = {};
    if (results[0].status === 'fulfilled') setRecoveryOps(results[0].value);
    else nextErrors.recovery = extractErrorMessage(results[0].reason);

    if (results[1].status === 'fulfilled') setGrowthOps(results[1].value);
    else nextErrors.growth = extractErrorMessage(results[1].reason);

    if (results[2].status === 'fulfilled') setCampaigns(results[2].value);
    else nextErrors.campaigns = extractErrorMessage(results[2].reason);

    if (results[3].status === 'fulfilled') setRetention(results[3].value);
    else nextErrors.retention = extractErrorMessage(results[3].reason);

    setErrors(nextErrors);
  }, []);

  const fetchIntelligenceBatch = () =>
    Promise.allSettled([
      getRecoveryOpportunities(),
      getGrowthOpportunities(),
      getCampaignRecommendations(),
      getRetentionAnalysis(),
    ]);

  const loadIntelligence = useCallback(async () => {
    setRefreshing(true);
    const results = await fetchIntelligenceBatch();
    applyIntelligenceResults(results);
    setLoading(false);
    setRefreshing(false);
  }, [applyIntelligenceResults]);

  useEffect(() => {
    let active = true;
    (async () => {
      const results = await fetchIntelligenceBatch();
      if (!active) return;
      applyIntelligenceResults(results);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [applyIntelligenceResults]);

  const handlePredictSubmit = async (e) => {
    e.preventDefault();
    const numeric = Number(predictAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setPredictionError('Enter a positive transaction amount.');
      return;
    }

    setPredicting(true);
    setPredictionError(null);
    try {
      const res = await predictRecovery({
        amount: numeric,
        paymentMethod: predictMethod,
      });
      setPredictionResult(res);
    } catch (err) {
      setPredictionError(extractErrorMessage(err, 'Prediction request failed.'));
    } finally {
      setPredicting(false);
    }
  };

  const handleQueueAllCampaigns = async () => {
    setQueuingAll(true);
    try {
      await generateCampaignActions();
      navigate('/actions');
    } catch (err) {
      addNotification({
        title: 'Action Queue Failed',
        message: extractErrorMessage(err),
        type: 'error',
      });
    } finally {
      setQueuingAll(false);
    }
  };

  const handleQueueSingleCampaign = async (camp, idx) => {
    setQueuingIdx(idx);
    try {
      await createMerchantAction({
        actionName: camp.campaign_name,
        description: camp.strategy,
        actionType: 'campaign',
      });
    } catch (err) {
      addNotification({
        title: 'Failed to Queue Action',
        message: extractErrorMessage(err),
        type: 'error',
      });
    } finally {
      setQueuingIdx(null);
    }
  };

  const filteredRecovery = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recoveryOps.filter((item) => {
      if (methodFilter !== 'all' && item.payment_method !== methodFilter) return false;
      if (Number(item.recovery_probability) < Number(minProb)) return false;
      if (q) {
        return (
          String(item.transaction_id).toLowerCase().includes(q) ||
          String(item.customer_id).toLowerCase().includes(q) ||
          String(item.payment_method).toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [recoveryOps, methodFilter, minProb, searchQuery]);

  const retentionChartData = useMemo(() => {
    if (!retention || retention.message) return [];
    return [
      {
        segment: 'Total Paying',
        count: Number(retention.total_paying_customers || 0),
      },
      {
        segment: 'Churn Risk',
        count: Number(retention.potential_churn_risk?.customer_count || 0),
      },
      {
        segment: 'High-Value (Top 10%)',
        count: Number(retention.high_value_customers?.customer_count || 0),
      },
      {
        segment: 'Loyal Cohort',
        count: Number(retention.loyal_customers?.customer_count || 0),
      },
    ];
  }, [retention]);

  return (
    <div className="space-y-6 min-w-0">
      <PageHeader
        title="ML & Business Intelligence Center"
        description="XGBoost recovery inference, growth levers, campaign proposals, and customer retention cohorts."
        icon={Cpu}
        actions={
          <Button
            variant="secondary"
            size="sm"
            icon={RotateCw}
            loading={refreshing}
            onClick={loadIntelligence}
          >
            Refresh Models
          </Button>
        }
      />

      {/* Section 1: Payment Recovery Intelligence (Predictor + Opportunities) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-4 min-w-0">
          <Card
            title="Recovery Probability Predictor"
            subtitle="Live XGBoost scoring via POST /ml/predict-recovery"
            icon={Cpu}
            className="h-full"
          >
            <form onSubmit={handlePredictSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="predict-amount"
                  className="block text-xs font-semibold text-[#49372B] mb-1.5"
                >
                  Transaction Amount ({currency})
                </label>
                <input
                  id="predict-amount"
                  type="number"
                  step="0.01"
                  min="1"
                  value={predictAmount}
                  onChange={(e) => setPredictAmount(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] text-sm text-[#211914] tabular-nums focus:outline-none focus:border-[#C3A16A] focus:bg-[#FFFDF9]"
                />
              </div>

              <div>
                <label
                  htmlFor="predict-method"
                  className="block text-xs font-semibold text-[#49372B] mb-1.5"
                >
                  Payment Method
                </label>
                <select
                  id="predict-method"
                  value={predictMethod}
                  onChange={(e) => setPredictMethod(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] text-sm text-[#211914] focus:outline-none focus:border-[#C3A16A] focus:bg-[#FFFDF9]"
                >
                  {PAYMENT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                loading={predicting}
                icon={RefreshCw}
              >
                Predict Recovery Probability
              </Button>
            </form>

            {predictionError && (
              <div className="mt-4">
                <ErrorState compact title="Prediction Failed" message={predictionError} />
              </div>
            )}

            {predictionResult && (
              <div className="mt-5 p-4 rounded-xl bg-[#211914] text-[#FFFDF9] border border-[#30251E]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#C3A16A] font-semibold">
                    Predicted Likelihood
                  </span>
                  <StatusBadge
                    status={
                      predictionResult.recovery_probability >= 70
                        ? 'success'
                        : predictionResult.recovery_probability >= 45
                        ? 'medium'
                        : 'failed'
                    }
                    label={
                      predictionResult.recovery_probability >= 70
                        ? 'High Yield'
                        : predictionResult.recovery_probability >= 45
                        ? 'Moderate'
                        : 'Low Yield'
                    }
                  />
                </div>
                <p className="text-3xl font-semibold text-[#E9D8B8] mt-2 tabular-nums">
                  {formatPercentage(predictionResult.recovery_probability, 2)}
                </p>
                <div className="mt-3 h-2 w-full rounded-full bg-[#49372B] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C3A16A] transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, Number(predictionResult.recovery_probability || 0))
                      )}%`,
                    }}
                  />
                </div>
                <p className="text-[11px] text-[#B7A58D] mt-2.5 tabular-nums">
                  {formatCurrency(predictionResult.amount, { currency })} via{' '}
                  {formatPaymentMethod(predictionResult.payment_method)}
                </p>
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-8 min-w-0">
          {loading ? (
            <SkeletonTable rows={6} />
          ) : errors.recovery ? (
            <ErrorState
              title="Recovery Opportunities Unavailable"
              message={errors.recovery}
              onRetry={loadIntelligence}
            />
          ) : (
            <Card
              title="Payment Recovery Opportunities"
              subtitle="Top failed & abandoned payments ranked by predicted recovery probability"
              icon={RefreshCw}
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={methodFilter}
                    onChange={(e) => setMethodFilter(e.target.value)}
                    aria-label="Filter by payment method"
                    className="h-8 px-2.5 rounded-lg bg-[#F5F0E8] border border-[#E5DCCE] text-xs text-[#30251E]"
                  >
                    <option value="all">All Methods</option>
                    {PAYMENT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={minProb}
                    onChange={(e) => setMinProb(Number(e.target.value))}
                    aria-label="Minimum probability"
                    className="h-8 px-2.5 rounded-lg bg-[#F5F0E8] border border-[#E5DCCE] text-xs text-[#30251E]"
                  >
                    <option value={0}>All Probabilities</option>
                    <option value={50}>≥ 50% Probability</option>
                    <option value={70}>≥ 70% High Yield</option>
                  </select>
                </div>
              }
            >
              {filteredRecovery.length === 0 ? (
                <EmptyState
                  title="No recovery records match filters"
                  description="Adjust your probability threshold or payment method filter."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#E5DCCE] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#807568]">
                        <th className="py-2.5 pr-3">Transaction ID</th>
                        <th className="py-2.5 px-3">Customer</th>
                        <th className="py-2.5 px-3">Method</th>
                        <th className="py-2.5 px-3 text-right">Amount</th>
                        <th className="py-2.5 pl-3 text-right">Recovery Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5DCCE]/60 tabular-nums">
                      {filteredRecovery.map((item) => {
                        const prob = Number(item.recovery_probability || 0);
                        return (
                          <tr key={item.transaction_id} className="hover:bg-[#F5F0E8]/60">
                            <td className="py-2.5 pr-3 font-mono font-medium text-[#30251E]">
                              {item.transaction_id}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[#49372B]">
                              {item.customer_id}
                            </td>
                            <td className="py-2.5 px-3">
                              {formatPaymentMethod(item.payment_method)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-semibold text-[#211914]">
                              {formatCurrency(item.amount, { currency })}
                            </td>
                            <td className="py-2.5 pl-3 text-right">
                              <StatusBadge
                                status={
                                  prob >= 70 ? 'success' : prob >= 45 ? 'medium' : 'failed'
                                }
                                label={formatPercentage(prob, 2)}
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* Section 2: Growth Intelligence */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : errors.growth ? (
        <ErrorState
          title="Growth Intelligence Unavailable"
          message={errors.growth}
          onRetry={loadIntelligence}
        />
      ) : (
        <Card
          title="Growth Intelligence"
          subtitle="Structural revenue expansion signals from GET /ml/growth-opportunities"
          icon={TrendingUp}
        >
          {growthOps.length === 0 ? (
            <EmptyState title="No growth signals available" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {growthOps.map((item, idx) => (
                <div
                  key={`${item.type}-${idx}`}
                  className="p-4 rounded-xl bg-[#F5F0E8]/70 border border-[#E5DCCE] flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded-md bg-[#E9D8B8]/70 text-[#49372B] text-[10px] font-semibold uppercase tracking-wider">
                      {item.type}
                    </span>
                    <p className="text-xs font-medium text-[#30251E] mt-2.5 leading-relaxed">
                      {item.opportunity}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#E5DCCE] text-xs font-semibold text-[#211914] tabular-nums space-y-1">
                    {item.success_rate !== undefined && (
                      <p>Approval Rate: {formatPercentage(item.success_rate, 2)}</p>
                    )}
                    {item.high_value_customer_count !== undefined && (
                      <p>
                        {formatNumber(item.high_value_customer_count)} Top-10% Accounts •{' '}
                        {formatCurrency(item.revenue_from_high_value_customers, {
                          currency,
                          compact: true,
                        })}
                      </p>
                    )}
                    {item.current_average_order_value !== undefined && (
                      <p>
                        AOV: {formatCurrency(item.current_average_order_value, { currency })}
                      </p>
                    )}
                    {item.average_daily_revenue_first_period !== undefined && (
                      <p className="text-[11px] font-medium text-[#807568]">
                        P1:{' '}
                        {formatCurrency(item.average_daily_revenue_first_period, {
                          currency,
                          compact: true,
                        })}{' '}
                        → P2:{' '}
                        {formatCurrency(item.average_daily_revenue_second_period, {
                          currency,
                          compact: true,
                        })}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Section 3: Campaign Intelligence */}
      {errors.campaigns ? (
        <ErrorState
          title="Campaign Intelligence Unavailable"
          message={errors.campaigns}
          onRetry={() => loadIntelligence(true)}
        />
      ) : (
        <Card
          title="Campaign Intelligence"
          subtitle="AI-recommended merchant campaigns ready to stage for approval"
          icon={Megaphone}
          action={
            campaigns.length > 0 && (
              <Button
                variant="gold"
                size="sm"
                icon={CheckSquare}
                loading={queuingAll}
                onClick={handleQueueAllCampaigns}
              >
                Queue All in Action Center
              </Button>
            )
          }
        >
          {campaigns.length === 0 ? (
            <EmptyState title="No campaign recommendations returned" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campaigns.map((camp, idx) => (
                <div
                  key={`${camp.campaign_name}-${idx}`}
                  className="p-4 rounded-xl bg-[#F5F0E8]/60 border border-[#E5DCCE] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[#211914]">
                        {camp.campaign_name}
                      </h4>
                      <StatusBadge status={camp.priority || 'medium'} />
                    </div>
                    <p className="text-xs text-[#49372B] mt-2 leading-relaxed">
                      {camp.strategy}
                    </p>
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#807568]">
                      <div className="p-2 rounded-lg bg-[#FFFDF9] border border-[#E5DCCE]/70">
                        <span className="block text-[10px] uppercase tracking-wider text-[#94734A]">
                          Target Audience
                        </span>
                        <span className="text-[#30251E] font-medium">
                          {camp.target_audience}
                        </span>
                      </div>
                      <div className="p-2 rounded-lg bg-[#FFFDF9] border border-[#E5DCCE]/70">
                        <span className="block text-[10px] uppercase tracking-wider text-[#94734A]">
                          Objective
                        </span>
                        <span className="text-[#30251E] font-medium">
                          {camp.objective}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3.5 pt-3 border-t border-[#E5DCCE]/80 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-[#807568] tabular-nums">
                      {camp.eligible_transactions !== undefined
                        ? `${camp.eligible_transactions} high-yield txns`
                        : camp.current_average_order_value !== undefined
                        ? `Current AOV: ${formatCurrency(camp.current_average_order_value, {
                            currency,
                          })}`
                        : 'Requires merchant approval'}
                    </span>
                    <Button
                      variant="secondary"
                      size="xs"
                      icon={Plus}
                      loading={queuingIdx === idx}
                      onClick={() => handleQueueSingleCampaign(camp, idx)}
                    >
                      Stage Action
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Section 4: Retention Intelligence */}
      {errors.retention ? (
        <ErrorState
          title="Retention Analysis Unavailable"
          message={errors.retention}
          onRetry={() => loadIntelligence(true)}
        />
      ) : (
        <Card
          title="Retention & Segmentation Intelligence"
          subtitle="Customer cohort distribution and churn risk identification from GET /ml/retention-analysis"
          icon={Users}
        >
          {!retention || retention.message ? (
            <EmptyState
              title="Retention Telemetry Empty"
              description={
                retention?.message || 'No customer retention cohorts available.'
              }
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-5 h-[260px] min-w-0 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={retentionChartData}
                    margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5DCCE" vertical={false} />
                    <XAxis
                      dataKey="segment"
                      tick={{ fontSize: 10, fill: '#807568' }}
                      axisLine={{ stroke: '#E5DCCE' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#807568' }}
                      axisLine={false}
                      tickLine={false}
                      width={42}
                    />
                    <Tooltip content={<CohortTooltip />} />
                    <Bar dataKey="count" fill="#94734A" radius={[6, 6, 0, 0]} maxBarSize={48} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-3.5 min-w-0">
                <div className="p-4 rounded-xl bg-[#A85E52]/[0.06] border border-[#A85E52]/25">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#A85E52]">
                    Potential Churn Risk
                  </span>
                  <p className="text-2xl font-semibold text-[#211914] mt-1 tabular-nums">
                    {formatNumber(retention.potential_churn_risk?.customer_count)}
                  </p>
                  <p className="text-[11px] text-[#807568] mt-1 leading-relaxed">
                    {retention.potential_churn_risk?.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {(retention.potential_churn_risk?.customer_ids || [])
                      .slice(0, 6)
                      .map((id) => (
                        <span
                          key={id}
                          className="px-1.5 py-0.5 rounded bg-[#FFFDF9] border border-[#E5DCCE] font-mono text-[10px] text-[#49372B]"
                        >
                          {id}
                        </span>
                      ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#547B60]/[0.06] border border-[#547B60]/25">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#547B60]">
                    Loyal Cohort
                  </span>
                  <p className="text-2xl font-semibold text-[#211914] mt-1 tabular-nums">
                    {formatNumber(retention.loyal_customers?.customer_count)}
                  </p>
                  <p className="text-[11px] text-[#807568] mt-1 leading-relaxed">
                    {retention.loyal_customers?.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {(retention.loyal_customers?.customer_ids || [])
                      .slice(0, 6)
                      .map((id) => (
                        <span
                          key={id}
                          className="px-1.5 py-0.5 rounded bg-[#FFFDF9] border border-[#E5DCCE] font-mono text-[10px] text-[#49372B]"
                        >
                          {id}
                        </span>
                      ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#E9D8B8]/45 border border-[#C3A16A]/40">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#94734A]">
                      High-Value VIPs
                    </span>
                    <ShieldCheck className="w-4 h-4 text-[#94734A]" />
                  </div>
                  <p className="text-2xl font-semibold text-[#211914] mt-1 tabular-nums">
                    {formatNumber(retention.high_value_customers?.customer_count)}
                  </p>
                  <p className="text-[11px] text-[#807568] mt-1 leading-relaxed">
                    {retention.high_value_customers?.description}
                  </p>
                  <p className="mt-3 text-xs font-semibold text-[#30251E] tabular-nums">
                    Threshold:{' '}
                    {formatCurrency(retention.high_value_customers?.revenue_threshold, {
                      currency,
                    })}
                  </p>
                </div>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
