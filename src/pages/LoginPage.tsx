import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { friendlyAuthError } from '../lib/authErrors'

export function LoginPage() {
  const { isAuthenticated, signInWithPassword, signUpWithPassword, setupError } = useAuth()
  const location = useLocation()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (isAuthenticated) {
    const redirectTo = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? '/app/dashboard'
    return <Navigate to={redirectTo} replace />
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    setIsSubmitting(true)
    try {
      if (mode === 'signin') {
        await signInWithPassword(email, password)
      } else {
        const result = await signUpWithPassword(email, password, fullName)
        if (result.requiresEmailConfirmation) {
          setNotice('Account created. Please confirm your email, then return here and sign in.')
          setMode('signin')
        }
      }
    } catch (err) {
      setError(friendlyAuthError(err instanceof Error ? err.message : 'Authentication failed'))
    } finally {
      setIsSubmitting(false)
    }
  }

  function switchMode(nextMode: 'signin' | 'signup') {
    setMode(nextMode)
    setError('')
    setNotice('')
  }

  return (
    <main className="login-screen">
      <section className="login-panel">
        <div className="login-brand">
          <div className="brand-mark">P2</div>
          <div>
            <h1>SME ERP Lite</h1>
            <p>Sign in with your company account to manage sales, inventory, payroll, and reports.</p>
          </div>
        </div>
        {setupError ? (
          <div className="form-error">
            {setupError} Add these values in `.env.local` for local use and Netlify environment variables for deployment.
          </div>
        ) : null}
        <form onSubmit={submit} className="form-grid">
          {mode === 'signup' ? (
            <label className="field">
              <span>Full name</span>
              <input value={fullName} onChange={(event) => setFullName(event.target.value)} required />
            </label>
          ) : null}
          <label className="field">
            <span>Email</span>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={6}
              required
            />
          </label>
          {notice ? <div className="form-success">{notice}</div> : null}
          {error ? <div className="form-error">{error}</div> : null}
          <button type="submit" className="primary-button" disabled={isSubmitting}>
            {isSubmitting ? 'Please wait...' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <div className="segmented">
          <button type="button" className={mode === 'signin' ? 'active' : ''} onClick={() => switchMode('signin')}>
            Sign in
          </button>
          <button type="button" className={mode === 'signup' ? 'active' : ''} onClick={() => switchMode('signup')}>
            Sign up
          </button>
        </div>
      </section>
    </main>
  )
}
