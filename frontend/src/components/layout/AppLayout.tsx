import { useQuery } from '@tanstack/react-query'
import { Activity, Bell, Bot, Building2, FlaskConical, Home, Info, LogOut, Mail, Menu, Plus, Search, Shield, Trophy, User, X, Code2, type LucideIcon } from 'lucide-react'
import { Suspense, useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../context/auth'
import { api } from '../../services/api'
import { Loading } from '../ui'

export interface NavItem { to: string; label: string; icon: LucideIcon }

/** The sidebar, in the order people reach for it. */
export const sidebarItems: NavItem[] = [
  { to: '/hackathons', label: 'Hackathons', icon: Code2 },
  { to: '/competitions', label: 'Competitions', icon: Trophy },
  { to: '/conferences', label: 'Conferences', icon: Building2 },
  { to: '/lab', label: 'AI Lab Project', icon: FlaskConical },
  { to: '/assistant', label: 'AI Assistant', icon: Bot },
  { to: '/activity', label: 'My Activity', icon: Activity },
  { to: '/about', label: 'About', icon: Info },
  { to: '/about#contact', label: 'Contact Us', icon: Mail },
]

export function ProtectedRoute({ children, admin }: { children: ReactNode; admin?: boolean }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />
  return children
}

/** Three stacked pills, the same shape as the palette: a small mark that reads as an orbit shell. */
export function Logo() {
  return (
    <Link to="/" className="flex w-fit items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-space-100">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect x="3" y="4" width="26" height="7" rx="3.5" fill="#26343f" />
        <rect x="3" y="12.5" width="26" height="7" rx="3.5" fill="#8a9ba6" />
        <rect x="3" y="21" width="26" height="7" rx="3.5" fill="#ccd3d6" />
      </svg>
      HackOrbit
    </Link>
  )
}

const linkClass = 'flex min-h-11 items-center gap-3 rounded-full px-4 text-sm font-semibold text-space-300 transition-colors hover:bg-accent-soft hover:text-white aria-[current=page]:bg-accent aria-[current=page]:text-space-950'

function Items({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const { pathname, hash } = useLocation()
  return (
    <>
      {items.map(({ to, label, icon: Icon }) => {
        // "Contact Us" shares a page with "About": only the one matching the hash is current.
        const here = to.includes('#') ? pathname + hash === to : to === '/about' ? pathname === '/about' && hash !== '#contact' : pathname === to || pathname.startsWith(`${to}/`)
        return (
          <Link key={to} to={to} onClick={onNavigate} aria-current={here ? 'page' : undefined} className={linkClass}>
            <Icon aria-hidden className="size-5 shrink-0" />
            {label}
          </Link>
        )
      })}
    </>
  )
}

function Sidebar() {
  const { user } = useAuth()
  const items = user?.role === 'ADMIN' ? [...sidebarItems.slice(0, 6), { to: '/admin', label: 'Admin', icon: Shield }, ...sidebarItems.slice(6)] : sidebarItems
  return (
    <aside className="hidden lg:block">
      <div className="sticky top-0 h-dvh p-3 pr-0">
        <div className="glass flex h-full flex-col gap-6 rounded-[2rem] bg-space-950/50 p-4">
          <div className="px-2 pt-2"><Logo /></div>
          <nav aria-label="Sections" className="grid content-start gap-1 overflow-y-auto">
            <Items items={items} />
          </nav>
          <p className="mt-auto px-3 pb-1 text-xs text-muted">Every event shown is fictional demo data.</p>
        </div>
      </div>
    </aside>
  )
}

function Topbar() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const { data: notes = [] } = useQuery({ queryKey: ['notifications'], queryFn: api.notifications, enabled: !!user })
  const unread = notes.filter((n) => !n.read).length
  useEffect(() => setOpen(false), [location.pathname])

  const search = (e: FormEvent) => {
    e.preventDefault()
    navigate(query.trim() ? `/hackathons?q=${encodeURIComponent(query.trim())}` : '/hackathons')
  }
  const signOut = () => {
    // Leave protected pages first so the route guard does not redirect to login.
    navigate('/')
    window.setTimeout(logout)
  }
  const mobile = [{ to: '/', label: 'Home', icon: Home }, ...sidebarItems, ...(user?.role === 'ADMIN' ? [{ to: '/admin', label: 'Admin', icon: Shield }] : []), ...(user ? [{ to: '/profile', label: 'Profile', icon: User }] : [])]

  return (
    <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6 lg:pl-6">
      <div className="glass rounded-[1.75rem] bg-space-950/60">
        <div className="flex h-16 items-center gap-3 pr-3 pl-4 sm:pl-5">
          <div className="lg:hidden"><Logo /></div>
          <nav aria-label="Main" className="hidden lg:block">
            <NavLink to="/" end className="flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-space-300 transition-colors hover:text-white aria-[current=page]:bg-accent aria-[current=page]:text-space-950">
              <Home aria-hidden className="size-4" />Home
            </NavLink>
          </nav>
          <form role="search" onSubmit={search} className="relative ml-auto hidden w-full max-w-md md:block">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
            <input className="input min-h-10 rounded-full pl-10" type="search" aria-label="Search hackathons" placeholder="Search hackathons, skills or cities" value={query} onChange={(e) => setQuery(e.target.value)} />
          </form>
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <Link to="/post" className="btn btn-secondary btn-icon sm:w-auto sm:px-4" aria-label="New post">
              <Plus aria-hidden className="size-4" /><span className="max-sm:hidden">Post</span>
            </Link>
            {user ? (
              <>
                <Link to="/notifications" className="btn btn-icon btn-ghost relative" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}>
                  <Bell aria-hidden className="size-5" />
                  {unread > 0 && <span aria-hidden className="absolute top-1.5 right-1.5 grid size-4 place-items-center rounded-full bg-accent text-[10px] font-bold text-space-950">{unread}</span>}
                </Link>
                <Link to="/profile" className="btn btn-ghost max-sm:hidden">
                  <User aria-hidden className="size-5" />
                  {user.name.split(' ')[0]}
                </Link>
                <button onClick={signOut} className="btn btn-icon btn-ghost max-lg:hidden" aria-label="Log out" title="Log out">
                  <LogOut aria-hidden className="size-5" />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost">Log in</Link>
                <Link to="/signup" className="btn btn-primary max-sm:hidden">Sign up</Link>
              </>
            )}
            <button className="btn btn-icon btn-ghost lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label="Menu">
              {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
            </button>
          </div>
        </div>
        {open && (
          <nav id="mobile-menu" aria-label="Mobile" className="grid gap-1 border-t border-line p-3 lg:hidden">
            <Items items={mobile} onNavigate={() => setOpen(false)} />
            {user && <button className={`${linkClass} w-full`} onClick={signOut}><LogOut aria-hidden className="size-5" />Log out</button>}
          </nav>
        )}
      </div>
    </header>
  )
}

function BottomNav() {
  const { user } = useAuth()
  if (!user) return null
  const items = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/hackathons', label: 'Hackathons', icon: Code2 },
    { to: '/activity', label: 'Activity', icon: Activity },
    { to: '/profile', label: 'Profile', icon: User },
  ]
  return (
    <nav aria-label="Quick" className="glass fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 rounded-t-3xl bg-space-950/80 pb-[env(safe-area-inset-bottom)] lg:hidden">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/'} className="grid min-h-14 place-items-center content-center gap-0.5 text-xs font-semibold text-muted aria-[current=page]:text-white">
          <Icon aria-hidden className="size-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-space-950/50 text-space-300">
      <div className="shell flex flex-wrap items-center justify-between gap-4 py-8 text-sm">
        <p>HackOrbit. Every event shown here is fictional demo data.</p>
        <nav aria-label="Footer" className="flex flex-wrap gap-5">
          <Link to="/about" className="hover:text-white">About</Link>
          <Link to="/about#contact" className="hover:text-white">Contact us</Link>
          <Link to="/login" className="hover:text-white">Log in</Link>
        </nav>
      </div>
    </footer>
  )
}

export function AppLayout() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17.5rem_minmax(0,1fr)]">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-space-950">Skip to content</a>
      <Sidebar />
      <div className={`flex min-h-dvh min-w-0 flex-col ${user ? 'max-lg:pb-14' : ''}`}>
        <Topbar />
        <main id="content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 outline-none sm:px-6 lg:px-6">
          <div key={pathname} className="settle">
            <Suspense fallback={<Loading />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
        <Footer />
      </div>
      <BottomNav />
    </div>
  )
}
