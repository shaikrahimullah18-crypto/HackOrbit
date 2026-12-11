export type OpportunityType = 'hackathon' | 'conference' | 'competition'
export type Mode = 'online' | 'in-person' | 'hybrid'
export type Eligibility = 'Students' | 'Professionals' | 'Everyone'
export type OpportunityStatus = 'upcoming' | 'open' | 'closing-soon' | 'closed'

export interface TimelineItem {
  label: string
  date: string
  detail?: string
}

export interface Speaker {
  name: string
  role: string
  topic: string
}

export interface Session {
  day: string
  time: string
  title: string
  speaker: string
  room: string
}

export interface Round {
  name: string
  format: string
  date: string
  detail: string
}

export interface Opportunity {
  id: string
  type: OpportunityType
  title: string
  organizer: string
  organizerAbout: string
  summary: string
  category: string
  mode: Mode
  venue: string
  city: string
  country: string
  /** [longitude, latitude]. Absent for online events: never invent a location. */
  coords?: [number, number]
  postedAt: string
  opensAt: string
  deadline: string
  startDate: string
  endDate: string
  teamMin: number
  teamMax: number
  eligibility: Eligibility[]
  eligibilityNote: string
  skills: string[]
  prizeInr: number
  rewards: { place: string; reward: string }[]
  feeInr: number
  documents: string[]
  timeline: TimelineItem[]
  faqs: { q: string; a: string }[]
  published: boolean
  speakers?: Speaker[]
  sessions?: Session[]
  rounds?: Round[]
  rules?: string[]
  submission?: string[]
}

export type SortKey = 'relevance' | 'newest' | 'deadline' | 'prize'
export type ViewKey = 'grid' | 'list' | 'map'

export interface DiscoveryFilters {
  q: string
  type: string
  category: string
  mode: string
  eligibility: string
  date: string
  location: string
  prize: string
  fee: string
  status: string
  sort: SortKey
  page: number
}

export interface Page<T> {
  items: T[]
  total: number
  page: number
  pages: number
}

export interface User {
  id: string
  name: string
  email: string
  role: 'USER' | 'ADMIN'
}

export interface Profile {
  name: string
  email: string
  phone: string
  city: string
  headline: string
  about: string
  college: string
  skills: string[]
  interests: string[]
  emailAlerts: boolean
  deadlineReminders: boolean
  publicProfile: boolean
}

export type ApplicationStatus = 'pending' | 'approved' | 'rejected' | 'withdrawn'

export interface Application {
  id: string
  opportunityId: string
  appliedAt: string
  status: ApplicationStatus
  team: string
}

export interface Certificate {
  id: string
  title: string
  issuer: string
  issuedAt: string
  credential: string
}

export interface Notification {
  id: string
  category: 'deadline' | 'application' | 'community' | 'platform'
  title: string
  body: string
  at: string
  read: boolean
  link: string
}

export interface Comment {
  id: string
  author: string
  body: string
  at: string
}

export interface Post {
  id: string
  author: string
  title: string
  body: string
  tags: string[]
  at: string
  comments: Comment[]
}

export interface RoadmapStep {
  title: string
  detail: string
  tasks: { id: string; label: string }[]
}

export interface LabPlan {
  reply: string
  roadmap: RoadmapStep[]
  sources: { title: string; note: string; verified: boolean }[]
}

export interface ChatMessage {
  role: 'you' | 'assistant'
  text: string
}

export interface AdminUser {
  id: string
  name: string
  email: string
  role: 'USER' | 'ADMIN'
  status: 'active' | 'suspended'
  joinedAt: string
  registrations: number
}
