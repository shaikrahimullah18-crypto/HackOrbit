import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bookmark, BookmarkCheck, MapPin, Users, Wifi } from 'lucide-react'
import { Link } from 'react-router'
import { useToast } from '../../context/toast'
import { daysLeft, modeLabel, money, pathFor, placeText, prizeText, statusOf, teamText, typeLabel } from '../../lib/format'
import { api } from '../../services/api'
import type { Opportunity } from '../../types'
import { Badge, DeadlineBadge } from '../ui'

export function SaveButton({ item }: { item: Opportunity }) {
  const client = useQueryClient()
  const toast = useToast()
  const { data: ids = [] } = useQuery({ queryKey: ['saved'], queryFn: api.saved })
  const { mutate } = useMutation({
    mutationFn: api.toggleSaved,
    onSuccess: (next, id) => {
      client.setQueryData(['saved'], next)
      toast(next.includes(id) ? 'Saved' : 'Removed from saved')
    },
  })
  const saved = ids.includes(item.id)
  const Icon = saved ? BookmarkCheck : Bookmark
  return (
    <button type="button" className={`btn btn-icon relative z-10 ${saved ? 'bg-accent-soft text-accent-deep' : 'btn-ghost'}`} aria-pressed={saved} aria-label={`Save ${item.title}`} title={saved ? 'Saved' : 'Save'} onClick={() => mutate(item.id)}>
      <Icon aria-hidden className="size-5" />
    </button>
  )
}

/** The arc fills as the registration window runs out. */
export function WindowArc({ item, size = 56 }: { item: Opportunity; size?: number }) {
  const start = new Date(item.opensAt).getTime()
  const end = new Date(item.deadline).getTime()
  const used = Math.max(0, Math.min(1, (Date.now() - start) / (end - start)))
  const status = statusOf(item)
  const color = status === 'closing-soon' ? '#f0b49b' : status === 'closed' ? '#5e7280' : '#ccd3d6'
  const left = Math.max(0, daysLeft(item.deadline))
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" role="img" aria-label={status === 'closed' ? 'Registration closed' : `${left} days left to register`} className="shrink-0">
      <circle cx="28" cy="28" r="23" fill="none" stroke="rgba(204,211,214,0.16)" strokeWidth="5" />
      <circle cx="28" cy="28" r="23" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" pathLength="100" strokeDasharray={`${used * 100} 100`} transform="rotate(-90 28 28)" />
      <text x="28" y="31" textAnchor="middle" fontSize="16" fontWeight="700" fill="#e6eaec">{left}</text>
      <text x="28" y="40" textAnchor="middle" fontSize="8" fill="#8a9ba6">days</text>
    </svg>
  )
}

export function OpportunityCard({ item, layout = 'grid' }: { item: Opportunity; layout?: 'grid' | 'list' }) {
  const Place = item.mode === 'online' ? Wifi : MapPin
  const list = layout === 'list'
  return (
    <article className={`group glass relative flex min-w-0 flex-col gap-5 rounded-[1.75rem] p-5 transition-[transform,border-color] duration-200 hover:-translate-y-1 hover:border-space-400 ${list ? 'md:flex-row md:items-center md:gap-8' : ''}`}>
      <div className={`grid min-w-0 content-start gap-3 ${list ? 'md:flex-1' : ''}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <Badge tone="violet">{typeLabel[item.type]}</Badge>
            <Badge>{item.category}</Badge>
          </div>
          {!list && <SaveButton item={item} />}
        </div>
        <div>
          <h3 className="text-xl leading-snug">
            <Link to={pathFor(item)} className="after:absolute after:inset-0 after:rounded-[1.75rem] group-hover:text-white">{item.title}</Link>
          </h3>
          <p className="text-sm text-muted">{item.organizer}</p>
        </div>
        <p className="text-sm text-space-200">{item.summary}</p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          <li className="inline-flex items-center gap-1.5"><Place aria-hidden className="size-4 shrink-0" />{item.mode === 'online' ? 'Online' : `${modeLabel[item.mode]}, ${placeText(item)}`}</li>
          <li className="inline-flex items-center gap-1.5"><Users aria-hidden className="size-4 shrink-0" />{teamText(item)}</li>
        </ul>
        <ul className="flex flex-wrap gap-1.5" aria-label="Eligibility and skills">
          {item.eligibility.map((e) => <li key={e} className="tag bg-accent-soft text-accent-deep">{e}</li>)}
          {item.skills.slice(0, 3).map((s) => <li key={s} className="tag">{s}</li>)}
        </ul>
      </div>

      <div className={`mt-auto flex items-center justify-between gap-4 rounded-3xl bg-space-950/45 p-4 ${list ? 'md:w-80 md:shrink-0' : ''}`}>
        <div className="grid gap-1">
          <p className="font-display text-2xl leading-none font-bold text-white">{prizeText(item)}</p>
          <p className="text-xs text-muted">{item.feeInr ? `Entry ${money(item.feeInr)}` : 'Free entry'}</p>
          <DeadlineBadge item={item} />
        </div>
        <div className="flex items-center gap-2">
          <WindowArc item={item} size={60} />
          {list && <SaveButton item={item} />}
        </div>
      </div>
    </article>
  )
}
