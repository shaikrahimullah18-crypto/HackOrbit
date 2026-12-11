import { Eye, EyeOff } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/auth'
import { useToast } from '../context/toast'
import { demoAccounts } from '../data/account'

type Field = 'name' | 'email' | 'password'

export function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const signup = mode === 'signup'
  const { user, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const from = (location.state as { from?: string } | null)?.from ?? '/hackathons'
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState('')

  if (user && !busy) return <Navigate to={from} replace />

  const check = (field: Field) => {
    const value = values[field]
    if (field === 'name' && signup && value.trim().length < 2) return 'Enter your full name.'
    if (field === 'email' && !/^\S+@\S+\.\S+$/.test(value.trim())) return 'Enter an email like name@example.com.'
    if (field === 'password' && signup && (value.length < 8 || !/\d/.test(value))) return 'Use at least 8 characters, including a number.'
    if (field === 'password' && !value) return 'Enter your password.'
    return ''
  }

  const run = async (action: () => Promise<{ name: string }>) => {
    setBusy(true)
    setFailure('')
    try {
      const account = await action()
      toast(signup ? 'Account created' : `Logged in as ${account.name}`)
      navigate(from, { replace: true })
    } catch (error) {
      setFailure((error as Error).message)
      setBusy(false)
    }
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const next = { name: check('name'), email: check('email'), password: check('password') }
    setErrors(next)
    const first = (Object.keys(next) as Field[]).find((k) => next[k])
    if (first) return e.currentTarget.querySelector<HTMLInputElement>(`#${first}`)?.focus()
    run(() => (signup ? register(values.name, values.email, values.password) : login(values.email, values.password)))
  }

  const bind = (field: Field) => ({
    id: field,
    value: values[field],
    'aria-invalid': !!errors[field],
    'aria-describedby': errors[field] ? `${field}-error` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setValues({ ...values, [field]: e.target.value })
      setErrors({ ...errors, [field]: '' })
    },
    onBlur: () => values[field] && setErrors((current) => ({ ...current, [field]: check(field) })),
  })
  const error = (field: Field) => errors[field] && <p id={`${field}-error`} className="text-sm font-medium text-urgent">{errors[field]}</p>

  return (
    <div className="glass mx-auto grid w-full max-w-md overflow-hidden rounded-[2rem]">
      <div className="grid content-start gap-5 p-6 sm:p-10">
        <div>
          <h1>{signup ? 'Create your account' : 'Log in'}</h1>
          <p className="mt-2 text-muted">{signup ? 'Save events, track applications and keep your certificates.' : 'Pick up where you left off.'}</p>
        </div>
        {failure && <p role="alert" className="rounded-xl bg-urgent-soft p-3 text-sm font-medium text-urgent">{failure}</p>}
        <form onSubmit={onSubmit} noValidate className="grid gap-4">
          {signup && (
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input className="input" autoComplete="name" {...bind('name')} />
              {error('name')}
            </div>
          )}
          <div className="field">
            <label htmlFor="email">Email</label>
            <input className="input" type="email" autoComplete="email" {...bind('email')} />
            {error('email')}
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="flex gap-2">
              <input className="input" type={show ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} {...bind('password')} />
              <button type="button" className="btn btn-secondary btn-icon" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
                {show ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
              </button>
            </div>
            {error('password')}
          </div>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Please wait' : signup ? 'Create account' : 'Log in'}</button>
        </form>
        {!signup && (
          <div className="grid gap-2 border-t border-line pt-4">
            <p className="text-sm text-muted">This is a mock sign-in. Try a demo account:</p>
            <div className="flex flex-wrap gap-2">
              {demoAccounts.map((a) => (
                <button key={a.user.id} type="button" className="btn btn-secondary" disabled={busy} onClick={() => run(() => login(a.user.email, a.password))}>
                  {a.user.role === 'ADMIN' ? 'Use demo admin' : 'Use demo participant'}
                </button>
              ))}
            </div>
          </div>
        )}
        <p className="text-sm text-muted">
          {signup ? 'Already registered? ' : 'New to HackOrbit? '}
          <Link className="link" to={signup ? '/login' : '/signup'} state={location.state}>{signup ? 'Log in' : 'Create an account'}</Link>
        </p>
      </div>
    </div>
  )
}
