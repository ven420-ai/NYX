import {
  Compass,
  DollarSign,
  Eye,
  Megaphone,
  Network,
  Play,
  RefreshCw,
  TrendingUp,
  Users,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import Button from '../common/Button';
import { formatDateTime } from '../../utils/formatters';

const ICON_MAP = {
  DollarSign,
  RefreshCw,
  TrendingUp,
  Megaphone,
  Users,
  Compass,
  Network,
};

export default function AgentCard({
  agent,
  status = 'ready',
  lastExecutedAt,
  loading = false,
  onRunIndividual,
  onInspect,
  hasOutput = false,
}) {
  const Icon = ICON_MAP[agent.icon] || Network;
  const isOrchestrator = agent.id === 'orchestrator' || agent.id === 'strategy';

  return (
    <div className="nyx-card nyx-card-hover rounded-2xl p-5 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                agent.id === 'orchestrator'
                  ? 'bg-[#30251E] text-[#E9D8B8] border-[#30251E]'
                  : 'bg-[#E9D8B8]/60 text-[#94734A] border-[#E5DCCE]'
              }`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#94734A] truncate">
                Node {agent.pipelineOrder} • {agent.role}
              </p>
              <h3 className="text-sm font-semibold text-[#211914] truncate">
                {agent.name}
              </h3>
            </div>
          </div>

          <StatusBadge status={status} />
        </div>

        <p className="text-xs text-[#807568] mt-3 leading-relaxed">
          {agent.description}
        </p>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {agent.capabilities.map((cap) => (
            <span
              key={cap}
              className="px-2 py-0.5 rounded-md bg-[#F5F0E8] border border-[#E5DCCE] text-[10px] font-medium text-[#49372B]"
            >
              {cap}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-[#E5DCCE]/80 flex flex-wrap items-center justify-between gap-2">
        <div className="text-[11px] text-[#807568]">
          <span className="font-mono text-[10px] text-[#94734A] block">
            {agent.endpoint}
          </span>
          <span>
            {lastExecutedAt ? `Last run: ${formatDateTime(lastExecutedAt)}` : 'Standby'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {hasOutput && onInspect && (
            <Button
              variant="ghost"
              size="xs"
              icon={Eye}
              onClick={() => onInspect(agent)}
            >
              Inspect
            </Button>
          )}
          {onRunIndividual && (
            <Button
              variant={isOrchestrator ? 'primary' : 'secondary'}
              size="xs"
              icon={Play}
              loading={loading}
              onClick={() => onRunIndividual(agent)}
            >
              {isOrchestrator ? 'Run Graph' : 'Probe Agent'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
