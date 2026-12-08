import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  Bot,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Info,
  Menu,
  Search,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { useNyx } from '../../context/useNyx';
import { formatDateTime } from '../../utils/formatters';

const ROUTE_META = {
  '/': {
    title: 'Dashboard',
    section: 'Executive Overview',
  },
  '/agents': {
    title: 'AI Agents',
    section: 'LangGraph Orchestration',
  },
  '/intelligence': {
    title: 'Intelligence Center',
    section: 'ML Recovery & Retention',
  },
  '/analytics': {
    title: 'Revenue Analytics',
    section: 'Financial Telemetry',
  },
  '/payments': {
    title: 'Payments',
    section: 'Settlement & Razorpay',
  },
  '/actions': {
    title: 'Action Center',
    section: 'Merchant Governance',
  },
  '/settings': {
    title: 'Settings',
    section: 'Workspace & Connectivity',
  },
};

const QUICK_COMMANDS = [
  { label: 'Executive Dashboard', hint: 'Overview metrics & charts', path: '/' },
  { label: 'Run NYX AI Agents', hint: 'POST /agents/run orchestrator', path: '/agents' },
  { label: 'Recovery Probability Predictor', hint: 'ML recovery simulator', path: '/intelligence' },
  { label: 'Revenue & Daily Trends', hint: 'Financial analytics & filters', path: '/analytics' },
  { label: 'Create Razorpay Order / Link', hint: 'Payment gateway desk', path: '/payments' },
  { label: 'Pending Merchant Actions', hint: 'Approve or execute actions', path: '/actions' },
  { label: 'API Connection & Preferences', hint: 'System settings', path: '/settings' },
];

export default function Topbar({ onOpenMobile }) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    settings,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    clearNotifications,
    searchQuery,
    setSearchQuery,
    health,
  } = useNyx();

  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const currentMeta = ROUTE_META[location.pathname] || ROUTE_META['/'];

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredCommands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return QUICK_COMMANDS;
    return QUICK_COMMANDS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const initials = useMemo(() => {
    const parts = String(settings.ownerName || 'NYX')
      .trim()
      .split(/\s+/);
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');
  }, [settings.ownerName]);

  const notifIcon = (type) => {
    if (type === 'success') return <CheckCircle2 className="w-4 h-4 text-[#547B60] shrink-0" />;
    if (type === 'error' || type === 'warning')
      return <AlertCircle className="w-4 h-4 text-[#A85E52] shrink-0" />;
    return <Info className="w-4 h-4 text-[#94734A] shrink-0" />;
  };

  return (
    <header className="relative shrink-0 z-20 h-[60px] bg-[#211914] text-[#FFFDF9] border-b border-[#30251E] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
      {/* Left: Mobile/Tablet Drawer Toggle + Current Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="lg:hidden w-9 h-9 rounded-lg border border-[#49372B] bg-[#30251E] flex items-center justify-center text-[#E9D8B8] hover:bg-[#49372B] transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-4.5 h-4.5" />
        </button>

        <div className="flex items-center gap-3 min-w-0">
          <h1 className="text-[16px] sm:text-[17px] font-semibold text-[#FFFDF9] tracking-tight truncate leading-none">
            {currentMeta.title}
          </h1>
          <span className="hidden xl:inline-flex items-center gap-2 text-xs text-[#B7A58D] truncate">
            <span className="w-1 h-1 rounded-full bg-[#C3A16A]" />
            <span>{currentMeta.section}</span>
          </span>
        </div>
      </div>

      {/* Right: Search + Notifications + Profile Dropdown */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Mobile Search Toggle */}
        <button
          type="button"
          onClick={() => {
            setMobileSearchOpen((prev) => !prev);
            setNotifOpen(false);
            setProfileOpen(false);
          }}
          aria-label="Toggle workspace search"
          className="md:hidden w-9 h-9 rounded-lg border border-[#49372B] bg-[#30251E] hover:bg-[#49372B] flex items-center justify-center text-[#E9D8B8] transition-colors cursor-pointer"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Desktop & Tablet Search */}
        <div ref={searchRef} className="relative hidden md:block w-56 lg:w-72">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-[#B7A58D] absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search IDs, routes, tools…"
              aria-label="Search NYX workspace"
              className="w-full h-9 pl-8.5 pr-8 rounded-lg bg-[#30251E] border border-[#49372B] text-xs text-[#FFFDF9] placeholder-[#B7A58D]/85 focus:outline-none focus:border-[#C3A16A] focus:bg-[#382B23] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 text-[#B7A58D] hover:text-[#FFFDF9] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {searchFocused && (
            <div className="absolute right-0 mt-2 w-80 bg-[#FFFDF9] text-[#30251E] border border-[#E5DCCE] rounded-2xl shadow-[0_18px_40px_-12px_rgba(33,25,20,0.28)] overflow-hidden z-40">
              <div className="px-3.5 py-2 border-b border-[#E5DCCE] bg-[#F5F0E8]/70 flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#807568]">
                  Quick Navigation
                </span>
                {searchQuery && (
                  <span className="text-[10px] text-[#94734A] truncate max-w-[160px]">
                    Filter: “{searchQuery}”
                  </span>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-[#E5DCCE]/50">
                {filteredCommands.length === 0 ? (
                  <div className="px-4 py-5 text-center text-xs text-[#807568]">
                    No quick routes match “{searchQuery}”. Active table filters remain applied.
                  </div>
                ) : (
                  filteredCommands.map((cmd) => (
                    <button
                      key={cmd.path}
                      type="button"
                      onClick={() => {
                        navigate(cmd.path);
                        setSearchFocused(false);
                      }}
                      className="w-full px-3.5 py-2.5 text-left hover:bg-[#F5F0E8] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span>
                        <span className="block text-xs font-medium text-[#30251E]">
                          {cmd.label}
                        </span>
                        <span className="block text-[11px] text-[#807568]">
                          {cmd.hint}
                        </span>
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#B7A58D]" />
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="View notifications"
            className="relative w-9 h-9 rounded-lg border border-[#49372B] bg-[#30251E] hover:bg-[#49372B] flex items-center justify-center text-[#E9D8B8] transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#C3A16A] text-[#211914] text-[10px] font-bold flex items-center justify-center tabular-nums border border-[#211914]">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#FFFDF9] text-[#30251E] border border-[#E5DCCE] rounded-2xl shadow-[0_18px_40px_-12px_rgba(33,25,20,0.28)] overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-[#E5DCCE] bg-[#F5F0E8]/70 flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold text-[#30251E]">
                    Activity & Alerts
                  </h3>
                  <p className="text-[11px] text-[#807568]">
                    {notifications.length} session event{notifications.length === 1 ? '' : 's'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-medium text-[#94734A] hover:text-[#30251E] cursor-pointer"
                    >
                      Mark read
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={clearNotifications}
                      className="text-[11px] font-medium text-[#807568] hover:text-[#A85E52] cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#E5DCCE]/60">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <Sparkles className="w-5 h-5 text-[#B7A58D] mx-auto mb-2" />
                    <p className="text-xs font-medium text-[#30251E]">
                      All caught up
                    </p>
                    <p className="text-[11px] text-[#807568] mt-0.5">
                      Agent runs, action approvals, and payment events appear here.
                    </p>
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`px-4 py-3 flex items-start gap-3 ${
                        item.read ? 'bg-[#FFFDF9]' : 'bg-[#E9D8B8]/25'
                      }`}
                    >
                      <div className="mt-0.5">{notifIcon(item.type)}</div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#30251E]">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#807568] mt-0.5 leading-relaxed">
                          {item.message}
                        </p>
                        <p className="text-[10px] text-[#B7A58D] mt-1">
                          {formatDateTime(item.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Merchant Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 pl-1.5 pr-2 sm:pr-2.5 h-9 rounded-lg border border-[#49372B] bg-[#30251E] hover:bg-[#49372B] transition-colors cursor-pointer"
          >
            <div className="w-6.5 h-6.5 rounded-md bg-[#C3A16A] text-[#211914] text-[11px] font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <p className="text-xs font-semibold text-[#FFFDF9] max-w-[125px] truncate">
                {settings.merchantName}
              </p>
              <p className="text-[10px] text-[#B7A58D] max-w-[125px] truncate">
                {settings.ownerName}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#B7A58D] hidden sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-[#FFFDF9] text-[#30251E] border border-[#E5DCCE] rounded-2xl shadow-[0_18px_40px_-12px_rgba(33,25,20,0.28)] overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-[#E5DCCE] bg-[#F5F0E8]/70">
                <p className="text-xs font-semibold text-[#211914] truncate">
                  {settings.merchantName}
                </p>
                <p className="text-[11px] text-[#807568] truncate">
                  {settings.ownerEmail}
                </p>
                <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#FFFDF9] border border-[#E5DCCE] text-[#49372B]">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      health.online ? 'bg-[#547B60]' : 'bg-[#A85E52]'
                    }`}
                  />
                  {health.online ? 'FastAPI Connected' : 'API Disconnected'}
                </div>
              </div>

              <div className="p-1.5 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/agents');
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#30251E] hover:bg-[#F5F0E8] transition-colors cursor-pointer"
                >
                  <Bot className="w-4 h-4 text-[#94734A]" />
                  AI Agent Center
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/actions');
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#30251E] hover:bg-[#F5F0E8] transition-colors cursor-pointer"
                >
                  <CheckSquare className="w-4 h-4 text-[#94734A]" />
                  Merchant Action Center
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/settings');
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#30251E] hover:bg-[#F5F0E8] transition-colors cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-[#94734A]" />
                  Platform Settings
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Search Bar Overlay */}
      {mobileSearchOpen && (
        <div className="md:hidden absolute inset-x-0 top-[60px] bg-[#211914] border-b border-[#30251E] px-4 py-2.5 z-30 shadow-lg">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-[#B7A58D] absolute left-3 pointer-events-none" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter transactions, customers, actions…"
              aria-label="Search NYX workspace"
              className="w-full h-9 pl-8.5 pr-8 rounded-lg bg-[#30251E] border border-[#49372B] text-xs text-[#FFFDF9] placeholder-[#B7A58D] focus:outline-none focus:border-[#C3A16A]"
            />
            <button
              type="button"
              onClick={() => {
                if (searchQuery) setSearchQuery('');
                else setMobileSearchOpen(false);
              }}
              aria-label="Close mobile search"
              className="absolute right-2.5 text-[#B7A58D] hover:text-[#FFFDF9] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
