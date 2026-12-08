import { ArrowRight, Bot, CheckSquare, RefreshCw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';
import {
  formatCurrency,
  formatDateTime,
  formatNumber,
  formatPercentage,
} from '../../utils/formatters';

export default function AgentActivityCard({
  agentExecution,
  pendingActionsCount = 0,
  campaigns = [],
  growthOpportunities = [],
  recoveryOpportunities = [],
  revenueOverview = null,
  currency = 'INR',
  className = '',
}) {
  const reportCampaigns = Array.isArray(agentExecution?.report?.campaign_recommendations)
    ? agentExecution.report.campaign_recommendations
    : [];
  const activeRecommendations =
    reportCampaigns.length > 0 ? reportCampaigns : campaigns;

  const avgRecoveryProb =
    recoveryOpportunities.length > 0
      ? recoveryOpportunities.reduce(
          (sum, item) => sum + Number(item.recovery_probability || 0),
          0
        ) / recoveryOpportunities.length
      : null;

  const highYieldCount = recoveryOpportunities.filter(
    (item) => Number(item.recovery_probability || 0) >= 70
  ).length;

  return (
    <Card
      title="Recent AI Agent Activity"
      subtitle="Execution telemetry, recovery pipeline & recommended actions"
      icon={Bot}
      className={`flex flex-col justify-between h-full ${className}`}
      action={
        <Link
          to="/agents"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94734A] hover:text-[#211914] transition-colors"
        >
          Agent Center
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      <div className="space-y-4 min-w-0">
        {/* 1. Agent Execution Status */}
        <div className="p-3.5 rounded-xl bg-[#211914] text-[#FFFDF9] border border-[#30251E]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C3A16A]">
              Agent Execution Status
            </span>
            <StatusBadge
              status={agentExecution?.status || 'idle'}
              label={agentExecution?.status || 'idle'}
            />
          </div>

          <p className="text-xs text-[#E9D8B8] mt-2 leading-relaxed line-clamp-2">
            {agentExecution?.lastGoal
              ? `Goal: “${agentExecution.lastGoal}”`
              : '7-agent LangGraph orchestrator ready to synthesize live merchant telemetry.'}
          </p>

          <div className="mt-3 pt-2.5 border-t border-[#49372B] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#B7A58D] tabular-nums">
            <span>
              {agentExecution?.lastRunAt
                ? `Last run: ${formatDateTime(agentExecution.lastRunAt)}`
                : 'Awaiting first run'}
              {agentExecution?.durationMs != null && agentExecution.status === 'completed'
                ? ` • ${(agentExecution.durationMs / 1000).toFixed(1)}s`
                : ''}
            </span>
            <Link
              to="/actions"
              className="inline-flex items-center gap-1 font-semibold text-[#C3A16A] hover:text-[#E9D8B8]"
            >
              <CheckSquare className="w-3 h-3" />
              {pendingActionsCount} pending approval
            </Link>
          </div>
        </div>

        {/* 2. Recovery Opportunities Summary */}
        <div className="p-3.5 rounded-xl bg-[#F5F0E8]/80 border border-[#E5DCCE]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#94734A]">
              <RefreshCw className="w-3.5 h-3.5" />
              Recovery Opportunities
            </span>
            <Link
              to="/intelligence"
              className="text-[11px] font-semibold text-[#49372B] hover:text-[#211914]"
            >
              Inspect ML →
            </Link>
          </div>

          <div className="mt-2.5 grid grid-cols-3 gap-2.5 tabular-nums">
            <div>
              <span className="block text-[10px] text-[#807568]">Recoverable Pool</span>
              <span className="text-sm font-semibold text-[#211914]">
                {revenueOverview
                  ? formatCurrency(revenueOverview.potential_recovery, {
                      currency,
                      compact: true,
                    })
                  : '—'}
              </span>
            </div>
            <div>
              <span className="block text-[10px] text-[#807568]">Avg ML Score</span>
              <span className="text-sm font-semibold text-[#547B60]">
                {avgRecoveryProb !== null ? formatPercentage(avgRecoveryProb, 1) : '—'}
              </span>
            </div>
            <div>
              <span className="block text-[10px] text-[#807568]">High-Yield (≥70%)</span>
              <span className="text-sm font-semibold text-[#211914]">
                {formatNumber(highYieldCount)} txns
              </span>
            </div>
          </div>
        </div>

        {/* 3. Latest Recommendations */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#807568]">
              <Sparkles className="w-3.5 h-3.5 text-[#94734A]" />
              Latest Recommendations
            </span>
            <Link
              to="/actions"
              className="text-[11px] font-semibold text-[#94734A] hover:text-[#211914]"
            >
              Action Center →
            </Link>
          </div>

          {activeRecommendations.length > 0 ? (
            <div className="space-y-2">
              {activeRecommendations.slice(0, 3).map((rec, idx) => (
                <div
                  key={`${rec.campaign_name}-${idx}`}
                  className="p-3 rounded-xl bg-[#FFFDF9] border border-[#E5DCCE] hover:border-[#C3A16A]/60 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[#211914] leading-snug">
                      {rec.campaign_name}
                    </p>
                    <StatusBadge status={rec.priority || 'medium'} />
                  </div>
                  <p className="text-[11px] text-[#807568] mt-1 leading-relaxed line-clamp-2">
                    {rec.strategy}
                  </p>
                </div>
              ))}
            </div>
          ) : growthOpportunities.length > 0 ? (
            <div className="space-y-2">
              {growthOpportunities.slice(0, 2).map((item, idx) => (
                <div
                  key={`${item.type}-${idx}`}
                  className="p-3 rounded-xl bg-[#FFFDF9] border border-[#E5DCCE]"
                >
                  <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#94734A]">
                    {item.type}
                  </span>
                  <p className="text-xs text-[#30251E] mt-0.5 leading-relaxed">
                    {item.opportunity}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No active recommendations"
              description="Connect to the NYX backend or run AI Agents to surface recommendations."
              className="py-6"
            />
          )}
        </div>
      </div>
    </Card>
  );
}
