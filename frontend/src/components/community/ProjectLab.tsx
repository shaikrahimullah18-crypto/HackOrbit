import { useMutation } from '@tanstack/react-query'
import { CircleCheck, CircleHelp, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { api } from '../../services/api'
import { read, write } from '../../services/store'
import type { ChatMessage, LabPlan } from '../../types'
import { Progress } from '../ui'

interface LabState {
  idea: string
  plan: LabPlan | null
  done: string[]
  chat: ChatMessage[]
}
const blank: LabState = { idea: '', plan: null, done: [], chat: [] }

export function ProjectLab() {
  const [state, setState] = useState<LabState>(() => read('lab', blank))
  const [question, setQuestion] = useState('')
  const save = (change: (current: LabState) => LabState) => setState((current) => write('lab', change(current)))

  const generate = useMutation({
    mutationFn: api.generatePlan,
    onSuccess: (plan) => save((s) => ({ ...s, plan, done: [], chat: [{ role: 'assistant', text: plan.reply }] })),
  })
  const ask = useMutation({
    mutationFn: api.askMentor,
    onSuccess: (answer) => save((s) => ({ ...s, chat: [...s.chat, answer] })),
  })

  const send = (e: FormEvent) => {
    e.preventDefault()
    const text = question.trim()
    if (!text) return
    save((s) => ({ ...s, chat: [...s.chat, { role: 'you', text }] }))
    setQuestion('')
    ask.mutate(text)
  }

  const total = state.plan?.roadmap.reduce((n, step) => n + step.tasks.length, 0) ?? 0
  const percent = total ? Math.round((state.done.length / total) * 100) : 0

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <h2>AI Project Lab</h2>
      <form className="panel grid gap-3" onSubmit={(e) => { e.preventDefault(); if (state.idea.trim()) generate.mutate(state.idea) }}>
        <label className="field">
          Your project idea
          <textarea className="input" rows={3} required placeholder="For example: SMS alerts that warn fishing villages about storm surges" value={state.idea} onChange={(e) => save((s) => ({ ...s, idea: e.target.value }))} />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-primary" disabled={generate.isPending || !state.idea.trim()}>{generate.isPending ? 'Building roadmap' : 'Build roadmap'}</button>
          <p className="text-sm text-muted">Responses are mock recommendations. No AI model is connected.</p>
        </div>
      </form>

      {state.plan && (
        <>
          <div className="panel grid gap-2">
            <p className="font-semibold" role="status">{state.done.length} of {total} tasks done ({percent}%)</p>
            <Progress value={percent} label="Project progress" />
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <ol className="grid gap-3">
              {state.plan.roadmap.map((step, i) => (
                <li key={step.title} className="panel grid gap-2">
                  <h3>Stage {i + 1}: {step.title}</h3>
                  <p className="text-sm text-muted">{step.detail}</p>
                  <ul aria-label={`${step.title} checklist`}>
                    {step.tasks.map((task) => (
                      <li key={task.id}>
                        <label className="flex min-h-11 items-center gap-3 text-sm">
                          <input type="checkbox" className="size-5 shrink-0 accent-accent" checked={state.done.includes(task.id)} onChange={() => save((s) => ({ ...s, done: s.done.includes(task.id) ? s.done.filter((x) => x !== task.id) : [...s.done, task.id] }))} />
                          <span className={state.done.includes(task.id) ? 'text-muted line-through' : ''}>{task.label}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>

            <div className="grid gap-4">
              <section className="panel grid gap-3" aria-label="Assistant chat">
                <h3>Ask the assistant</h3>
                <div role="log" aria-live="polite" className="grid max-h-80 gap-2 overflow-y-auto">
                  {state.chat.map((m, i) => (
                    <p key={i} className={`rounded-xl p-3 text-sm ${m.role === 'you' ? 'ml-8 bg-accent text-space-950' : 'mr-8 bg-mist'}`}>
                      <span className="sr-only">{m.role === 'you' ? 'You: ' : 'Assistant: '}</span>{m.text}
                    </p>
                  ))}
                  {ask.isPending && <p className="mr-8 rounded-xl bg-mist p-3 text-sm text-muted">Writing a reply</p>}
                </div>
                <form onSubmit={send} className="flex gap-2">
                  <input className="input" aria-label="Question for the assistant" placeholder="Which stack should we use?" value={question} onChange={(e) => setQuestion(e.target.value)} />
                  <button className="btn btn-primary btn-icon" aria-label="Send question" disabled={ask.isPending}><Send aria-hidden className="size-4" /></button>
                </form>
              </section>
              <section className="panel grid gap-3" aria-label="Sources">
                <h3>Sources</h3>
                <ul className="grid gap-3">
                  {state.plan.sources.map((s) => {
                    const Icon = s.verified ? CircleCheck : CircleHelp
                    return (
                      <li key={s.title} className="flex gap-3 text-sm">
                        <Icon aria-hidden className={`size-5 shrink-0 ${s.verified ? 'text-steel' : 'text-muted'}`} />
                        <span><span className="block font-semibold">{s.title} <span className="tag">{s.verified ? 'From you' : 'Unverified'}</span></span><span className="text-muted">{s.note}</span></span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
