import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Globe2, LayoutGrid, List, Search, SlidersHorizontal } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { useSearchParams } from 'react-router'
import { OpportunityCard } from '../components/opportunity/OpportunityCard'
import { EmptyState, ErrorState, Loading, Modal, PageHeader, Pagination } from '../components/ui'
import { defaultFilters } from '../lib/discovery'
import { modeLabel, statusLabel, typeLabel } from '../lib/format'
import { api } from '../services/api'
import type { DiscoveryFilters, OpportunityStatus, OpportunityType, SortKey, ViewKey } from '../types'

const Globe = lazy(() => import('../components/orbit/Globe'))

const copy: Record<OpportunityType, { title: string; intro: string }> = {
  hackathon: { title: 'Hackathons', intro: 'Build something with a team, against a real deadline.' },
  conference: { title: 'Conferences', intro: 'Talks, workshops and people worth meeting.' },
  competition: { title: 'Competitions', intro: 'Rounds, rules and prizes. Enter alone or with a partner.' },
}

type Option = [value: string, label: string]
const statusOrder: OpportunityStatus[] = ['open', 'closing-soon', 'upcoming', 'closed']
const selects: { key: keyof DiscoveryFilters; label: string; options: Option[] }[] = [
  { key: 'mode', label: 'Mode', options: Object.entries(modeLabel) },
  { key: 'eligibility', label: 'Eligibility', options: [['Students', 'Students'], ['Professionals', 'Professionals']] },
  { key: 'date', label: 'Starts within', options: [['30', '30 days'], ['60', '60 days'], ['90', '90 days']] },
  { key: 'prize', label: 'Minimum prize', options: [['100000', '₹1 lakh'], ['300000', '₹3 lakh'], ['500000', '₹5 lakh']] },
  { key: 'fee', label: 'Registration fee', options: [['free', 'Free'], ['paid', 'Paid']] },
  { key: 'status', label: 'Status', options: statusOrder.map((s): Option => [s, statusLabel[s]]) },
]

export function useFilters(lockedType?: OpportunityType) {
  const [params, setParams] = useSearchParams()
  const get = (key: string) => params.get(key) ?? ''
  const filters: DiscoveryFilters = {
    ...defaultFilters,
    q: get('q'),
    type: lockedType ?? get('type'),
    category: get('category'),
    mode: get('mode'),
    eligibility: get('eligibility'),
    date: get('date'),
    location: get('location'),
    prize: get('prize'),
    fee: get('fee'),
    status: get('status'),
    sort: (get('sort') || 'relevance') as SortKey,
    page: Number(get('page')) || 1,
  }
  const view = (get('view') || 'grid') as ViewKey

  /** Any change other than paging returns to page 1. */
  const set = (changes: Record<string, string>, replace = false) =>
    setParams(
      () => {
        // Read the live address: the router's "previous" value can lag behind quick successive changes.
        const next = new URLSearchParams(window.location.search)
        if (!('page' in changes) && !('view' in changes)) next.delete('page')
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value)
          else next.delete(key)
        }
        return next
      },
      { replace },
    )

  const clear = () => setParams(view === 'grid' ? {} : { view })
  return { filters, view, set, clear }
}

export function DiscoveryPage({ type, heading = true }: { type?: OpportunityType; heading?: boolean }) {
  const { filters, view: requested, set, clear } = useFilters(type)
  // Conferences are a list of talks, not places to plot: no globe view there.
  const globe = type !== 'conference'
  // Filters sit in a row above the results on every listing page.
  const view = requested === 'map' && !globe ? 'grid' : requested
  const [drawer, setDrawer] = useState(false)
  const { data: everything = [] } = useQuery({ queryKey: ['opportunities'], queryFn: api.all })
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ['search', filters],
    queryFn: () => api.search(filters),
    placeholderData: keepPreviousData,
  })

  const scoped = everything.filter((o) => !type || o.type === type)
  const categories = [...new Set(scoped.map((o) => o.category))].sort()
  const countries = [...new Set(scoped.map((o) => o.country))].sort()
  const allSelects = [
    ...(type ? [] : [{ key: 'type' as const, label: 'Type', options: Object.entries(typeLabel) as Option[] }]),
    { key: 'category' as const, label: 'Category', options: categories.map((c): Option => [c, c]) },
    { key: 'location' as const, label: 'Location', options: countries.map((c): Option => [c, c]) },
    ...selects,
  ]
  const activeCount = allSelects.filter((s) => filters[s.key]).length

  const filterFields = (
    <div className="grid gap-4">
      {allSelects.map((s) => (
        <label key={s.key} className="field">
          {s.label}
          <select className="input" value={filters[s.key]} onChange={(e) => set({ [s.key]: e.target.value })}>
            <option value="">Any</option>
            {s.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      ))}
      <button type="button" className="btn btn-secondary" onClick={clear} disabled={!activeCount && !filters.q}>Clear all</button>
    </div>
  )

  const bar = (
    <div className="flex flex-wrap items-end gap-3">
      {allSelects.map((s) => (
        <label key={s.key} className="field min-w-36 flex-1">
          {s.label}
          <select className="input" value={filters[s.key]} onChange={(e) => set({ [s.key]: e.target.value })}>
            <option value="">Any</option>
            {s.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      ))}
      <button type="button" className="btn btn-secondary" onClick={clear} disabled={!activeCount && !filters.q}>Clear all</button>
    </div>
  )

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      {heading && <PageHeader {...copy[type ?? 'hackathon']} />}

      <search className="relative block">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
        <input
          type="search"
          className="input min-h-14 rounded-full pl-12 sm:text-base"
          aria-label="Search by title, skill, organiser or city"
          placeholder="Try “React”, “climate” or “Pune”"
          value={filters.q}
          onChange={(e) => set({ q: e.target.value }, true)}
        />
      </search>

      <div role="group" aria-label="Category" className="-my-2 flex gap-2 overflow-x-auto py-2 lg:flex-wrap">
        {['', ...categories].map((c) => (
          <button key={c || 'all'} type="button" className="chip" aria-pressed={filters.category === c} onClick={() => set({ category: c })}>
            {c || 'All categories'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6">
        <aside aria-label="Filters" className="panel hidden lg:block">{bar}</aside>

        <section aria-label="Results" className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <p className="mr-auto font-semibold" role="status">
              {data ? `${data.total} ${data.total === 1 ? 'result' : 'results'}` : 'Searching'}
            </p>
            <button type="button" className="btn btn-secondary lg:hidden" onClick={() => setDrawer(true)}>
              <SlidersHorizontal aria-hidden className="size-4" /> Filters{activeCount ? ` (${activeCount})` : ''}
            </button>
            <select className="input w-auto" aria-label="Sort by" value={filters.sort} onChange={(e) => set({ sort: e.target.value })}>
              <option value="relevance">Most relevant</option>
              <option value="newest">Newest</option>
              <option value="deadline">Deadline soon</option>
              <option value="prize">Highest prize</option>
            </select>
            <div role="group" aria-label="View" className="flex glass rounded-full p-1">
              {([['grid', LayoutGrid, 'Grid view'], ['list', List, 'List view'], ...(globe ? [['map', Globe2, 'Globe map view'] as const] : [])] as const).map(([key, Icon, label]) => (
                <button key={key} type="button" aria-label={label} title={label} aria-pressed={view === key} onClick={() => set({ view: key === 'grid' ? '' : key })} className="grid size-10 place-items-center rounded-full text-muted aria-pressed:bg-accent aria-pressed:text-space-950">
                  <Icon aria-hidden className="size-4" />
                </button>
              ))}
            </div>
          </div>

          {error ? (
            <ErrorState error={error} onRetry={() => refetch()} />
          ) : isPending ? (
            <Loading rows={6} />
          ) : !data.total ? (
            <EmptyState title="Nothing matches yet" body="Try a broader search term or remove a filter.">
              <button className="btn btn-primary" onClick={clear}>Clear search and filters</button>
            </EmptyState>
          ) : view === 'map' ? (
            <Suspense fallback={<div className="skeleton h-96" />}>
              <Globe items={data.all} />
            </Suspense>
          ) : (
            <>
              <div className={view === 'list' ? 'grid gap-3' : 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3'}>
                {data.items.map((o) => <OpportunityCard key={o.id} item={o} layout={view === 'list' ? 'list' : 'grid'} />)}
              </div>
              <Pagination page={data.page} pages={data.pages} onChange={(page) => { set({ page: page > 1 ? String(page) : '' }); window.scrollTo({ top: 0 }) }} />
            </>
          )}
        </section>
      </div>

      <Modal title="Filters" open={drawer} onClose={() => setDrawer(false)}>
        {filterFields}
        <button type="button" className="btn btn-primary mt-3 w-full" onClick={() => setDrawer(false)}>Show {data?.total ?? 0} results</button>
      </Modal>
    </div>
  )
}
