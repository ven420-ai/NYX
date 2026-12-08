export default function Card({
  children,
  title,
  subtitle,
  action,
  icon: Icon,
  hover = false,
  padding = 'p-5',
  className = '',
  headerClassName = '',
  bodyClassName = '',
}) {
  const hasHeader = title || subtitle || action || Icon;

  return (
    <section
      className={`nyx-card rounded-2xl min-w-0 ${
        hover ? 'nyx-card-hover' : ''
      } ${padding} ${className}`}
    >
      {hasHeader && (
        <header
          className={`flex flex-wrap items-start justify-between gap-3 mb-4 min-w-0 ${headerClassName}`}
        >
          <div className="flex items-start gap-3 min-w-0 flex-1">
            {Icon && (
              <div className="w-9 h-9 rounded-xl bg-[#E9D8B8]/55 border border-[#E5DCCE] flex items-center justify-center text-[#94734A] shrink-0 mt-0.5">
                <Icon className="w-4.5 h-4.5" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              {title && (
                <h3 className="text-[15px] font-semibold text-[#30251E] tracking-tight leading-snug">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs text-[#807568] mt-0.5 leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0 max-w-full">{action}</div>}
        </header>
      )}
      <div className={`min-w-0 ${bodyClassName}`}>{children}</div>
    </section>
  );
}
