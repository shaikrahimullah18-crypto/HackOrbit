import { useQuery } from '@tanstack/react-query'
import { CalendarPlus, Check, MapPin, Share2, Sparkles, ShieldCheck, Search } from 'lucide-react'
import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { OpportunityCard, SaveButton, WindowArc } from '../components/opportunity/OpportunityCard'
import { RegistrationModal } from '../components/opportunity/RegistrationModal'
import { Pills, Badge, DeadlineBadge } from '../components/ui'
import { useAuth } from '../context/auth'
import { useToast } from '../context/toast'
import { addToCalendar } from '../lib/files'
import { formatDate, modeLabel, money, placeText, prizeText, statusOf, teamText } from '../lib/format'
import { api } from '../services/api'
import type { Opportunity } from '../types'

const tabs = [
  { id: 'overview', label: 'Overview & Claims' },
  { id: 'problems', label: 'Problem Statements' },
  { id: 'orgs', label: 'Orgs & Sponsors' },
  { id: 'people', label: 'Judges & Mentors' },
  { id: 'sources', label: 'Sources & History' },
] as const
type TabId = (typeof tabs)[number]['id']

/** One labelled fact: term, value, and where it came from. */
function Fact({ term, children, source }: { term: string; children: ReactNode; source: string }) {
  return (
    <div className="py-3.5">
      <dt className="text-sm font-semibold text-ink">{term}</dt>
      <dd className="mt-0.5 text-[0.95rem] text-ink/85">{children}</dd>
      <dd className="mt-1 text-xs text-muted">{source}</dd>
    </div>
  )
}

/** A column of one information class. Never mix classes without a label (docs/knowledgebased.md). */
function Ledger({ icon, title, blurb, tone, children }: { icon: ReactNode; title: string; blurb: string; tone: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="glass min-w-0 rounded-[1.75rem] p-5 sm:p-6">
      <header className={`flex items-center gap-2 border-b-2 pb-3 ${tone}`}>
        <span aria-hidden>{icon}</span>
        <h3 className="font-display text-base">{title}</h3>
      </header>
      <p className="mt-1 text-sm text-muted">{blurb}</p>
      <dl className="mt-2 divide-y divide-line">{children}</dl>
    </section>
  )
}

function Nothing({ children }: { children: ReactNode }) {
  return <p className="py-3.5 text-sm text-muted">{children}</p>
}

export function HackathonDetail({ item }: { item: Opportunity }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const [registering, setRegistering] = useState(false)
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const { data: all = [] } = useQuery({ queryKey: ['opportunities'], queryFn: api.all })
  const { data: applications = [] } = useQuery({ queryKey: ['applications'], queryFn: api.applications, enabled: !!user })

  const requested = params.get('tab')
  const tab: TabId = tabs.some((t) => t.id === requested) ? (requested as TabId) : 'overview'
  const selectTab = (id: TabId) => setParams((prev) => { const next = new URLSearchParams(prev); if (id === 'overview') next.delete('tab'); else next.set('tab', id); return next }, { replace: true })
  const onTabKey = (e: KeyboardEvent, index: number) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key as 'ArrowRight' | 'ArrowLeft']
    const target = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : move !== undefined ? (index + move + tabs.length) % tabs.length : -1
    if (target < 0) return
    e.preventDefault()
    selectTab(tabs[target].id)
    tabRefs.current[tabs[target].id]?.focus()
  }

  const status = statusOf(item)
  const applied = !!user && applications.some((a) => a.opportunityId === item.id && a.status !== 'withdrawn')
  const canRegister = !applied && status !== 'closed' && status !== 'upcoming'
  const registerLabel = applied ? 'Registered' : status === 'closed' ? 'Registration closed' : status === 'upcoming' ? `Opens ${formatDate(item.opensAt, false)}` : 'Apply / Register'
  const register = () => (user ? setRegistering(true) : navigate('/login', { state: { from: location.pathname } }))
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast('Link copied')
    } catch {
      toast('Copy the link from your address bar to share it')
    }
  }
  const related = all
    .filter((o) => o.id !== item.id && statusOf(o) !== 'closed' && (o.category === item.category || o.type === item.type))
    .sort((a, b) => Number(b.category === item.category) - Number(a.category === item.category))
    .slice(0, 3)

  const fromOrganiser = 'From the organiser’s listing'
  const where = item.mode === 'online' ? 'Online' : `${item.venue}, ${placeText(item)}${item.mode === 'hybrid' ? ' (also online)' : ''}`

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 max-lg:pb-20">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap gap-2">
          <li><Link className="link" to="/hackathons">Hackathons</Link></li>
          <li aria-hidden>/</li>
          <li aria-current="page">{item.title}</li>
        </ol>
      </nav>

      <header className="glass relative grid gap-6 overflow-hidden rounded-[2rem] p-6 sm:p-10">
        <Pills className="pointer-events-none absolute -right-12 -bottom-6 w-80 rotate-[-8deg] opacity-20 max-sm:hidden" />
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
          <div className="grid min-w-0 max-w-3xl gap-3">
            <div className="flex flex-wrap gap-2">
              <Badge tone="violet">Hackathon</Badge>
              <Badge>{modeLabel[item.mode]}</Badge>
              <DeadlineBadge item={item} />
            </div>
            <h1 className="text-balance">{item.title}</h1>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
              <span>By {item.organizer}</span>
              <span className="inline-flex items-center gap-1.5"><MapPin aria-hidden className="size-4" />{placeText(item)}</span>
              <span>{formatDate(item.startDate, false)} to {formatDate(item.endDate)}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 max-lg:hidden">
            <button className="btn btn-secondary" onClick={() => addToCalendar(item)}><CalendarPlus aria-hidden className="size-4" />Add to Calendar</button>
            <button className="btn btn-secondary btn-icon" onClick={share} aria-label="Share" title="Copy link"><Share2 aria-hidden className="size-4" /></button>
            <SaveButton item={item} />
            <button className="btn btn-primary px-6" onClick={register} disabled={!canRegister}>{registerLabel}</button>
          </div>
        </div>

        <dl className="relative grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-[auto_repeat(4,minmax(0,1fr))] lg:items-stretch [&>div]:rounded-3xl [&>div]:bg-space-950/45 [&>div]:px-5 [&>div]:py-3">
          <div className="col-span-2 flex items-center gap-4 sm:col-span-4 lg:col-span-1">
            <WindowArc item={item} size={64} />
            <div><dt className="text-sm text-muted">Registration closes</dt><dd className="font-display text-lg font-bold">{formatDate(item.deadline)}</dd></div>
          </div>
          <div><dt className="text-sm text-muted">Prize pool</dt><dd className="font-display text-lg font-bold">{prizeText(item)}</dd></div>
          <div><dt className="text-sm text-muted">Entry fee</dt><dd className="font-display text-lg font-bold">{money(item.feeInr)}</dd></div>
          <div><dt className="text-sm text-muted">Team size</dt><dd className="font-display text-lg font-bold">{teamText(item)}</dd></div>
          <div><dt className="text-sm text-muted">Who can apply</dt><dd className="font-display text-lg font-bold">{item.eligibility.join(', ')}</dd></div>
        </dl>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <div role="tablist" aria-label="Event intelligence" className="glass flex w-fit max-w-full gap-1 overflow-x-auto rounded-full p-1">
          {tabs.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => { tabRefs.current[t.id] = el }}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => selectTab(t.id)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors ${tab === t.id ? 'bg-accent text-space-950' : 'text-space-300 hover:text-white'}`}
            >
              {t.label}
              {t.id === 'problems' && item.rounds && <span className="tag ml-2 tabular-nums">{item.rounds.length}</span>}
              {t.id === 'people' && item.speakers && <span className="tag ml-2 tabular-nums">{item.speakers.length}</span>}
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0} className="grid grid-cols-[minmax(0,1fr)] gap-10">
          {tab === 'overview' && (
            <>
              <div className="grid gap-x-10 gap-y-8 lg:grid-cols-3">
                <Ledger icon={<ShieldCheck className="size-5" />} title="Official facts" tone="border-space-200 text-white" blurb="Stated by the organiser in the event listing.">
                  <Fact term="Registration deadline" source={fromOrganiser}>{formatDate(item.deadline)}</Fact>
                  <Fact term="Eligibility and team size" source={fromOrganiser}>{item.eligibility.join(', ')}, {teamText(item)}. {item.eligibilityNote}</Fact>
                  <Fact term="Prizes" source={fromOrganiser}>{item.rewards.map((r) => `${r.place}: ${r.reward}`).join('; ')}</Fact>
                  <Fact term="Venue" source={fromOrganiser}>{where}</Fact>
                  <Fact term="Required documents" source={fromOrganiser}>{item.documents.join(', ')}</Fact>
                </Ledger>

                <Ledger icon={<Search className="size-5" />} title="Researched facts" tone="border-space-400 text-space-200" blurb="Backed by an independent, credible source.">
                  <Nothing>No independent research is attached to this event yet, so nothing is shown here rather than guessed.</Nothing>
                </Ledger>

                <Ledger icon={<Sparkles className="size-5" />} title="AI recommendations" tone="border-dashed border-space-500 text-space-300" blurb="Advice, not an official requirement.">
                  <Fact term="Plan your build" source="Generated in the AI Project Lab, on request">
                    Turn your idea into a stage-by-stage roadmap for this event.{' '}
                    <Link className="link" to="/conferences?tab=lab">Open the AI Project Lab</Link>
                  </Fact>
                </Ledger>
              </div>

              <section aria-labelledby="timeline-h">
                <h2 id="timeline-h" className="mb-3">Timeline</h2>
                <ol className="grid">
                  {item.timeline.map((step, i) => {
                    const done = new Date(step.date).getTime() < Date.now()
                    return (
                      <li key={step.label} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-3">
                        <span className="grid justify-items-center">
                          <span aria-hidden className={`mt-1 grid size-4 place-items-center rounded-full border-2 border-accent ${done ? 'bg-accent text-space-950' : 'bg-glass'}`}>{done && <Check className="size-2.5" />}</span>
                          {i < item.timeline.length - 1 && <span aria-hidden className="w-0.5 grow bg-line" />}
                        </span>
                        <div className="pb-5">
                          <h3 className="text-base">{step.label}</h3>
                          <p className="text-sm text-muted">{formatDate(step.date)}{done && <span className="sr-only">, completed</span>}</p>
                          {step.detail && <p className="text-sm">{step.detail}</p>}
                        </div>
                      </li>
                    )
                  })}
                </ol>
              </section>

              <section aria-labelledby="about-h" className="grid max-w-3xl gap-3">
                <h2 id="about-h">About this hackathon</h2>
                <p>{item.summary} Teams work from a published brief, with mentors available during the event. This description is demo content.</p>
                <ul className="flex flex-wrap gap-1.5" aria-label="Skills">{item.skills.map((s) => <li key={s} className="tag">{s}</li>)}</ul>
              </section>

              {item.rules && (
                <section aria-labelledby="rules-h" className="max-w-3xl">
                  <h2 id="rules-h" className="mb-2">Rules</h2>
                  <ul className="list-disc pl-5">{item.rules.map((r) => <li key={r}>{r}</li>)}</ul>
                </section>
              )}

              <section aria-labelledby="faq-h" className="max-w-3xl">
                <h2 id="faq-h" className="mb-1">Questions</h2>
                <div className="divide-y divide-line">
                  {item.faqs.map((f) => (
                    <details key={f.q} className="py-3">
                      <summary className="font-semibold">{f.q}</summary>
                      <p className="mt-2 text-muted">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            </>
          )}

          {tab === 'problems' && (
            <section aria-labelledby="problems-h" className="max-w-3xl">
              <h2 id="problems-h" className="mb-1">Problem statements</h2>
              {item.rounds || item.submission ? (
                <>
                  <p className="mb-4 text-sm text-muted">Exact challenge text has not been published for this event. These are the rounds and what you submit.</p>
                  {item.rounds && (
                    <ol className="divide-y divide-line border-y border-line">
                      {item.rounds.map((r) => (
                        <li key={r.name} className="py-4">
                          <h3 className="text-base">{r.name}</h3>
                          <p className="text-sm text-muted">{r.format}, {formatDate(r.date)}</p>
                          <p className="mt-1">{r.detail}</p>
                        </li>
                      ))}
                    </ol>
                  )}
                  {item.submission && (
                    <>
                      <h3 className="mt-6 mb-2 text-base">What you submit</h3>
                      <ul className="list-disc pl-5">{item.submission.map((r) => <li key={r}>{r}</li>)}</ul>
                    </>
                  )}
                </>
              ) : (
                <Nothing>The organiser has not published a problem statement for this event.</Nothing>
              )}
            </section>
          )}

          {tab === 'orgs' && (
            <section aria-labelledby="orgs-h" className="max-w-3xl">
              <h2 id="orgs-h" className="mb-3">Organiser</h2>
              <h3 className="text-base">{item.organizer}</h3>
              <p className="mt-1">{item.organizerAbout}</p>
              <p className="mt-1 text-xs text-muted">{fromOrganiser}</p>
              <h2 className="mt-8 mb-1">Sponsors and partners</h2>
              <Nothing>No sponsors or partners are listed for this event.</Nothing>
            </section>
          )}

          {tab === 'people' && (
            <section aria-labelledby="people-h" className="max-w-3xl">
              <h2 id="people-h" className="mb-1">Judges and mentors</h2>
              {item.speakers ? (
                <ul className="divide-y divide-line border-y border-line">
                  {item.speakers.map((s) => (
                    <li key={s.name} className="py-4"><h3 className="text-base">{s.name}</h3><p className="text-sm text-muted">{s.role}</p><p className="mt-1">{s.topic}</p></li>
                  ))}
                </ul>
              ) : (
                <Nothing>No judges or mentors have been named for this event. Check back closer to the start date.</Nothing>
              )}
            </section>
          )}

          {tab === 'sources' && (
            <section aria-labelledby="sources-h" className="max-w-3xl">
              <h2 id="sources-h" className="mb-1">Sources and history</h2>
              <dl className="divide-y divide-line">
                <Fact term="Listing posted" source={fromOrganiser}>{formatDate(item.postedAt)}</Fact>
                <Fact term="Source links" source="Not attached">No source links or change history are recorded for this event.</Fact>
              </dl>
            </section>
          )}
        </div>
      </div>

      <section aria-labelledby="related-h" className="grid gap-4">
        <h2 id="related-h">Related opportunities</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{related.map((o) => <OpportunityCard key={o.id} item={o} />)}</div>
      </section>

      <div className={`fixed inset-x-0 z-20 grid grid-cols-[1fr_auto_auto] gap-2 border-t border-line bg-glass p-3 lg:hidden ${user ? 'bottom-14' : 'bottom-0'}`}>
        <button className="btn btn-primary" onClick={register} disabled={!canRegister}>{registerLabel}</button>
        <button className="btn btn-secondary btn-icon" onClick={() => addToCalendar(item)} aria-label="Add to Calendar" title="Add to Calendar"><CalendarPlus aria-hidden className="size-4" /></button>
        <SaveButton item={item} />
      </div>
      <RegistrationModal item={item} open={registering} onClose={() => setRegistering(false)} />
    </div>
  )
}
