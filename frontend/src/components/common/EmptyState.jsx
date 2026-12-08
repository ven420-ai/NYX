import { Inbox } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No data available',
  description = 'There are no records matching this view yet.',
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-10 px-6 rounded-2xl border border-dashed border-[#DFD3C2] bg-[#F5F0E8]/45 ${className}`}
    >
      <div className="w-11 h-11 rounded-2xl bg-[#EAE1D4] border border-[#E5DCCE] flex items-center justify-center text-[#94734A] mb-3">
        <Icon className="w-5 h-5" />
      </div>
      <h4 className="text-sm font-semibold text-[#30251E]">{title}</h4>
      <p className="text-xs text-[#807568] max-w-md mt-1 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
