import { CalendarRange, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'

const links = [
  { to: '/admin/opportunities', label: 'Opportunities', icon: CalendarRange },
  { to: '/admin/users', label: 'Users', icon: Users },
]

export function AdminLayout() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <nav aria-label="Admin" className="glass flex gap-1 overflow-x-auto rounded-3xl p-2 lg:sticky lg:top-24 lg:grid">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className="flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold text-muted transition-colors hover:text-ink aria-[current=page]:bg-accent aria-[current=page]:text-space-950">
            <Icon aria-hidden className="size-4" />{label}
          </NavLink>
        ))}
      </nav>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <Outlet />
      </div>
    </div>
  )
}
