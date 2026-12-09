import { useState } from 'react'
import AuthLayout from '../components/AuthLayout'
import { inputClass, labelClass, primaryButtonClass, linkClass, go } from '../components/authStyles'
import { useAuth } from '../context/AuthContext'
import { Link, useNavigate } from 'react-router-dom'

export default function ForgotPassword() {
  const { requestPasswordReset } = useAuth()
  const navigate = useNavigate()
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [hint, setHint] = useState('')

  async function onSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const result = await requestPasswordReset({ nickname })
      setHint(result.demoOtp || '')
      setSent(true)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      title="Forgot passcode"
      subtitle="Enter your nickname and we'll send a reset code."
      footer={
        <span className="font-body text-body-sm text-light-on-surface-variant">
          Remembered it?{' '}
          <Link to="/login" className={linkClass}>
            Back to login
          </Link>
        </span>
      }
    >
      {!sent ? (
        <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
          <div>
            <label className={labelClass} htmlFor="nickname">
              Nickname
            </label>
            <input
              id="nickname"
              className={inputClass}
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              autoComplete="username"
              required
            />
          </div>
          {error && (
            <p className="rounded-md bg-blush-fill px-3 py-2 font-body text-body-sm text-blush-text" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className={primaryButtonClass} disabled={busy}>
            {busy ? 'Sending…' : 'Send reset code'}
          </button>
        </form>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="rounded-md bg-mint-fill px-3 py-2 font-body text-body-sm text-mint-text">
            If an account exists for {nickname}, a reset code has been sent.
          </p>
          {hint && (
            <p className="font-body text-label-sm text-slate-muted">
              Demo code: <span className="font-mono text-electric-indigo">{hint}</span>
            </p>
          )}
          <button
            type="button"
            onClick={() => navigate(`/reset-password?id=${encodeURIComponent(nickname)}`)}
            className={primaryButtonClass}
          >
            Enter reset code
          </button>
        </div>
      )}
    </AuthLayout>
  )
}