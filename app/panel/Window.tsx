import type { ReactNode } from 'react';

/** A 90s window: a coloured title bar over a sunken frame. */
export function Window({
  title,
  bar,
  status,
  label,
  className = '',
  children,
}: {
  title: string;
  /** A theme colour for the title bar, such as var(--color-star-blue). */
  bar: string;
  status?: ReactNode;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={label} className={`frame flex min-h-0 flex-col ${className}`}>
      <div className="flex shrink-0 items-center justify-between gap-2 px-2 py-1 font-pixel text-xs text-void" style={{ backgroundColor: bar }}>
        <span className="truncate">{title}</span>
        {status}
      </div>
      {children}
    </section>
  );
}
