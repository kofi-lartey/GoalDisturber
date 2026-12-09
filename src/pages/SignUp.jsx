import { useState } from 'react'
import AuthLayout from '../components/AuthLayout'
import PasscodeInput from '../components/PasscodeInput'
import { inputClass, labelClass, primaryButtonClass, linkClass, go, buildPreviewGoal } from '../components/authStyles'
import { useAuth } from '../context/AuthContext'
import { Link, useNavigate } from 'react-router-dom'

const SEX_OPTIONS = ['Female', 'Male', 'Non-binary', 'Prefer not to say']

export default function SignUp() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    age: '',
    fullName: '',
    sex: '',
    nickname: '',
    email: '',
    passcode: '',
    confirm: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }))

  async function onSubmit(event) {
    event.preventDefault()
    setError('')
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Enter a valid email address.')
      return
    }
    if (!/^\d{6}$/.test(form.passcode)) {
      setError('Your passcode must be 6 digits.')
      return
    }
    if (form.passcode !== form.confirm) {
      setError('Passcodes do not match.')
      return
    }
    setBusy(true)
    try {
      const result = await signup(form)
      navigate(`/verify-otp?id=${encodeURIComponent(result.id)}&mode=signup`)
    } catch (err) {
      setError(err.message === 'exists' ? 'That nickname is already taken.' : 'Could not create your account.')
    } finally {
      setBusy(false)
    }
  }

  const filled = [form.age, form.fullName, form.sex, form.nickname, form.email, form.passcode].filter((value) =>
    String(value).trim(),
  ).length
  const progress = filled * 100 / 6
  const previewGoal = buildPreviewGoal({ fullName: form.fullName, nickname: form.nickname, progress })

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Set up your profile to start achieving your goals."
      previewGoal={previewGoal}
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <div>
          <label className={labelClass} htmlFor="fullName">
            Full Name
          </label>
          <input id="fullName" className={inputClass} value={form.fullName} onChange={update('fullName')} autoComplete="name" required />
        </div>

        <div>
          <label className={labelClass} htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            className={inputClass}
            value={form.email}
            onChange={update('email')}
            autoComplete="email"
            placeholder="you@example.com"
            required
          />
          <p className="mt-1 font-body text-label-sm text-slate-muted">Used for account recovery and notifications.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass} htmlFor="age">
              Age
            </label>
            <input
              id="age"
              type="number"
              min="13"
              max="120"
              className={inputClass}
              value={form.age}
              onChange={update('age')}
              required
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="sex">
              Sex
            </label>
            <select id="sex" className={inputClass} value={form.sex} onChange={update('sex')} required>
              <option value="" disabled>
                Select
              </option>
              {SEX_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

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
          <p className="mt-1 font-body text-label-sm text-slate-muted">You&apos;ll log in with this.</p>
        </div>

        <div>
          <label className={labelClass}>Passcode</label>
          <PasscodeInput
            value={form.passcode}
            onChange={(value) => setForm((prev) => ({ ...prev, passcode: value }))}
            autoComplete="new-password"
            ariaLabel="Passcode"
          />
          <p className="mt-1 font-body text-label-sm text-slate-muted">6 digits, easy to remember.</p>
        </div>
        <div>
          <label className={labelClass}>Confirm Passcode</label>
          <PasscodeInput
            value={form.confirm}
            onChange={(value) => setForm((prev) => ({ ...prev, confirm: value }))}
            autoComplete="new-password"
            ariaLabel="Confirm passcode"
          />
        </div>

        {error && (
          <p className="rounded-md bg-blush-fill px-3 py-2 font-body text-body-sm text-blush-text" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className={primaryButtonClass} disabled={busy}>
          {busy ? 'Creating…' : 'Create account'}
        </button>

        <span className="text-center font-body text-body-sm text-light-on-surface-variant">
          Already have an account?{' '}
          <Link to="/login" className={linkClass}>
            Log in
          </Link>
        </span>
      </form>
    </AuthLayout>
  )
}