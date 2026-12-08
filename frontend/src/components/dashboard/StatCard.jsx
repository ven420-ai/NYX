import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';

export default function StatCard({
  title,
  value,
  subtitle,
  comparison,
  trend = 'neutral',
  icon: Icon,
  accent = 'default',
  className = '',
}) {
  const trendConfig = {
    up: {
      icon: ArrowUpRight,
      badge: 'bg-[#547B60]/12 text-[#547B60] border-[#547B60]/25',
    },
    down: {
      icon: ArrowDownRight,
      badge: 'bg-[#A85E52]/12 text-[#A85E52] border-[#A85E52]/25',
    },
    warning: {
      icon: Minus,
      badge: 'bg-[#B58B4A]/15 text-[#8C6830] border-[#B58B4A]/30',
    },
    neutral: {
      icon: Minus,
      badge: 'bg-[#EAE1D4] text-[#807568] border-[#E5DCCE]',
    },
  };

  const activeTrend = trendConfig[trend] || trendConfig.neutral;
  const TrendIcon = activeTrend.icon;

  const iconWrapperStyles = {
    gold: 'bg-[#C3A16A]/20 text-[#94734A] border-[#C3A16A]/35',
    success: 'bg-[#547B60]/12 text-[#547B60] border-[#547B60]/25',
    error: 'bg-[#A85E52]/12 text-[#A85E52] border-[#A85E52]/25',
    dark: 'bg-[#211914] text-[#E9D8B8] border-[#30251E]',
    default: 'bg-[#E9D8B8]/55 text-[#94734A] border-[#E5DCCE]',
  };

  return (
    <div
      className={`nyx-card nyx-card-hover rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-w-0 ${className}`}
    >
      <div className="flex items-start justify-between gap-3 min-w-0">
        <div className="min-w-0 flex-1">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.11em] text-[#807568] truncate">
            {title}
          </span>
          <div className="text-xl sm:text-2xl font-semibold text-[#211914] tracking-tight tabular-nums leading-tight mt-2 truncate">
            {value}
          </div>
        </div>
        {Icon && (
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
              iconWrapperStyles[accent] || iconWrapperStyles.default
            }`}
          >
            <Icon className="w-4.5 h-4.5" />
          </div>
        )}
      </div>

      {(comparison || subtitle) && (
        <div className="mt-3.5 pt-3 border-t border-[#E5DCCE]/75 flex flex-wrap items-center justify-between gap-2 min-w-0">
          {comparison ? (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border tabular-nums shrink-0 ${activeTrend.badge}`}
            >
              <TrendIcon className="w-3 h-3" />
              {comparison}
            </span>
          ) : (
            <span />
          )}
          {subtitle && (
            <span className="text-[11px] text-[#807568] truncate">{subtitle}</span>
          )}
        </div>
      )}
    </div>
  );
}
