import { useQuery } from '@tanstack/react-query'
import { Activity, Bot, Building2, ChevronLeft, ChevronRight, Code2, FlaskConical, Trophy, type LucideIcon } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router'
import { SaveButton, WindowArc } from '../components/opportunity/OpportunityCard'
import { Badge, DeadlineBadge, Loading, Pills } from '../components/ui'
import { daysLeft, formatDate, modeLabel, pathFor, placeText, prizeText, statusOf, typeLabel } from '../lib/format'
import { api } from '../services/api'
import type { Opportunity } from '../types'

const tiles: { to: string; label: string; note: string; icon: LucideIcon }[] = [
  { to: '/hackathons', label: 'Hackathons', note: 'Build with a team', icon: Code2 },
  { to: '/competitions', label: 'Competitions', note: 'Rounds and prizes', icon: Trophy },
  { to: '/conferences', label: 'Conferences', note: 'Talks and workshops', icon: Building2 },
  { to: '/lab', label: 'AI Lab Project', note: 'Plan your idea', icon: FlaskConical },
  { to: '/assistant', label: 'AI Assistant', note: 'Ask for help', icon: Bot },
  { to: '/activity', label: 'My Activity', note: 'Applications and certificates', icon: Activity },
]

/** Poster tints step through the palette so neighbouring cards never match. */
const tints = [
  'linear-gradient(160deg, #3f525f 0%, #121d29 70%)',
  'linear-gradient(160deg, #8a9ba6 0%, #26343f 75%)',
  'linear-gradient(160deg, #26343f 0%, #061419 75%)',
  'linear-gradient(160deg, #5e7280 0%, #0b1a24 75%)',
]

function Poster({ item, index }: { item: Opportunity; index: number }) {
  return (
    <li className="group relative w-64 shrink-0 snap-start sm:w-72">
      <div className="relative grid aspect-[4/5] content-between overflow-hidden rounded-[1.75rem] border border-line p-5 transition-transform duration-200 group-hover:-translate-y-1" style={{ background: tints[index % tints.length] }}>
        <Pills className="pointer-events-none absolute -right-10 bottom-16 w-56 rotate-[-10deg] opacity-25" />
        <div className="relative flex items-start justify-between gap-2">
          <Badge tone="violet">{typeLabel[item.type]}</Badge>
          <WindowArc item={item} size={52} />
        </div>
        <div className="relative grid gap-3">
          <h3 className="font-display text-2xl leading-tight font-bold text-white">{item.title}</h3>
          <p className="text-sm text-space-200">{item.organizer}</p>
          <p className="w-fit rounded-full bg-space-950/55 px-4 py-1.5 text-sm font-semibold text-white">{prizeText(item)}</p>
        </div>
      </div>
      <div className="mt-3 grid gap-2 px-1">
        <ul className="flex flex-wrap gap-1.5">
          <li className="tag">{modeLabel[item.mode]}</li>
          <li className="tag">{item.feeInr ? 'Paid' : 'Free'}</li>
          <li><DeadlineBadge item={item} /></li>
        </ul>
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-display text-base font-semibold">
            <Link to={pathFor(item)} className="after:absolute after:inset-0 after:rounded-[1.75rem]">{item.title}</Link>
          </h4>
          <SaveButton item={item} />
        </div>
      </div>
    </li>
  )
}

export function HomePage() {
  const { data: all } = useQuery({ queryKey: ['opportunities'], queryFn: api.all })
  const track = useRef<HTMLUListElement>(null)
  if (!all) return <Loading />

  const open = all.filter((o) => statusOf(o) !== 'closed' && statusOf(o) !== 'upcoming')
  const featured = [...open].sort((a, b) => b.prizeInr - a.prizeInr).slice(0, 8)
  const closing = [...open].sort((a, b) => daysLeft(a.deadline) - daysLeft(b.deadline)).slice(0, 4)
  const scroll = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * 300, behavior: 'smooth' })

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-12">
      <section aria-labelledby="home-title" className="grid gap-6">
        <div className="glass relative overflow-hidden rounded-[2rem] p-6 sm:p-10">
          <Pills className="pointer-events-none absolute -top-2 -right-12 hidden w-80 rotate-[-8deg] opacity-30 sm:block" />
          <div className="relative grid max-w-2xl gap-3">
            <h1 id="home-title">Find your next challenge</h1>
            <p className="text-lg text-space-300">{open.length} events are taking registrations now: hackathons, competitions and conferences, with an AI lab and assistant to help you build.</p>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {tiles.map(({ to, label, note, icon: Icon }) => (
            <li key={to}>
              <Link to={to} className="glass group grid h-full content-between gap-6 rounded-[1.75rem] p-4 transition-[transform,border-color] duration-200 hover:-translate-y-1 hover:border-space-400">
                <span aria-hidden className="grid size-12 place-items-center rounded-full bg-accent-soft text-space-100 transition-colors group-hover:bg-accent group-hover:text-space-950"><Icon className="size-6" /></span>
                <span><span className="block font-display font-semibold text-white">{label}</span><span className="text-xs text-muted">{note}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="featured" className="grid gap-5">
        <div className="flex items-center justify-between gap-4">
          <h2 id="featured" className="border-l-4 border-accent pl-3 text-2xl">Featured</h2>
          <div className="flex gap-2">
            <button className="btn btn-secondary btn-icon" onClick={() => scroll(-1)} aria-label="Scroll featured back"><ChevronLeft aria-hidden className="size-5" /></button>
            <button className="btn btn-secondary btn-icon" onClick={() => scroll(1)} aria-label="Scroll featured forward"><ChevronRight aria-hidden className="size-5" /></button>
          </div>
        </div>
        <ul ref={track} className="-mx-1 flex snap-x gap-5 overflow-x-auto px-1 pb-2" tabIndex={0} aria-label="Featured events">
          {featured.map((o, i) => <Poster key={o.id} item={o} index={i} />)}
        </ul>
      </section>

      <section aria-labelledby="closing" className="grid gap-5">
        <div className="flex items-center justify-between gap-4">
          <h2 id="closing" className="border-l-4 border-accent pl-3 text-2xl">Closing soon</h2>
          <Link className="link" to="/hackathons?sort=deadline">See all by deadline</Link>
        </div>
        <ul className="glass divide-y divide-line overflow-hidden rounded-[2rem]">
          {closing.map((o) => (
            <li key={o.id}>
              <Link to={pathFor(o)} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 transition-colors hover:bg-accent-soft sm:px-6">
                <WindowArc item={o} size={48} />
                <span className="min-w-0 flex-1"><span className="block truncate font-display font-semibold text-white">{o.title}</span><span className="text-sm text-muted">{typeLabel[o.type]}, {placeText(o)}, closes {formatDate(o.deadline, false)}</span></span>
                <DeadlineBadge item={o} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
