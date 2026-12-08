import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Bell, Moon, Shield, Globe, Mail, SlidersHorizontal, Target, Gauge, CheckCircle2, AlertTriangle } from 'lucide-react'
import { getSystemConfig } from '../config/system'
import { useCurriculumProgress } from '../hooks/useCurriculumProgress'

export default function SettingsPage() {
  const config = useMemo(() => getSystemConfig(), [])
  const { overallAll } = useCurriculumProgress()

  const sections = [
    { icon: Bell, title: 'Notifications', text: 'Control when and how GoalDisturber nudges you.', items: ['WhatsApp nudges', 'Web push reminders', 'Daily email summary'] },
    { icon: Moon, title: 'Appearance', text: 'Theme and display preferences.', items: ['Light / Dark mode', 'Compact layout', 'Reduce motion'] },
    { icon: Shield, title: 'Privacy', text: 'Manage what others can see about your goals.', items: ['Profile visibility', 'Goal Wall sharing', 'Data export'] },
    { icon: Globe, title: 'Integrations', text: 'Connect the tools you already use.', items: ['WhatsApp', 'Google Calendar', 'Webhooks'] },
    { icon: Mail, title: 'Account', text: 'Email, password, and security.', items: ['Change email', 'Change password', 'Two-factor authentication'] },
  ]

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 lg:px-8 lg:py-12">
      <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <p className="font-headline text-label-sm uppercase tracking-[0.18em] text-electric-indigo">Preferences</p>
        <h1 className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">Settings</h1>
        <p className="mt-1 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Configure notifications, appearance, privacy, and review goal-system configuration.
        </p>
      </motion.header>

      <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline bg-light-surface p-5 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary">
            <Target className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">Goal system configuration</h2>
            <p className="mt-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">System parameters aligned to existing goals (architecture, ownership, progress, performance).</p>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Metric label="Configured goals" value={config.goals.length} />
              <Metric label="Overall progress" value={`${overallAll.pct}%`} />
              <Metric label="Items tracked" value={overallAll.total} />
              <Metric label="Rewards unlocked" value={overallAll.rewards} />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
              <div className="rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-4">
                <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Active goals</p>
                <ul className="mt-2 space-y-2">
                  {config.goals.map((g) => (
                    <li key={g.id} className="flex items-center justify-between gap-3 text-label-sm">
                      <span className="text-charcoal dark:text-dark-on-surface truncate">{g.title}</span>
                      <span className="shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant">{g.months} months</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-4">
                <div className="flex items-center gap-2">
                  <Gauge className="h-4 w-4 text-electric-indigo" />
                  <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Performance targets</p>
                </div>
                <ul className="mt-2 space-y-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <li>Goal completion target: {config.performance.goalCompletionPct}%</li>
                  <li>Quiz pass target: {config.performance.quizPassPct}%</li>
                  <li>Search success target: {config.performance.searchSuccessPct}%</li>
                  <li>Max clicks to action: {config.performance.maxClicksToAction}</li>
                  <li>LCP / INP targets: {config.performance.maxLcpMs}ms / {config.performance.maxInpMs}ms</li>
                </ul>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-hairline dark:border-dark-outline p-4">
              <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Configuration validation</p>
              <div className="mt-2 space-y-2">
                {config.validation.map((v) => (
                  <div key={v.id} className="flex items-start gap-2 text-label-sm">
                    {v.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />}
                    <div>
                      <span className="text-charcoal dark:text-dark-on-surface">{v.title}</span>
                      <span className={`ml-2 ${v.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}`}>{v.ok ? 'Valid' : `${v.issues.length} issue(s)`}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {sections.map((s, i) => {
          const Icon = s.icon
          return (
            <motion.section
              key={s.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="rounded-xl border border-hairline bg-light-surface p-5 shadow-[0_8px_24px_-10px_rgba(36,33,69,0.08)] dark:border-dark-outline dark:bg-dark-surface"
            >
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-soft-lavender text-electric-indigo dark:bg-dark-primary-container dark:text-dark-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">{s.title}</h2>
                    <SlidersHorizontal className="h-4 w-4 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
                  </div>
                  <p className="mt-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{s.text}</p>
                  <ul className="mt-4 space-y-2">
                    {s.items.map((item) => (
                      <li key={item} className="flex items-center justify-between rounded-lg bg-shell-surface px-3 py-2 dark:bg-dark-surface-variant">
                        <span className="font-body text-body-sm text-charcoal dark:text-dark-on-surface">{item}</span>
                        <span className="rounded-full bg-electric-indigo/10 px-2 py-0.5 font-headline text-label-xs text-electric-indigo">Soon</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.section>
          )
        })}
      </div>
    </div>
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
