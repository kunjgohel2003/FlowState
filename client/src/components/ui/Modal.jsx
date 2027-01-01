import { useEffect } from 'react';
import { X } from 'lucide-react';

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  eyebrow,
  headerRight,
  children,
  maxWidth = 'max-w-lg',
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={`animate-menu-pop relative z-10 w-full ${maxWidth} rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-7 shadow-[var(--shadow)]`}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            {eyebrow && (
              <p className="mb-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                {eyebrow}
              </p>
            )}
            <h2 className="text-[20px] leading-snug font-extrabold tracking-tight text-[var(--ink)]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-[12.5px] text-[var(--muted)]">{subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {headerRight}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[var(--line)] bg-[var(--surface-2)]/40 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
