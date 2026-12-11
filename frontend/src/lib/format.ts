import type { Opportunity, OpportunityStatus, OpportunityType } from '../types'

const DAY = 86_400_000

export const daysLeft = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / DAY)

export function statusOf(o: Pick<Opportunity, 'opensAt' | 'deadline'>): OpportunityStatus {
  if (new Date(o.deadline).getTime() < Date.now()) return 'closed'
  if (new Date(o.opensAt).getTime() > Date.now()) return 'upcoming'
  return daysLeft(o.deadline) <= 7 ? 'closing-soon' : 'open'
}

export const statusLabel: Record<OpportunityStatus, string> = {
  upcoming: 'Opens soon',
  open: 'Open',
  'closing-soon': 'Closing soon',
  closed: 'Closed',
}

export const typeLabel: Record<OpportunityType, string> = { hackathon: 'Hackathon', conference: 'Conference', competition: 'Competition' }
export const modeLabel = { online: 'Online', 'in-person': 'In person', hybrid: 'Hybrid' } as const
export const pathFor = (o: Pick<Opportunity, 'type' | 'id'>) => `/${o.type}s/${o.id}`

export function formatDate(iso: string, withYear = true) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: withYear ? 'numeric' : undefined })
}

export function money(inr: number) {
  if (!inr) return 'Free'
  if (inr >= 100_000) return `₹${+(inr / 100_000).toFixed(2)} lakh`
  return `₹${inr.toLocaleString('en-IN')}`
}

export const prizeText = (o: Opportunity) => (o.prizeInr ? money(o.prizeInr) : 'Certificate')
export const teamText = (o: Opportunity) => (o.teamMax === 1 ? 'Individual' : o.teamMin === o.teamMax ? `Team of ${o.teamMax}` : `${o.teamMin} to ${o.teamMax} people`)
export const placeText = (o: Opportunity) => (o.mode === 'online' ? 'Online' : `${o.city}, ${o.country}`)

export function deadlineText(iso: string) {
  const d = daysLeft(iso)
  if (new Date(iso).getTime() < Date.now()) return `Closed ${formatDate(iso, false)}`
  if (d <= 1) return 'Closes today'
  return `${d} days left`
}
