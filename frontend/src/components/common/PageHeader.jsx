export default function PageHeader({
  title,
  description,
  icon: Icon,
  actions,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 pb-1 min-w-0 ${className}`}
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        {Icon && (
          <div className="w-10 h-10 rounded-xl bg-[#211914] text-[#E9D8B8] border border-[#C3A16A]/35 flex items-center justify-center shrink-0 shadow-xs">
            <Icon className="w-4.5 h-4.5" />
          </div>
        )}
        <div className="min-w-0">
          {title && (
            <h2 className="text-[15px] sm:text-base font-semibold text-[#211914] tracking-tight leading-snug">
              {title}
            </h2>
          )}
          {description && (
            <p className="text-xs text-[#807568] mt-0.5 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}
