import {
  CheckSquare,
  Compass,
  IndianRupee,
  Megaphone,
  RefreshCw,
  TrendingUp,
  Users,
} from 'lucide-react';
import Card from '../common/Card';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import MarkdownRenderer from '../common/MarkdownRenderer';
import {
  formatCurrency,
  formatNumber,
  formatPaymentMethod,
  formatPercentage,
} from '../../utils/formatters';

export default function AgentReport({
  report,
  currency = 'INR',
  onGenerateActions,
  generatingActions = false,
}) {
  if (!report) return null;

  const rev = report.revenue_overview || {};
  const recoveries = Array.isArray(report.recovery_opportunities)
    ? report.recovery_opportunities
    : [];
  const growth = Array.isArray(report.growth_opportunities)
    ? report.growth_opportunities
    : [];
  const campaigns = Array.isArray(report.campaign_recommendations)
    ? report.campaign_recommendations
    : [];
  const retention = report.customer_retention || {};

  return (
    <div className="space-y-6 nyx-fade-in">
      {/* Executive Header Banner */}
      <div className="rounded-2xl bg-[#211914] text-[#FFFDF9] p-6 border border-[#30251E] shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.14em] bg-[#C3A16A]/20 text-[#E9D8B8] border border-[#C3A16A]/35">
              NYX Final Intelligence Report
            </span>
            <h2 className="text-lg sm:text-xl font-semibold text-[#FFFDF9] mt-2">
              {report.merchant_goal || 'Executive Merchant Briefing'}
            </h2>
          </div>

          {onGenerateActions && (
            <Button
              variant="gold"
              size="sm"
              icon={CheckSquare}
              loading={generatingActions}
              onClick={onGenerateActions}
            >
              Send Campaigns to Action Center
            </Button>
          )}
        </div>

        {/* 1. Revenue Overview Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5 pt-5 border-t border-[#49372B]/70">
          <div className="p-3.5 rounded-xl bg-[#30251E]/90 border border-[#49372B]">
            <div className="flex items-center justify-between text-[11px] text-[#B7A58D]">
              <span>Total Revenue</span>
              <IndianRupee className="w-3.5 h-3.5 text-[#C3A16A]" />
            </div>
            <p className="text-lg font-semibold text-[#E9D8B8] mt-1 tabular-nums">
              {formatCurrency(rev.total_revenue, { currency })}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#30251E]/90 border border-[#49372B]">
            <p className="text-[11px] text-[#B7A58D]">Success Rate</p>
            <p className="text-lg font-semibold text-[#FFFDF9] mt-1 tabular-nums">
              {formatPercentage(rev.success_rate, 2)}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#30251E]/90 border border-[#49372B]">
            <p className="text-[11px] text-[#B7A58D]">Failed & Abandoned</p>
            <p className="text-lg font-semibold text-[#FFFDF9] mt-1 tabular-nums">
              {formatNumber(
                Number(rev.failed_payments || 0) + Number(rev.abandoned_payments || 0)
              )}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#30251E]/90 border border-[#49372B]">
            <p className="text-[11px] text-[#B7A58D]">Potential Recovery</p>
            <p className="text-lg font-semibold text-[#C3A16A] mt-1 tabular-nums">
              {formatCurrency(rev.potential_recovery, { currency })}
            </p>
          </div>
        </div>
      </div>

      {/* 2. AI Strategy Briefing */}
      {report.ai_strategy && (
        <Card
          title="AI-Generated Merchant Strategy"
          subtitle="Synthesized by NYX Strategy Agent"
          icon={Compass}
        >
          <div className="p-4 sm:p-5 rounded-xl bg-[#F5F0E8]/60 border border-[#E5DCCE]">
            <MarkdownRenderer content={report.ai_strategy} />
          </div>
        </Card>
      )}

      {/* 3. Growth & Retention Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 min-w-0">
          <Card
            title="Growth Opportunities"
            subtitle="Channel, cohort, and unit-economic expansion levers"
            icon={TrendingUp}
            className="h-full"
          >
            <div className="space-y-3">
              {growth.map((item, idx) => (
                <div
                  key={`${item.type}-${idx}`}
                  className="p-3.5 rounded-xl bg-[#F5F0E8]/70 border border-[#E5DCCE]"
                >
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#94734A]">
                    {item.type}
                  </span>
                  <p className="text-xs font-medium text-[#30251E] mt-1">
                    {item.opportunity}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-[#807568] tabular-nums">
                    {item.success_rate !== undefined && (
                      <span>Success Rate: {item.success_rate}%</span>
                    )}
                    {item.high_value_customer_count !== undefined && (
                      <span>High-Value Accounts: {item.high_value_customer_count}</span>
                    )}
                    {item.revenue_from_high_value_customers !== undefined && (
                      <span>
                        Top 10% Spend:{' '}
                        {formatCurrency(item.revenue_from_high_value_customers, {
                          currency,
                        })}
                      </span>
                    )}
                    {item.current_average_order_value !== undefined && (
                      <span>
                        Current AOV:{' '}
                        {formatCurrency(item.current_average_order_value, { currency })}
                      </span>
                    )}
                    {item.average_daily_revenue_second_period !== undefined && (
                      <span>
                        Recent Daily Avg:{' '}
                        {formatCurrency(item.average_daily_revenue_second_period, {
                          currency,
                        })}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-6 min-w-0">
          <Card
            title="Customer Retention Insights"
            subtitle="Recency, loyalty, and churn segmentation"
            icon={Users}
            className="h-full"
          >
            {retention.message ? (
              <p className="text-xs text-[#807568]">{retention.message}</p>
            ) : (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-[#F5F0E8]/70 border border-[#E5DCCE] flex items-center justify-between">
                  <span className="text-xs font-medium text-[#49372B]">
                    Total Paying Customers
                  </span>
                  <span className="text-base font-semibold text-[#211914] tabular-nums">
                    {formatNumber(retention.total_paying_customers)}
                  </span>
                </div>

                {retention.potential_churn_risk && (
                  <div className="p-3.5 rounded-xl bg-[#A85E52]/[0.06] border border-[#A85E52]/20">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#A85E52]">
                        Potential Churn Risk
                      </span>
                      <span className="text-sm font-semibold text-[#211914] tabular-nums">
                        {formatNumber(retention.potential_churn_risk.customer_count)} accounts
                      </span>
                    </div>
                    <p className="text-[11px] text-[#807568] mt-1">
                      {retention.potential_churn_risk.description}
                    </p>
                  </div>
                )}

                {retention.loyal_customers && (
                  <div className="p-3.5 rounded-xl bg-[#547B60]/[0.06] border border-[#547B60]/20">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#547B60]">
                        Loyal Customer Cohort
                      </span>
                      <span className="text-sm font-semibold text-[#211914] tabular-nums">
                        {formatNumber(retention.loyal_customers.customer_count)} accounts
                      </span>
                    </div>
                    <p className="text-[11px] text-[#807568] mt-1">
                      {retention.loyal_customers.description}
                    </p>
                  </div>
                )}

                {retention.high_value_customers && (
                  <div className="p-3.5 rounded-xl bg-[#E9D8B8]/45 border border-[#C3A16A]/35">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#49372B]">
                        High-Value Top Decile
                      </span>
                      <span className="text-sm font-semibold text-[#211914] tabular-nums">
                        {formatNumber(retention.high_value_customers.customer_count)} accounts
                      </span>
                    </div>
                    <p className="text-[11px] text-[#807568] mt-1">
                      {retention.high_value_customers.description} (Threshold:{' '}
                      {formatCurrency(retention.high_value_customers.revenue_threshold, {
                        currency,
                      })}
                      )
                    </p>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* 4. Campaign Recommendations */}
      <Card
        title="Campaign Recommendations"
        subtitle="Targeted growth & recovery programs ready for Action Center governance"
        icon={Megaphone}
      >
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
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#E5DCCE]/80 text-[11px] text-[#807568] space-y-0.5">
                <p>
                  <span className="font-medium text-[#49372B]">Audience:</span>{' '}
                  {camp.target_audience}
                </p>
                <p>
                  <span className="font-medium text-[#49372B]">Objective:</span>{' '}
                  {camp.objective}
                </p>
                {camp.eligible_transactions !== undefined && (
                  <p className="tabular-nums">
                    <span className="font-medium text-[#49372B]">Eligible Txns:</span>{' '}
                    {camp.eligible_transactions}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 5. Top Recovery Opportunities */}
      <Card
        title="Top Recovery Opportunities"
        subtitle="Highest probability failed/abandoned checkouts included in synthesis"
        icon={RefreshCw}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E5DCCE] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#807568]">
                <th className="py-2.5 pr-3">Transaction ID</th>
                <th className="py-2.5 px-3">Customer ID</th>
                <th className="py-2.5 px-3">Payment Rail</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 pl-3 text-right">Predicted Recovery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DCCE]/60 tabular-nums">
              {recoveries.map((item) => (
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
                      status={item.recovery_probability >= 70 ? 'success' : 'medium'}
                      label={formatPercentage(item.recovery_probability, 2)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
