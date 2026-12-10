import { useState } from 'react'
import AuthLayout from '../components/AuthLayout'
import PasscodeInput from '../components/PasscodeInput'
import { inputClass, labelClass, primaryButtonClass, linkClass, go, buildPreviewGoal } from '../components/authStyles'
import { useAuth } from '../context/AuthContext'
import { Link, useNavigate } from 'react-router-dom'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ nickname: '', passcode: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }))

  async function onSubmit(event) {
    event.preventDefault()
    setError('')
    if (!/^\d{6}$/.test(form.passcode)) {
      setError('Enter your 6-digit passcode.')
      return
    }
    setBusy(true)
    try {
      await login(form)
      navigate('/account')
    } catch (err) {
      if (err?.code === 'ACCOUNT_PENDING') {
        const nickname = err?.details?.nickname || form.nickname
        navigate(`/verify-otp?id=${encodeURIComponent(nickname)}&mode=signup`)
        return
      }
      setError('Invalid nickname or passcode.')
    } finally {
      setBusy(false)
    }
  }

  const filled = [form.nickname, form.passcode].filter((value) => value.trim()).length
  const progress = filled * 50
  const previewGoal = buildPreviewGoal({ nickname: form.nickname, progress })

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Enter your nickname and 6-digit passcode."
      previewGoal={previewGoal}
      previewLabel="Your space"
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <div>
          <label className={labelClass} htmlFor="nickname">
            Nickname
          </label>
          <input
            id="nickname"
            className={inputClass}
            value={form.nickname}
            onChange={update('nickname')}
            autoComplete="username"
            placeholder="e.g. goalgetter"
            required
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className={labelClass}>6-digit Passcode</label>
            <Link to="/forgot-password" className="font-body text-label-sm text-electric-indigo hover:underline">
              Forgot passcode?
            </Link>
          </div>
          <PasscodeInput
            value={form.passcode}
            onChange={(value) => setForm((prev) => ({ ...prev, passcode: value }))}
            autoComplete="current-password"
            ariaLabel="Passcode"
          />
        </div>

        {error && (
          <p className="rounded-md bg-blush-fill px-3 py-2 font-body text-body-sm text-blush-text" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className={primaryButtonClass} disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>

        <span className="text-center font-body text-body-sm text-light-on-surface-variant">
          New here?{' '}
          <Link to="/signup" className={linkClass}>
            Create an account
          </Link>
        </span>
      </form>
    </AuthLayout>
  )
}