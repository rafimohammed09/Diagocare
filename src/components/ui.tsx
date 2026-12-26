import { useState, type ReactNode } from 'react';
import { Activity, X } from 'lucide-react';

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F4FAF7] via-[#E8F6EF] to-[#D5F5E3] text-[#117864] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Activity className="h-9 w-9 stroke-[1.6] opacity-75" />
        {fallbackTitle && <span className="mt-2 text-xs font-medium text-[#263746]/80">{fallbackTitle}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function BrandLogo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="24" height="24" rx="6" fill="#16A085" />
        <path
          d="M12 6.5V17.5M6.5 12H17.5"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-display text-[17px] font-bold tracking-tight text-[#263746]">
        DIAGOCARE
      </span>
    </span>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
  maxWidth = 'max-w-xl',
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#263746]/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-xl animate-enter border border-[#DCEBE4]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#DCEBE4] px-6 py-4">
          <h3 className="font-display text-lg font-semibold text-[#263746]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-[#516475] transition-colors hover:bg-[#F4FAF7] hover:text-[#263746]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function Field({
  label,
  error,
  children,
  hint,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-sm font-medium text-[#263746]">{label}</span>
      {children}
      {hint && !error && <span className="block text-xs text-[#516475]">{hint}</span>}
      {error && <span className="block text-xs font-medium text-rose-700">{error}</span>}
    </label>
  );
}

export const inputCls =
  'w-full rounded-lg border border-[#CBDAD3] bg-white px-3.5 py-2.5 text-sm text-[#263746] placeholder:text-[#7F91A0] transition-colors focus:border-[#16A085] focus:outline-none focus:ring-2 focus:ring-[#16A085]/20';

export const primaryBtnCls =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A085] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#117864] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A085] focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer';

export const secondaryBtnCls =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-[#CBDAD3] bg-white px-5 py-2.5 text-sm font-semibold text-[#263746] transition-colors hover:bg-[#F4FAF7] hover:border-[#16A085] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A085] focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer';

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-xl border border-dashed border-[#CBDAD3] bg-[#F4FAF7]/60 px-6 py-12 text-center">
      <h4 className="font-display text-base font-semibold text-[#263746]">{title}</h4>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[#516475]">{description}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className={`${primaryBtnCls} mt-5`}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
