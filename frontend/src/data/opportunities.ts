// DEMO DATA. Organisations and events are fictional.
// Dates are offsets from today so statuses stay meaningful whenever the demo runs.
import type { Opportunity, OpportunityType } from '../types'

const DAY = 86_400_000
export const daysFromNow = (n: number) => new Date(Date.now() + n * DAY).toISOString()

type Seed = Pick<
  Opportunity,
  'id' | 'type' | 'title' | 'organizer' | 'summary' | 'category' | 'mode' | 'city' | 'country' | 'coords' | 'skills' | 'prizeInr' | 'feeInr'
> & {
  /** days until registration closes (negative = closed) */
  closes: number
  /** days until registration opens (negative = already open) */
  opens?: number
  venue?: string
  team?: [number, number]
  who?: Opportunity['eligibility']
  extra?: Partial<Opportunity>
}

const documentsFor: Record<OpportunityType, string[]> = {
  hackathon: ['Government or college ID', 'Résumé (PDF)', 'Team member list'],
  conference: ['Government or college ID'],
  competition: ['Government or college ID', 'Student or employment proof'],
}

function build(s: Seed): Opportunity {
  const opens = s.opens ?? -14
  const start = Math.max(s.closes, opens) + 9
  const end = start + (s.type === 'competition' ? 30 : 2)
  const [teamMin, teamMax] = s.team ?? (s.type === 'conference' ? [1, 1] : [2, 4])
  const online = s.mode === 'online'
  const { closes, opens: _o, venue, team: _t, who, extra, ...rest } = s
  const prize = s.prizeInr
  return {
    ...rest,
    organizerAbout: `${s.organizer} is a fictional organiser used for this demo. It runs community events focused on ${s.category.toLowerCase()}.`,
    venue: venue ?? (online ? 'Online' : 'Main campus hall'),
    postedAt: daysFromNow(opens - 3),
    opensAt: daysFromNow(opens),
    deadline: daysFromNow(closes),
    startDate: daysFromNow(start),
    endDate: daysFromNow(end),
    teamMin,
    teamMax,
    eligibility: who ?? ['Students', 'Professionals'],
    eligibilityNote:
      (who ?? []).includes('Students') && (who ?? []).length === 1
        ? 'Open to students enrolled in any recognised college or university.'
        : 'Open to participants aged 18 or older. Teams may mix colleges and companies.',
    rewards: prize
      ? [
          { place: 'Winner', reward: `₹${Math.round(prize * 0.5).toLocaleString('en-IN')} and mentorship` },
          { place: 'Runner-up', reward: `₹${Math.round(prize * 0.3).toLocaleString('en-IN')}` },
          { place: 'Third place', reward: `₹${Math.round(prize * 0.2).toLocaleString('en-IN')}` },
          { place: 'Everyone who finishes', reward: 'Participation certificate' },
        ]
      : [{ place: 'All attendees', reward: 'Attendance certificate and session recordings' }],
    documents: documentsFor[s.type],
    timeline: [
      { label: 'Registration opens', date: daysFromNow(opens) },
      { label: 'Registration closes', date: daysFromNow(closes), detail: 'Late entries are not accepted.' },
      { label: s.type === 'conference' ? 'Conference begins' : 'Kickoff', date: daysFromNow(start) },
      { label: s.type === 'conference' ? 'Closing session' : 'Results', date: daysFromNow(end) },
    ],
    faqs: [
      { q: 'Can I register on my own?', a: teamMin > 1 ? `Teams need at least ${teamMin} people. Use suggested matches to find teammates.` : 'Yes, individual registration is allowed.' },
      { q: 'Is there a fee?', a: s.feeInr ? `Yes, ₹${s.feeInr.toLocaleString('en-IN')} per registration.` : 'No, registration is free.' },
      { q: 'Will I get a certificate?', a: 'Participants who complete the event receive a verifiable certificate.' },
    ],
    published: true,
    ...extra,
  }
}

const conferenceExtra = (city: string): Partial<Opportunity> => ({
  speakers: [
    { name: 'Dr. Ananya Rao', role: 'Research lead, demo lab', topic: 'Reliable AI systems' },
    { name: 'Marcus Lindqvist', role: 'Platform engineer', topic: 'Operating at small scale' },
    { name: 'Priya Natarajan', role: 'Open-source maintainer', topic: 'Sustaining projects' },
  ],
  sessions: [
    { day: 'Day 1', time: '09:30', title: `Opening keynote: building from ${city}`, speaker: 'Dr. Ananya Rao', room: 'Hall A' },
    { day: 'Day 1', time: '11:00', title: 'Workshop: shipping your first service', speaker: 'Marcus Lindqvist', room: 'Room 2' },
    { day: 'Day 1', time: '15:00', title: 'Open-source clinic', speaker: 'Priya Natarajan', room: 'Room 4' },
    { day: 'Day 2', time: '10:00', title: 'Panel: careers after the first job', speaker: 'All speakers', room: 'Hall A' },
    { day: 'Day 2', time: '14:00', title: 'Lightning talks', speaker: 'Community', room: 'Hall B' },
  ],
})

const competitionExtra = (closes: number): Partial<Opportunity> => ({
  rounds: [
    { name: 'Round 1: Screening', format: 'Online quiz', date: daysFromNow(closes + 5), detail: '45 minutes, individual scores averaged per team.' },
    { name: 'Round 2: Build', format: 'Take-home submission', date: daysFromNow(closes + 18), detail: 'Submit a working solution and a short write-up.' },
    { name: 'Final', format: 'Live presentation', date: daysFromNow(closes + 35), detail: '8 minute pitch followed by questions.' },
  ],
  rules: [
    'Each participant may belong to one team only.',
    'All submitted work must be created for this competition.',
    'Open-source libraries are allowed when credited.',
    'Plagiarised entries are disqualified without appeal.',
  ],
  submission: ['Source repository link', 'Two-page write-up (PDF)', 'Demo video under 3 minutes'],
})

const students: Opportunity['eligibility'] = ['Students']
const everyone: Opportunity['eligibility'] = ['Everyone']

export const seedOpportunities: Opportunity[] = [
  build({ id: 'monsoon-hack', type: 'hackathon', title: 'Monsoon Build Sprint', organizer: 'Deccan Dev Circle', summary: 'A 36-hour sprint on climate resilience tools for coastal towns.', category: 'Climate', mode: 'hybrid', city: 'Hyderabad', country: 'India', coords: [78.49, 17.39], skills: ['React', 'Python', 'GIS'], prizeInr: 300000, feeInr: 0, closes: 3 }),
  build({ id: 'agent-forge', type: 'hackathon', title: 'Agent Forge Global', organizer: 'Open Lattice Labs', summary: 'Build useful AI agents with transparent evaluation and human control.', category: 'AI & ML', mode: 'online', city: 'Online', country: 'Global', skills: ['LLMs', 'TypeScript', 'Evaluation'], prizeInr: 850000, feeInr: 0, closes: 19, who: everyone, team: [1, 4] }),
  build({ id: 'fin-orbit', type: 'hackathon', title: 'Ledgerless Fintech Hack', organizer: 'Mumbai Payments Guild', summary: 'Prototype safer payment experiences for first-time digital users.', category: 'Fintech', mode: 'in-person', city: 'Mumbai', country: 'India', coords: [72.88, 19.08], skills: ['Android', 'Security', 'UX'], prizeInr: 500000, feeInr: 499, closes: 11 }),
  build({ id: 'health-loop', type: 'hackathon', title: 'Care Loop Health Hack', organizer: 'Nilgiri Health Collective', summary: 'Design tools that help rural clinics follow up with patients.', category: 'Health', mode: 'hybrid', city: 'Bengaluru', country: 'India', coords: [77.59, 12.97], skills: ['Flutter', 'APIs', 'Design'], prizeInr: 250000, feeInr: 0, closes: 27, who: students }),
  build({ id: 'berlin-open', type: 'hackathon', title: 'Open Infrastructure Weekend', organizer: 'Spree Commons', summary: 'Improve the open-source plumbing that small teams depend on.', category: 'Open source', mode: 'in-person', city: 'Berlin', country: 'Germany', coords: [13.4, 52.52], skills: ['Go', 'Rust', 'DevOps'], prizeInr: 420000, feeInr: 0, closes: 6, who: everyone }),
  build({ id: 'orbital-data', type: 'hackathon', title: 'Orbital Data Challenge', organizer: 'Southern Sky Institute', summary: 'Turn open satellite imagery into tools farmers can read.', category: 'Space', mode: 'online', city: 'Online', country: 'Global', skills: ['Python', 'Remote sensing', 'ML'], prizeInr: 600000, feeInr: 0, closes: 41, opens: 5 }),
  build({ id: 'campus-secure', type: 'hackathon', title: 'Campus Defender CTF Hack', organizer: 'Vizag Cyber Society', summary: 'Defend a simulated campus network and document your fixes.', category: 'Cybersecurity', mode: 'in-person', city: 'Visakhapatnam', country: 'India', coords: [83.22, 17.69], skills: ['Networking', 'Linux', 'Security'], prizeInr: 150000, feeInr: 199, closes: -4, who: students }),
  build({ id: 'nairobi-civic', type: 'hackathon', title: 'Civic Signal Nairobi', organizer: 'Savanna Civic Tech', summary: 'Make public service information easier to find on basic phones.', category: 'Social impact', mode: 'hybrid', city: 'Nairobi', country: 'Kenya', coords: [36.82, -1.29], skills: ['SMS', 'Node.js', 'Research'], prizeInr: 350000, feeInr: 0, closes: 15, who: everyone }),

  build({ id: 'devsouth-summit', type: 'conference', title: 'DevSouth Summit', organizer: 'Deccan Dev Circle', summary: 'Two days on practical engineering for teams outside the big hubs.', category: 'Web', mode: 'hybrid', city: 'Vijayawada', country: 'India', coords: [80.65, 16.51], skills: ['Web', 'Cloud'], prizeInr: 0, feeInr: 799, closes: 9, extra: conferenceExtra('Vijayawada') }),
  build({ id: 'trust-ai', type: 'conference', title: 'Trustworthy AI Forum', organizer: 'Open Lattice Labs', summary: 'Researchers and builders compare notes on evaluating AI systems.', category: 'AI & ML', mode: 'online', city: 'Online', country: 'Global', skills: ['Evaluation', 'Policy'], prizeInr: 0, feeInr: 0, closes: 22, who: everyone, extra: conferenceExtra('anywhere') }),
  build({ id: 'sg-cloud', type: 'conference', title: 'Equator Cloud Conference', organizer: 'Lion City Platform Group', summary: 'Operating reliable services across Asia without a huge team.', category: 'Cloud', mode: 'in-person', city: 'Singapore', country: 'Singapore', coords: [103.82, 1.35], skills: ['Kubernetes', 'Observability'], prizeInr: 0, feeInr: 4500, closes: 33, who: ['Professionals'], extra: conferenceExtra('Singapore') }),
  build({ id: 'design-systems-day', type: 'conference', title: 'Interface Craft Day', organizer: 'Pune Design Assembly', summary: 'Accessibility, design systems and honest case studies.', category: 'Design', mode: 'in-person', city: 'Pune', country: 'India', coords: [73.86, 18.52], skills: ['Design', 'Accessibility'], prizeInr: 0, feeInr: 1200, closes: 5, extra: conferenceExtra('Pune') }),
  build({ id: 'toronto-open', type: 'conference', title: 'Maple Open Source Days', organizer: 'Lakeshore Maintainers', summary: 'Maintainer talks, contribution sprints and first-patch clinics.', category: 'Open source', mode: 'hybrid', city: 'Toronto', country: 'Canada', coords: [-79.38, 43.65], skills: ['Git', 'Community'], prizeInr: 0, feeInr: 0, closes: -9, who: everyone, extra: conferenceExtra('Toronto') }),

  build({ id: 'algo-league', type: 'competition', title: 'Peninsula Algorithm League', organizer: 'Chennai Code Society', summary: 'Three rounds of algorithm problems, finishing with a live final.', category: 'Programming', mode: 'online', city: 'Online', country: 'India', skills: ['Algorithms', 'C++', 'Java'], prizeInr: 200000, feeInr: 0, closes: 2, team: [1, 2], who: students, extra: competitionExtra(2) }),
  build({ id: 'data-cup', type: 'competition', title: 'Civic Data Cup', organizer: 'Capital Data Forum', summary: 'Find and explain patterns in open city transport data.', category: 'Data', mode: 'hybrid', city: 'New Delhi', country: 'India', coords: [77.21, 28.61], skills: ['SQL', 'Python', 'Visualisation'], prizeInr: 180000, feeInr: 250, closes: 14, extra: competitionExtra(14) }),
  build({ id: 'pitch-orbit', type: 'competition', title: 'First Orbit Startup Pitch', organizer: 'Founders Courtyard', summary: 'Pitch an early product to operators who give written feedback.', category: 'Startup', mode: 'in-person', city: 'San Francisco', country: 'USA', coords: [-122.42, 37.77], skills: ['Pitching', 'Research'], prizeInr: 1200000, feeInr: 999, closes: 24, extra: competitionExtra(24) }),
  build({ id: 'robo-rally', type: 'competition', title: 'Line & Logic Robotics Rally', organizer: 'Coimbatore Makers', summary: 'Design an autonomous rover for an unfamiliar indoor course.', category: 'Robotics', mode: 'in-person', city: 'Coimbatore', country: 'India', coords: [76.96, 11.02], skills: ['Embedded', 'Electronics', 'C'], prizeInr: 220000, feeInr: 600, closes: 8, who: students, extra: competitionExtra(8) }),
  build({ id: 'ux-relay', type: 'competition', title: 'Accessible UX Relay', organizer: 'London Inclusive Studio', summary: 'Redesign an everyday service so more people can finish it.', category: 'Design', mode: 'online', city: 'Online', country: 'UK', skills: ['UX', 'Accessibility', 'Figma'], prizeInr: 320000, feeInr: 0, closes: 37, who: everyone, extra: competitionExtra(37) }),
]
