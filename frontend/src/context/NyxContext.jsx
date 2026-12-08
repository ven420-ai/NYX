import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { NyxContext } from './useNyx';
import { getSystemHealth } from '../services/api';
import { runNyxAgents } from '../services/agentService';
import {
  approveAction,
  createAction,
  executeAction,
  generateActionsFromCampaigns,
  getPendingActions,
  rejectAction,
} from '../services/actionService';
import { extractErrorMessage } from '../utils/formatters';

const SETTINGS_STORAGE_KEY = 'nyx_merchant_settings_v1';
const ACTION_HISTORY_STORAGE_KEY = 'nyx_action_history_v1';
const PAYMENT_LOG_STORAGE_KEY = 'nyx_razorpay_session_v1';

const DEFAULT_SETTINGS = {
  merchantName: 'Atelier Aurelia',
  ownerName: 'Vikramaditya Rao',
  ownerEmail: 'treasury@atelieraurelia.in',
  ownerRole: 'Merchant Principal',
  businessCategory: 'Digital Luxury & Direct Commerce',
  settlementAccount: 'HDFC Corporate •••• 4821',
  currency: 'INR',
  compactNumbers: false,
  theme: 'signature',
  autoHealthCheck: true,
  confirmBeforeExecution: true,
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function NyxProvider({ children }) {
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage(SETTINGS_STORAGE_KEY, {}),
  }));

  const [health, setHealth] = useState({
    online: null,
    latencyMs: null,
    data: null,
    error: null,
    checking: true,
    lastChecked: null,
  });

  const [notifications, setNotifications] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Agent Orchestrator execution state
  const [agentExecution, setAgentExecution] = useState({
    status: 'idle',
    report: null,
    lastGoal: '',
    lastRunAt: null,
    durationMs: null,
    error: null,
  });

  // Action Center state
  const [pendingActions, setPendingActions] = useState([]);
  const [actionHistory, setActionHistory] = useState(() =>
    readStorage(ACTION_HISTORY_STORAGE_KEY, [])
  );
  const [actionsLoading, setActionsLoading] = useState(false);
  const [actionsError, setActionsError] = useState(null);

  // Razorpay session activity log (no secrets stored)
  const [razorpayLog, setRazorpayLog] = useState(() =>
    readStorage(PAYMENT_LOG_STORAGE_KEY, [])
  );

  // Sync theme attribute on root html
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme && settings.theme !== 'signature') {
      root.setAttribute('data-nyx-theme', settings.theme);
    } else {
      root.removeAttribute('data-nyx-theme');
    }
    writeStorage(SETTINGS_STORAGE_KEY, settings);
  }, [settings]);

  useEffect(() => {
    writeStorage(ACTION_HISTORY_STORAGE_KEY, actionHistory);
  }, [actionHistory]);

  useEffect(() => {
    writeStorage(PAYMENT_LOG_STORAGE_KEY, razorpayLog);
  }, [razorpayLog]);

  const addNotification = useCallback(({ title, message, type = 'info' }) => {
    setNotifications((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title,
        message,
        type,
        timestamp: new Date().toISOString(),
        read: false,
      },
      ...prev.slice(0, 24),
    ]);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const refreshHealth = useCallback(async () => {
    setHealth((prev) => ({ ...prev, checking: true }));
    const res = await getSystemHealth();
    setHealth({
      ...res,
      checking: false,
      lastChecked: new Date().toISOString(),
    });
    return res;
  }, []);

  useEffect(() => {
    let active = true;
    const runProbe = async () => {
      const res = await getSystemHealth();
      if (!active) return;
      setHealth({
        ...res,
        checking: false,
        lastChecked: new Date().toISOString(),
      });
    };

    runProbe();
    if (!settings.autoHealthCheck) {
      return () => {
        active = false;
      };
    }
    const interval = setInterval(runProbe, 60000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [settings.autoHealthCheck]);

  const refreshPendingActions = useCallback(async () => {
    setActionsLoading(true);
    setActionsError(null);
    try {
      const list = await getPendingActions();
      setPendingActions(list);
      return list;
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to load pending actions.');
      setActionsError(msg);
      return [];
    } finally {
      setActionsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await getPendingActions();
        if (active) {
          setPendingActions(list);
          setActionsError(null);
        }
      } catch (err) {
        if (active) {
          setActionsError(extractErrorMessage(err, 'Failed to load pending actions.'));
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const upsertHistoryAction = useCallback((action) => {
    if (!action?.action_id) return;
    setActionHistory((prev) => {
      const filtered = prev.filter((item) => item.action_id !== action.action_id);
      return [action, ...filtered].slice(0, 60);
    });
  }, []);

  const createMerchantAction = useCallback(
    async ({ actionName, description, actionType }) => {
      const created = await createAction({ actionName, description, actionType });
      setPendingActions((prev) => [created, ...prev]);
      addNotification({
        title: 'Action Queued',
        message: `"${created.action_name}" added for merchant approval.`,
        type: 'info',
      });
      return created;
    },
    [addNotification]
  );

  const generateCampaignActions = useCallback(async () => {
    const generated = await generateActionsFromCampaigns();
    await refreshPendingActions();
    addNotification({
      title: 'Campaign Actions Generated',
      message: `${generated.length} recommended actions queued for review.`,
      type: 'success',
    });
    return generated;
  }, [addNotification, refreshPendingActions]);

  const approveMerchantAction = useCallback(
    async (actionId) => {
      const updated = await approveAction(actionId);
      setPendingActions((prev) =>
        prev.filter((item) => item.action_id !== actionId)
      );
      upsertHistoryAction(updated);
      addNotification({
        title: 'Action Approved',
        message: `"${updated.action_name}" is now authorized for execution.`,
        type: 'success',
      });
      return updated;
    },
    [addNotification, upsertHistoryAction]
  );

  const rejectMerchantAction = useCallback(
    async (actionId) => {
      const updated = await rejectAction(actionId);
      setPendingActions((prev) =>
        prev.filter((item) => item.action_id !== actionId)
      );
      upsertHistoryAction(updated);
      addNotification({
        title: 'Action Rejected',
        message: `"${updated.action_name}" was declined.`,
        type: 'warning',
      });
      return updated;
    },
    [addNotification, upsertHistoryAction]
  );

  const executeMerchantAction = useCallback(
    async (actionId) => {
      const updated = await executeAction(actionId);
      upsertHistoryAction(updated);
      addNotification({
        title: 'Action Executed',
        message:
          updated.execution_result?.message ||
          `"${updated.action_name}" executed.`,
        type: 'success',
      });
      return updated;
    },
    [addNotification, upsertHistoryAction]
  );

  const executeNyxIntelligence = useCallback(
    async (merchantGoal) => {
      const startedAt = performance.now();
      setAgentExecution((prev) => ({
        ...prev,
        status: 'running',
        lastGoal: merchantGoal,
        error: null,
      }));
      try {
        const response = await runNyxAgents(merchantGoal);
        const durationMs = Math.round(performance.now() - startedAt);
        const report = response?.report || response;
        setAgentExecution({
          status: 'completed',
          report,
          lastGoal: merchantGoal,
          lastRunAt: new Date().toISOString(),
          durationMs,
          error: null,
        });
        addNotification({
          title: 'NYX Intelligence Complete',
          message: `Multi-agent executive briefing generated in ${(
            durationMs / 1000
          ).toFixed(1)}s.`,
          type: 'success',
        });
        return response;
      } catch (err) {
        const msg = extractErrorMessage(err, 'NYX agent execution failed.');
        setAgentExecution((prev) => ({
          ...prev,
          status: 'error',
          error: msg,
          lastRunAt: new Date().toISOString(),
        }));
        addNotification({
          title: 'NYX Intelligence Failed',
          message: msg,
          type: 'error',
        });
        throw err;
      }
    },
    [addNotification]
  );

  const recordRazorpayEvent = useCallback(
    (entry) => {
      const item = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
        ...entry,
      };
      setRazorpayLog((prev) => [item, ...prev].slice(0, 40));
      addNotification({
        title: entry.title || 'Razorpay Operation',
        message: entry.summary || 'Payment operation completed.',
        type: entry.type === 'failed' ? 'error' : 'success',
      });
    },
    [addNotification]
  );

  const clearActionHistory = useCallback(() => {
    setActionHistory([]);
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const value = useMemo(
    () => ({
      settings,
      updateSettings,
      resetSettings,
      health,
      refreshHealth,
      notifications,
      unreadCount,
      addNotification,
      markAllNotificationsRead,
      clearNotifications,
      searchQuery,
      setSearchQuery,
      agentExecution,
      executeNyxIntelligence,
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
      clearActionHistory,
      razorpayLog,
      recordRazorpayEvent,
    }),
    [
      settings,
      updateSettings,
      resetSettings,
      health,
      refreshHealth,
      notifications,
      unreadCount,
      addNotification,
      markAllNotificationsRead,
      clearNotifications,
      searchQuery,
      agentExecution,
      executeNyxIntelligence,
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
      clearActionHistory,
      razorpayLog,
      recordRazorpayEvent,
    ]
  );

  return <NyxContext.Provider value={value}>{children}</NyxContext.Provider>;
}
