import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, CalendarClock, CheckCheck, FileCheck2, MessagesSquare } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { EmptyState, Loading, PageHeader } from '../components/ui'
import { useToast } from '../context/toast'
import { formatDate } from '../lib/format'
import { api } from '../services/api'

const icons = { deadline: CalendarClock, application: FileCheck2, community: MessagesSquare, platform: Bell } as const

export function NotificationsPage() {
  const [params, setParams] = useSearchParams()
  const filter = params.get('show') ?? ''
  const client = useQueryClient()
  const toast = useToast()
  const { data } = useQuery({ queryKey: ['notifications'], queryFn: api.notifications })
  const markRead = useMutation({ mutationFn: api.markRead, onSuccess: (next) => client.setQueryData(['notifications'], next) })
  const markAll = useMutation({
    mutationFn: api.markAllRead,
    onSuccess: (next) => {
      client.setQueryData(['notifications'], next)
      toast('All notifications marked as read')
    },
  })

  if (!data) return <Loading />
  const unread = data.filter((n) => !n.read).length
  const shown = data.filter((n) => !filter || (filter === 'unread' ? !n.read : n.category === filter))
  const options = [['', 'All'], ['unread', `Unread (${unread})`], ['deadline', 'Deadlines'], ['application', 'Applications'], ['community', 'Community'], ['platform', 'Platform']]

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader title="Notifications">
        <button className="btn btn-secondary" disabled={!unread || markAll.isPending} onClick={() => markAll.mutate()}><CheckCheck aria-hidden className="size-4" />Mark all as read</button>
      </PageHeader>
      <div role="group" aria-label="Show" className="flex flex-wrap gap-2">
        {options.map(([value, label]) => <button key={value} className="chip" aria-pressed={filter === value} onClick={() => setParams(value ? { show: value } : {})}>{label}</button>)}
      </div>
      {!shown.length ? (
        <EmptyState title="You are all caught up" body="New deadlines, application updates and replies will show up here." />
      ) : (
        <ul className="glass divide-y divide-line overflow-hidden rounded-[2rem]">
          {shown.map((n) => {
            const Icon = icons[n.category]
            return (
              <li key={n.id} className={`flex gap-4 p-5 sm:p-6 ${n.read ? '' : 'bg-accent-soft'}`}>
                <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-full ${n.read ? 'bg-mist text-muted' : 'bg-accent text-space-950'}`}><Icon className="size-5" /></span>
                <div className="grid min-w-0 flex-1 gap-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h2 className="text-base">{n.title}{!n.read && <span className="sr-only">, unread</span>}</h2>
                    <p className="text-xs text-muted capitalize">{n.category}, {formatDate(n.at)}</p>
                  </div>
                  <p className="text-sm text-space-200">{n.body}</p>
                  <div className="mt-1 flex flex-wrap gap-4 text-sm">
                    <Link className="link" to={n.link} onClick={() => !n.read && markRead.mutate(n.id)}>Open</Link>
                    {!n.read && <button className="link" onClick={() => markRead.mutate(n.id)}>Mark as read</button>}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
