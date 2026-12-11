import type { DiscoveryFilters, Opportunity, Page } from '../types'
import { daysLeft, statusOf } from './format'

export const PAGE_SIZE = 9

export const defaultFilters: DiscoveryFilters = {
  q: '', type: '', category: '', mode: '', eligibility: '', date: '', location: '', prize: '', fee: '', status: '', sort: 'relevance', page: 1,
}

function relevance(o: Opportunity, q: string) {
  let score = 0
  if (q) {
    if (o.title.toLowerCase().includes(q)) score += 100
    if (o.skills.some((s) => s.toLowerCase().includes(q))) score += 40
    if (o.category.toLowerCase().includes(q)) score += 30
  }
  const status = statusOf(o)
  if (status === 'closed') score -= 200
  if (status === 'closing-soon') score += 20
  if (status === 'open') score += 10
  return score - Math.max(daysLeft(o.deadline), 0) / 10
}

export function applyFilters(all: Opportunity[], f: DiscoveryFilters): Opportunity[] {
  const q = f.q.trim().toLowerCase()
  const items = all.filter((o) => {
    if (q && ![o.title, o.organizer, o.summary, o.category, o.city, o.country, ...o.skills].join(' ').toLowerCase().includes(q)) return false
    if (f.type && o.type !== f.type) return false
    if (f.category && o.category !== f.category) return false
    if (f.mode && o.mode !== f.mode) return false
    if (f.eligibility && !o.eligibility.includes(f.eligibility as Opportunity['eligibility'][number]) && !o.eligibility.includes('Everyone')) return false
    if (f.date) {
      const d = daysLeft(o.startDate)
      if (d < 0 || d > Number(f.date)) return false
    }
    if (f.location && o.country !== f.location) return false
    if (f.prize && o.prizeInr < Number(f.prize)) return false
    if (f.fee === 'free' && o.feeInr > 0) return false
    if (f.fee === 'paid' && o.feeInr === 0) return false
    if (f.status && statusOf(o) !== f.status) return false
    return true
  })

  const time = (iso: string) => new Date(iso).getTime()
  const isClosed = (o: Opportunity) => Number(statusOf(o) === 'closed')
  return items.sort((a, b) => {
    if (f.sort === 'newest') return time(b.postedAt) - time(a.postedAt)
    if (f.sort === 'deadline') return isClosed(a) - isClosed(b) || time(a.deadline) - time(b.deadline)
    if (f.sort === 'prize') return b.prizeInr - a.prizeInr
    return relevance(b, q) - relevance(a, q)
  })
}

export function paginate<T>(items: T[], page: number, size = PAGE_SIZE): Page<T> {
  const pages = Math.max(1, Math.ceil(items.length / size))
  const current = Math.min(Math.max(1, page || 1), pages)
  return { items: items.slice((current - 1) * size, current * size), total: items.length, page: current, pages }
}
