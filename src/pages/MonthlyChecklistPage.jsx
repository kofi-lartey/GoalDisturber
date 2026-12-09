import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, CheckCircle2, Filter, ListChecks, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react'
import { Sidebar, TopNav } from '../components/dashboard'
import { Link, useSearchParams } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { curricula } from '../data/curriculum.ai-ml'
import { useCurriculumProgress, getMonthById, monthItems } from '../hooks/useCurriculumProgress'
import { ProgressBar, ProgressRing } from '../components/curriculum/Progress'
import { SmartLink } from '../components/curriculum/SmartLink'
import { TypeBadge } from '../components/curriculum/TypeBadge'
import { RewardCard } from '../components/curriculum/RewardCard'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'learn', label: 'Learn' },
  { id: 'read', label: 'Read' },
  { id: 'task', label: 'Task' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'climax', label: 'Climax' },
]

export default function MonthlyChecklistPage({ monthId: monthIdProp, curriculumId: curriculumIdProp }) {
  const [searchParams] = useSearchParams()
  const monthId = monthIdProp || searchParams.get('month') || 'm1'
  const curriculumId = curriculumIdProp || searchParams.get('curriculum') || ''
  const { isDark } = useTheme()
  const { curriculum, month } = useMemo(() => getMonthById(monthId || 'm1', curriculumId), [monthId, curriculumId])
  const { isDone, toggle, monthProgress, claimReward } = useCurriculumProgress(curriculum)
  const mp = monthProgress(month)
  const [filter, setFilter] = useState('all')
  const [expanded, setExpanded] = useState({})

  const groups = useMemo(() => {
    const g = month.weeks.map((w) => ({
      id: w.id,
      label: `Week ${w.number} - ${w.title}`,
      items: w.resources.map((r) => ({ ...r, week: w.number })),
    }))
    g.push({
      id: 'assessment',
      label: 'Assessment & Milestone',
      items: [
        { id: month.quiz.id, type: 'quiz', kind: 'quiz', title: month.quiz.title, source: 'Self-check', durationMin: null, detail: month.quiz.prompt, pass: month.quiz.pass },
        { id: month.climaxTask.id, type: 'climax', kind: 'project', title: month.climaxTask.title, source: 'Monthly climax', durationMin: null, detail: (month.climaxTask.deliverables || []).join(' • ') },
      ],
    })
    return g
  }, [month])

  const filteredGroups = useMemo(() => groups.map((g) => ({
    ...g,
    items: g.items.filter((it) => filter === 'all' || it.type === filter),
  })).filter((g) => g.items.length > 0), [groups, filter])

  const visibleItems = filteredGroups.flatMap((g) => g.items)
  const visibleDone = visibleItems.filter((i) => isDone(i.id)).length

  const toggleExpand = (id) => setExpanded((p) => ({ ...p, [id]: !p[id] }))

  return (
    <div className={`h-screen w-full flex flex-col lg:flex-row overflow-hidden bg-shell-surface dark:bg-dark-surface-variant text-charcoal dark:text-dark-on-surface font-body antialiased ${isDark ? 'dark' : ''}`} style={{ colorScheme: isDark ? 'dark' : 'light' }}>
      <Sidebar />
      <div className="flex-1 min-w-0 overflow-y-auto">
        <div className="px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-5 flex flex-col gap-4">
        <TopNav />

        <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4 sm:p-6 shadow-[var(--shadow-card)]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-3 min-w-0">
              <Link to={`/curriculum-month?month=${month.id}&curriculum=${encodeURIComponent(curriculum.id)}`} aria-label="Back to module" className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline dark:border-dark-outline hover:bg-soft-lavender dark:hover:bg-dark-primary-container transition">
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <div className="min-w-0">
                <p className="text-label-xs font-headline uppercase tracking-wider text-electric-indigo">Monthly checklist</p>
                <h1 className="mt-1 font-headline text-xl sm:text-2xl font-semibold text-charcoal dark:text-dark-on-surface">Month {month.number} - {month.title}</h1>
                <p className="mt-1 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-3xl"><span className="font-medium text-charcoal dark:text-dark-on-surface">Goal:</span> {month.goal}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <ProgressRing value={mp.pct} size={68} stroke={6} />
              <div>
                <p className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{mp.done}/{mp.total} done</p>
                <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{mp.pct}% toward month goal</p>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>Month progress</span>
              <span className="font-headline text-charcoal dark:text-dark-on-surface">{mp.pct}%</span>
            </div>
            <div className="relative">
              <ProgressBar value={mp.pct} size="lg" />
              <div className="pointer-events-none absolute inset-x-0 top-0 flex h-3 justify-between">
                {[25,50,75].map((m) => (
                  <span key={m} className="relative" style={{ left: `${m}%`, position: 'absolute' }}>
                    <span className="block h-3 w-px bg-white/80 dark:bg-dark-surface" />
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-1 flex justify-between text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
            </div>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,.8fr)] items-start">
          <section className="min-w-0">
            <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-electric-indigo" />
                <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">Tasks & milestones</h2>
                <span className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">({visibleDone}/{visibleItems.length} shown)</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Filter className="h-3.5 w-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant mr-1" />
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    aria-pressed={filter === f.id}
                    className={`rounded-full px-3 py-1.5 text-label-xs font-headline transition ${filter === f.id ? 'bg-electric-indigo text-white' : 'border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-electric-indigo'}`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {filteredGroups.map((group) => {
                const groupDone = group.items.filter((i) => isDone(i.id)).length
                return (
                  <div key={group.id} className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface overflow-hidden">
                    <div className="flex items-center justify-between gap-3 border-b border-hairline dark:border-dark-outline px-4 py-3 bg-shell-surface/60 dark:bg-dark-surface-variant/40">
                      <div className="min-w-0">
                        <h3 className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface truncate">{group.label}</h3>
                      </div>
                      <span className="shrink-0 text-label-xs font-headline text-light-on-surface-variant dark:text-dark-on-surface-variant">{groupDone}/{group.items.length}</span>
                    </div>
                    <div className="divide-y divide-hairline dark:divide-dark-outline">
                      {group.items.map((item) => (
                        <ChecklistRow
                          key={item.id}
                          item={item}
                          checked={isDone(item.id)}
                          onToggle={() => toggle(item.id)}
                          expanded={!!expanded[item.id]}
                          onToggleExpand={() => toggleExpand(item.id)}
                        />
                      ))}
                    </div>
                  </div>
                )
              })}
              {filteredGroups.length === 0 && (
                <p className="rounded-2xl border border-dashed border-hairline dark:border-dark-outline p-8 text-center text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">No items match this filter.</p>
              )}
            </div>
          </section>

          <aside className="flex flex-col gap-4 min-w-0">
            <RewardCard reward={month.reward} unlocked={mp.rewardUnlocked} claimed={mp.rewardClaimed} onClaim={() => claimReward(month)} />

            <div className="rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4 sm:p-5">
              <p className="font-headline text-title-sm text-charcoal dark:text-dark-on-surface">Milestones</p>
              <div className="mt-3 space-y-3">
                <MilestoneRow label="25% complete" hit={mp.pct >= 25} />
                <MilestoneRow label="50% halfway there" hit={mp.pct >= 50} />
                <MilestoneRow label="75% almost done" hit={mp.pct >= 75} />
                <MilestoneRow label="100% month complete" hit={mp.pct >= 100} />
                <MilestoneRow label="Climax task shipped (reward unlocks)" hit={mp.rewardUnlocked} accent="fuchsia" />
              </div>
            </div>

            <div className="rounded-2xl border border-electric-indigo/20 bg-electric-indigo/[0.04] p-4">
              <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Tip</p>
              <p className="mt-1 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Work in order: LEARN, READ, then TASK. Use the quiz to confirm understanding before you ship the monthly climax task.</p>
              <Link to={`/curriculum-month?month=${month.id}&curriculum=${encodeURIComponent(curriculum.id)}`} className="mt-3 inline-flex items-center gap-1 text-label-sm font-headline text-electric-indigo hover:underline">
                Back to module view <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </aside>
        </div>
        </div>
      </div>
    </div>
  )
}

function ChecklistRow({ item, checked, onToggle, expanded, onToggleExpand }) {
  const hasPreview = !!item.url || !!item.detail
  return (
    <div className={`px-3 sm:px-4 py-3 ${checked ? 'bg-emerald-50/40 dark:bg-emerald-500/5' : ''}`}>
      <div className="flex items-start gap-3">
        <label className="mt-0.5 inline-flex shrink-0 cursor-pointer">
          <input type="checkbox" checked={checked} onChange={onToggle} className="h-4 w-4 sm:h-5 sm:w-5 rounded text-electric-indigo touch-manipulation" aria-label={`Mark ${item.title} complete`} />
        </label>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <TypeBadge type={item.type} />
            {item.durationMin ? <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{formatDuration(item.durationMin)}</span> : null}
            {item.source && <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">· {item.source}</span>}
          </div>
          <p className={`mt-1 text-label-sm sm:text-body-md leading-snug ${checked ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant' : 'text-charcoal dark:text-dark-on-surface'}`}>{item.title}</p>
          {item.pass && <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-300">Pass: {item.pass}</p>}
        </div>
        {hasPreview && (
          <button type="button" onClick={onToggleExpand} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-light-on-surface-variant hover:bg-black/5 dark:text-dark-on-surface-variant dark:hover:bg-white/5" aria-label={expanded ? 'Hide details' : 'Show details'} aria-expanded={expanded}>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {expanded && hasPreview && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="pt-3 pl-0 sm:pl-8">
              {item.url ? (
                <SmartLink url={item.url} title={item.title} source={item.source} kind={item.kind} mode="embed" compact />
              ) : item.detail ? (
                <div className="rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-3 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.detail}
                </div>
              ) : null}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function MilestoneRow({ label, hit, accent = 'mint' }) {
  const color = hit ? (accent === 'fuchsia' ? 'text-fuchsia-600 dark:text-fuchsia-300' : 'text-emerald-600 dark:text-emerald-300') : 'text-light-on-surface-variant/50 dark:text-dark-on-surface-variant/50'
  return (
    <div className="flex items-center gap-2.5">
      <CheckCircle2 className={`h-4 w-4 shrink-0 ${color}`} />
      <span className={`text-label-sm ${hit ? 'text-charcoal dark:text-dark-on-surface' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>{label}</span>
    </div>
  )
}

function formatDuration(min) {
  if (!min) return ''
  if (min < 60) return `${min}m`
  const h = Math.floor(min / 60); const m = min % 60
  return m ? `${h}h ${m}m` : `${h}h`
}
