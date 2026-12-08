import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#30251E] text-[#FFFDF9] hover:bg-[#211914] border border-[#30251E] shadow-xs',
  gold:
    'bg-[#C3A16A] text-[#211914] hover:bg-[#B39058] border border-[#C3A16A] font-semibold shadow-xs',
  secondary:
    'bg-[#FFFDF9] text-[#30251E] hover:bg-[#EAE1D4]/70 border border-[#E5DCCE]',
  champagne:
    'bg-[#E9D8B8]/70 text-[#30251E] hover:bg-[#E9D8B8] border border-[#DEC9A2]',
  ghost:
    'bg-transparent text-[#49372B] hover:bg-[#EAE1D4]/70 border border-transparent',
  success:
    'bg-[#547B60] text-[#FFFDF9] hover:bg-[#466850] border border-[#547B60]',
  danger:
    'bg-[#A85E52] text-[#FFFDF9] hover:bg-[#914E43] border border-[#A85E52]',
  dangerOutline:
    'bg-[#FFFDF9] text-[#A85E52] hover:bg-[#A85E52]/10 border border-[#A85E52]/35',
};

const SIZES = {
  xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-lg',
  sm: 'h-8.5 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-11 px-5 text-sm gap-2.5 rounded-xl',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  iconRight: IconRight,
  className = '',
  type = 'button',
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer active:scale-[0.99] disabled:opacity-55 disabled:cursor-not-allowed disabled:active:scale-100 whitespace-nowrap ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      {children}
      {!loading && IconRight ? <IconRight className="w-4 h-4 shrink-0" /> : null}
    </button>
  );
}
