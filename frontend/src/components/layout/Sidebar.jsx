import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bot,
  CheckSquare,
  CreditCard,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { useNyx } from '../../context/useNyx';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/agents', label: 'AI Agents', icon: Bot },
  { to: '/intelligence', label: 'Intelligence Center', icon: Sparkles },
  { to: '/analytics', label: 'Revenue Analytics', icon: BarChart3 },
  { to: '/payments', label: 'Payments', icon: CreditCard },
  { to: '/actions', label: 'Action Center', icon: CheckSquare, showBadge: true },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function NyxMonogram() {
  return (
    <div className="w-8 h-8 rounded-lg bg-[#211914] border border-[#C3A16A]/55 flex items-center justify-center shrink-0 shadow-xs">
      <svg
        viewBox="0 0 32 32"
        className="w-4.5 h-4.5"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M7 24V8h3.4l11.2 12.6V8H25v16h-3.4L10.4 11.4V24H7z"
          fill="#E9D8B8"
        />
        <circle cx="24" cy="8" r="2" fill="#C3A16A" />
      </svg>
    </div>
  );
}

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onOpenMobile,
  onCloseMobile,
}) {
  const navigate = useNavigate();
  const { health, pendingActions, refreshHealth, settings } = useNyx();

  const initials = String(settings.merchantName || settings.ownerName || 'NYX')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const renderSidebarBody = ({ compact = false, isDrawer = false, isTabletRail = false }) => (
    <div className="flex flex-col h-full w-full bg-[#FFFDF9] text-[#30251E] select-none">
      {/* Top Brand Header (Matches 60px Espresso Topbar Height) */}
      <div
        className={`flex items-center ${
          compact ? 'justify-center px-2.5' : 'justify-between px-4'
        } h-[60px] border-b border-[#E5DCCE] shrink-0`}
      >
        <button
          type="button"
          onClick={() => {
            navigate('/');
            if (isDrawer) onCloseMobile?.();
          }}
          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
        >
          <NyxMonogram />
          {!compact && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-serif text-[21px] font-semibold tracking-[0.14em] text-[#211914] leading-none">
                  NYX
                </span>
                <span className="px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-widest rounded bg-[#E9D8B8]/70 text-[#49372B] border border-[#C3A16A]/40">
                  OS
                </span>
              </div>
              <p className="text-[10px] tracking-[0.1em] uppercase text-[#807568] mt-0.5 truncate">
                Merchant Suite
              </p>
            </div>
          )}
        </button>

        {isDrawer ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#807568] hover:text-[#211914] hover:bg-[#F5F0E8] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          !compact && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[#807568] hover:text-[#211914] hover:bg-[#F5F0E8] transition-colors cursor-pointer shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )
        )}
      </div>

      {/* Navigation Links */}
      <nav
        className="flex-1 min-h-0 overflow-y-auto px-2.5 py-4 space-y-1"
        aria-label="Primary Navigation"
      >
        {!compact && (
          <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#807568]">
            Navigation
          </p>
        )}

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const pendingCount = item.showBadge ? pendingActions.length : 0;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => isDrawer && onCloseMobile?.()}
              title={compact ? item.label : undefined}
              className={({ isActive }) =>
                `group relative flex items-center ${
                  compact ? 'justify-center px-2' : 'justify-between px-3'
                } py-2.5 rounded-xl text-[13px] transition-all duration-150 border ${
                  isActive
                    ? 'bg-[#E9D8B8]/55 text-[#211914] font-semibold border-[#C3A16A]/45 shadow-[0_1px_2px_rgba(33,25,20,0.04)]'
                    : 'text-[#49372B] font-medium border-transparent hover:bg-[#F5F0E8] hover:text-[#211914]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#C3A16A]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-[17px] h-[17px] shrink-0 transition-colors ${
                        isActive
                          ? 'text-[#94734A]'
                          : 'text-[#807568] group-hover:text-[#94734A]'
                      }`}
                    />
                    {!compact && <span className="truncate">{item.label}</span>}
                  </span>

                  {!compact && pendingCount > 0 && (
                    <span className="ml-2 px-1.5 py-0.5 min-w-[20px] text-center text-[10px] font-semibold rounded-full bg-[#211914] text-[#E9D8B8] tabular-nums">
                      {pendingCount}
                    </span>
                  )}

                  {compact && pendingCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C3A16A]" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Footer: Expand Control + API Status + Merchant Profile */}
      <div className="p-2.5 border-t border-[#E5DCCE] space-y-2 shrink-0 bg-[#FFFDF9]">
        {compact && !isDrawer && (
          <button
            type="button"
            onClick={isTabletRail ? onOpenMobile : onToggleCollapse}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="w-full h-8 rounded-xl flex items-center justify-center text-[#807568] hover:text-[#211914] hover:bg-[#F5F0E8] transition-colors cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}

        {/* API Connectivity Pill */}
        <button
          type="button"
          onClick={refreshHealth}
          title="Check NYX API connectivity"
          className={`w-full flex items-center ${
            compact ? 'justify-center p-2' : 'justify-between px-3 py-2'
          } rounded-xl bg-[#F5F0E8]/85 hover:bg-[#EAE1D4]/75 border border-[#E5DCCE] transition-colors cursor-pointer text-left`}
        >
          <span className="flex items-center gap-2 min-w-0">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                health.checking
                  ? 'bg-[#C3A16A] animate-pulse'
                  : health.online
                  ? 'bg-[#547B60]'
                  : 'bg-[#A85E52]'
              }`}
            />
            {!compact && (
              <span className="min-w-0">
                <span className="block text-[11px] font-semibold text-[#30251E] truncate">
                  {health.checking
                    ? 'Checking API…'
                    : health.online
                    ? 'NYX Core Online'
                    : 'Backend Offline'}
                </span>
                <span className="block text-[10px] text-[#807568] tabular-nums truncate">
                  {health.online && health.latencyMs != null
                    ? `FastAPI • ${health.latencyMs}ms`
                    : 'Click to reconnect'}
                </span>
              </span>
            )}
          </span>
          {!compact && <Activity className="w-3.5 h-3.5 text-[#94734A] shrink-0" />}
        </button>

        {/* Merchant Profile Footer */}
        <button
          type="button"
          onClick={() => {
            navigate('/settings');
            if (isDrawer) onCloseMobile?.();
          }}
          title={compact ? `${settings.merchantName} — ${settings.ownerName}` : 'Merchant settings'}
          className={`w-full flex items-center ${
            compact ? 'justify-center p-1.5' : 'gap-2.5 px-2.5 py-2'
          } rounded-xl bg-[#F5F0E8]/60 hover:bg-[#E9D8B8]/40 border border-[#E5DCCE] transition-colors cursor-pointer text-left`}
        >
          <div className="w-8 h-8 rounded-lg bg-[#211914] text-[#E9D8B8] border border-[#C3A16A]/45 text-[11px] font-semibold flex items-center justify-center shrink-0">
            {initials}
          </div>
          {!compact && (
            <div className="min-w-0 flex-1 leading-tight">
              <p className="text-xs font-semibold text-[#211914] truncate">
                {settings.merchantName}
              </p>
              <p className="text-[10px] text-[#807568] truncate mt-0.5">
                {settings.ownerName}
              </p>
            </div>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar (236px or 72px collapsed) */}
      <aside
        className={`hidden lg:flex shrink-0 h-full border-r border-[#E5DCCE] transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[236px]'
        }`}
      >
        {renderSidebarBody({ compact: collapsed })}
      </aside>

      {/* Tablet Collapsible Rail (72px compact rail; topbar menu or expand opens full drawer) */}
      <aside className="hidden md:flex lg:hidden shrink-0 h-full w-[72px] border-r border-[#E5DCCE]">
        {renderSidebarBody({ compact: true, isTabletRail: true })}
      </aside>

      {/* Mobile & Tablet Expanded Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#211914]/55 backdrop-blur-[1px] transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[240px] max-w-[82vw] h-full shadow-2xl border-r border-[#E5DCCE] z-10">
            {renderSidebarBody({ compact: false, isDrawer: true })}
          </aside>
        </div>
      )}
    </>
  );
}
