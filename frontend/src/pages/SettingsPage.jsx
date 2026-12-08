import { useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  CreditCard,
  Palette,
  RotateCcw,
  RotateCw,
  Save,
  Server,
  Settings,
  Shield,
  Sliders,
  User,
} from 'lucide-react';
import { useNyx } from '../context/useNyx';
import { API_TARGET_URL, RESOLVED_API_BASE_URL } from '../services/api';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { formatDateTime } from '../utils/formatters';

const THEME_OPTIONS = [
  {
    id: 'signature',
    name: 'Signature Cream & Espresso',
    description: 'Primary luxury ivory (#F5F0E8) with warm porcelain cards',
    swatches: ['#F5F0E8', '#30251E', '#C3A16A'],
  },
  {
    id: 'parchment',
    name: 'Warm Parchment',
    description: 'Deeper heritage sand (#EAE1D4) for soft ambient contrast',
    swatches: ['#EAE1D4', '#211914', '#94734A'],
  },
  {
    id: 'champagne',
    name: 'Editorial Bright Ivory',
    description: 'Crisp alabaster cards with subtle champagne warmth',
    swatches: ['#F7F3EC', '#49372B', '#E9D8B8'],
  },
];

const DEFAULT_DRAFT = {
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

function PreferenceToggle({ id, title, description, checked, onChange }) {
  return (
    <label
      htmlFor={id}
      className="flex items-center justify-between gap-4 p-3 rounded-xl bg-[#F5F0E8]/60 border border-[#E5DCCE]/80 hover:border-[#C3A16A]/60 transition-colors cursor-pointer"
    >
      <div className="min-w-0">
        <p className="text-xs font-semibold text-[#30251E]">{title}</p>
        <p className="text-[11px] text-[#807568] mt-0.5 leading-relaxed">
          {description}
        </p>
      </div>
      <span className="relative inline-flex items-center shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={Boolean(checked)}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <span className="w-10 h-5.5 rounded-full bg-[#DDD1BF] border border-[#C9B9A2] transition-colors peer-checked:bg-[#211914] peer-checked:border-[#211914] peer-focus-visible:ring-2 peer-focus-visible:ring-[#C3A16A]" />
        <span className="absolute left-0.5 w-4.5 h-4.5 rounded-full bg-[#FFFDF9] shadow-xs transition-transform peer-checked:translate-x-[18px] peer-checked:bg-[#C3A16A]" />
      </span>
    </label>
  );
}

const INPUT_CLASS =
  'w-full h-10 px-3.5 rounded-xl bg-[#F5F0E8] border border-[#E5DCCE] text-sm text-[#211914] placeholder-[#807568] focus:outline-none focus:border-[#C3A16A] focus:bg-[#FFFDF9] transition-colors';

export default function SettingsPage() {
  const {
    settings,
    updateSettings,
    resetSettings,
    health,
    refreshHealth,
    addNotification,
  } = useNyx();

  const [draft, setDraft] = useState(settings);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(draft);
    setSavedFeedback(true);
    addNotification({
      title: 'Settings Updated',
      message: 'Merchant profile and interface preferences saved locally.',
      type: 'success',
    });
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  const handleReset = () => {
    resetSettings();
    setDraft(DEFAULT_DRAFT);
    addNotification({
      title: 'Defaults Restored',
      message: 'Workspace profile and display preferences reset to defaults.',
      type: 'info',
    });
  };

  const handleThemeSelect = (themeId) => {
    setDraft((prev) => ({ ...prev, theme: themeId }));
    updateSettings({ theme: themeId });
  };

  return (
    <div className="space-y-6 min-w-0">
      <PageHeader
        title="Merchant & Platform Settings"
        description="Configure merchant identity, currency display, visual theme, and inspect backend service health."
        icon={Settings}
        actions={
          <>
            {savedFeedback && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#547B60]">
                <CheckCircle2 className="w-4 h-4" /> Saved
              </span>
            )}
            <Button variant="secondary" size="sm" icon={RotateCcw} onClick={handleReset}>
              Reset Defaults
            </Button>
            <Button
              type="submit"
              form="nyx-settings-form"
              variant="primary"
              size="sm"
              icon={Save}
            >
              Save Preferences
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Merchant Profile, Business Info & Theme Form */}
        <form
          id="nyx-settings-form"
          onSubmit={handleSave}
          className="lg:col-span-7 space-y-5 min-w-0"
        >
          <Card
            title="Merchant Profile"
            subtitle="Workspace display identity for executive reports and navigation"
            icon={User}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="min-w-0">
                <label
                  htmlFor="nyx-owner-name"
                  className="block text-xs font-semibold text-[#49372B] mb-1.5"
                >
                  Account Holder Name
                </label>
                <input
                  id="nyx-owner-name"
                  type="text"
                  value={draft.ownerName}
                  onChange={(e) => setDraft({ ...draft, ownerName: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="nyx-owner-role"
                  className="block text-xs font-semibold text-[#49372B] mb-1.5"
                >
                  Role / Title
                </label>
                <input
                  id="nyx-owner-role"
                  type="text"
                  value={draft.ownerRole}
                  onChange={(e) => setDraft({ ...draft, ownerRole: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="sm:col-span-2 min-w-0">
                <label
                  htmlFor="nyx-owner-email"
                  className="block text-xs font-semibold text-[#49372B] mb-1.5"
                >
                  Notification Email
                </label>
                <input
                  id="nyx-owner-email"
                  type="email"
                  value={draft.ownerEmail}
                  onChange={(e) => setDraft({ ...draft, ownerEmail: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </Card>

          <Card
            title="Business Information & Preferences"
            subtitle="Entity metadata and financial formatting options"
            icon={Building2}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="min-w-0">
                <label
                  htmlFor="nyx-merchant-name"
                  className="block text-xs font-semibold text-[#49372B] mb-1.5"
                >
                  Merchant Legal / Brand Name
                </label>
                <input
                  id="nyx-merchant-name"
                  type="text"
                  value={draft.merchantName}
                  onChange={(e) => setDraft({ ...draft, merchantName: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="nyx-business-category"
                  className="block text-xs font-semibold text-[#49372B] mb-1.5"
                >
                  Business Category
                </label>
                <input
                  id="nyx-business-category"
                  type="text"
                  value={draft.businessCategory}
                  onChange={(e) =>
                    setDraft({ ...draft, businessCategory: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="nyx-settlement-account"
                  className="block text-xs font-semibold text-[#49372B] mb-1.5"
                >
                  Settlement Account (Masked)
                </label>
                <input
                  id="nyx-settlement-account"
                  type="text"
                  value={draft.settlementAccount}
                  onChange={(e) =>
                    setDraft({ ...draft, settlementAccount: e.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="nyx-display-currency"
                  className="block text-xs font-semibold text-[#49372B] mb-1.5"
                >
                  Display Currency
                </label>
                <select
                  id="nyx-display-currency"
                  value={draft.currency}
                  onChange={(e) => setDraft({ ...draft, currency: e.target.value })}
                  className={INPUT_CLASS}
                >
                  <option value="INR">INR (₹) — Indian Rupee</option>
                  <option value="USD">USD ($) — Display Format</option>
                </select>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#E5DCCE] space-y-2.5">
              <PreferenceToggle
                id="nyx-pref-compact"
                title="Compact KPI Notation"
                description="Display large figures in compact format (e.g. ₹2.4Cr / ₹18.5L) on dashboard overview cards."
                checked={draft.compactNumbers}
                onChange={(val) => setDraft({ ...draft, compactNumbers: val })}
              />

              <PreferenceToggle
                id="nyx-pref-confirm"
                title="Require Execution Confirmation Dialog"
                description="Prompt an explicit confirmation modal before dispatching approved actions."
                checked={draft.confirmBeforeExecution}
                onChange={(val) => setDraft({ ...draft, confirmBeforeExecution: val })}
              />

              <PreferenceToggle
                id="nyx-pref-health"
                title="Background Health Monitoring"
                description="Periodically verify FastAPI availability every 60 seconds."
                checked={draft.autoHealthCheck}
                onChange={(val) => setDraft({ ...draft, autoHealthCheck: val })}
              />
            </div>

            <div className="mt-5 flex justify-end">
              <Button type="submit" variant="primary" icon={Save}>
                Save Preferences
              </Button>
            </div>
          </Card>

          <Card
            title="Theme Settings"
            subtitle="Choose a curated luxury NYX surface palette"
            icon={Palette}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {THEME_OPTIONS.map((theme) => {
                const active = draft.theme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => handleThemeSelect(theme.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      active
                        ? 'border-[#30251E] bg-[#E9D8B8]/40 shadow-xs'
                        : 'border-[#E5DCCE] bg-[#F5F0E8]/60 hover:border-[#C3A16A]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 mb-2.5">
                        {theme.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-4 h-4 rounded-full border border-[#30251E]/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <p className="text-xs font-semibold text-[#211914]">
                        {theme.name}
                      </p>
                    </div>
                    <p className="text-[11px] text-[#807568] mt-1 leading-snug">
                      {theme.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>
        </form>

        {/* Right Column: API Connection & Razorpay Integration Status */}
        <div className="lg:col-span-5 space-y-5 min-w-0">
          <Card
            title="API Connection Status"
            subtitle="Live FastAPI core connectivity diagnostics"
            icon={Server}
            action={
              <Button
                variant="secondary"
                size="xs"
                icon={RotateCw}
                loading={health.checking}
                onClick={refreshHealth}
              >
                Ping
              </Button>
            }
          >
            <div className="p-4 rounded-xl bg-[#211914] text-[#FFFDF9] border border-[#30251E]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#E9D8B8]">
                  NYX Core Backend
                </span>
                <StatusBadge
                  status={health.checking ? 'running' : health.online ? 'online' : 'offline'}
                  label={
                    health.checking
                      ? 'Checking'
                      : health.online
                      ? 'Connected'
                      : 'Disconnected'
                  }
                />
              </div>
              <p className="text-[11px] text-[#B7A58D] mt-2">
                {health.online
                  ? health.data?.message || 'AI Merchant Operating System is running!'
                  : health.error || 'Unable to connect to FastAPI backend.'}
              </p>
              <div className="mt-3 pt-3 border-t border-[#49372B] grid grid-cols-2 gap-3 text-[11px] tabular-nums">
                <div className="min-w-0">
                  <span className="block text-[#807568]">Target Origin</span>
                  <span className="font-mono text-[#E9D8B8] break-all">
                    {API_TARGET_URL}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="block text-[#807568]">Latency / Transport</span>
                  <span className="font-mono text-[#E9D8B8] break-all">
                    {health.latencyMs != null ? `${health.latencyMs}ms` : '—'} •{' '}
                    {RESOLVED_API_BASE_URL}
                  </span>
                </div>
              </div>
              {health.lastChecked && (
                <p className="text-[10px] text-[#807568] mt-2">
                  Last probed: {formatDateTime(health.lastChecked)}
                </p>
              )}
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#807568]">
                Registered Service Modules
              </p>
              {[
                { name: 'Revenue Analytics', path: '/analytics/*' },
                { name: 'AI Agent Orchestrator', path: '/agents/run' },
                { name: 'ML Recovery & Intelligence', path: '/ml/*' },
                { name: 'Merchant Action Governance', path: '/ml/actions/*' },
                { name: 'Razorpay Payment Gateway', path: '/ml/razorpay/*' },
              ].map((mod) => (
                <div
                  key={mod.name}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F5F0E8]/70 border border-[#E5DCCE]"
                >
                  <span className="font-medium text-[#30251E] flex items-center gap-2 min-w-0 truncate">
                    <Activity className="w-3.5 h-3.5 text-[#94734A] shrink-0" />
                    <span className="truncate">{mod.name}</span>
                  </span>
                  <code className="font-mono text-[11px] text-[#807568] shrink-0">
                    {mod.path}
                  </code>
                </div>
              ))}
            </div>
          </Card>

          <Card
            title="Razorpay Integration Status"
            subtitle="Gateway configuration and credential isolation posture"
            icon={CreditCard}
          >
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F5F0E8]/75 border border-[#E5DCCE] flex items-center justify-between gap-2">
                <span className="font-medium text-[#30251E]">Gateway Adapter</span>
                <StatusBadge
                  status={health.online ? 'ready' : 'idle'}
                  label={health.online ? 'Backend Ready' : 'Standby'}
                />
              </div>

              <div className="p-3.5 rounded-xl bg-[#F5F0E8]/75 border border-[#E5DCCE] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#807568]">RAZORPAY_KEY_ID</span>
                  <span className="font-mono text-[11px] text-[#30251E]">
                    Server Env (Masked in UI)
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#807568]">RAZORPAY_KEY_SECRET</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#547B60]">
                    <Shield className="w-3.5 h-3.5" /> Protected Server-Side
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#807568]">Settlement Currency</span>
                  <span className="font-semibold text-[#30251E]">INR</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#E9D8B8]/35 border border-[#C3A16A]/35 flex items-start gap-2.5">
                <Sliders className="w-4 h-4 text-[#94734A] shrink-0 mt-0.5" />
                <p className="text-[11px] text-[#49372B] leading-relaxed">
                  Private API keys and secrets are never read, transmitted to, or
                  displayed by the NYX frontend client.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
