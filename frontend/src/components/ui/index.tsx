// Small shared building blocks: modal, tabs, states, pagination, badges.
import { AlertTriangle, ChevronLeft, ChevronRight, Clock, Orbit, X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { deadlineText, statusOf } from '../../lib/format'
import type { Opportunity } from '../../types'

export function Modal({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useId()
  useEffect(() => {
    const dialog = ref.current
    if (open && dialog && !dialog.open) dialog.showModal()
  }, [open])
  if (!open) return null
  return (
    <dialog ref={ref} aria-labelledby={heading} onClose={onClose}>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-glass py-3 pr-3 pl-5 sm:pl-6">
        <h2 id={heading}>{title}</h2>
        <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close">
          <X aria-hidden className="size-5" />
        </button>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </dialog>
  )
}

export function Tabs<T extends string>({ label, tabs, value, onChange }: { label: string; tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div role="group" aria-label={label} className="glass flex w-fit max-w-full gap-1 overflow-x-auto rounded-full p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={value === tab.id}
          onClick={() => onChange(tab.id)}
          className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors ${value === tab.id ? 'bg-accent text-space-950' : 'text-space-300 hover:text-white'}`}
        >
          {tab.label}
          {tab.count !== undefined && <span className={`ml-2 rounded-full px-2 py-0.5 text-xs tabular-nums ${value === tab.id ? 'bg-space-950/15' : 'bg-mist'}`}>{tab.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function EmptyState({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <div className="panel grid justify-items-center gap-3 py-12 text-center">
      <Orbit aria-hidden className="size-10 text-space-400" />
      <h2>{title}</h2>
      <p className="max-w-md text-muted">{body}</p>
      {children}
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  return (
    <div role="alert" className="panel grid justify-items-center gap-3 py-12 text-center">
      <AlertTriangle aria-hidden className="size-10 text-urgent" />
      <h2>That did not load</h2>
      <p className="max-w-md text-muted">{error.message}</p>
      {onRetry && <button className="btn btn-secondary" onClick={onRetry}>Try again</button>}
    </div>
  )
}

export function Loading({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Loading" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton h-56" />)}
    </div>
  )
}

export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  if (pages < 2) return null
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1.5">
      <button className="btn btn-secondary btn-icon" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        <ChevronLeft aria-hidden className="size-5" />
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button key={n} className={`btn btn-icon ${n === page ? 'bg-accent text-space-950' : 'btn-secondary'}`} aria-current={n === page ? 'page' : undefined} aria-label={`Page ${n}`} onClick={() => onChange(n)}>
          {n}
        </button>
      ))}
      <button className="btn btn-secondary btn-icon" disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Next page">
        <ChevronRight aria-hidden className="size-5" />
      </button>
    </nav>
  )
}

const tones = {
  neutral: 'bg-mist text-muted',
  violet: 'bg-accent-soft text-accent-deep',
  cyan: 'bg-steel-soft text-steel',
  urgent: 'bg-urgent-soft text-urgent',
  good: 'bg-good-soft text-good',
}

export function Badge({ tone = 'neutral', children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={`inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${tones[tone]}`}>{children}</span>
}

/** Orange is reserved for deadlines within a week. */
export function DeadlineBadge({ item }: { item: Pick<Opportunity, 'deadline' | 'opensAt'> }) {
  const status = statusOf(item)
  const tone = { 'closing-soon': 'urgent', closed: 'neutral', upcoming: 'violet', open: 'cyan' } as const
  return (
    <Badge tone={tone[status]}>
      <Clock aria-hidden className="size-3.5" />
      {status === 'upcoming' ? 'Opens soon' : deadlineText(item.deadline)}
      {status === 'closing-soon' && <span className="sr-only">, closing soon</span>}
    </Badge>
  )
}

export function Progress({ value, label }: { value: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-line">
      <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${value}%` }} />
    </div>
  )
}

/** The three stacked pills are the page's one signature: the palette itself, as a shape. */
export function Pills({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 220 120" className={className}>
      <rect x="0" y="0" width="220" height="34" rx="17" fill="#26343f" opacity="0.9" />
      <rect x="22" y="43" width="198" height="34" rx="17" fill="#8a9ba6" opacity="0.8" />
      <rect x="44" y="86" width="176" height="34" rx="17" fill="#ccd3d6" opacity="0.95" />
    </svg>
  )
}

export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <header className="glass relative flex flex-wrap items-end justify-between gap-6 overflow-hidden rounded-[2rem] p-6 sm:p-10">
      <Pills className="pointer-events-none absolute -top-2 -right-10 hidden w-72 rotate-[-8deg] opacity-30 sm:block" />
      <div className="relative grid max-w-2xl gap-3">
        <h1>{title}</h1>
        {intro && <p className="text-lg text-space-300">{intro}</p>}
      </div>
      {children && <div className="relative flex flex-wrap gap-2">{children}</div>}
    </header>
  )
}
