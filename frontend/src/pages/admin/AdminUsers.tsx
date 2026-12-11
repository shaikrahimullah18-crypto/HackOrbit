import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Badge, Loading, PageHeader } from '../../components/ui'
import { useToast } from '../../context/toast'
import { formatDate } from '../../lib/format'
import { api } from '../../services/api'
import type { AdminUser } from '../../types'

export function AdminUsers() {
  const client = useQueryClient()
  const toast = useToast()
  const [q, setQ] = useState('')
  const { data } = useQuery({ queryKey: ['admin', 'users'], queryFn: api.admin.users })
  const update = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<AdminUser> }) => api.admin.updateUser(id, patch),
    onSuccess: (next) => {
      client.setQueryData(['admin', 'users'], next)
      toast('User updated')
    },
  })
  if (!data) return <Loading />
  const shown = data.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <PageHeader title="Users" />
      <input type="search" className="input max-w-sm" aria-label="Search users" placeholder="Search by name or email" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="overflow-x-auto glass rounded-3xl" tabIndex={0} role="region" aria-label="User table">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-mist text-muted">
            <tr>{['Name', 'Role', 'Joined', 'Registrations', 'Status', 'Action'].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {shown.map((u) => (
              <tr key={u.id}>
                <th scope="row" className="px-4 py-2 font-semibold">{u.name}<span className="block font-normal text-muted">{u.email}</span></th>
                <td className="px-4 py-2">
                  <select className="input w-28" aria-label={`Role for ${u.name}`} value={u.role} onChange={(e) => update.mutate({ id: u.id, patch: { role: e.target.value as AdminUser['role'] } })}>
                    <option value="USER">User</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </td>
                <td className="px-4 py-2 whitespace-nowrap">{formatDate(u.joinedAt)}</td>
                <td className="px-4 py-2 tabular-nums">{u.registrations}</td>
                <td className="px-4 py-2"><Badge tone={u.status === 'active' ? 'good' : 'urgent'}>{u.status === 'active' ? 'Active' : 'Suspended'}</Badge></td>
                <td className="px-4 py-2">
                  <button className="btn btn-secondary" aria-label={`${u.status === 'active' ? 'Suspend' : 'Restore'} ${u.name}`} onClick={() => update.mutate({ id: u.id, patch: { status: u.status === 'active' ? 'suspended' : 'active' } })}>
                    {u.status === 'active' ? 'Suspend' : 'Restore'}
                  </button>
                </td>
              </tr>
            ))}
            {!shown.length && <tr><td colSpan={6} className="px-4 py-8 text-center text-muted">No users match that search.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
