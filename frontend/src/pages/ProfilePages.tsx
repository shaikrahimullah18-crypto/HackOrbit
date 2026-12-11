import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Loading, PageHeader, Progress } from '../components/ui'
import { useToast } from '../context/toast'
import { completion } from '../lib/profile'
import { api } from '../services/api'
import type { Profile } from '../types'

const useProfile = () => useQuery({ queryKey: ['profile'], queryFn: api.profile }).data
const preferences = [
  { key: 'emailAlerts', label: 'Email alerts for new matches' },
  { key: 'deadlineReminders', label: 'Deadline reminders' },
  { key: 'publicProfile', label: 'Show my profile to teammates' },
] as const

export function ProfilePage() {
  const profile = useProfile()
  if (!profile) return <Loading />
  const percent = completion(profile)
  const initials = profile.name.split(' ').map((p) => p[0]).slice(0, 2).join('')
  const details = [['Email', profile.email], ['Phone', profile.phone], ['City', profile.city], ['College or company', profile.college]]

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <aside className="glass grid content-start justify-items-center gap-4 rounded-[2rem] p-8 text-center lg:sticky lg:top-24">
        <span aria-hidden className="grid size-28 place-items-center rounded-full bg-accent font-display text-4xl font-bold text-space-950 ring-8 ring-space-200/10">{initials}</span>
        <div>
          <h1 className="text-3xl">{profile.name}</h1>
          <p className="mt-1 text-muted">{profile.headline || 'Add a headline so teammates know what you do.'}</p>
        </div>
        <div className="grid w-full gap-2 rounded-3xl bg-space-950/45 p-4 text-left">
          <p className="flex justify-between text-sm font-semibold"><span>Profile complete</span><span className="tabular-nums">{percent}%</span></p>
          <Progress value={percent} label="Profile completion" />
        </div>
        <Link className="btn btn-primary w-full" to="/profile/edit">Edit profile</Link>
        <dl className="grid w-full gap-3 border-t border-line pt-4 text-left">
          {details.map(([term, value]) => <div key={term} className="min-w-0"><dt className="text-xs text-muted">{term}</dt><dd className="font-semibold break-words">{value || 'Not added'}</dd></div>)}
        </dl>
      </aside>
      <div className="grid gap-6">
        <section className="panel grid content-start gap-3">
          <h2>About</h2>
          <p className="text-space-200">{profile.about || 'Nothing written yet.'}</p>
        </section>
        <section className="panel grid content-start gap-4">
          <h2>Skills and interests</h2>
          <div className="grid gap-2"><h3 className="text-sm text-muted">Skills</h3>
            <ul className="flex flex-wrap gap-2">{profile.skills.map((s) => <li key={s} className="chip">{s}</li>)}{!profile.skills.length && <li className="text-muted">No skills yet.</li>}</ul></div>
          <div className="grid gap-2"><h3 className="text-sm text-muted">Interests</h3>
            <ul className="flex flex-wrap gap-2">{profile.interests.map((s) => <li key={s} className="chip">{s}</li>)}{!profile.interests.length && <li className="text-muted">No interests yet.</li>}</ul></div>
        </section>
        <section className="panel grid content-start gap-3">
          <h2>Account preferences</h2>
          <ul className="grid gap-2 sm:grid-cols-3">
            {preferences.map((p) => (
              <li key={p.key} className="flex items-center justify-between gap-3 rounded-3xl bg-space-950/45 p-4 text-sm">
                <span>{p.label}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${profile[p.key] ? 'bg-good-soft text-good' : 'bg-mist text-muted'}`}>{profile[p.key] ? 'On' : 'Off'}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

export function ProfileEditPage() {
  const profile = useProfile()
  return profile ? <EditForm initial={profile} /> : <Loading />
}

function TagField({ label, values, onChange }: { label: string; values: string[]; onChange: (values: string[]) => void }) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const value = draft.trim()
    if (value && !values.some((v) => v.toLowerCase() === value.toLowerCase())) onChange([...values, value])
    setDraft('')
  }
  return (
    <div className="field">
      <label htmlFor={label}>{label}</label>
      <div className="flex gap-2">
        <input id={label} className="input" value={draft} placeholder="Type one and press Enter" onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
        <button type="button" className="btn btn-secondary" onClick={add} aria-label={`Add to ${label.toLowerCase()}`}>Add</button>
      </div>
      <ul className="flex flex-wrap gap-2 font-normal">
        {values.map((v) => (
          <li key={v}>
            <button type="button" className="chip" onClick={() => onChange(values.filter((x) => x !== v))} aria-label={`Remove ${v}`}>{v}<X aria-hidden className="size-3.5" /></button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function EditForm({ initial }: { initial: Profile }) {
  const [draft, setDraft] = useState(initial)
  const client = useQueryClient()
  const toast = useToast()
  const navigate = useNavigate()
  const save = useMutation({
    mutationFn: api.saveProfile,
    onSuccess: (next) => {
      client.setQueryData(['profile'], next)
      toast('Profile saved')
      navigate('/profile')
    },
  })
  const text = (key: 'name' | 'email' | 'phone' | 'city' | 'headline' | 'college', label: string, type = 'text') => (
    <label className="field">
      {label}
      <input className="input" type={type} required={key === 'name' || key === 'email'} value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
    </label>
  )
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    save.mutate(draft)
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto grid w-full max-w-3xl grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader title="Edit profile" />
      <section className="panel grid gap-4 sm:grid-cols-2">
        <h2 className="sm:col-span-2">Personal information</h2>
        {text('name', 'Full name')}
        {text('email', 'Email', 'email')}
        {text('phone', 'Phone', 'tel')}
        {text('city', 'City')}
        {text('headline', 'Headline')}
        {text('college', 'College or company')}
        <label className="field sm:col-span-2">
          About
          <textarea className="input" rows={4} value={draft.about} onChange={(e) => setDraft({ ...draft, about: e.target.value })} />
        </label>
      </section>
      <section className="panel grid gap-4">
        <h2>Skills and interests</h2>
        <TagField label="Skills" values={draft.skills} onChange={(skills) => setDraft({ ...draft, skills })} />
        <TagField label="Interests" values={draft.interests} onChange={(interests) => setDraft({ ...draft, interests })} />
      </section>
      <section className="panel grid gap-3">
        <h2>Account preferences</h2>
        {preferences.map((p) => (
          <label key={p.key} className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" className="size-5 accent-accent" checked={draft[p.key]} onChange={(e) => setDraft({ ...draft, [p.key]: e.target.checked })} />
            {p.label}
          </label>
        ))}
      </section>
      <div className="flex gap-2">
        <button className="btn btn-primary" disabled={save.isPending}>{save.isPending ? 'Saving profile' : 'Save profile'}</button>
        <Link className="btn btn-ghost" to="/profile">Cancel</Link>
      </div>
    </form>
  )
}
