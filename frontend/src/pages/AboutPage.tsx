import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { PageHeader } from '../components/ui'
import { useToast } from '../context/toast'

const benefits = [
  ['One place to look', 'Hackathons, conferences and competitions share the same search, filters and calendar.'],
  ['Deadlines you can see', 'Every listing shows how much of the registration window is left.'],
  ['Help after you find it', 'Plan your project, find teammates and keep your certificates together.'],
]
const kinds = [
  ['/hackathons', 'Hackathons', 'Short, team-based building events with a demo at the end.'],
  ['/conferences', 'Conferences', 'Talks, workshops and networking.'],
  ['/competitions', 'Competitions', 'Multi-round challenges judged against published rules.'],
]
const faqs = [
  ['Are these events real?', 'No. Every organiser and event in this build is fictional demo data.'],
  ['Does registering send anything?', 'No. Registrations, posts and edits are stored only in your browser.'],
]

export function AboutPage() {
  const toast = useToast()
  const { hash } = useLocation()
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView()
  }, [hash])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    setForm({ name: '', email: '', message: '' })
    toast('Message checked. This demo does not send it anywhere.')
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <PageHeader title="About HackOrbit" intro="Our mission is to help students and builders find the right challenge early enough to do it well, wherever they live." />

      <section className="grid gap-4">
        <h2>What the platform does for you</h2>
        <ul className="grid gap-4 md:grid-cols-3">{benefits.map(([title, body], i) => <li key={title} className="glass grid content-start gap-3 rounded-[2rem] p-6" style={{ background: `linear-gradient(180deg, rgb(204 211 214 / ${0.05 + i * 0.05}), rgb(204 211 214 / 0.03))` }}><h3 className="text-xl">{title}</h3><p className="text-space-300">{body}</p></li>)}</ul>
      </section>

      <section className="grid gap-4">
        <h2>Opportunity types</h2>
        <ul className="glass divide-y divide-line overflow-hidden rounded-[2rem]">
          {kinds.map(([to, title, body]) => <li key={to}><Link className="grid gap-1 px-6 py-5 transition-colors hover:bg-accent-soft sm:grid-cols-[14rem_1fr] sm:items-center" to={to}><span className="font-display text-xl font-semibold text-white">{title}</span><span className="text-space-300">{body}</span></Link></li>)}
        </ul>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="panel grid content-start gap-2">
          <h2>Rewards</h2>
          <p>Organisers set their own prizes. Listings state cash amounts, mentorship and certificates before you register.</p>
        </div>
        <div className="panel grid content-start gap-2">
          <h2>Qualifications</h2>
          <p>Each listing names who can apply, the team size and the documents needed. Check them before you form a team.</p>
        </div>
      </section>

      <section id="contact" className="grid gap-4 md:grid-cols-2">
        <form onSubmit={onSubmit} className="panel grid gap-4">
          <h2>Contact us</h2>
          <label className="field">Your name<input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="field">Email<input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label className="field">Message<textarea className="input" required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
          <button className="btn btn-primary w-fit">Send message</button>
        </form>
        <div className="panel content-start">
          <h2>Common questions</h2>
          {faqs.map(([q, a]) => <details key={q} className="border-b border-line py-3"><summary className="font-semibold">{q}</summary><p className="mt-2 text-muted">{a}</p></details>)}
        </div>
      </section>
    </div>
  )
}
