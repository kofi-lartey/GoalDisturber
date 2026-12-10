import { useEffect, useState } from 'react'
import AuthLayout from '../components/AuthLayout'
import { inputClass, primaryButtonClass, go } from '../components/authStyles'
import { useAuth } from '../context/AuthContext'
import { useNavigate, useSearchParams } from 'react-router-dom'

export default function VerifyOtp({ params = {} }) {
  const { verifyOtp, resendOtp } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const id = params.id || searchParams.get('id') || ''
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [hint, setHint] = useState(() => sessionStorage.getItem('gd_otp_hint') || '')
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  async function onSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await verifyOtp({ nickname: id, code })
      navigate('/account')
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

  async function onResend() {
    setError('')
    try {
      await resendOtp(id)
      setHint(sessionStorage.getItem('gd_otp_hint') || '')
      setCooldown(30)
    } catch {
      setError('Could not resend the code.')
    }
  }

  return (
    <AuthLayout
      title="Verify your email"
      subtitle={`We sent a 6-digit code to the email for ${id || 'your account'}. Enter it below to continue.`}
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <div>
          <label className="mb-1 block font-headline text-label-lg text-charcoal" htmlFor="code">
            Verification code
          </label>
          <input
            id="code"
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
              setCode(pasted)
              event.preventDefault()
            }}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            className={`${inputClass} text-center font-mono text-2xl tracking-[0.5em]`}
            required
          />
          {hint && (
            <p className="mt-2 font-body text-label-sm text-slate-muted">
              Demo code: <span className="font-mono text-electric-indigo">{hint}</span>
            </p>
          )}
        </div>

        {error && (
          <p className="rounded-md bg-blush-fill px-3 py-2 font-body text-body-sm text-blush-text" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className={primaryButtonClass} disabled={busy || code.length !== 6}>
          {busy ? 'Verifying…' : 'Verify'}
        </button>

        <button
          type="button"
          onClick={onResend}
          disabled={cooldown > 0}
          className="font-body text-body-sm text-electric-indigo hover:underline disabled:cursor-not-allowed disabled:text-slate-muted disabled:no-underline"
        >
          {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
        </button>
      </form>
    </AuthLayout>
  )
}