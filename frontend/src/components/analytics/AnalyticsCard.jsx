export default function AnalyticsCard({
  label,
  value,
  sublabel,
  badge,
  icon: Icon,
  className = '',
}) {
  return (
    <div className={`nyx-card nyx-card-hover rounded-2xl p-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#807568]">
            {label}
          </p>
          <p className="text-2xl font-semibold text-[#211914] mt-2 tabular-nums tracking-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div className="w-10 h-10 rounded-xl bg-[#E9D8B8]/55 border border-[#E5DCCE] flex items-center justify-center text-[#94734A] shrink-0">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(sublabel || badge) && (
        <div className="mt-3.5 pt-3 border-t border-[#E5DCCE]/70 flex items-center justify-between gap-2">
          <span className="text-[11px] text-[#807568]">{sublabel}</span>
          {badge && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#E9D8B8]/65 text-[#49372B] tabular-nums">
              {badge}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
