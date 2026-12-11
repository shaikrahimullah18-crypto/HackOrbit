/**
 * The only module the UI uses to read or change data.
 *
 * Today every function is served from typed demo data plus localStorage.
 * To connect the backend, replace a function body with a request to the path
 * noted above it (see ../../../docs/api.md) and keep the return type.
 * Notes marked "proposed" are endpoints the contract does not define yet.
 */
import { certificates, demoAccounts, registrationsByMonth, seedAdminUsers, seedApplications, seedNotifications, seedPosts, seedProfile } from '../data/account'
import { seedOpportunities } from '../data/opportunities'
import { applyFilters, paginate } from '../lib/discovery'
import type { AdminUser, Application, ChatMessage, DiscoveryFilters, LabPlan, Notification, Opportunity, Post, Profile, User } from '../types'
import { answerFor, planFor } from './labMock'
import { read, write } from './store'

const wait = <T,>(value: T, ms = 220) => new Promise<T>((resolve) => setTimeout(() => resolve(value), ms))
const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`

const opportunities = () => read<Opportunity[]>('opportunities', seedOpportunities)
const live = () => opportunities().filter((o) => o.published)
const applications = () => read<Application[]>('applications', seedApplications)
const posts = () => read<Post[]>('posts', seedPosts)
const notifications = () => read<Notification[]>('notifications', seedNotifications)
const adminUsers = () => read<AdminUser[]>('admin-users', seedAdminUsers)
const savedIds = () => read<string[]>('saved', ['agent-forge', 'berlin-open'])
const recentIds = () => read<string[]>('recent', ['fin-orbit', 'data-cup'])
const accounts = () => read('accounts', demoAccounts)

export const api = {
  /* ---- auth: POST /auth/login, POST /auth/register ---- */
  async login(email: string, password: string): Promise<User> {
    await wait(null, 600)
    const found = accounts().find((a) => a.user.email === email.trim().toLowerCase() && a.password === password)
    if (!found) throw new Error('That email and password do not match. Check them or use the demo account.')
    return found.user
  },
  async register(name: string, email: string, password: string): Promise<User> {
    await wait(null, 600)
    const all = accounts()
    const address = email.trim().toLowerCase()
    if (all.some((a) => a.user.email === address)) throw new Error('An account with this email already exists. Log in instead.')
    const user: User = { id: uid('u'), name: name.trim(), email: address, role: 'USER' }
    write('accounts', [...all, { user, password }])
    write('profile', { ...seedProfile, name: user.name, email: address, headline: '', about: '', skills: [], interests: [], city: '' })
    return user
  },

  /* ---- opportunities: GET /hackathons (conferences and competitions are proposed) ---- */
  search: (filters: DiscoveryFilters) => {
    const all = applyFilters(live(), filters)
    return wait({ ...paginate(all, filters.page), all })
  },
  all: () => wait(live()),
  async get(id: string) {
    const found = live().find((o) => o.id === id)
    await wait(null)
    if (!found) throw new Error('This opportunity does not exist or is no longer published.')
    return found
  },
  markViewed: (id: string) => wait(write('recent', [id, ...recentIds().filter((x) => x !== id)].slice(0, 6)), 0),
  recent: () => wait(recentIds()),

  /* ---- GET/POST/DELETE /users/me/saved-hackathons ---- */
  saved: () => wait(savedIds(), 0),
  toggleSaved: (id: string) => {
    const now = savedIds()
    return wait(write('saved', now.includes(id) ? now.filter((x) => x !== id) : [id, ...now]), 0)
  },

  /* ---- proposed: registrations ---- */
  applications: () => wait(applications()),
  register_for: (opportunityId: string, team: string) => {
    const entry: Application = { id: uid('app'), opportunityId, team, appliedAt: new Date().toISOString(), status: 'pending' }
    write('applications', [entry, ...applications().filter((a) => a.opportunityId !== opportunityId)])
    return wait(entry, 700)
  },
  withdraw: (id: string) =>
    wait(write('applications', applications().map((a) => (a.id === id ? { ...a, status: 'withdrawn' as const } : a)))),
  certificates: () => wait(certificates),

  /* ---- GET/PATCH /users/me ---- */
  profile: () => wait(read<Profile>('profile', seedProfile)),
  saveProfile: (profile: Profile) => wait(write('profile', profile), 500),

  /* ---- GET /notifications, PATCH /notifications/{id}/read ---- */
  notifications: () => wait(notifications()),
  markRead: (id: string) => wait(write('notifications', notifications().map((n) => (n.id === id ? { ...n, read: true } : n))), 0),
  markAllRead: () => wait(write('notifications', notifications().map((n) => ({ ...n, read: true })))),

  /* ---- proposed: community ---- */
  posts: () => wait(posts()),
  createPost: (post: Pick<Post, 'title' | 'body' | 'tags' | 'author'>) =>
    wait(write('posts', [{ ...post, id: uid('p'), at: new Date().toISOString(), comments: [] }, ...posts()])),
  addComment: (postId: string, author: string, body: string) =>
    wait(write('posts', posts().map((p) => (p.id === postId ? { ...p, comments: [...p.comments, { id: uid('cm'), author, body, at: new Date().toISOString() }] } : p)))),

  /* ---- roadmap + mentor: POST /problems/{id}/roadmaps, POST /workspaces/{id}/mentor/chat ---- */
  generatePlan: (idea: string): Promise<LabPlan> => wait(planFor(idea), 900),
  askMentor: (question: string): Promise<ChatMessage> => wait({ role: 'assistant' as const, text: answerFor(question) }, 700),

  /* ---- admin: GET /admin/dashboard (user and event management are proposed) ---- */
  admin: {
    opportunities: () => wait(opportunities()),
    saveOpportunity: (item: Opportunity) => {
      const all = opportunities()
      const exists = all.some((o) => o.id === item.id)
      return wait(write('opportunities', exists ? all.map((o) => (o.id === item.id ? item : o)) : [item, ...all]), 400)
    },
    users: () => wait(adminUsers()),
    updateUser: (id: string, patch: Partial<AdminUser>) =>
      wait(write('admin-users', adminUsers().map((u) => (u.id === id ? { ...u, ...patch } : u)))),
    registrationsByMonth: () => wait(registrationsByMonth),
  },
}
