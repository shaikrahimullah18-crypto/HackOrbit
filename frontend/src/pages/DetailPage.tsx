import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarPlus, Check, Share2, UserPlus } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { OpportunityCard, SaveButton, WindowArc } from '../components/opportunity/OpportunityCard'
import { HackathonDetail } from './HackathonDetail'
import { RegistrationModal } from '../components/opportunity/RegistrationModal'
import { Badge, DeadlineBadge, ErrorState, Loading, Pills } from '../components/ui'
import { useAuth } from '../context/auth'
import { useToast } from '../context/toast'
import { addToCalendar } from '../lib/files'
import { formatDate, modeLabel, money, placeText, prizeText, statusOf, teamText, typeLabel } from '../lib/format'
import { api } from '../services/api'
import type { Opportunity, OpportunityType } from '../types'

const matches = [
  { name: 'Sana Qureshi', role: 'Product design', skills: ['UX', 'Research', 'Figma'] },
  { name: 'Rohit Menon', role: 'Backend', skills: ['Java', 'APIs', 'Python'] },
  { name: 'Kiran Das', role: 'Data and ML', skills: ['Python', 'ML', 'SQL'] },
]

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="glass grid gap-4 rounded-[1.75rem] p-5 sm:p-7 lg:grid-cols-[9rem_minmax(0,1fr)] lg:gap-8">
      <h2 className="text-lg text-space-300 lg:pt-0.5">{title}</h2>
      <div className="grid min-w-0 gap-4">{children}</div>
    </section>
  )
}

export function DetailPage({ type }: { type: OpportunityType }) {
  const { id = '' } = useParams()
  const client = useQueryClient()
  const { data: item, error, isPending, refetch } = useQuery({ queryKey: ['opportunity', id], queryFn: () => api.get(id), retry: false })

  useEffect(() => {
    if (item) api.markViewed(item.id).then((ids) => client.setQueryData(['recent'], ids))
  }, [item, client])

  if (isPending) return <Loading />
  if (error || item.type !== type) return <ErrorState error={error ?? new Error(`No ${type} was found at this address.`)} onRetry={() => refetch()} />
  if (item.type === 'hackathon') return <HackathonDetail key={item.id} item={item} />
  return <Detail key={item.id} item={item} />
}

function Detail({ item }: { item: Opportunity }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [registering, setRegistering] = useState(false)
  const [invited, setInvited] = useState<string[]>([])
  const { data: all = [] } = useQuery({ queryKey: ['opportunities'], queryFn: api.all })
  const { data: applications = [] } = useQuery({ queryKey: ['applications'], queryFn: api.applications, enabled: !!user })

  const status = statusOf(item)
  const applied = !!user && applications.some((a) => a.opportunityId === item.id && a.status !== 'withdrawn')
  const canRegister = !applied && status !== 'closed' && status !== 'upcoming'
  const registerLabel = applied ? 'Registered' : status === 'closed' ? 'Registration closed' : status === 'upcoming' ? `Opens ${formatDate(item.opensAt, false)}` : 'Register now'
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

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 max-lg:pb-20">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap gap-2">
          <li><Link className="link" to={`/${item.type}s`}>{typeLabel[item.type]}s</Link></li>
          <li aria-hidden>/</li>
          <li aria-current="page">{item.title}</li>
        </ol>
      </nav>

      <header className="glass relative overflow-hidden rounded-[2rem] p-6 sm:p-10">
        <Pills className="pointer-events-none absolute -right-12 -bottom-4 w-80 rotate-[-8deg] opacity-25 max-sm:hidden" />
        <div className="relative grid gap-6">
          <div className="grid max-w-3xl gap-4">
            <div className="flex flex-wrap gap-2">
              <Badge tone="violet">{typeLabel[item.type]}</Badge>
              <Badge>{modeLabel[item.mode]}</Badge>
              <DeadlineBadge item={item} />
            </div>
            <h1>{item.title}</h1>
            <p className="text-lg text-space-200">{item.summary}</p>
          </div>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              ['Organiser', item.organizer],
              ['Where', placeText(item)],
              ['When', `${formatDate(item.startDate, false)} to ${formatDate(item.endDate)}`],
              ['Prize pool', prizeText(item)],
            ].map(([term, value]) => (
              <div key={term} className="min-w-0 rounded-3xl bg-space-950/45 px-5 py-3">
                <dt className="text-xs text-muted">{term}</dt>
                <dd className="truncate font-display font-semibold text-white" title={value}>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
          <Section title="Overview">
            <p>{item.summary} Teams work from a published brief, with mentors available during the event. This description is demo content.</p>
            <ul className="flex flex-wrap gap-1.5" aria-label="Skills">{item.skills.map((s) => <li key={s} className="tag">{s}</li>)}</ul>
          </Section>

          <Section title="Timeline">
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
                      <h3>{step.label}</h3>
                      <p className="text-sm text-muted">{formatDate(step.date)}{done && <span className="sr-only">, completed</span>}</p>
                      {step.detail && <p className="text-sm">{step.detail}</p>}
                    </div>
                  </li>
                )
              })}
            </ol>
          </Section>

          {item.speakers && (
            <Section title="Speakers">
              <ul className="grid gap-4 sm:grid-cols-3">
                {item.speakers.map((s) => (
                  <li key={s.name} className="grid content-start gap-1">
                    <span aria-hidden className="grid size-12 place-items-center rounded-full bg-accent-soft font-display font-bold text-accent-deep">{s.name.replace('Dr. ', '').split(' ').map((p) => p[0]).join('')}</span>
                    <h3>{s.name}</h3>
                    <p className="text-sm text-muted">{s.role}</p>
                    <p className="text-sm">{s.topic}</p>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {item.sessions && (
            <Section title="Agenda and sessions">
              {[...new Set(item.sessions.map((s) => s.day))].map((day) => (
                <div key={day}>
                  <h3 className="mb-1">{day}</h3>
                  <ul className="divide-y divide-line">
                    {item.sessions!.filter((s) => s.day === day).map((s) => (
                      <li key={s.title} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 py-3 text-sm">
                        <span className="font-semibold tabular-nums">{s.time}</span>
                        <span><span className="block font-semibold">{s.title}</span><span className="text-muted">{s.speaker}, {s.room}</span></span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </Section>
          )}

          {item.rounds && (
            <Section title="Rounds">
              <ol className="grid gap-3">
                {item.rounds.map((r) => (
                  <li key={r.name} className="rounded-3xl bg-space-950/45 p-4">
                    <h3>{r.name}</h3>
                    <p className="text-sm text-muted">{r.format}, {formatDate(r.date)}</p>
                    <p className="mt-1 text-sm">{r.detail}</p>
                  </li>
                ))}
              </ol>
            </Section>
          )}

          {item.rules && (
            <Section title="Rules">
              <ul className="list-disc pl-5">{item.rules.map((r) => <li key={r}>{r}</li>)}</ul>
            </Section>
          )}
          {item.submission && (
            <Section title="Submission requirements">
              <ul className="list-disc pl-5">{item.submission.map((r) => <li key={r}>{r}</li>)}</ul>
            </Section>
          )}

          <Section title={item.mode === 'online' ? 'Online venue' : 'Location'}>
            <p>{item.mode === 'online' ? 'This event runs online. Joining details are shared after your application is approved.' : `${item.venue}, ${placeText(item)}.${item.mode === 'hybrid' ? ' You can also join online.' : ''}`}</p>
          </Section>

          <Section title="Eligibility, team and documents">
            <p>{item.eligibilityNote}</p>
            <dl className="grid gap-3 sm:grid-cols-2">
              <div><dt className="text-sm text-muted">Who can apply</dt><dd className="font-semibold">{item.eligibility.join(', ')}</dd></div>
              <div><dt className="text-sm text-muted">Team size</dt><dd className="font-semibold">{teamText(item)}</dd></div>
            </dl>
            <div>
              <h3>Required documents</h3>
              <ul className="list-disc pl-5">{item.documents.map((d) => <li key={d}>{d}</li>)}</ul>
            </div>
          </Section>

          <Section title="Rewards and prizes">
            <ul className="divide-y divide-line">
              {item.rewards.map((r) => (
                <li key={r.place} className="flex flex-wrap justify-between gap-2 py-3"><span className="font-semibold">{r.place}</span><span>{r.reward}</span></li>
              ))}
            </ul>
          </Section>

          {item.type === 'hackathon' && (
            <Section title="Suggested teammates">
              <p className="text-sm text-muted">Sample people, matched on the skills this event asks for.</p>
              <ul className="grid gap-3 sm:grid-cols-3">
                {matches.map((m) => (
                  <li key={m.name} className="grid content-start gap-2 rounded-3xl bg-space-950/45 p-4">
                    <div><h3>{m.name}</h3><p className="text-sm text-muted">{m.role}</p></div>
                    <ul className="flex flex-wrap gap-1">{m.skills.map((s) => <li key={s} className={`tag ${item.skills.includes(s) ? 'bg-cyan/15 text-steel' : ''}`}>{s}</li>)}</ul>
                    <button className="btn btn-secondary" disabled={invited.includes(m.name)} onClick={() => { setInvited([...invited, m.name]); toast(`Invite to ${m.name} noted (demo, nothing sent)`) }}>
                      <UserPlus aria-hidden className="size-4" />{invited.includes(m.name) ? 'Invited' : 'Invite'}
                    </button>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section title="Organiser">
            <h3>{item.organizer}</h3>
            <p>{item.organizerAbout}</p>
          </Section>

          <Section title="Questions">
            <div className="divide-y divide-line">
              {item.faqs.map((f) => (
                <details key={f.q} className="py-3">
                  <summary className="font-semibold">{f.q}</summary>
                  <p className="mt-2 text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </Section>
        </div>

        <aside aria-label="Registration" className="grid gap-4 lg:sticky lg:top-24">
          <div className="panel grid gap-4">
            <div className="flex items-center gap-4">
              <WindowArc item={item} size={76} />
              <div><p className="text-sm text-muted">Registration closes</p><p className="font-display text-lg font-bold">{formatDate(item.deadline)}</p></div>
            </div>
            <dl className="grid grid-cols-2 gap-3 border-y border-line py-4">
              <div><dt className="text-sm text-muted">Prize</dt><dd className="font-display font-bold">{prizeText(item)}</dd></div>
              <div><dt className="text-sm text-muted">Fee</dt><dd className="font-display font-bold">{money(item.feeInr)}</dd></div>
            </dl>
            <button className="btn btn-primary max-lg:hidden" onClick={register} disabled={!canRegister}>{registerLabel}</button>
            <div className="flex gap-2">
              <button className="btn btn-secondary flex-1" onClick={() => addToCalendar(item)}><CalendarPlus aria-hidden className="size-4" />Add to Calendar</button>
              <button className="btn btn-secondary btn-icon" onClick={share} aria-label="Share" title="Copy link"><Share2 aria-hidden className="size-4" /></button>
              <SaveButton item={item} />
            </div>
          </div>
        </aside>
      </div>

      <section className="grid gap-4">
        <h2>Related opportunities</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{related.map((o) => <OpportunityCard key={o.id} item={o} />)}</div>
      </section>

      <div className={`fixed inset-x-0 z-20 border-t border-line bg-glass p-3 lg:hidden ${user ? 'bottom-14' : 'bottom-0'}`}>
        <button className="btn btn-primary w-full" onClick={register} disabled={!canRegister}>{registerLabel}</button>
      </div>
      <RegistrationModal item={item} open={registering} onClose={() => setRegistering(false)} />
    </div>
  )
}
