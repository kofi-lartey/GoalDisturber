import { motion } from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import PublicPageShell from '../components/PublicPageShell'

const SECTIONS = [
  { title: '1. Acceptance of Terms', content: 'By accessing or using GoalDistuber, you agree to be bound by these Terms of Service. If you do not agree to these terms, you may not use the service.' },
  { title: '2. Description of Service', content: 'GoalDistuber is a goal-tracking and task management platform that helps users break down goals into daily actionable tasks, track progress, and receive automated reminders. The service includes a web application and notification delivery via email, SMS, Telegram, WhatsApp, and web push.' },
  { title: '3. User Accounts', content: 'You must create an account to use GoalDistuber. You are responsible for maintaining the confidentiality of your account credentials. You must provide accurate information when creating your account. You must be at least 13 years old to use the service.' },
  { title: '4. User Content', content: 'You retain ownership of the goals, tasks, and other content you create on GoalDistuber. By using the service, you grant us a license to store, process, and display your content as necessary to provide the service. You are responsible for the content you create and must not create content that is illegal, harmful, or violates the rights of others.' },
  { title: '5. Acceptable Use', content: "You agree not to: (a) use the service for any illegal purpose; (b) attempt to gain unauthorized access to other users' accounts or data; (c) interfere with or disrupt the service; (d) use automated means to access the service without permission; (e) share your account credentials with others." },
  { title: '6. Third-Party Integrations', content: 'GoalDistuber integrates with third-party services (Google Calendar, Microsoft Calendar, Telegram, WhatsApp). Your use of these integrations is subject to the respective third-party terms of service. We are not responsible for the availability or functionality of third-party services.' },
  { title: '7. Notifications', content: 'By enabling notifications, you consent to receiving messages via your chosen channels. You can disable notifications at any time in Settings. We are not responsible for delivery failures caused by third-party service outages.' },
  { title: '8. Intellectual Property', content: 'The GoalDistuber platform, including its design, code, and branding, is the intellectual property of GoalDistuber. You may not copy, modify, or distribute any part of the service without prior written permission.' },
  { title: '9. Limitation of Liability', content: 'GoalDistuber is provided "as is" without warranties of any kind. We are not liable for any damages arising from your use of the service, including but not limited to data loss, missed tasks, or notification delivery failures.' },
  { title: '10. Termination', content: 'We reserve the right to suspend or terminate your account if you violate these terms. You may delete your account at any time through Settings, which will remove your personal data.' },
  { title: '11. Changes to Terms', content: 'We may update these Terms of Service from time to time. Changes will be posted on this page with an updated revision date. Continued use of the service after changes constitutes acceptance of the updated terms.' },
  { title: '12. Contact', content: 'For questions about these Terms, contact us at: kofilartey12@gmail.com' },
]

export default function TermsPage() {
  return (
    <PublicPageShell>
      <div className="flex flex-col items-center gap-8 px-5 pb-8 pt-5 lg:px-6">
        <Navbar route="home" />

        <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl text-center">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-hairline bg-light-surface px-3 py-1 font-headline text-label-sm uppercase tracking-[0.2em] text-electric-indigo shadow-sm">
            Legal
          </span>
          <h1 className="mt-3 font-display text-display-lg-mobile leading-tight tracking-tight text-charcoal lg:text-display-lg">
            Terms of Service
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-pretty font-body text-body-md text-light-on-surface-variant">
            The rules and conditions for using GoalDistuber. Last updated: December 2026.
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
