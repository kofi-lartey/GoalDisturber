import { motion } from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PublicPageShell from '../components/PublicPageShell'

const SECTIONS = [
  { title: '1. Information We Collect', content: 'We collect information you provide directly when creating an account: full name, nickname, email address, age, and sex. We also collect goal and task data you create within the platform, including curriculum plans, daily tasks, completion status, and progress metrics. Usage data such as notification preferences, integration settings, and interaction logs are collected to operate the service.' },
  { title: '2. How We Use Your Information', content: 'Your information is used to provide and improve the GoalDistuber service, including generating personalized daily task reminders, tracking your progress, sending notifications via your chosen channels (email, SMS, Telegram, WhatsApp, web push), and syncing with connected calendar services (Google Calendar, Microsoft Calendar). We do not sell your personal data to third parties.' },
  { title: '3. Data Storage and Security', content: 'Your data is stored in a secure MongoDB database hosted on cloud infrastructure. Passwords are hashed using bcrypt with 12 salt rounds. Authentication uses JWT tokens with expiration. We implement industry-standard security measures including HTTPS encryption, rate limiting, and input validation. However, no method of transmission over the internet is 100% secure.' },
  { title: '4. Third-Party Integrations', content: 'When you connect third-party services (Google Calendar, Microsoft Calendar, Telegram, WhatsApp), we access only the data necessary to provide the integration functionality. OAuth tokens are stored securely and can be revoked at any time by disconnecting the integration in Settings. We do not share your data with these providers beyond what is required for the integration to function.' },
  { title: '5. Notifications', content: 'GoalDistuber sends notifications based on your preferences. You can configure notification channels (email, SMS, Telegram, WhatsApp, web push) and frequencies in Settings. You can disable any notification channel at any time. Notification delivery depends on third-party service availability.' },
  { title: '6. Data Retention', content: 'Your account data is retained as long as your account is active. You can delete your account at any time, which will remove your personal data, goals, tasks, and integration tokens. Some anonymized usage data may be retained for analytics purposes.' },
  { title: '7. Your Rights', content: 'You have the right to access, correct, or delete your personal data. You can export your data in JSON or CSV format from the Settings page. You can also disconnect any third-party integration at any time. For data deletion requests, contact us at the email provided below.' },
  { title: '8. Cookies and Local Storage', content: 'GoalDistuber uses browser local storage to maintain your authentication session (JWT token) and cache your saved curriculum plan. We do not use third-party tracking cookies. You can clear local storage at any time through your browser settings.' },
  { title: "9. Children's Privacy", content: 'GoalDistuber is not intended for users under the age of 13. We do not knowingly collect personal information from children under 13. If you believe a child has provided us with personal information, please contact us.' },
  { title: '10. Changes to This Policy', content: 'We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated revision date. Continued use of the service after changes constitutes acceptance of the updated policy.' },
  { title: '11. Contact Us', content: 'For questions about this Privacy Policy or your data, contact us at: kofilartey12@gmail.com' },
]

export default function PrivacyPage() {
  return (
    <PublicPageShell>
      <div className="flex flex-col items-center gap-8 px-5 pb-8 pt-5 lg:px-6">
        <Navbar route="home" />

        <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl text-center">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-hairline bg-light-surface px-3 py-1 font-headline text-label-sm uppercase tracking-[0.2em] text-electric-indigo shadow-sm">
            Legal
          </span>
          <h1 className="mt-3 font-display text-display-lg-mobile leading-tight tracking-tight text-charcoal lg:text-display-lg">
            Privacy Policy
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-pretty font-body text-body-md text-light-on-surface-variant">
            How we collect, use, and protect your information. Last updated: December 2026.
          </p>
        </motion.header>

        <div className="w-full max-w-3xl space-y-5">
          {SECTIONS.map((s, i) => (
            <motion.section
              key={s.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.02, 0.2) }}
              className="rounded-xl border border-hairline bg-shell-surface/60 p-5"
            >
              <h2 className="font-headline text-title-md text-charcoal">{s.title}</h2>
              <p className="mt-2 font-body text-body-sm leading-relaxed text-light-on-surface-variant">{s.content}</p>
            </motion.section>
          ))}
        </div>
      </div>
      <section className="border-t border-hairline bg-light-surface px-5 py-7 lg:px-6">
        <div className="mx-auto w-full max-w-[1440px]">
          <Footer />
        </div>
      </section>
    </PublicPageShell>
  )
}
