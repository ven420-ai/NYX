const STATUS_STYLES = {
  success: {
    bg: 'bg-[#547B60]/12',
    text: 'text-[#547B60]',
    border: 'border-[#547B60]/25',
    dot: 'bg-[#547B60]',
  },
  verified: {
    bg: 'bg-[#547B60]/12',
    text: 'text-[#547B60]',
    border: 'border-[#547B60]/25',
    dot: 'bg-[#547B60]',
  },
  completed: {
    bg: 'bg-[#547B60]/12',
    text: 'text-[#547B60]',
    border: 'border-[#547B60]/25',
    dot: 'bg-[#547B60]',
  },
  executed: {
    bg: 'bg-[#547B60]/12',
    text: 'text-[#547B60]',
    border: 'border-[#547B60]/25',
    dot: 'bg-[#547B60]',
  },
  healthy: {
    bg: 'bg-[#547B60]/12',
    text: 'text-[#547B60]',
    border: 'border-[#547B60]/25',
    dot: 'bg-[#547B60]',
  },
  online: {
    bg: 'bg-[#547B60]/12',
    text: 'text-[#547B60]',
    border: 'border-[#547B60]/25',
    dot: 'bg-[#547B60]',
  },
  ready: {
    bg: 'bg-[#547B60]/12',
    text: 'text-[#547B60]',
    border: 'border-[#547B60]/25',
    dot: 'bg-[#547B60]',
  },
  approved: {
    bg: 'bg-[#C3A16A]/18',
    text: 'text-[#7B5D30]',
    border: 'border-[#C3A16A]/40',
    dot: 'bg-[#94734A]',
  },
  created: {
    bg: 'bg-[#C3A16A]/18',
    text: 'text-[#7B5D30]',
    border: 'border-[#C3A16A]/40',
    dot: 'bg-[#94734A]',
  },
  medium: {
    bg: 'bg-[#B58B4A]/15',
    text: 'text-[#8C6830]',
    border: 'border-[#B58B4A]/30',
    dot: 'bg-[#B58B4A]',
  },
  pending: {
    bg: 'bg-[#B58B4A]/15',
    text: 'text-[#8C6830]',
    border: 'border-[#B58B4A]/30',
    dot: 'bg-[#B58B4A]',
  },
  abandoned: {
    bg: 'bg-[#B58B4A]/15',
    text: 'text-[#8C6830]',
    border: 'border-[#B58B4A]/30',
    dot: 'bg-[#B58B4A]',
  },
  running: {
    bg: 'bg-[#E9D8B8]/70',
    text: 'text-[#49372B]',
    border: 'border-[#C3A16A]/45',
    dot: 'bg-[#C3A16A] animate-pulse',
  },
  failed: {
    bg: 'bg-[#A85E52]/12',
    text: 'text-[#A85E52]',
    border: 'border-[#A85E52]/25',
    dot: 'bg-[#A85E52]',
  },
  rejected: {
    bg: 'bg-[#A85E52]/12',
    text: 'text-[#A85E52]',
    border: 'border-[#A85E52]/25',
    dot: 'bg-[#A85E52]',
  },
  error: {
    bg: 'bg-[#A85E52]/12',
    text: 'text-[#A85E52]',
    border: 'border-[#A85E52]/25',
    dot: 'bg-[#A85E52]',
  },
  offline: {
    bg: 'bg-[#A85E52]/12',
    text: 'text-[#A85E52]',
    border: 'border-[#A85E52]/25',
    dot: 'bg-[#A85E52]',
  },
  high: {
    bg: 'bg-[#30251E]',
    text: 'text-[#E9D8B8]',
    border: 'border-[#30251E]',
    dot: 'bg-[#C3A16A]',
  },
  low: {
    bg: 'bg-[#EAE1D4]',
    text: 'text-[#807568]',
    border: 'border-[#E5DCCE]',
    dot: 'bg-[#B7A58D]',
  },
  idle: {
    bg: 'bg-[#EAE1D4]/75',
    text: 'text-[#807568]',
    border: 'border-[#E5DCCE]',
    dot: 'bg-[#B7A58D]',
  },
};

export default function StatusBadge({
  status = 'idle',
  label,
  showDot = true,
  className = '',
}) {
  const key = String(status).toLowerCase();
  const style = STATUS_STYLES[key] || STATUS_STYLES.idle;
  const textLabel = label || String(status).replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide capitalize border ${style.bg} ${style.text} ${style.border} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />}
      {textLabel}
    </span>
  );
}
