import { useMutation } from '@tanstack/react-query'
import { Send } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { PageHeader } from '../components/ui'
import { api } from '../services/api'
import type { ChatMessage } from '../types'

const starters = ['Which stack should we use?', 'How do we split roles in a team of four?', 'How should we open our demo?', 'How do we test before submitting?']
const welcome: ChatMessage = { role: 'assistant', text: 'Ask about picking a stack, splitting work, preparing a demo or testing. Replies here are from a mock assistant, so check them against your event’s rules.' }

export function AssistantPage() {
  const [chat, setChat] = useState<ChatMessage[]>([welcome])
  const [question, setQuestion] = useState('')
  const end = useRef<HTMLDivElement>(null)
  const ask = useMutation({ mutationFn: api.askMentor, onSuccess: (answer) => setChat((c) => [...c, answer]) })
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" })
  }, [chat])

  const send = (text: string) => {
    const value = text.trim()
    if (!value || ask.isPending) return
    setChat((c) => [...c, { role: 'you', text: value }])
    setQuestion('')
    ask.mutate(value)
  }
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    send(question)
  }

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader title="AI Assistant" intro="Practical help for your team, from first idea to final demo." />
      <section aria-label="Assistant chat" className="glass grid gap-4 rounded-[2rem] p-4 sm:p-6">
        <div role="log" aria-live="polite" className="grid max-h-[28rem] min-h-64 content-start gap-3 overflow-y-auto pr-1">
          {chat.map((m, i) => (
            <p key={i} className={`max-w-[85%] rounded-3xl px-5 py-3 text-sm leading-relaxed ${m.role === 'you' ? 'ml-auto bg-accent text-space-950' : 'bg-space-950/50 text-space-100'}`}>
              <span className="sr-only">{m.role === 'you' ? 'You: ' : 'Assistant: '}</span>{m.text}
            </p>
          ))}
          {ask.isPending && <p className="max-w-[85%] rounded-3xl bg-space-950/50 px-5 py-3 text-sm text-muted">Writing a reply</p>}
          <div ref={end} />
        </div>
        <ul className="flex flex-wrap gap-2" aria-label="Suggested questions">
          {starters.map((s) => <li key={s}><button type="button" className="chip" onClick={() => send(s)}>{s}</button></li>)}
        </ul>
        <form onSubmit={onSubmit} className="flex gap-2">
          <input className="input rounded-full" aria-label="Question for the assistant" placeholder="Ask a question" value={question} onChange={(e) => setQuestion(e.target.value)} />
          <button className="btn btn-primary btn-icon" aria-label="Send question" disabled={ask.isPending}><Send aria-hidden className="size-4" /></button>
        </form>
      </section>
    </div>
  )
}
