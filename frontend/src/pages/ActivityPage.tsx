import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BadgeCheck, CalendarPlus, Download, Eye } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Badge, EmptyState, Loading, Modal, PageHeader, Tabs } from '../components/ui'
import { useAuth } from '../context/auth'
import { useToast } from '../context/toast'
import { addToCalendar, certificateSvg, downloadCertificate } from '../lib/files'
import { formatDate, pathFor, placeText } from '../lib/format'
import { api } from '../services/api'
import type { ApplicationStatus, Certificate } from '../types'

const tone: Record<ApplicationStatus, 'violet' | 'good' | 'urgent' | 'neutral'> = { pending: 'violet', approved: 'good', rejected: 'urgent', withdrawn: 'neutral' }
type Tab = 'applications' | 'registered' | 'certificates'

function StatusBadge({ status }: { status: ApplicationStatus }) {
  return <Badge tone={tone[status]}><span className="capitalize">{status}</span></Badge>
}

export function ActivityPage() {
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') ?? 'applications') as Tab
  const filter = params.get('status') ?? ''
  const client = useQueryClient()
  const toast = useToast()
  const { user } = useAuth()
  const [preview, setPreview] = useState<Certificate>()
  const [verified, setVerified] = useState<string[]>([])
  const { data: applications } = useQuery({ queryKey: ['applications'], queryFn: api.applications })
  const { data: all } = useQuery({ queryKey: ['opportunities'], queryFn: api.all })
  const { data: certificates = [] } = useQuery({ queryKey: ['certificates'], queryFn: api.certificates })
  const withdraw = useMutation({
    mutationFn: api.withdraw,
    onSuccess: (next) => {
      client.setQueryData(['applications'], next)
      toast('Application withdrawn')
    },
  })

  if (!applications || !all) return <Loading />
  const find = (id: string) => all.find((o) => o.id === id)
  const registered = applications.filter((a) => a.status === 'approved' || a.status === 'pending')
  const shown = applications.filter((a) => !filter || a.status === filter)
  const holder = user?.name ?? 'Participant'
  const explore = <Link className="btn btn-primary" to="/hackathons">Browse hackathons</Link>

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader title="My activity" intro="Applications, upcoming registrations and the certificates you have earned." />
      <dl className="grid grid-cols-3 gap-3">
        {[['Applications', applications.length], ['Registered', registered.length], ['Certificates', certificates.length]].map(([term, n]) => (
          <div key={term} className="glass rounded-3xl px-5 py-4"><dt className="text-sm text-muted">{term}</dt><dd className="font-display text-3xl font-bold text-white tabular-nums">{n}</dd></div>
        ))}
      </dl>
      <Tabs
        label="Activity sections"
        value={tab}
        onChange={(id) => setParams({ tab: id })}
        tabs={[
          { id: 'applications', label: 'Applications', count: applications.length },
          { id: 'registered', label: 'Registered Hackathons', count: registered.length },
          { id: 'certificates', label: 'Certificates', count: certificates.length },
        ]}
      />

      {tab === 'applications' && (
        <>
          <div role="group" aria-label="Application status" className="flex flex-wrap gap-2">
            {['', 'pending', 'approved', 'rejected', 'withdrawn'].map((s) => (
              <button key={s} className="chip capitalize" aria-pressed={filter === s} onClick={() => setParams(s ? { tab, status: s } : { tab })}>{s || 'All'}</button>
            ))}
          </div>
          {!shown.length ? (
            <EmptyState title="No applications here" body="Applications with this status will be listed here.">{explore}</EmptyState>
          ) : (
            <ul className="grid gap-3">
              {shown.map((a) => {
                const item = find(a.opportunityId)
                if (!item) return null
                return (
                  <li key={a.id} className="panel flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg"><Link className="hover:text-accent-deep" to={pathFor(item)}>{item.title}</Link></h2>
                      <p className="text-sm text-muted">Applied {formatDate(a.appliedAt)}. Team: {a.team}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={a.status} />
                      {a.status === 'pending' && <button className="btn btn-secondary" disabled={withdraw.isPending} onClick={() => withdraw.mutate(a.id)}>Withdraw application</button>}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}

      {tab === 'registered' &&
        (!registered.length ? (
          <EmptyState title="No registrations yet" body="Register for an event and it will appear here with a calendar download.">{explore}</EmptyState>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {registered.map((a) => {
              const item = find(a.opportunityId)
              if (!item) return null
              return (
                <li key={a.id} className="panel grid content-start gap-3">
                  <StatusBadge status={a.status} />
                  <h2 className="text-lg"><Link className="hover:text-accent-deep" to={pathFor(item)}>{item.title}</Link></h2>
                  <p className="text-sm text-muted">{formatDate(item.startDate)}, {placeText(item)}</p>
                  <button className="btn btn-secondary w-fit" onClick={() => addToCalendar(item)}><CalendarPlus aria-hidden className="size-4" />Add to Calendar</button>
                </li>
              )
            })}
          </ul>
        ))}

      {tab === 'certificates' && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {certificates.map((c) => (
            <li key={c.id} className="panel grid content-start gap-3">
              <h2 className="text-lg">{c.title}</h2>
              <p className="text-sm text-muted">{c.issuer}, {formatDate(c.issuedAt)}</p>
              {verified.includes(c.id) && <p role="status" className="flex gap-2 text-sm font-medium text-good"><BadgeCheck aria-hidden className="size-5 shrink-0" />Matches the demo record {c.credential}</p>}
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-secondary" onClick={() => setPreview(c)}><Eye aria-hidden className="size-4" />Preview</button>
                <button className="btn btn-secondary" onClick={() => setVerified([...verified, c.id])}><BadgeCheck aria-hidden className="size-4" />Verify</button>
                <button className="btn btn-secondary" onClick={() => downloadCertificate(c, holder)}><Download aria-hidden className="size-4" />Download</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal title="Certificate preview" open={!!preview} onClose={() => setPreview(undefined)}>
        {preview && <img className="w-full rounded-xl" alt={`Certificate for ${holder}: ${preview.title}`} src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(certificateSvg(preview, holder))}`} />}
      </Modal>
    </div>
  )
}
