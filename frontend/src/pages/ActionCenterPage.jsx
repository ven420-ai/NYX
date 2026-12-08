import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  Play,
  Plus,
  RotateCw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useNyx } from '../context/useNyx';
import { getCampaignRecommendations } from '../services/mlService';
import { extractErrorMessage, formatDateTime } from '../utils/formatters';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import Modal from '../components/common/Modal';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { SkeletonTable } from '../components/common/Loading';

const TABS = [
  { key: 'pending', label: 'Pending Review' },
  { key: 'recommended', label: 'Recommended' },
  { key: 'approved', label: 'Approved' },
  { key: 'executed', label: 'Executed' },
  { key: 'rejected', label: 'Rejected' },
];

export default function ActionCenterPage() {
  const {
    settings,
    searchQuery,
    pendingActions,
    actionHistory,
    actionsLoading,
    actionsError,
    refreshPendingActions,
    createMerchantAction,
    generateCampaignActions,
    approveMerchantAction,
    rejectMerchantAction,
    executeMerchantAction,
    addNotification,
  } = useNyx();

  const [activeTab, setActiveTab] = useState('pending');
  const [recommendations, setRecommendations] = useState([]);
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState(null);

  const [busyId, setBusyId] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [actionError, setActionError] = useState(null);

  // Create custom action modal
  const [createOpen, setCreateOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formType, setFormType] = useState('campaign');
  const [creating, setCreating] = useState(false);

  // Explicit confirmation modal before executing an approved action
  const [confirmExecute, setConfirmExecute] = useState(null);

  const loadRecommendations = async () => {
    setRecLoading(true);
    setRecError(null);
    try {
      const list = await getCampaignRecommendations();
      setRecommendations(list);
    } catch (err) {
      setRecError(extractErrorMessage(err, 'Failed to fetch campaign recommendations.'));
    } finally {
      setRecLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await getCampaignRecommendations();
        if (active) {
          setRecommendations(list);
          setRecError(null);
        }
      } catch (err) {
        if (active) {
          setRecError(extractErrorMessage(err, 'Failed to fetch campaign recommendations.'));
        }
      } finally {
        if (active) setRecLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const approvedActions = useMemo(
    () => actionHistory.filter((a) => a.status === 'approved'),
    [actionHistory]
  );
  const executedActions = useMemo(
    () => actionHistory.filter((a) => a.status === 'executed'),
    [actionHistory]
  );
  const rejectedActions = useMemo(
    () => actionHistory.filter((a) => a.status === 'rejected'),
    [actionHistory]
  );

  const tabCounts = {
    pending: pendingActions.length,
    recommended: recommendations.length,
    approved: approvedActions.length,
    executed: executedActions.length,
    rejected: rejectedActions.length,
  };

  const handleGenerateFromCampaigns = async () => {
    setGenerating(true);
    setActionError(null);
    try {
      await generateCampaignActions();
      setActiveTab('pending');
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Unable to generate actions from campaigns.'));
    } finally {
      setGenerating(false);
    }
  };

  const handleApprove = async (actionId) => {
    setBusyId(actionId);
    setActionError(null);
    try {
      await approveMerchantAction(actionId);
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Approval failed.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (actionId) => {
    setBusyId(actionId);
    setActionError(null);
    try {
      await rejectMerchantAction(actionId);
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Rejection failed.'));
    } finally {
      setBusyId(null);
    }
  };

  const triggerExecute = (action) => {
    if (settings.confirmBeforeExecution) {
      setConfirmExecute(action);
    } else {
      handleExecuteConfirmed(action.action_id);
    }
  };

  const handleExecuteConfirmed = async (actionId) => {
    setBusyId(actionId);
    setActionError(null);
    try {
      await executeMerchantAction(actionId);
      setConfirmExecute(null);
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Execution failed.'));
      setConfirmExecute(null);
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateCustom = async (e) => {
    e.preventDefault();
    if (!formName.trim() || !formDesc.trim()) {
      setActionError('Action name and description are required.');
      return;
    }
    setCreating(true);
    setActionError(null);
    try {
      await createMerchantAction({
        actionName: formName.trim(),
        description: formDesc.trim(),
        actionType: formType,
      });
      setFormName('');
      setFormDesc('');
      setCreateOpen(false);
      setActiveTab('pending');
    } catch (err) {
      setActionError(extractErrorMessage(err, 'Unable to create action.'));
    } finally {
      setCreating(false);
    }
  };

  const handleStageRecommendation = async (rec) => {
    setBusyId(rec.campaign_name);
    setActionError(null);
    try {
      await createMerchantAction({
        actionName: rec.campaign_name,
        description: rec.strategy,
        actionType: 'campaign',
      });
      addNotification({
        title: 'Recommendation Staged',
        message: `"${rec.campaign_name}" moved to Pending Review.`,
        type: 'info',
      });
    } catch (err) {
      setActionError(extractErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const filterList = (list) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        String(item.action_name || item.campaign_name || '')
          .toLowerCase()
          .includes(q) ||
        String(item.description || item.strategy || '')
          .toLowerCase()
          .includes(q)
    );
  };

  const visibleList =
    activeTab === 'pending'
      ? filterList(pendingActions)
      : activeTab === 'approved'
      ? filterList(approvedActions)
      : activeTab === 'executed'
      ? filterList(executedActions)
      : activeTab === 'rejected'
      ? filterList(rejectedActions)
      : filterList(recommendations);

  return (
    <div className="space-y-6 min-w-0">
      {/* Header */}
      <PageHeader
        title="Merchant Action Center"
        description="Human-in-the-loop governance: every AI recommendation requires explicit merchant approval before execution."
        icon={CheckSquare}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={RotateCw}
              loading={actionsLoading}
              onClick={() => {
                refreshPendingActions();
                loadRecommendations();
              }}
            >
              Sync Queue
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={Plus}
              onClick={() => setCreateOpen(true)}
            >
              New Action
            </Button>
            <Button
              variant="gold"
              size="sm"
              icon={Sparkles}
              loading={generating}
              onClick={handleGenerateFromCampaigns}
            >
              Generate from Campaigns
            </Button>
          </>
        }
      />

      {/* Governance Safeguard Banner */}
      <div className="p-4 rounded-2xl bg-[#211914] text-[#FFFDF9] border border-[#30251E] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#30251E] border border-[#C3A16A]/40 flex items-center justify-center text-[#C3A16A] shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#E9D8B8]">
              Two-Step Merchant Authorization Active
            </p>
            <p className="text-[11px] text-[#B7A58D]">
              Actions cannot run automatically. Stage → Approve → Confirm Execute.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs tabular-nums shrink-0">
          <div>
            <span className="text-[#B7A58D]">Pending:</span>{' '}
            <span className="font-semibold text-[#E9D8B8]">{tabCounts.pending}</span>
          </div>
          <div>
            <span className="text-[#B7A58D]">Approved:</span>{' '}
            <span className="font-semibold text-[#C3A16A]">{tabCounts.approved}</span>
          </div>
          <div>
            <span className="text-[#B7A58D]">Executed:</span>{' '}
            <span className="font-semibold text-[#8FB99A]">{tabCounts.executed}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-[#FFFDF9] border border-[#E5DCCE] w-full sm:w-fit max-w-full">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
              activeTab === tab.key
                ? 'bg-[#30251E] text-[#FFFDF9]'
                : 'text-[#807568] hover:text-[#30251E] hover:bg-[#F5F0E8]'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold tabular-nums ${
                activeTab === tab.key
                  ? 'bg-[#C3A16A] text-[#211914]'
                  : 'bg-[#EAE1D4] text-[#49372B]'
              }`}
            >
              {tabCounts[tab.key]}
            </span>
          </button>
        ))}
      </div>

      {(actionError || actionsError) && (
        <ErrorState
          compact
          title="Action Workflow Alert"
          message={actionError || actionsError}
          onRetry={refreshPendingActions}
        />
      )}

      {/* List Content */}
      {(activeTab === 'pending' && actionsLoading) ||
      (activeTab === 'recommended' && recLoading) ? (
        <SkeletonTable rows={4} />
      ) : activeTab === 'recommended' && recError ? (
        <ErrorState
          title="Recommendations Unavailable"
          message={recError}
          onRetry={loadRecommendations}
        />
      ) : visibleList.length === 0 ? (
        <Card>
          <EmptyState
            icon={CheckSquare}
            title={`No ${activeTab} actions`}
            description={
              activeTab === 'pending'
                ? 'Generate campaign actions from NYX AI or create a custom merchant action to review.'
                : activeTab === 'approved'
                ? 'Approve a pending action first before it becomes eligible for execution.'
                : activeTab === 'executed'
                ? 'Approved actions executed by you during this session appear here with execution logs.'
                : 'No records exist in this queue.'
            }
            actionLabel={activeTab === 'pending' ? 'Generate from Campaigns' : undefined}
            onAction={activeTab === 'pending' ? handleGenerateFromCampaigns : undefined}
          />
        </Card>
      ) : activeTab === 'recommended' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleList.map((rec, idx) => (
            <Card key={`${rec.campaign_name}-${idx}`} hover>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#94734A]">
                    AI Campaign Recommendation
                  </span>
                  <h3 className="text-sm font-semibold text-[#211914] mt-1">
                    {rec.campaign_name}
                  </h3>
                </div>
                <StatusBadge status={rec.priority || 'medium'} />
              </div>
              <p className="text-xs text-[#49372B] mt-2.5 leading-relaxed">
                {rec.strategy}
              </p>
              <div className="mt-3 text-[11px] text-[#807568] space-y-0.5">
                <p>Target: {rec.target_audience}</p>
                <p>Objective: {rec.objective}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E5DCCE] flex justify-end">
                <Button
                  variant="secondary"
                  size="sm"
                  icon={Plus}
                  loading={busyId === rec.campaign_name}
                  onClick={() => handleStageRecommendation(rec)}
                >
                  Stage for Approval
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleList.map((action) => (
            <Card key={action.action_id} hover>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-md bg-[#EAE1D4] text-[#49372B] text-[10px] font-semibold uppercase tracking-wider">
                      {action.action_type}
                    </span>
                    <span className="font-mono text-[10px] text-[#807568]">
                      {action.action_id.slice(0, 8)}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#211914]">
                    {action.action_name}
                  </h3>
                </div>
                <StatusBadge status={action.status} />
              </div>

              <p className="text-xs text-[#49372B] mt-2.5 leading-relaxed">
                {action.description}
              </p>

              {action.execution_result && (
                <div className="mt-3 p-3 rounded-xl bg-[#547B60]/[0.08] border border-[#547B60]/25 text-xs text-[#30251E]">
                  <p className="font-semibold text-[#547B60] capitalize">
                    Execution Mode: {action.execution_result.mode}
                  </p>
                  <p className="text-[11px] text-[#49372B] mt-0.5">
                    {action.execution_result.message}
                  </p>
                </div>
              )}

              <div className="mt-4 pt-3 border-t border-[#E5DCCE] flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-[#807568]">
                  {action.executed_at
                    ? `Executed ${formatDateTime(action.executed_at)}`
                    : `Created ${formatDateTime(action.created_at)}`}
                </span>

                <div className="flex items-center gap-2">
                  {action.status === 'pending' && (
                    <>
                      <Button
                        variant="dangerOutline"
                        size="xs"
                        icon={X}
                        loading={busyId === action.action_id}
                        onClick={() => handleReject(action.action_id)}
                      >
                        Reject
                      </Button>
                      <Button
                        variant="success"
                        size="xs"
                        icon={Check}
                        loading={busyId === action.action_id}
                        onClick={() => handleApprove(action.action_id)}
                      >
                        Approve
                      </Button>
                    </>
                  )}

                  {action.status === 'approved' && (
                    <Button
                      variant="gold"
                      size="xs"
                      icon={Play}
                      loading={busyId === action.action_id}
                      onClick={() => triggerExecute(action)}
                    >
                      Execute Approved Action
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Action Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => !creating && setCreateOpen(false)}
        title="Stage New Merchant Action"
        subtitle="Creates a pending action requiring explicit approval prior to execution"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={creating}
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="nyx-create-action-form"
              variant="primary"
              size="sm"
              loading={creating}
            >
              Stage Action
            </Button>
          </>
        }
      >
        <form id="nyx-create-action-form" onSubmit={handleCreateCustom} className="space-y-4">
          <div>
            <label
              htmlFor="action-name"
              className="block text-xs font-semibold text-[#49372B] mb-1"
            >
              Action Name
            </label>
            <input
              id="action-name"
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g., VIP Retention Offer"
              className="w-full h-10 px-3.5 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] text-sm text-[#211914] focus:outline-none focus:border-[#C3A16A] focus:bg-[#FFFDF9]"
            />
          </div>

          <div>
            <label
              htmlFor="action-type"
              className="block text-xs font-semibold text-[#49372B] mb-1"
            >
              Action Type
            </label>
            <select
              id="action-type"
              value={formType}
              onChange={(e) => setFormType(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] text-sm text-[#211914] focus:outline-none focus:border-[#C3A16A] focus:bg-[#FFFDF9]"
            >
              <option value="campaign">campaign (Execution simulation supported)</option>
              <option value="recovery">recovery (Manual review record)</option>
              <option value="retention">retention (Manual review record)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="action-desc"
              className="block text-xs font-semibold text-[#49372B] mb-1"
            >
              Description / Strategy
            </label>
            <textarea
              id="action-desc"
              rows={3}
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="Describe the intended merchant impact and target segment..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] text-sm text-[#211914] focus:outline-none focus:border-[#C3A16A] focus:bg-[#FFFDF9]"
            />
          </div>
        </form>
      </Modal>

      {/* Execution Confirmation Modal */}
      <Modal
        isOpen={Boolean(confirmExecute)}
        onClose={() => !busyId && setConfirmExecute(null)}
        title="Confirm Action Execution"
        subtitle="Final merchant sign-off before dispatching approved action"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={Boolean(busyId)}
              onClick={() => setConfirmExecute(null)}
            >
              Cancel
            </Button>
            <Button
              variant="gold"
              size="sm"
              icon={Play}
              loading={Boolean(busyId)}
              onClick={() => handleExecuteConfirmed(confirmExecute.action_id)}
            >
              Execute Now
            </Button>
          </>
        }
      >
        {confirmExecute && (
          <div className="space-y-3 text-xs text-[#49372B]">
            <p className="font-semibold text-[#211914] text-sm">
              {confirmExecute.action_name}
            </p>
            <p className="leading-relaxed">{confirmExecute.description}</p>
            <div className="p-3 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] text-[11px] text-[#807568]">
              Dispatching to{' '}
              <code className="font-mono">
                POST /ml/actions/{confirmExecute.action_id}/execute
              </code>
              . Campaign actions run in backend simulation mode without sending live external messages.
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
