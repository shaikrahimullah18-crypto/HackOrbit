import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Pencil, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Badge, DeadlineBadge, Loading, Modal, PageHeader } from '../../components/ui'
import { useToast } from '../../context/toast'
import { daysFromNow, seedOpportunities } from '../../data/opportunities'
import { modeLabel, typeLabel } from '../../lib/format'
import { api } from '../../services/api'
import type { Mode, Opportunity, OpportunityType } from '../../types'

/** The form state for a new listing: empty text and default dates over the first seed listing. */
function blankListing(): Opportunity {
  return {
    ...seedOpportunities[0],
    id: `listing-${Date.now()}`,
    title: '', organizer: '', summary: '', category: '', city: '', country: 'India', venue: '',
    coords: undefined, skills: [], prizeInr: 0, feeInr: 0, published: false,
    postedAt: daysFromNow(0), opensAt: daysFromNow(0), deadline: daysFromNow(14), startDate: daysFromNow(23), endDate: daysFromNow(25),
  }
}

/** Fills the fields the form does not ask for from a seed listing of the chosen type. */
function completeNewListing(draft: Opportunity): Opportunity {
  const template = seedOpportunities.find((o) => o.type === draft.type)!
  return {
    ...template,
    id: draft.id,
    title: draft.title,
    organizer: draft.organizer,
    summary: draft.summary,
    category: draft.category,
    mode: draft.mode,
    city: draft.city,
    country: draft.country,
    prizeInr: draft.prizeInr,
    feeInr: draft.feeInr,
    published: draft.published,
    postedAt: draft.postedAt,
    opensAt: draft.opensAt,
    deadline: draft.deadline,
    startDate: draft.startDate,
    endDate: draft.endDate,
    venue: draft.mode === 'online' ? 'Online' : 'Venue to be announced',
    coords: undefined,
    skills: [],
    organizerAbout: `${draft.organizer} added this demo listing.`,
    rewards: [{ place: 'Details', reward: 'To be announced by the organiser' }],
    timeline: [
      { label: 'Registration opens', date: draft.opensAt },
      { label: 'Registration closes', date: draft.deadline },
      { label: 'Event begins', date: draft.startDate },
    ],
    faqs: [],
  }
}

export function AdminOpportunities() {
  const client = useQueryClient()
  const toast = useToast()
  const [editing, setEditing] = useState<Opportunity>()
  const [isNew, setIsNew] = useState(false)
  const { data } = useQuery({ queryKey: ['admin', 'opportunities'], queryFn: api.admin.opportunities })
  const save = useMutation({
    mutationFn: api.admin.saveOpportunity,
    onSuccess: (next) => {
      client.setQueryData(['admin', 'opportunities'], next)
      client.invalidateQueries({ predicate: (query) => query.queryKey[0] !== 'admin' })
      setEditing(undefined)
      toast('Listing saved')
    },
  })
  if (!data) return <Loading />

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    save.mutate(isNew ? completeNewListing(editing!) : editing!)
  }
  const openEditor = (listing: Opportunity, creating: boolean) => {
    setEditing(listing)
    setIsNew(creating)
  }
  const patch = (changes: Partial<Opportunity>) => setEditing((current) => current && { ...current, ...changes })
  const field = (key: 'title' | 'organizer' | 'category' | 'city' | 'country', label: string) => (
    <label className="field">{label}<input className="input" required value={editing![key]} onChange={(e) => patch({ [key]: e.target.value })} /></label>
  )
  const amount = (key: 'prizeInr' | 'feeInr', label: string) => (
    <label className="field">{label}<input className="input" type="number" min={0} value={editing![key]} onChange={(e) => patch({ [key]: Number(e.target.value) })} /></label>
  )

  return (
    <>
      <PageHeader title="Opportunities" intro="Changes appear on the public listing in this browser.">
        <button className="btn btn-primary" onClick={() => openEditor(blankListing(), true)}><Plus aria-hidden className="size-4" />Create listing</button>
      </PageHeader>
      <div className="overflow-x-auto glass rounded-3xl" tabIndex={0} role="region" aria-label="Opportunity table">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="bg-mist text-muted">
            <tr>{['Title', 'Type', 'Deadline', 'Visibility', 'Actions'].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.map((o) => (
              <tr key={o.id}>
                <th scope="row" className="px-4 py-2 font-semibold">{o.title}<span className="block font-normal text-muted">{o.organizer}</span></th>
                <td className="px-4 py-2">{typeLabel[o.type]}</td>
                <td className="px-4 py-2"><DeadlineBadge item={o} /></td>
                <td className="px-4 py-2"><Badge tone={o.published ? 'good' : 'neutral'}>{o.published ? 'Published' : 'Draft'}</Badge></td>
                <td className="px-4 py-2">
                  <div className="flex gap-2">
                    <button className="btn btn-secondary btn-icon" aria-label={`Edit ${o.title}`} title="Edit" onClick={() => openEditor(o, false)}><Pencil aria-hidden className="size-4" /></button>
                    <button className="btn btn-secondary w-28" aria-label={`${o.published ? 'Unpublish' : 'Publish'} ${o.title}`} disabled={save.isPending} onClick={() => save.mutate({ ...o, published: !o.published })}>{o.published ? 'Unpublish' : 'Publish'}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal title={editing?.title ? 'Edit listing' : 'Create listing'} open={!!editing} onClose={() => setEditing(undefined)}>
        {editing && (
          <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
            {field('title', 'Title')}
            {field('organizer', 'Organiser')}
            <label className="field">Type
              <select className="input" value={editing.type} onChange={(e) => patch({ type: e.target.value as OpportunityType })}>
                {Object.entries(typeLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
            {field('category', 'Category')}
            <label className="field">Mode
              <select className="input" value={editing.mode} onChange={(e) => patch({ mode: e.target.value as Mode })}>
                {Object.entries(modeLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
            {field('city', 'City')}
            {field('country', 'Country')}
            <label className="field">Registration deadline
              <input className="input" type="date" required value={editing.deadline.slice(0, 10)} onChange={(e) => e.target.value && patch({ deadline: new Date(`${e.target.value}T23:59:00`).toISOString() })} />
            </label>
            {amount('prizeInr', 'Prize pool (₹)')}
            {amount('feeInr', 'Registration fee (₹)')}
            <label className="field sm:col-span-2">Summary<textarea className="input" required rows={3} value={editing.summary} onChange={(e) => patch({ summary: e.target.value })} /></label>
            <label className="flex min-h-11 items-center gap-3 text-sm sm:col-span-2">
              <input type="checkbox" className="size-5 accent-accent" checked={editing.published} onChange={(e) => patch({ published: e.target.checked })} />
              Publish this listing
            </label>
            <button className="btn btn-primary sm:col-span-2" disabled={save.isPending}>{save.isPending ? 'Saving listing' : 'Save listing'}</button>
          </form>
        )}
      </Modal>
    </>
  )
}
