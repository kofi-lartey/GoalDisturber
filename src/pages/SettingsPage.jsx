import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, Moon, Shield, Globe, Mail, SlidersHorizontal, Target, Gauge, CheckCircle2, AlertTriangle, Link2, Unlink, Cloud, RefreshCw, CalendarDays, ArrowRight, Download } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { registerWebPush } from '../lib/push'
import { useAuth } from '../context/AuthContext'
import { useUserGoals } from '../hooks/useUserGoals'
import { useCurriculumProgress } from '../hooks/useCurriculumProgress'
import { getSavedCurriculum } from '../utils/savedCurriculum'
import ProfileImageUpload from '../components/settings/ProfileImageUpload'

const INTEGRATION_PROVIDERS = [
  { key: 'google-calendar', name: 'Google Calendar', connectKey: 'google' },
  { key: 'microsoft-calendar', name: 'Microsoft Calendar', connectKey: 'microsoft' },
  { key: 'telegram', name: 'Telegram', connectKey: 'telegram' },
  { key: 'sms', name: 'SMS', connectKey: 'sms' },
  { key: 'whatsapp', name: 'WhatsApp', connectKey: 'whatsapp' },
]

export default function SettingsPage() {
  const { user, updateUser } = useAuth()
  const { goals: dbGoals, curricula: dbCurricula, loading: goalsLoading, error: goalsError, refresh: refreshGoals } = useUserGoals()
  const saved = useMemo(() => getSavedCurriculum(), [])
  const primary = saved || dbCurricula[0] || null
  const active = primary || { id: 'none', months: [] }
  const { curriculumProgress } = useCurriculumProgress(active, primary?.isDbGoal ? primary.goalId : null)
  const overallAll = primary ? curriculumProgress(primary) : { pct: 0, done: 0, total: 0, rewards: 0 }

  const [settings, setSettings] = useState(null)
  const [loadingSettings, setLoadingSettings] = useState(true)
  const [settingsError, setSettingsError] = useState('')
  const [statusMsg, setStatusMsg] = useState('')
  const [integrations, setIntegrations] = useState([])
  const [busy, setBusy] = useState('')
  const [pushBusy, setPushBusy] = useState(false)

  const [emailForm, setEmailForm] = useState({ newEmail: '', currentPassword: '' })
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' })
  const [twoFaCode, setTwoFaCode] = useState('')
  const [twoFaSecret, setTwoFaSecret] = useState('')

  const loadSettings = async () => {
    setLoadingSettings(true); setSettingsError('')
    try {
      const res = await api.get('/settings')
      setSettings(res?.settings || {})
    } catch (e) {
      setSettingsError(e?.message || 'Failed to load settings')
    } finally {
      setLoadingSettings(false)
    }
  }

  const loadIntegrations = async () => {
    try {
      const res = await api.get('/calendar/integrations')
      setIntegrations(Array.isArray(res?.items) ? res.items : [])
    } catch { setIntegrations([]) }
  }

  useEffect(() => { loadSettings(); loadIntegrations() }, [])

  // OAuth callbacks redirect back to /settings?calendar=...&status=... —
  // surface the outcome instead of silently landing on the page.
  const [searchParams] = useSearchParams()
  useEffect(() => {
    const cal = searchParams.get('calendar')
    const st = searchParams.get('status')
    if (!cal || !st) return
    setStatusMsg(st === 'connected' ? `${cal === 'google' ? 'Google' : 'Microsoft'} Calendar connected.` : 'Calendar connection failed. Please try again.')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const updateSetting = async (patch) => {
    try {
      if (patch?.notifications?.webPush === true) {
        try { await registerWebPush(); setStatusMsg('Web push enabled and registered.') } catch (e) { setStatusMsg(e?.message || 'Web push permission/registration failed.') }
      }
      const res = await api.patch('/settings', patch)
      setSettings(res?.settings || settings)
      if (!(patch?.notifications?.webPush === true)) setStatusMsg('Settings saved.')
    } catch (e) {
      setStatusMsg(e?.message || 'Failed to save settings.')
    }
  }

  const exportData = async (format) => {
    try {
      const blob = await api.getBlob(`/settings/export?format=${encodeURIComponent(format)}`)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `goaldisturber-export.${format}`
      document.body.appendChild(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch { setStatusMsg('Export failed.') }
  }

  const connected = (key) => integrations.some((i) => i.provider === key && ['connected', 'opted_in', 'linked'].includes(i.status))

  const connect = async (provider) => {
    setBusy(provider); setStatusMsg('')
    try {
      if (provider === 'telegram') {
        const res = await api.post('/calendar/integrations/telegram/link', {})
        if (res?.deepLink) { window.open(res.deepLink, '_blank'); setStatusMsg('Telegram link generated.') }
        else setStatusMsg(res?.error?.message || 'Telegram not configured.')
        await loadIntegrations(); return
      }
      if (provider === 'whatsapp') {
        const phone = window.prompt('Enter your WhatsApp number (with country code):')
        if (!phone) return
        await api.post('/calendar/integrations/whatsapp/opt-in', { phone })
        await loadIntegrations(); setStatusMsg('WhatsApp opted in.'); return
      }
      if (provider === 'sms') {
        const phone = window.prompt('Enter your SMS phone number (with country code):')
        if (!phone) return
        await api.post('/calendar/integrations/sms/opt-in', { phone })
        await loadIntegrations(); setStatusMsg('SMS opted in.'); return
      }
      const endpoints = {
        google: '/integrations/google-calendar/connect',
        microsoft: '/integrations/microsoft-calendar/connect',
      }
      const endpoint = endpoints[provider]
      if (!endpoint) {
        setStatusMsg('This integration is not available yet.')
        return
      }
      const res = await api.post(endpoint, {})
      if (res?.url) window.location.href = res.url
      else setStatusMsg(res?.error?.message || 'Provider not configured.')
    } catch (e) {
      setStatusMsg(e?.message || 'Failed to connect.')
    } finally {
      setBusy('')
    }
  }

  const disconnect = async (provider) => {
    setBusy(provider); setStatusMsg('')
    try {
      await api.delete(`/calendar/integrations/${encodeURIComponent(provider)}`)
      await loadIntegrations()
      setStatusMsg(`${provider} disconnected.`)
    } catch (e) {
      setStatusMsg(e?.message || 'Failed to disconnect.')
    } finally {
      setBusy('')
    }
  }

  const sync = async (provider) => {
    setBusy(provider); setStatusMsg('')
    try {
      const endpoints = {
        'google-calendar': '/integrations/google-calendar/sync',
        'microsoft-calendar': '/integrations/microsoft-calendar/sync',
      }
      const endpoint = endpoints[provider]
      if (!endpoint) throw new Error('Sync only available for Google/Microsoft Calendar.')
      const res = await api.post(endpoint, {})
      await loadIntegrations()
      setStatusMsg(res?.message || `Synced ${res?.synced ?? 0} events.`)
    } catch (e) {
      if (e?.code === 'TOKEN_EXPIRED') await loadIntegrations()
      setStatusMsg(e?.message || 'Failed to sync.')
    } finally {
      setBusy('')
    }
  }

  const sendTestPush = async () => {
    setPushBusy(true)
    setStatusMsg('')
    try {
      const res = await api.post('/me/nudges/test', {
        channel: 'push',
        title: 'Task Reminder',
        body: 'You have a task to complete',
        href: '/dashboard',
      })
      setStatusMsg(res?.success ? 'Test push queued — check your device.' : 'Failed to queue test push.')
    } catch (e) {
      setStatusMsg(e?.message || 'Failed to send test push.')
    } finally {
      setPushBusy(false)
    }
  }

  const changeEmail = async (e) => {
    e.preventDefault()
    setStatusMsg('')
    try {
      const res = await api.post('/settings/change-email', emailForm)
      setStatusMsg(res?.message || 'Email change requested.')
      setEmailForm({ newEmail: '', currentPassword: '' })
    } catch (err) { setStatusMsg(err?.message || 'Failed to change email.') }
  }

  const changePassword = async (e) => {
    e.preventDefault()
    setStatusMsg('')
    try {
      const res = await api.post('/settings/change-password', passwordForm)
      setStatusMsg(res?.message || 'Password updated.')
      setPasswordForm({ currentPassword: '', newPassword: '' })
    } catch (err) { setStatusMsg(err?.message || 'Failed to change password.') }
  }

  const setup2FA = async () => {
    setStatusMsg('')
    try {
      const res = await api.post('/settings/2fa/setup', {})
      setTwoFaSecret(res?.secret || '')
      setStatusMsg('2FA setup started. Enter a 6-digit code to verify.')
    } catch (e) { setStatusMsg(e?.message || 'Failed to setup 2FA.') }
  }

  const verify2FA = async () => {
    setStatusMsg('')
    try {
      const res = await api.post('/settings/2fa/verify', { code: twoFaCode })
      setStatusMsg(res?.message || '2FA verified.')
      setTwoFaSecret('')
      setTwoFaCode('')
      await loadSettings()
    } catch (e) { setStatusMsg(e?.message || 'Failed to verify 2FA.') }
  }

  const disable2FA = async () => {
    setStatusMsg('')
    try {
      const res = await api.post('/settings/2fa/disable', {})
      setStatusMsg(res?.message || '2FA disabled.')
      await loadSettings()
    } catch (e) { setStatusMsg(e?.message || 'Failed to disable 2FA.') }
  }

  const n = settings?.notifications || {}
  const a = settings?.appearance || {}
  const p = settings?.privacy || {}
  const sec = settings?.security || {}

  const userGoals = useMemo(() => {
    const list = []
    if (saved) list.push({ id: saved.id, title: saved.title, months: saved.months?.length || 0 })
    for (const g of dbGoals) {
      if (saved && g.title === saved.title) continue
      list.push({ id: g._id || g.id, title: g.title || 'Untitled', months: Array.isArray(g?.plan?.months) ? g.plan.months.length : (g.durationMonths || 0) })
    }
    return list
  }, [dbGoals, saved])

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 lg:px-8 lg:py-12">
      <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <p className="font-headline text-label-sm uppercase tracking-[0.18em] text-electric-indigo">Preferences</p>
        <h1 className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">Settings</h1>
        <p className="mt-1 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Configure notifications, appearance, privacy, account, and integrations.</p>
        {statusMsg && <p className="mt-2 text-label-sm text-electric-indigo">{statusMsg}</p>}
      </motion.header>

      {/* Profile */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline bg-light-surface p-5 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface">
        <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Profile</h2>
        <p className="mt-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Manage the photo shown across your dashboard.</p>
        <div className="mt-4">
          <ProfileImageUpload user={user} onUpdated={(profileImage) => updateUser({ profileImage })} />
        </div>
      </motion.section>

      {/* Notifications */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline bg-light-surface p-5 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface">
        <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Notifications</h2>
        <div className="mt-4 space-y-3">
          {[
            { label: 'Email Monthly Reminders', key: 'dailyEmail', value: !!n.dailyEmail },
            { label: 'SMS Weekly Reminders', key: 'sms', value: !!n.sms },
            { label: 'WhatsApp Daily Reminders', key: 'whatsapp', value: !!n.whatsapp, soon: true },
            { label: 'Telegram Daily Reminders', key: 'telegram', value: !!n.telegram },
            { label: 'Web Push Daily Reminders', key: 'webPush', value: !!n.webPush },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between rounded-lg bg-shell-surface px-3 py-2 dark:bg-dark-surface-variant">
              <div className="flex items-center gap-2">
                <span className="font-body text-body-sm text-charcoal dark:text-dark-on-surface">{item.label}</span>
                {item.soon && <span className="rounded-full bg-electric-indigo/10 px-2 py-0.5 font-headline text-label-xs text-electric-indigo">SOON</span>}
              </div>
              <button type="button" onClick={() => updateSetting({ notifications: { [item.key]: !item.value } })} className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${item.value ? 'bg-electric-indigo' : 'bg-dashed-border'}`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${item.value ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          ))}
          {n.webPush && (
            <button type="button" disabled={pushBusy} onClick={sendTestPush} className="inline-flex items-center gap-2 rounded-full border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 font-headline text-label-sm text-charcoal dark:text-dark-on-surface hover:bg-soft-lavender dark:hover:bg-dark-primary-container transition-colors">
              {pushBusy ? 'Sending...' : <><Bell className="h-4 w-4" aria-hidden="true" /> Test Push Notification</>}
            </button>
          )}
        </div>
      </motion.section>

      {/* Appearance */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline bg-light-surface p-5 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface">
        <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Appearance</h2>
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between rounded-lg bg-shell-surface px-3 py-2 dark:bg-dark-surface-variant">
            <span className="font-body text-body-sm text-charcoal dark:text-dark-on-surface">Theme</span>
            <select value={a.theme || 'system'} onChange={(e) => updateSetting({ appearance: { theme: e.target.value } })} className="rounded-lg border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-2 py-1 text-label-sm">
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
          <Toggle label="Compact layout" checked={!!a.compact} onChange={(v) => updateSetting({ appearance: { compact: v } })} />
          <Toggle label="Reduce motion" checked={!!a.reduceMotion} onChange={(v) => updateSetting({ appearance: { reduceMotion: v } })} />
        </div>
      </motion.section>

      {/* Privacy */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline bg-light-surface p-5 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface">
        <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Privacy</h2>
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between rounded-lg bg-shell-surface px-3 py-2 dark:bg-dark-surface-variant">
            <span className="font-body text-body-sm text-charcoal dark:text-dark-on-surface">Profile visibility</span>
            <select value={p.profileVisibility || 'private'} onChange={(e) => updateSetting({ privacy: { profileVisibility: e.target.value } })} className="rounded-lg border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-2 py-1 text-label-sm">
              <option value="public">Public</option>
              <option value="friends">Friends only</option>
              <option value="private">Private</option>
            </select>
          </div>
          <Toggle label="Goal Wall sharing" checked={!!p.goalWallSharing} onChange={(v) => updateSetting({ privacy: { goalWallSharing: v } })} />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => exportData('json')} className="inline-flex items-center gap-2 rounded-full border border-hairline dark:border-dark-outline px-3 py-2 text-label-sm text-electric-indigo hover:border-electric-indigo"><Download className="h-4 w-4" /> Export JSON</button>
            <button type="button" onClick={() => exportData('csv')} className="inline-flex items-center gap-2 rounded-full border border-hairline dark:border-dark-outline px-3 py-2 text-label-sm text-electric-indigo hover:border-electric-indigo"><Download className="h-4 w-4" /> Export CSV</button>
          </div>
        </div>
      </motion.section>

      {/* Account */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline bg-light-surface p-5 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface">
        <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Account</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <form onSubmit={changeEmail} className="rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-4 space-y-3">
            <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Change email</p>
            <input type="email" placeholder="New email" value={emailForm.newEmail} onChange={(e) => setEmailForm({ ...emailForm, newEmail: e.target.value })} className="w-full rounded-lg border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm" />
            <input type="password" placeholder="Current password" value={emailForm.currentPassword} onChange={(e) => setEmailForm({ ...emailForm, currentPassword: e.target.value })} className="w-full rounded-lg border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm" />
            <button type="submit" className="rounded-full bg-electric-indigo px-4 py-2 text-label-sm text-white hover:bg-electric-indigo-hover">Request change</button>
          </form>
          <form onSubmit={changePassword} className="rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-4 space-y-3">
            <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Change password</p>
            <input type="password" placeholder="Current password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} className="w-full rounded-lg border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm" />
            <input type="password" placeholder="New password (min 8 chars)" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} className="w-full rounded-lg border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm" />
            <button type="submit" className="rounded-full bg-electric-indigo px-4 py-2 text-label-sm text-white hover:bg-electric-indigo-hover">Update password</button>
          </form>
        </div>
        <div className="mt-4 rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-4 space-y-3">
          <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Two-factor authentication</p>
          <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Status: {sec.twoFactorEnabled ? 'Enabled' : 'Disabled'}</p>
          {!sec.twoFactorEnabled ? (
            <div className="space-y-2">
              <button type="button" onClick={setup2FA} className="rounded-full bg-electric-indigo px-4 py-2 text-label-sm text-white hover:bg-electric-indigo-hover">Set up 2FA</button>
              {twoFaSecret && (
                <div className="space-y-2">
                  <p className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Secret: <code className="break-all">{twoFaSecret}</code></p>
                  <input type="text" placeholder="6-digit code" value={twoFaCode} onChange={(e) => setTwoFaCode(e.target.value)} className="w-full rounded-lg border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-body-sm" />
                  <button type="button" onClick={verify2FA} className="rounded-full bg-electric-indigo px-4 py-2 text-label-sm text-white hover:bg-electric-indigo-hover">Verify & enable</button>
                </div>
              )}
            </div>
          ) : (
            <button type="button" onClick={disable2FA} className="rounded-full border border-red-200 px-4 py-2 text-label-sm text-red-600 hover:bg-red-50">Disable 2FA</button>
          )}
        </div>
      </motion.section>

      {/* Integrations */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline bg-light-surface p-5 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface">
        <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Integrations</h2>
        <p className="mt-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Connect the tools you already use. Connect to activate; disconnect to deactivate.</p>
        <div className="mt-4 space-y-3">
          {INTEGRATION_PROVIDERS.map((p) => {
            const isConnected = connected(p.key)
            const isExpired = integrations.find((i) => i.provider === p.key)?.status === 'expired'
            const isBusy = busy === p.key || busy === p.connectKey
            return (
              <div key={p.key} className="flex items-center justify-between gap-3 rounded-lg bg-shell-surface px-3 py-2 dark:bg-dark-surface-variant">
                <div className="min-w-0">
                  <p className="font-body text-body-sm text-charcoal dark:text-dark-on-surface">{p.name}</p>
                  <p className={`text-label-xs ${isConnected ? 'text-green-700 dark:text-green-400' : isExpired ? 'text-amber-700 dark:text-amber-300' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>{isConnected ? 'Active' : isExpired ? 'Reconnect needed' : 'Inactive'}</p>
                </div>
                <div className="flex items-center gap-2">
                  {(p.key === 'google-calendar' || p.key === 'microsoft-calendar') && isConnected && (
                    <button type="button" disabled={isBusy} onClick={() => sync(p.key)} className="rounded-full border border-hairline dark:border-dark-outline px-3 py-1.5 text-label-xs text-charcoal dark:text-dark-on-surface hover:border-electric-indigo disabled:opacity-50">
                      {isBusy ? '...' : 'Sync'}
                    </button>
                  )}
                  {isConnected ? (
                    <button type="button" disabled={isBusy} onClick={() => disconnect(p.key)} className="rounded-full border border-red-200 px-3 py-1.5 text-label-xs text-red-600 hover:bg-red-50 disabled:opacity-50">
                      {isBusy ? '...' : 'Disconnect'}
                    </button>
                  ) : (
                    <button type="button" disabled={isBusy} onClick={() => connect(p.connectKey)} className="rounded-full bg-electric-indigo px-3 py-1.5 text-label-xs text-white hover:bg-electric-indigo-hover disabled:opacity-50">
                      {isBusy ? '...' : isExpired ? 'Reconnect' : 'Connect'}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </motion.section>

      {/* Goals summary */}
      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline bg-light-surface p-5 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface">
        <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Your goals</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Metric label="Goals" value={userGoals.length} />
          <Metric label="Overall progress" value={`${overallAll.pct}%`} />
          <Metric label="Items tracked" value={overallAll.total} />
          <Metric label="Rewards unlocked" value={overallAll.rewards} />
        </div>
        <ul className="mt-4 space-y-2">
          {userGoals.map((g) => (
            <li key={g.id} className="flex items-center justify-between gap-3 text-label-sm">
              <span className="text-charcoal dark:text-dark-on-surface truncate">{g.title}</span>
              <span className="shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant">{g.months} months</span>
            </li>
          ))}
        </ul>
      </motion.section>
    </div>
  )
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between rounded-lg bg-shell-surface px-3 py-2 dark:bg-dark-surface-variant">
      <span className="font-body text-body-sm text-charcoal dark:text-dark-on-surface">{label}</span>
      <button type="button" onClick={() => onChange(!checked)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${checked ? 'bg-electric-indigo' : 'bg-dashed-border'}`}>
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </label>
  )
}

function Metric({ label, value }) {
  return (
    <div className="rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-3">
      <p className="text-[11px] font-headline uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">{label}</p>
      <p className="mt-1 font-headline text-title-md text-charcoal dark:text-dark-on-surface">{value}</p>
    </div>
  )
}


