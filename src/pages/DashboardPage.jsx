import { useMemo, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bolt, Target, ChevronLeft, ChevronRight, Trash2, Edit3, Share2,
  Plus, UserRound, ArrowRight, Sparkles, CheckCircle2, AlertCircle,
  CalendarDays, Clock, Bell, Flag,
} from 'lucide-react'
import {
  BentoCard,
  WeeklyStrip,
  TimeSlot,
  DisturbanceCard,
  CheckInCard,
  FocusCard,
  MetricCard,
  TaskRow,
  WallSpotlightCard,
} from '../components/dashboard'
import { Button } from '../components/ui'
import { useAuth } from '../context/AuthContext'

/* ─────────── CONSTANTS ─────────── */
const STORAGE = {
  draft:  'goal-disturber-parse-draft',
  saved:  'goal-disturber-saved-goal',
  answer: 'goal-disturber-ai-answer',
}

const spring = { type: 'spring', stiffness: 260, damping: 26 }

/* ─────────── ILLUSTRATIONS (unchanged) ─────────── */
const GeneratePromptIllustration = () => (
  <svg className="w-20 h-20" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <rect x="14" y="10" width="28" height="36" rx="4" fill="#FFFFFF" stroke="#1A1C26" strokeWidth="2" />
    <path d="M20 20H36M20 27H32M20 34H28" stroke="#1A1C26" strokeWidth="2" strokeLinecap="round" />
    <path d="M36 42L48 30L53 35L41 47L34 49L36 42Z" fill="#5B4BFF" stroke="#1A1C26" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="48" cy="16" r="2" fill="#5B4BFF" />
    <path d="M24 44L27 41" stroke="#5B4BFF" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

const PasteAnswerIllustration = () => (
  <svg className="w-20 h-20" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <rect x="18" y="10" width="28" height="26" rx="3" fill="#EAE8FF" stroke="#1A1C26" strokeWidth="2" />
    <path d="M23 18H41M23 24H37" stroke="#5B4BFF" strokeWidth="2" strokeLinecap="round" />
    <path d="M12 28L32 41L52 28V50C52 51.6569 50.6569 53 49 53H15C13.3431 53 12 51.6569 12 50V28Z" fill="#FFFFFF" stroke="#1A1C26" strokeWidth="2" strokeLinejoin="round" />
    <path d="M12 28L20 22M52 28L44 22" stroke="#1A1C26" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

const NudgeIllustration = () => (
  <svg className="w-20 h-20" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path d="M32 14C26 14 22 18 22 24V30L18 36H46L42 30V24C42 18 38 14 32 14Z" fill="#EAE8FF" stroke="#1A1C26" strokeWidth="2" strokeLinejoin="round" />
    <path d="M28 42C28 44 30 46 32 46C34 46 36 44 36 42" stroke="#1A1C26" strokeWidth="2" strokeLinecap="round" />
    <circle cx="32" cy="24" r="3" fill="#5B4BFF" />
    <path d="M48 22C50 24 50 28 48 30M16 22C14 24 14 28 16 30" stroke="#5B4BFF" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

const StayOnTrackIllustration = () => (
  <svg className="w-20 h-20" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <rect x="19" y="10" width="26" height="44" rx="5" fill="#4E3BF3" stroke="#1A1C26" strokeWidth="2" transform="rotate(-10 32 32)" />
    <circle cx="38" cy="26" r="10" fill="#EAE8FF" stroke="#1A1C26" strokeWidth="2" />
    <path d="M34 26L37 29L43 23" stroke="#5B4BFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M51 20C52.5 22 52.8 24.5 52 27" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

/* ─────────── HELPERS ─────────── */
function loadJson(key) {
  try {
    const raw = sessionStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

function greetingForHour(hour) {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function formatMonthYear(date) {
  return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

function formatDateShort(date) {
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

/* Detect whether the user has a plan in progress (draft or saved) */
function useGoalSession() {
  const [session, setSession] = useState({ draft: null, saved: null, hasDraft: false, hasSaved: false })

  useEffect(() => {
    const update = () => {
      const draft = loadJson(STORAGE.draft)
      const saved = loadJson(STORAGE.saved)
      setSession({
        draft,
        saved,
        hasDraft: Array.isArray(draft) && draft.length > 0,
        hasSaved: !!saved?.plan,
      })
    }
    update()
    // Re-check when the tab regains focus (user may have come back from another route)
    window.addEventListener('focus', update)
    window.addEventListener('hashchange', update)
    return () => {
      window.removeEventListener('focus', update)
      window.removeEventListener('hashchange', update)
    }
  }, [])

  return session
}

/* ─────────── MAIN PAGE ─────────── */
export default function DashboardPage() {
  const { user: authUser } = useAuth()
  const session = useGoalSession()
  const [currentDate, setCurrentDate] = useState(() => new Date())

  const greeting = useMemo(() => greetingForHour(currentDate.getHours()), [currentDate])
  const user = authUser?.name || 'User'

  /* Derive active plan: prefer saved, fall back to draft */
  const activePlan = session.saved?.plan ?? session.draft ?? null
  const planMonths = activePlan?.length ?? 0
  const currentMonthIndex = useMemo(() => {
    // TODO: derive from goal.startDate once wired
    return Math.min(planMonths, 3)
  }, [planMonths])
  const currentMonth = activePlan?.[currentMonthIndex - 1] ?? null
  const hasPlan = !!activePlan

  /* Today's real tasks from active plan month (empty until wired to scheduler) */
  const todayTasks = useMemo(() => {
    if (!currentMonth) return []
    // TODO: replace with real scheduled tasks for the day
    return []
  }, [currentMonth])

  /* Upcoming disturbances derived from plan (fallback to demo when empty) */
  const upcomingDisturbances = useMemo(() => {
    if (!currentMonth) return []
    return []
  }, [currentMonth])

  const monthLabel = formatMonthYear(currentDate)

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8 lg:py-12 flex flex-col gap-8">

      {/* ─── 1. Hero + quick-start bento ─── */}
      <section
        aria-label="Welcome and quick workflow"
        className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
      >
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-3 lg:col-span-4"
        >
          <h1 className="font-display text-3xl leading-tight text-charcoal dark:text-dark-on-surface lg:text-4xl">
            {greeting},<br />
            <span className="inline-flex items-center gap-2">
              <span>{user}!</span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-soft-lavender text-electric-indigo" aria-hidden="true">
                  <Bolt size={16} strokeWidth={2} />
                </span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-soft-lavender text-electric-indigo" aria-hidden="true">
                  <Target size={16} strokeWidth={2} />
                </span>
              </span>
            </span>
          </h1>
          <p className="max-w-md text-body-md text-pretty text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Turn any goal into a monthly checklist. We disturb you until it&apos;s done.
          </p>

          {/* Resume banner */}
          <AnimatePresence>
            {session.hasDraft && !session.hasSaved && (
              <motion.a
                href="#parse"
                initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="inline-flex items-center gap-2 rounded-xl border border-electric-indigo/30 bg-electric-indigo/5 px-3 py-2 text-label-sm text-electric-indigo transition hover:bg-electric-indigo/10"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>You have an unfinished plan — pick up where you left off</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </motion.a>
            )}
          </AnimatePresence>
        </motion.div>

        <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-4 lg:col-span-8">
          <BentoCard
            variant="interactive"
            icon={Plus}
            iconBg="electric-indigo"
            href="#describe"
            aria-label="Create new goal checklist"
          />
          <BentoCard
            variant="default"
            illustration={<GeneratePromptIllustration />}
            title="Generate prompt"
            subtitle="Step 2 · Send to AI"
            href="#import"
          />
          <BentoCard
            variant="default"
            illustration={<PasteAnswerIllustration />}
            title="Paste AI answer"
            subtitle="Step 2 · Import tasks"
            href="#import"
          />
          <BentoCard
            variant="default"
            illustration={<NudgeIllustration />}
            title="Get disturbed"
            subtitle="Daily nudges"
            href="#settings"
          />
        </div>
      </section>

      {/* ─── 2. Middle row: disturbances / focus / calendar ─── */}
      <section
        aria-label="Disturbances, monthly focus, and schedule"
        className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-12"
      >
        {/* Disturbances */}
        <article className="flex flex-col gap-3 rounded-2xl border border-hairline bg-light-surface p-4 shadow-[var(--shadow-card)] dark:border-dark-outline dark:bg-dark-surface lg:col-span-4">
          <header className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">
              Disturbances
            </h2>
            {upcomingDisturbances.length > 0 && (
              <Button variant="ghost" size="sm" icon={Trash2} iconPosition="left">
                Clear
              </Button>
            )}
          </header>

          {upcomingDisturbances.length > 0 ? (
            <>
              <DisturbanceCard
                title="Slipping goal!"
                subtitle="CLI calculator tests · Time: 120 min"
                date={formatDateShort(currentDate)}
                time="11 AM - 11:45 AM"
                onEdit={() => { window.location.hash = '#parse' }}
                onDelete={() => {}}
              />
              <CheckInCard
                title="WhatsApp Bot | Daily check-in"
                source="Message from GoalDisturber"
                message={`Hey ${user}, just checking in — did you finish today's tasks?`}
                onMenuClick={() => {}}
              />
            </>
          ) : (
            <EmptyTile
              icon={CheckCircle2}
              title="Nothing slipping"
              text="You're on track. Disturbances will appear here when tasks fall behind."
            />
          )}
        </article>

        {/* Monthly focus */}
        {currentMonth ? (
          <FocusCard
            role={activePlan ? 'Your plan' : 'Getting started'}
            month={`${currentMonthIndex} of ${planMonths}`}
            title={currentMonth.title || `Month ${currentMonth.number}`}
            status="In progress"
            priority="High"
            assignee={user}
            assigneeInitial={user[0]}
            onEdit={() => { window.location.hash = '#parse' }}
            onAddTask={() => { window.location.hash = '#parse' }}
            onMenuClick={() => {}}
            className="lg:col-span-4"
          />
        ) : (
          <div className="flex flex-col justify-between rounded-2xl border border-hairline bg-light-surface p-4 shadow-[var(--shadow-card)] dark:border-dark-outline dark:bg-dark-surface lg:col-span-4">
            <header>
              <span className="text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                This month
              </span>
              <h2 className="mt-1 font-headline text-headline-md">No active goal yet</h2>
            </header>
            <EmptyTile
              icon={Target}
              title="Start with a goal"
              text="Describe what you want to accomplish and we'll build a monthly checklist."
            />
            <a
              href="#describe"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-electric-indigo px-4 py-2.5 font-headline text-label-sm text-white transition hover:bg-electric-indigo-hover"
            >
              Create your first goal <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        )}

        {/* Calendar + slots */}
        <article className="flex flex-col gap-3 rounded-2xl border border-hairline bg-light-surface p-4 shadow-[var(--shadow-card)] dark:border-dark-outline dark:bg-dark-surface lg:col-span-4">
          <header className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md tabular-nums text-charcoal dark:text-dark-on-surface">
              {monthLabel}
            </h2>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost" size="sm" aria-label="Previous week"
                className="h-7 w-7 p-0"
                onClick={() => setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7))}
              >
                <ChevronLeft size={16} strokeWidth={1.8} />
              </Button>
              <Button
                variant="ghost" size="sm" aria-label="Next week"
                className="h-7 w-7 p-0"
                onClick={() => setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7))}
              >
                <ChevronRight size={16} strokeWidth={1.8} />
              </Button>
            </div>
          </header>

          <div className="overflow-x-auto pb-1">
            <WeeklyStrip currentDate={currentDate} onDateChange={setCurrentDate} />
          </div>

          <div className="flex flex-col gap-2">
            <TimeSlot
              time="08:30–09:00 AM"
              icon={Bell}
              title="Morning check-in"
              subtitle="08:30 AM · Daily nudge"
              onMenuClick={() => { window.location.hash = '#settings' }}
            />
            <TimeSlot
              time="08:00–08:30 PM"
              icon={Flag}
              title="Evening review"
              subtitle="08:00 PM · Goal check"
              onMenuClick={() => { window.location.hash = '#settings' }}
            />
          </div>
        </article>
      </section>

      {/* ─── 3. Bottom row: tasks / stay disturbed / metrics ─── */}
      <section
        aria-label="Today's tasks, reminders, and progress"
        className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
      >
        {/* Today's tasks */}
        <article className="flex flex-col gap-4 rounded-2xl border border-hairline bg-light-surface p-5 shadow-[var(--shadow-card)] dark:border-dark-outline dark:bg-dark-surface lg:col-span-5">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="font-headline text-headline-md text-charcoal dark:text-dark-on-surface">
                Today&apos;s tasks
              </h2>
              <div className="flex items-center gap-1" aria-label="Accountability partners">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-electric-indigo text-white" aria-label="Accountability partner">
                  <UserRound size={13} strokeWidth={2} />
                </span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-navy text-white" aria-label="Accountability partner">
                  <UserRound size={13} strokeWidth={2} />
                </span>
                <button
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-soft-lavender text-electric-indigo transition hover:bg-electric-indigo hover:text-white"
                  aria-label="Add accountability partner"
                >
                  <Plus size={14} strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1 text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <IconAction icon={Edit3} label="Edit" onClick={() => { window.location.hash = '#parse' }} />
              <IconAction icon={Share2} label="Share" onClick={() => {}} />
            </div>
          </header>

          <div className="flex flex-col gap-2">
            {todayTasks.length > 0 ? (
              todayTasks.map((t) => (
                <TaskRow
                  key={t.id}
                  title={t.title}
                  time={t.time}
                  duration={t.duration}
                  progress={t.progress}
                  links={t.links}
                  comments={t.comments}
                  date={t.date}
                  elevated={t.elevated}
                />
              ))
            ) : hasPlan ? (
              <EmptyTile
                icon={CalendarDays}
                title="Nothing scheduled today"
                text="Tasks from this month's plan will appear here on the day they're due."
                compact
              />
            ) : (
              <EmptyTile
                icon={Sparkles}
                title="No tasks yet"
                text="Create a goal first — we'll fill this list with concrete daily tasks."
                compact
                action={{ label: 'Create a goal', href: '#describe' }}
              />
            )}
          </div>
        </article>

        {/* Stay disturbed CTA */}
        <BentoCard
          variant="cta"
          illustration={<StayOnTrackIllustration />}
          title="Stay disturbed!"
          subtitle="Daily nudges via WhatsApp, web, and browser so goals finish."
          className="lg:col-span-3"
        />

        {/* Right stack */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-4">
          <div className="grid grid-cols-2 gap-3">
            {activePlan && activePlan[0] ? (
              <>
                <MetricCard
                  title={activePlan[0].title || 'Month 1'}
                  subtitle="Month 1"
                  progress={Math.round(((activePlan[0].tasks?.filter((t) => t.text.trim()).length ?? 0) / 3) * 100)}
                  progressColor="electric-indigo"
                  label={`${activePlan[0].tasks?.filter((t) => t.text.trim()).length ?? 0}/3 tasks`}
                />
                <MetricCard
                  title={activePlan[1]?.title || 'Month 2'}
                  subtitle="Month 2"
                  progress={0}
                  progressColor="blush"
                  label="Not started"
                  action="Focus"
                />
              </>
            ) : (
              <>
                <EmptyTile icon={Target} title="Month 1" text="No progress yet" compact />
                <EmptyTile icon={Clock} title="Month 2" text="Locked" compact />
              </>
            )}
          </div>

          <WallSpotlightCard
            name={user}
            role={currentMonth ? `Month ${currentMonthIndex} · ${currentMonth.title || 'In progress'}` : 'New here'}
            onEdit={() => {}}
            onViewGoal={() => { window.location.hash = '#parse' }}
            onOpenWall={() => { window.location.hash = '#wall' }}
          />
        </div>
      </section>
    </div>
  )
}

/* ─────────── SUBCOMPONENTS ─────────── */
function IconAction({ icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex h-7 items-center gap-1 rounded-full px-2 text-label-sm transition hover:bg-soft-lavender hover:text-electric-indigo dark:hover:bg-dark-primary-container"
    >
      <Icon size={14} strokeWidth={1.8} />
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}

function EmptyTile({ icon: Icon, title, text, compact = false, action }) {
  return (
    <div className={`flex ${compact ? 'flex-row items-start gap-2 py-2' : 'flex-col items-center text-center py-6'}`}>
      <span className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-electric-indigo/10 text-electric-indigo ${compact ? 'h-8 w-8' : 'h-12 w-12 mb-2'}`}>
        <Icon className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
      </span>
      <div className={compact ? '' : ''}>
        <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">{title}</p>
        <p className="text-label-xs leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">{text}</p>
        {action && (
          <a href={action.href} className="mt-1 inline-block text-label-xs font-headline text-electric-indigo hover:underline">
            {action.label} →
          </a>
        )}
      </div>
    </div>
  )
}