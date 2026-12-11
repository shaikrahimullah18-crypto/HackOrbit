import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, FileUp } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { money } from '../../lib/format'
import { addToCalendar } from '../../lib/files'
import { api } from '../../services/api'
import type { Opportunity } from '../../types'
import { Modal } from '../ui'

export function RegistrationModal({ item, open, onClose }: { item: Opportunity; open: boolean; onClose: () => void }) {
  return (
    <Modal title={`Register for ${item.title}`} open={open} onClose={onClose}>
      <RegistrationForm item={item} onClose={onClose} />
    </Modal>
  )
}

function RegistrationForm({ item, onClose }: { item: Opportunity; onClose: () => void }) {
  const client = useQueryClient()
  const [team, setTeam] = useState('')
  const [files, setFiles] = useState<Record<string, string>>({})
  const [agreed, setAgreed] = useState(false)
  const [paid, setPaid] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const needsTeam = item.teamMax > 1
  const submit = useMutation({
    mutationFn: () => api.register_for(item.id, team.trim() || 'Individual'),
    onSuccess: () => client.invalidateQueries({ queryKey: ['applications'] }),
  })

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (needsTeam && !team.trim()) next.team = 'Enter a team name.'
    for (const doc of item.documents) if (!files[doc]) next[doc] = `Attach your ${doc.toLowerCase()}.`
    if (!agreed) next.agreed = 'Accept the rules to continue.'
    if (item.feeInr && !paid) next.paid = 'Complete the demo payment to continue.'
    setErrors(next)
    if (Object.keys(next).length) {
      const form = e.currentTarget
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    submit.mutate()
  }

  if (submit.isSuccess)
    return (
      <div className="grid justify-items-center gap-3 py-4 text-center" role="status">
        <CheckCircle2 aria-hidden className="size-14 text-accent" />
        <h3 className="text-xl">Registration sent</h3>
        <p className="max-w-sm text-muted">Your application is pending review. Nothing was sent to a server and no money was taken.</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Link className="btn btn-primary" to="/activity">View my applications</Link>
          <button className="btn btn-secondary" onClick={() => addToCalendar(item)}>Add to calendar</button>
          <button className="btn btn-ghost" onClick={onClose}>Done</button>
        </div>
      </div>
    )

  const problem = (key: string) => errors[key] && <span id={`err-${key}`} className="text-sm font-medium text-urgent">{errors[key]}</span>
  const invalid = (key: string) => ({ 'aria-invalid': !!errors[key], 'aria-describedby': errors[key] ? `err-${key}` : undefined })

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      {needsTeam && (
        <label className="field">
          Team name
          <input className="input" value={team} onChange={(e) => setTeam(e.target.value)} {...invalid('team')} />
          {problem('team')}
        </label>
      )}

      <fieldset className="grid gap-3">
        <legend className="mb-2 font-display font-semibold">Required documents</legend>
        <p className="flex gap-2 text-sm text-muted"><FileUp aria-hidden className="size-5 shrink-0" />This is a demo. Only the file name is read; nothing is uploaded.</p>
        {item.documents.map((doc) => (
          <label key={doc} className="field">
            {doc}
            <input type="file" accept=".pdf,.png,.jpg,.jpeg,.txt" className="input py-2" onChange={(e) => setFiles({ ...files, [doc]: e.target.files?.[0]?.name ?? '' })} {...invalid(doc)} />
            {problem(doc)}
          </label>
        ))}
      </fieldset>

      {!!item.feeInr && (
        <div className="grid gap-2 rounded-xl bg-mist p-4">
          <p className="font-semibold">Registration fee: {money(item.feeInr)}</p>
          <p className="text-sm text-muted">Payments are not connected. This button only marks the fee as paid in the demo.</p>
          <button type="button" className={`btn w-fit ${paid ? 'bg-accent text-space-950' : 'btn-secondary'}`} aria-pressed={paid} onClick={() => setPaid(!paid)} {...invalid('paid')}>
            {paid ? 'Marked as paid (demo)' : 'Mark fee as paid (demo)'}
          </button>
          {problem('paid')}
        </div>
      )}

      <div className="grid gap-1">
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-0.5 size-5 accent-accent" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} {...invalid('agreed')} />
          I have read the rules and confirm that these details are accurate.
        </label>
        {problem('agreed')}
      </div>

      <button className="btn btn-primary" disabled={submit.isPending}>{submit.isPending ? 'Sending registration' : 'Send registration'}</button>
    </form>
  )
}
