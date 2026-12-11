import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { MessageSquare, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../context/auth'
import { useToast } from '../../context/toast'
import { formatDate } from '../../lib/format'
import { api } from '../../services/api'
import type { Post } from '../../types'
import { EmptyState, Loading, Modal } from '../ui'

export function DeveloperCommunity() {
  const { user } = useAuth()
  const client = useQueryClient()
  const toast = useToast()
  const [tag, setTag] = useState('')
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ title: '', body: '', tags: '' })
  const { data: posts } = useQuery({ queryKey: ['posts'], queryFn: api.posts })
  const create = useMutation({
    mutationFn: api.createPost,
    onSuccess: (next) => {
      client.setQueryData(['posts'], next)
      setCreating(false)
      setForm({ title: '', body: '', tags: '' })
      setTag('')
      toast('Post published')
    },
  })

  if (!posts) return <Loading />
  const tags = [...new Set(posts.flatMap((p) => p.tags))]
  const shown = posts.filter((p) => !tag || p.tags.includes(tag))

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!form.title.trim() || !form.body.trim()) return
    const list = [...new Set(form.tags.split(',').map((t) => t.trim().toLowerCase().replace(/\s+/g, '-')).filter(Boolean))]
    create.mutate({ author: user!.name, title: form.title.trim(), body: form.body.trim(), tags: list })
  }

  return (
    <div className="mx-auto grid w-full max-w-3xl grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>Developer Community</h2>
        {user ? (
          <button className="btn btn-primary" onClick={() => setCreating(true)}><Plus aria-hidden className="size-4" />Create post</button>
        ) : (
          <Link className="btn btn-secondary" to="/login" state={{ from: '/conferences?tab=community' }}>Log in to post</Link>
        )}
      </div>
      <div role="group" aria-label="Filter by tag" className="flex flex-wrap gap-2">
        {['', ...tags].map((t) => <button key={t} className="chip" aria-pressed={tag === t} onClick={() => setTag(t)}>{t ? `#${t}` : 'All posts'}</button>)}
      </div>
      {!shown.length && <EmptyState title="No posts yet" body="Start the conversation with a question or a note from your last event." />}
      {shown.map((p) => <PostCard key={p.id} post={p} />)}

      <Modal title="Create post" open={creating} onClose={() => setCreating(false)}>
        <form onSubmit={onSubmit} className="grid gap-4">
          <label className="field">Title<input className="input" required maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
          <label className="field">Details<textarea className="input" required rows={5} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></label>
          <label className="field">Tags, separated by commas<input className="input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} /></label>
          <button className="btn btn-primary" disabled={create.isPending}>{create.isPending ? 'Publishing post' : 'Publish post'}</button>
        </form>
      </Modal>
    </div>
  )
}

function PostCard({ post }: { post: Post }) {
  const { user } = useAuth()
  const client = useQueryClient()
  const [open, setOpen] = useState(false)
  const [body, setBody] = useState('')
  const comment = useMutation({
    mutationFn: (text: string) => api.addComment(post.id, user!.name, text),
    onSuccess: (next) => {
      client.setQueryData(['posts'], next)
      setBody('')
    },
  })
  return (
    <article className="panel grid gap-3">
      <div>
        <h3 className="text-lg">{post.title}</h3>
        <p className="text-sm text-muted">{post.author}, {formatDate(post.at)}</p>
      </div>
      <p>{post.body}</p>
      <ul className="flex flex-wrap gap-1.5">{post.tags.map((t) => <li key={t} className="tag">#{t}</li>)}</ul>
      <button className="btn btn-ghost w-fit" aria-expanded={open} onClick={() => setOpen(!open)}>
        <MessageSquare aria-hidden className="size-4" />{post.comments.length} {post.comments.length === 1 ? 'comment' : 'comments'}
      </button>
      {open && (
        <div className="grid gap-3 border-t border-line pt-3">
          {post.comments.map((c) => (
            <div key={c.id} className="rounded-xl bg-mist p-3 text-sm">
              <p className="font-semibold">{c.author} <span className="font-normal text-muted">{formatDate(c.at, false)}</span></p>
              <p>{c.body}</p>
            </div>
          ))}
          {user ? (
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (body.trim()) comment.mutate(body.trim()) }}>
              <input className="input" aria-label={`Comment on ${post.title}`} value={body} onChange={(e) => setBody(e.target.value)} />
              <button className="btn btn-secondary" disabled={comment.isPending || !body.trim()}>Post comment</button>
            </form>
          ) : (
            <p className="text-sm text-muted"><Link className="link" to="/login">Log in</Link> to comment.</p>
          )}
        </div>
      )}
    </article>
  )
}
