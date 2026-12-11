// DEMO DATA for accounts, activity, community and administration.
import type { AdminUser, Application, Certificate, Notification, Post, Profile, User } from '../types'
import { daysFromNow } from './opportunities'

/** Mock-only sign-in values. No real authentication happens in this frontend. */
export const demoAccounts: { user: User; password: string }[] = [
  { user: { id: 'u-demo', name: 'Aarav Sharma', email: 'demo@hackorbit.test', role: 'USER' }, password: 'orbit-demo-1' },
  { user: { id: 'u-admin', name: 'Meera Iyer', email: 'admin@hackorbit.test', role: 'ADMIN' }, password: 'orbit-admin-1' },
]

export const seedProfile: Profile = {
  name: 'Aarav Sharma',
  email: 'demo@hackorbit.test',
  phone: '',
  city: 'Vijayawada',
  headline: 'Third-year computer science student',
  about: 'I like building small, reliable tools and learning in public.',
  college: '',
  skills: ['React', 'Python', 'Security'],
  interests: ['Climate', 'AI & ML'],
  emailAlerts: true,
  deadlineReminders: true,
  publicProfile: false,
}

export const seedApplications: Application[] = [
  { id: 'app-1', opportunityId: 'monsoon-hack', appliedAt: daysFromNow(-6), status: 'approved', team: 'Tide Table' },
  { id: 'app-2', opportunityId: 'data-cup', appliedAt: daysFromNow(-3), status: 'pending', team: 'Bus Factor' },
  { id: 'app-3', opportunityId: 'campus-secure', appliedAt: daysFromNow(-20), status: 'rejected', team: 'Port 443' },
  { id: 'app-4', opportunityId: 'devsouth-summit', appliedAt: daysFromNow(-8), status: 'withdrawn', team: 'Individual' },
]

export const certificates: Certificate[] = [
  { id: 'c-1', title: 'Winter Web Hack: Finalist', issuer: 'Deccan Dev Circle', issuedAt: daysFromNow(-240), credential: 'HO-DEMO-7F3A21' },
  { id: 'c-2', title: 'Open Source Days: Contributor', issuer: 'Lakeshore Maintainers', issuedAt: daysFromNow(-130), credential: 'HO-DEMO-91BC04' },
  { id: 'c-3', title: 'Algorithm League: Round 2', issuer: 'Chennai Code Society', issuedAt: daysFromNow(-65), credential: 'HO-DEMO-2D8E55' },
]

export const seedNotifications: Notification[] = [
  { id: 'n-1', category: 'deadline', title: 'Monsoon Build Sprint closes in 3 days', body: 'Confirm your team list before registration closes.', at: daysFromNow(-0.05), read: false, link: '/hackathons/monsoon-hack' },
  { id: 'n-2', category: 'application', title: 'Application approved', body: 'Team Tide Table is in for Monsoon Build Sprint.', at: daysFromNow(-1), read: false, link: '/activity' },
  { id: 'n-3', category: 'community', title: 'New comment on your post', body: 'Someone replied to your question about finding teammates.', at: daysFromNow(-2), read: false, link: '/conferences?tab=community' },
  { id: 'n-4', category: 'platform', title: 'Welcome to HackOrbit', body: 'Add your skills to get better recommendations.', at: daysFromNow(-9), read: true, link: '/profile/edit' },
]

export const seedPosts: Post[] = [
  {
    id: 'p-1', author: 'Fatima Sheikh', title: 'Looking for a backend teammate in Hyderabad', body: 'We have design and frontend covered for the climate sprint. Java or Python both work.', tags: ['teammates', 'hyderabad'], at: daysFromNow(-1),
    comments: [{ id: 'cm-1', author: 'Rohit Menon', body: 'I can take the API side. Which track are you picking?', at: daysFromNow(-0.5) }],
  },
  {
    id: 'p-2', author: 'Daniel Okoro', title: 'How do you scope a demo for 36 hours?', body: 'We always build too much. What do you cut first?', tags: ['advice', 'planning'], at: daysFromNow(-4),
    comments: [{ id: 'cm-2', author: 'Sana Qureshi', body: 'Write the demo script first. Anything not in the script waits.', at: daysFromNow(-3) }],
  },
  { id: 'p-3', author: 'Lena Hoffmann', title: 'Notes from last year’s infrastructure weekend', body: 'Bring a problem you already understand. Setup time is the real enemy.', tags: ['experience', 'open-source'], at: daysFromNow(-8), comments: [] },
]

const names = ['Aarav Sharma', 'Meera Iyer', 'Fatima Sheikh', 'Rohit Menon', 'Daniel Okoro', 'Sana Qureshi', 'Lena Hoffmann', 'Kiran Das', 'Nisha Verma', 'Omar Haddad', 'Grace Mwangi', 'Vikram Bose']

export const seedAdminUsers: AdminUser[] = names.map((name, i) => ({
  id: `au-${i + 1}`,
  name,
  email: `${name.split(' ')[0].toLowerCase()}@example.com`,
  role: i === 1 ? 'ADMIN' : 'USER',
  status: i === 9 ? 'suspended' : 'active',
  joinedAt: daysFromNow(-12 * (i + 2)),
  registrations: (i * 5 + 3) % 11,
}))

export const registrationsByMonth = [
  { month: 'Jul', value: 142 }, { month: 'Aug', value: 188 }, { month: 'Sep', value: 251 },
  { month: 'Oct', value: 233 }, { month: 'Nov', value: 316 }, { month: 'Dec', value: 188 },
]
