import { AlertTriangle, RotateCw } from 'lucide-react';
import Button from './Button';

export default function ErrorState({
  title = 'Unable to retrieve data',
  message = 'A connection or server error occurred while communicating with the NYX backend.',
  onRetry,
  retrying = false,
  compact = false,
  className = '',
}) {
  return (
    <div
      className={`rounded-2xl border border-[#A85E52]/25 bg-[#A85E52]/[0.05] ${
        compact ? 'p-4' : 'p-6 sm:p-8'
      } ${className}`}
    >
      <div
        className={`flex ${
          compact ? 'items-center justify-between gap-4' : 'flex-col items-center text-center'
        }`}
      >
        <div className={`flex ${compact ? 'items-center gap-3' : 'flex-col items-center'}`}>
          <div className="w-10 h-10 rounded-xl bg-[#A85E52]/12 border border-[#A85E52]/25 flex items-center justify-center text-[#A85E52] shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className={compact ? '' : 'mt-3'}>
            <h4 className="text-sm font-semibold text-[#30251E]">{title}</h4>
            <p className="text-xs text-[#807568] mt-1 max-w-lg leading-relaxed">
              {message}
            </p>
          </div>
        </div>
        {onRetry && (
          <div className={compact ? 'shrink-0' : 'mt-4'}>
            <Button
              variant="secondary"
              size="sm"
              icon={RotateCw}
              loading={retrying}
              onClick={onRetry}
            >
              Retry
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
