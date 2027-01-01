import { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronDown, Check } from 'lucide-react';

export function CustomSelect({
  value,
  onChange,
  options = [],
  ariaLabel = 'Select option',
  icon: Icon = Calendar,
  menuTitle = 'Timeframe',
  fullWidth = false,
  align = 'right',
  showSelectedDot = false,
  triggerClassName = '',
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selected = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${fullWidth ? 'w-full' : 'inline-block'}`}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`group flex items-center justify-between gap-2.5 rounded-xl border bg-[var(--surface)] px-3.5 py-2.5 text-[13px] font-semibold text-[var(--ink)] shadow-xs transition duration-150 cursor-pointer ${
          fullWidth ? 'w-full' : ''
        } ${
          open
            ? 'border-[var(--accent)] shadow-[0_0_0_3px_rgba(124,58,237,0.18)]'
            : 'border-[var(--line)] hover:border-[var(--accent)]/50 hover:bg-[var(--surface-2)]/40'
        } ${triggerClassName}`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[var(--surface-2)] text-[var(--ink)]">
            <Icon className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
          {showSelectedDot && selected?.dot && (
            <span
              className="h-2 w-2 shrink-0 rounded-full ring-2 ring-current/15"
              style={{ backgroundColor: selected.dot }}
            />
          )}
          <span className="truncate">{selected?.label}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
            open
              ? 'rotate-180 text-[var(--accent)]'
              : 'text-[var(--muted)] group-hover:text-[var(--ink)]'
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`animate-menu-pop absolute z-50 mt-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)]/95 p-1.5 shadow-[var(--shadow)] backdrop-blur-md ${
            fullWidth
              ? 'left-0 right-0'
              : align === 'left'
              ? 'left-0 min-w-[220px]'
              : 'right-0 min-w-[210px]'
          }`}
        >
          {menuTitle && (
            <div className="px-2.5 pt-1 pb-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.8px] text-[var(--muted)]">
              {menuTitle}
            </div>
          )}
          <div className="space-y-1">
            {options.map((opt) => {
              const isSelected = opt.value === value;
              const dotColor = opt.dot || '#10b981';
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] transition duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--ink)] font-bold text-[var(--surface)] shadow-xs'
                      : 'font-medium text-[var(--ink)] hover:bg-[var(--surface-2)] hover:translate-x-0.5'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: isSelected ? '#10b981' : dotColor }}
                    />
                    <span className="truncate">{opt.label}</span>
                  </span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-[#10b981]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
