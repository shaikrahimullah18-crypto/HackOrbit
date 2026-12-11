import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { PageHeader } from '../components/ui'
import { useAuth } from '../context/auth'
import { useToast } from '../context/toast'
import { api } from '../services/api'

const suggestions = ['looking-for-team', 'question', 'project-showcase', 'tips']

export function PostPage() {
  const { user } = useAuth()
  const client = useQueryClient()
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ title: '', body: '', tags: '' })
  const create = useMutation({
    mutationFn: api.createPost,
    onSuccess: (next) => {
      client.setQueryData(['posts'], next)
      toast('Post published')
      navigate('/conferences?tab=community')
    },
  })

  const tagList = [...new Set(form.tags.split(',').map((t) => t.trim().toLowerCase().replace(/\s+/g, '-')).filter(Boolean))]
  const addTag = (t: string) => !tagList.includes(t) && setForm({ ...form, tags: [...tagList, t].join(', ') })
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!form.title.trim() || !form.body.trim()) return
    create.mutate({ author: user!.name, title: form.title.trim(), body: form.body.trim(), tags: tagList })
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto grid w-full max-w-3xl grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader title="New post" intro="Ask a question, look for teammates or share what you built. Posts appear in the Developer Community." />
      <section className="panel grid gap-5">
        <label className="field">
          Title
          <input className="input" required maxLength={120} placeholder="What do you want to talk about?" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </label>
        <label className="field">
          Details
          <textarea className="input" required rows={8} placeholder="Add context so people can answer well" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        </label>
        <div className="field">
          <label htmlFor="post-tags">Tags</label>
          <input id="post-tags" className="input" placeholder="Separate with commas" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          <ul className="flex flex-wrap gap-2 font-normal" aria-label="Suggested tags">
            {suggestions.map((t) => <li key={t}><button type="button" className="chip" aria-pressed={tagList.includes(t)} onClick={() => addTag(t)}>#{t}</button></li>)}
          </ul>
        </div>
      </section>
      <div className="flex gap-2">
        <button className="btn btn-primary" disabled={create.isPending}>{create.isPending ? 'Publishing post' : 'Publish post'}</button>
        <Link className="btn btn-ghost" to="/conferences?tab=community">Cancel</Link>
      </div>
    </form>
  )
}
