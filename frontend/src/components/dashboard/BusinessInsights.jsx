import { ArrowRight, Sparkles, ShieldAlert, TrendingUp, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '../common/Card';
import EmptyState from '../common/EmptyState';
import { formatCurrency } from '../../utils/formatters';

export default function BusinessInsights({
  growthOpportunities = [],
  retentionAnalysis = null,
  revenueOverview = null,
  currency = 'INR',
}) {
  const hasInsights =
    growthOpportunities.length > 0 ||
    (retentionAnalysis && !retentionAnalysis.message) ||
    revenueOverview;

  return (
    <Card
      title="AI Business Insights & Revenue Opportunities"
      subtitle="Live findings synthesized from NYX Growth, Retention, and Recovery agents"
      icon={Sparkles}
      action={
        <Link
          to="/intelligence"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94734A] hover:text-[#30251E] transition-colors"
        >
          Open Intelligence Center
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      {!hasInsights ? (
        <EmptyState
          title="No intelligence insights loaded"
          description="Connect to the NYX backend to inspect growth opportunities and retention cohorts."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {revenueOverview && (
            <div className="p-4 rounded-xl bg-[#30251E] text-[#FFFDF9] border border-[#49372B] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C3A16A]">
                    Recovery Opportunity
                  </span>
                  <ShieldAlert className="w-4 h-4 text-[#C3A16A]" />
                </div>
                <p className="text-xl font-semibold text-[#E9D8B8] mt-2 tabular-nums">
                  {formatCurrency(revenueOverview.potential_recovery, { currency })}
                </p>
                <p className="text-xs text-[#B7A58D] mt-1 leading-relaxed">
                  Combined value across {revenueOverview.failed_payments} failed and{' '}
                  {revenueOverview.abandoned_payments} abandoned payment attempts.
                </p>
              </div>
              <Link
                to="/agents"
                className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E9D8B8] hover:text-[#C3A16A]"
              >
                Run Recovery Strategy <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}

          {growthOpportunities.slice(0, 2).map((item, idx) => (
            <div
              key={`${item.type}-${idx}`}
              className="p-4 rounded-xl bg-[#F5F0E8]/65 border border-[#E5DCCE] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#94734A]">
                    {item.type}
                  </span>
                  <TrendingUp className="w-4 h-4 text-[#94734A]" />
                </div>
                <p className="text-xs font-medium text-[#30251E] mt-2 leading-relaxed">
                  {item.opportunity}
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#E5DCCE]/80 text-[11px] text-[#807568] tabular-nums">
                {item.success_rate !== undefined && (
                  <span>Leader Success Rate: {item.success_rate}%</span>
                )}
                {item.revenue_from_high_value_customers !== undefined && (
                  <span>
                    Top Decile Revenue:{' '}
                    {formatCurrency(item.revenue_from_high_value_customers, { currency })}
                  </span>
                )}
                {item.current_average_order_value !== undefined && (
                  <span>
                    Current AOV:{' '}
                    {formatCurrency(item.current_average_order_value, { currency })}
                  </span>
                )}
              </div>
            </div>
          ))}

          {retentionAnalysis && !retentionAnalysis.message && (
            <div className="p-4 rounded-xl bg-[#F5F0E8]/65 border border-[#E5DCCE] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#94734A]">
                    Retention Cohort Alert
                  </span>
                  <Users className="w-4 h-4 text-[#94734A]" />
                </div>
                <p className="text-xs font-medium text-[#30251E] mt-2 leading-relaxed">
                  {retentionAnalysis.potential_churn_risk?.customer_count ?? 0} customers
                  inactive 30+ days, alongside{' '}
                  {retentionAnalysis.loyal_customers?.customer_count ?? 0} active loyal
                  accounts.
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#E5DCCE]/80 flex items-center justify-between text-[11px] text-[#807568] tabular-nums">
                <span>
                  90th Pct Threshold:{' '}
                  {formatCurrency(
                    retentionAnalysis.high_value_customers?.revenue_threshold,
                    { currency }
                  )}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
