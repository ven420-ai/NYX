import { CheckCircle2, ChevronRight, Loader2, Circle, AlertCircle } from 'lucide-react';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import { formatDateTime } from '../../utils/formatters';

const PIPELINE_STEPS = [
  { key: 'revenue', label: 'Revenue Telemetry' },
  { key: 'recovery', label: 'Recovery ML Scoring' },
  { key: 'growth', label: 'Growth Analysis' },
  { key: 'campaign', label: 'Campaign Synthesis' },
  { key: 'retention', label: 'Retention Cohorts' },
  { key: 'strategy', label: 'Executive Strategy' },
];

export default function AgentExecution({
  status = 'idle',
  lastGoal = '',
  lastRunAt = null,
  durationMs = null,
  error = null,
}) {
  return (
    <Card
      title="LangGraph Orchestration Pipeline"
      subtitle="Sequential execution flow across NYX specialized intelligence nodes"
      action={<StatusBadge status={status} />}
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {PIPELINE_STEPS.map((step, index) => {
          const isRunning = status === 'running';
          const isDone = status === 'completed';
          const isError = status === 'error' && index === PIPELINE_STEPS.length - 1;

          return (
            <div
              key={step.key}
              className={`relative p-3 rounded-xl border transition-all ${
                isDone
                  ? 'bg-[#547B60]/[0.07] border-[#547B60]/25'
                  : isRunning
                  ? 'bg-[#E9D8B8]/40 border-[#C3A16A]/50'
                  : isError
                  ? 'bg-[#A85E52]/[0.07] border-[#A85E52]/30'
                  : 'bg-[#F5F0E8]/60 border-[#E5DCCE]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#807568] tabular-nums">
                  0{index + 1}
                </span>
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-[#547B60]" />
                ) : isRunning ? (
                  <Loader2 className="w-4 h-4 text-[#94734A] animate-spin" />
                ) : isError ? (
                  <AlertCircle className="w-4 h-4 text-[#A85E52]" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-[#B7A58D]" />
                )}
              </div>
              <p className="text-xs font-semibold text-[#30251E] leading-snug">
                {step.label}
              </p>

              {index < PIPELINE_STEPS.length - 1 && (
                <ChevronRight className="hidden lg:block w-4 h-4 text-[#B7A58D] absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 bg-[#FFFDF9] rounded-full border border-[#E5DCCE]" />
              )}
            </div>
          );
        })}
      </div>

      {(lastGoal || lastRunAt || error) && (
        <div className="mt-4 pt-3.5 border-t border-[#E5DCCE] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="min-w-0">
            {lastGoal && (
              <p className="text-[#49372B] truncate">
                <span className="font-semibold text-[#30251E]">Active Goal:</span>{' '}
                “{lastGoal}”
              </p>
            )}
            {error && <p className="text-[#A85E52] mt-1 font-medium">{error}</p>}
          </div>

          <div className="flex items-center gap-3 text-[11px] text-[#807568] tabular-nums shrink-0">
            {durationMs != null && status === 'completed' && (
              <span className="px-2 py-0.5 rounded-md bg-[#F5F0E8] border border-[#E5DCCE]">
                {(durationMs / 1000).toFixed(2)}s
              </span>
            )}
            {lastRunAt && <span>Updated {formatDateTime(lastRunAt)}</span>}
          </div>
        </div>
      )}
    </Card>
  );
}
