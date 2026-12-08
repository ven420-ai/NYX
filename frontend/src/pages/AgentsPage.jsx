import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot } from 'lucide-react';
import { useNyx } from '../context/useNyx';
import { NYX_AGENTS } from '../services/agentService';
import { getRevenueOverview } from '../services/analyticsService';
import {
  getCampaignRecommendations,
  getGrowthOpportunities,
  getRecoveryOpportunities,
  getRetentionAnalysis,
} from '../services/mlService';
import { extractErrorMessage } from '../utils/formatters';
import AgentCard from '../components/agents/AgentCard';
import AgentExecution from '../components/agents/AgentExecution';
import MerchantGoalForm from '../components/agents/MerchantGoalForm';
import AgentReport from '../components/agents/AgentReport';
import ErrorState from '../components/common/ErrorState';
import Modal from '../components/common/Modal';
import Button from '../components/common/Button';
import PageHeader from '../components/common/PageHeader';

export default function AgentsPage() {
  const navigate = useNavigate();
  const {
    settings,
    agentExecution,
    executeNyxIntelligence,
    generateCampaignActions,
    addNotification,
  } = useNyx();

  const [individualState, setIndividualState] = useState({});
  const [inspectModal, setInspectModal] = useState({ open: false, agent: null, data: null });
  const [generatingActions, setGeneratingActions] = useState(false);

  const handleRunOrchestrator = async (goal) => {
    try {
      await executeNyxIntelligence(goal);
    } catch {
      // Error is stored in agentExecution.error
    }
  };

  const handleProbeAgent = async (agent) => {
    if (agent.id === 'orchestrator' || agent.id === 'strategy') {
      const targetGoal =
        agentExecution.lastGoal ||
        'Increase monthly revenue by 20% and reduce failed payments.';
      await handleRunOrchestrator(targetGoal);
      return;
    }

    setIndividualState((prev) => ({
      ...prev,
      [agent.id]: { ...prev[agent.id], status: 'running', loading: true, error: null },
    }));

    try {
      let result;
      if (agent.id === 'revenue') result = await getRevenueOverview();
      else if (agent.id === 'recovery') result = await getRecoveryOpportunities();
      else if (agent.id === 'growth') result = await getGrowthOpportunities();
      else if (agent.id === 'campaign') result = await getCampaignRecommendations();
      else if (agent.id === 'retention') result = await getRetentionAnalysis();

      const now = new Date().toISOString();
      setIndividualState((prev) => ({
        ...prev,
        [agent.id]: {
          status: 'completed',
          loading: false,
          lastExecutedAt: now,
          data: result,
          error: null,
        },
      }));
      addNotification({
        title: `${agent.name} Probed`,
        message: 'Live telemetry retrieved successfully.',
        type: 'success',
      });
    } catch (err) {
      const msg = extractErrorMessage(err, `Failed to query ${agent.name}.`);
      setIndividualState((prev) => ({
        ...prev,
        [agent.id]: {
          ...prev[agent.id],
          status: 'error',
          loading: false,
          error: msg,
        },
      }));
    }
  };

  const handleSendToActions = async () => {
    setGeneratingActions(true);
    try {
      await generateCampaignActions();
      navigate('/actions');
    } catch (err) {
      addNotification({
        title: 'Action Generation Failed',
        message: extractErrorMessage(err),
        type: 'error',
      });
    } finally {
      setGeneratingActions(false);
    }
  };

  const getAgentCardStatus = (agent) => {
    if (agentExecution.status === 'running') return 'running';
    if (individualState[agent.id]?.status) return individualState[agent.id].status;
    if (agentExecution.status === 'completed') return 'completed';
    if (agentExecution.status === 'error' && (agent.id === 'orchestrator' || agent.id === 'strategy')) {
      return 'error';
    }
    return 'ready';
  };

  const getAgentLastRun = (agent) =>
    individualState[agent.id]?.lastExecutedAt || agentExecution.lastRunAt;

  const getAgentInspectData = (agent) => {
    if (individualState[agent.id]?.data) return individualState[agent.id].data;
    const rep = agentExecution.report;
    if (!rep) return null;
    if (agent.id === 'revenue') return rep.revenue_overview;
    if (agent.id === 'recovery') return rep.recovery_opportunities;
    if (agent.id === 'growth') return rep.growth_opportunities;
    if (agent.id === 'campaign') return rep.campaign_recommendations;
    if (agent.id === 'retention') return rep.customer_retention;
    if (agent.id === 'strategy') return { ai_strategy: rep.ai_strategy };
    if (agent.id === 'orchestrator') return rep;
    return null;
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Intro Header */}
      <PageHeader
        title="NYX Multi-Agent Command"
        description="Seven specialized agents orchestrated via LangGraph to optimize revenue, recovery, and retention."
        icon={Bot}
      />

      {/* Merchant Goal Form */}
      <MerchantGoalForm
        onSubmit={handleRunOrchestrator}
        loading={agentExecution.status === 'running'}
        initialGoal={
          agentExecution.lastGoal ||
          'Increase monthly revenue by 20% and reduce failed payments.'
        }
      />

      {/* Pipeline Status */}
      <AgentExecution
        status={agentExecution.status}
        lastGoal={agentExecution.lastGoal}
        lastRunAt={agentExecution.lastRunAt}
        durationMs={agentExecution.durationMs}
        error={agentExecution.error}
      />

      {agentExecution.status === 'error' && agentExecution.error && (
        <ErrorState
          title="NYX Orchestration Error"
          message={agentExecution.error}
          onRetry={() =>
            handleRunOrchestrator(
              agentExecution.lastGoal ||
                'Increase monthly revenue by 20% and reduce failed payments.'
            )
          }
        />
      )}

      {/* 7 Agent Roster Grid */}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-[#211914] tracking-tight">
            Agent Roster ({NYX_AGENTS.length} Specialized Units)
          </h3>
          <span className="text-[11px] text-[#807568]">
            Probe individual agents or execute the full orchestrator graph
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {NYX_AGENTS.map((agent) => {
            const inspectData = getAgentInspectData(agent);
            return (
              <AgentCard
                key={agent.id}
                agent={agent}
                status={getAgentCardStatus(agent)}
                lastExecutedAt={getAgentLastRun(agent)}
                loading={
                  Boolean(individualState[agent.id]?.loading) ||
                  (agentExecution.status === 'running' &&
                    (agent.id === 'orchestrator' || agent.id === 'strategy'))
                }
                hasOutput={Boolean(inspectData)}
                onRunIndividual={handleProbeAgent}
                onInspect={(target) =>
                  setInspectModal({
                    open: true,
                    agent: target,
                    data: getAgentInspectData(target),
                  })
                }
              />
            );
          })}
        </div>
      </div>

      {/* Final Intelligence Report */}
      {agentExecution.report && (
        <AgentReport
          report={agentExecution.report}
          currency={settings.currency}
          onGenerateActions={handleSendToActions}
          generatingActions={generatingActions}
        />
      )}

      {/* Agent Output Inspector Modal */}
      <Modal
        isOpen={inspectModal.open}
        onClose={() => setInspectModal({ open: false, agent: null, data: null })}
        title={inspectModal.agent?.name || 'Agent Telemetry'}
        subtitle={inspectModal.agent?.endpoint}
        size="lg"
        footer={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setInspectModal({ open: false, agent: null, data: null })}
          >
            Close
          </Button>
        }
      >
        <pre className="p-4 rounded-xl bg-[#211914] text-[#E9D8B8] text-xs font-mono overflow-x-auto max-h-[55vh] leading-relaxed">
          {JSON.stringify(inspectModal.data, null, 2)}
        </pre>
      </Modal>
    </div>
  );
}
