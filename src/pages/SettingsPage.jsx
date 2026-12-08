import { motion } from 'framer-motion'
import { Bell, Moon, Shield, Globe, Mail, Smartphone, SlidersHorizontal } from 'lucide-react'

const sections = [
  { icon: Bell, title: 'Notifications', text: 'Control when and how GoalDisturber nudges you.', items: ['WhatsApp nudges', 'Web push reminders', 'Daily email summary'] },
  { icon: Moon, title: 'Appearance', text: 'Theme and display preferences.', items: ['Light / Dark mode', 'Compact layout', 'Reduce motion'] },
  { icon: Shield, title: 'Privacy', text: 'Manage what others can see about your goals.', items: ['Profile visibility', 'Goal Wall sharing', 'Data export'] },
  { icon: Globe, title: 'Integrations', text: 'Connect the tools you already use.', items: ['WhatsApp', 'Google Calendar', 'Webhooks'] },
  { icon: Mail, title: 'Account', text: 'Email, password, and security.', items: ['Change email', 'Change password', 'Two-factor authentication'] },
]

export default function SettingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 lg:px-8 lg:py-12">
      <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <p className="font-headline text-label-sm uppercase tracking-[0.18em] text-electric-indigo">Preferences</p>
        <h1 className="font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">Settings</h1>
        <p className="mt-1 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Configure notifications, appearance, privacy, and connected accounts.
        </p>
      </motion.header>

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
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-soft-lavender text-electric-indigo">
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

      <div className="rounded-xl border border-hairline bg-shell-surface p-5 dark:border-dark-outline dark:bg-dark-surface-variant">
        <div className="flex flex-wrap items-center gap-3">
          <Smartphone className="h-5 w-5 text-electric-indigo" />
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Full settings controls (channels, quiet hours, 2FA, data export) will be wired to the backend in the next iteration.
          </p>
        </div>
      </div>
    </div>
  )
}
