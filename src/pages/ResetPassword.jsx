import { useState } from 'react'
import AuthLayout from '../components/AuthLayout'
import PasscodeInput from '../components/PasscodeInput'
import { inputClass, labelClass, primaryButtonClass, go } from '../components/authStyles'
import { useAuth } from '../context/AuthContext'
import { useNavigate, useSearchParams } from 'react-router-dom'

export default function ResetPassword({ params = {} }) {
  const { resetPassword } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const nickname = params.id || searchParams.get('id') || ''
  const [form, setForm] = useState({ code: '', newPasscode: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(event) {
    event.preventDefault()
    setError('')
    if (!/^\d{6}$/.test(form.newPasscode)) {
      setError('Your passcode must be 6 digits.')
      return
    }
    if (form.newPasscode !== form.confirm) {
      setError('Passcodes do not match.')
      return
    }
    setBusy(true)
    try {
      await resetPassword({ nickname, code: form.code, newPasscode: form.newPasscode })
      navigate('/login')
    } catch (err) {
      setError(
        err.message === 'expired'
          ? 'That code has expired. Request a new one.'
          : 'That code is not valid.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      title="Set a new passcode"
      subtitle={nickname ? `Reset the passcode for ${nickname}.` : 'Enter the reset code and choose a new passcode.'}
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <div>
          <label className={labelClass} htmlFor="code">
            Reset code
          </label>
          <input
            id="code"
            value={form.code}
            onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value.replace(/\D/g, '').slice(0, 6) }))}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            className={`${inputClass} text-center font-mono text-2xl tracking-[0.5em]`}
            required
          />
        </div>
        <div>
          <label className={labelClass}>New passcode</label>
          <PasscodeInput
            value={form.newPasscode}
            onChange={(value) => setForm((prev) => ({ ...prev, newPasscode: value }))}
            autoComplete="new-password"
            ariaLabel="New passcode"
          />
        </div>
        <div>
          <label className={labelClass}>Confirm new passcode</label>
          <PasscodeInput
            value={form.confirm}
            onChange={(value) => setForm((prev) => ({ ...prev, confirm: value }))}
            autoComplete="new-password"
            ariaLabel="Confirm new passcode"
          />
        </div>

        {error && (
          <p className="rounded-md bg-blush-fill px-3 py-2 font-body text-body-sm text-blush-text" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className={primaryButtonClass} disabled={busy}>
          {busy ? 'Saving…' : 'Reset passcode'}
        </button>
      </form>
    </AuthLayout>
  )
}