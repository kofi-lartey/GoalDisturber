import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, CheckCircle2, Filter, ListChecks, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react'
import { Sidebar, TopNav } from '../components/dashboard'
import { Link, useSearchParams } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { curricula } from '../data/curriculum.ai-ml'
import { useCurriculumProgress, getMonthById, monthItems, weeksConcluded } from '../hooks/useCurriculumProgress'
import { useResolvedCurriculum } from '../hooks/useResolvedCurriculum'
import { ProgressBar, ProgressRing } from '../components/curriculum/Progress'
import { SmartLink } from '../components/curriculum/SmartLink'
import { TypeBadge } from '../components/curriculum/TypeBadge'
import { RewardCard } from '../components/curriculum/RewardCard'
import { fetchApiFileBlob } from '../lib/api'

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
  const { curriculum: resolvedCurriculum, loading: curriculumLoading, error: curriculumError, isDbGoal, goalId } = useResolvedCurriculum(curriculumId)
  const { curriculum, month } = useMemo(() => (resolvedCurriculum ? getMonthById(monthId || 'm1', curriculumId, resolvedCurriculum) : { curriculum: null, month: null }), [resolvedCurriculum, monthId, curriculumId])
  const { isDone, toggle, monthProgress, claimReward, getAnswer, addAnswerLink, removeAnswerLink, uploadAnswerFiles, removeAnswerFile, saveAnswer } = useCurriculumProgress(curriculum || { id: 'none', months: [] }, goalId)
  const mp = monthProgress(month)
  const [filter, setFilter] = useState('all')
  const [expanded, setExpanded] = useState({})

  const groups = useMemo(() => {
    if (!month) return []
    const g = month.weeks.map((w) => {
      const items = w.resources.map((r) => ({ ...r, week: w.number }))
      if (w.quiz) {
        items.push({ id: w.quiz.id, type: 'quiz', kind: 'quiz', title: w.quiz.title, source: 'Self-check', durationMin: null, detail: w.quiz.prompt, pass: w.quiz.pass, week: w.number })
      }
      return {
        id: w.id,
        label: `Week ${w.number} - ${w.title}`,
        items,
      }
    })
    if (weeksConcluded(month, isDone)) {
      g.push({
        id: 'assessment',
        label: 'Assessment & Milestone',
        items: [
          { id: month.quiz.id, type: 'quiz', kind: 'quiz', title: month.quiz.title, source: 'Self-check', durationMin: null, detail: month.quiz.prompt, pass: month.quiz.pass },
          { id: month.climaxTask.id, type: 'climax', kind: 'project', title: month.climaxTask.title, source: 'Monthly climax', durationMin: null, detail: (month.climaxTask.deliverables || []).join(' • ') },
        ],
      })
    }
    return g
  }, [month, isDone])

  const filteredGroups = useMemo(() => groups.map((g) => ({
    ...g,
    items: g.items.filter((it) => filter === 'all' || it.type === filter),
  })).filter((g) => g.items.length > 0), [groups, filter])

  const visibleItems = filteredGroups.flatMap((g) => g.items)
  const visibleDone = visibleItems.filter((i) => isDone(i.id)).length

  const toggleExpand = (id) => setExpanded((p) => ({ ...p, [id]: !p[id] }))

  if (curriculumLoading) {
    return <div className={'min-h-screen w-full flex items-center justify-center ' + (isDark ? 'dark' : '')}><p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Loading your goal…</p></div>
  }

  if (!curriculum || !month) {
    return (
      <div className={'min-h-screen w-full flex items-center justify-center ' + (isDark ? 'dark' : '')}>
        <div className="text-center max-w-md px-4">
          <h1 className="font-headline text-2xl text-charcoal dark:text-dark-on-surface">Curriculum not found</h1>
          <p className="mt-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{curriculumError || 'This goal could not be found.'}</p>
          <Link to="/goals" className="mt-5 inline-flex items-center gap-2 rounded-full bg-electric-indigo px-4 py-2.5 font-headline text-label-sm text-white">Back to your goals</Link>
        </div>
      </div>
    )
  }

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
                          answer={getAnswer(item.id)}
                          onAddLink={(link) => addAnswerLink(item.id, link)}
                          onRemoveLink={(linkId) => removeAnswerLink(item.id, linkId)}
                          onUploadFiles={(files) => uploadAnswerFiles(item.id, files)}
                          onRemoveFile={(fileId) => removeAnswerFile(item.id, fileId)}
                          onSaveNote={(note) => saveAnswer(item.id, { note })}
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

function MilestoneRow({ label, hit, accent }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className={'flex h-5 w-5 shrink-0 items-center justify-center rounded-full ' + (hit ? (accent === 'fuchsia' ? 'bg-fuchsia-500 text-white' : 'bg-emerald-500 text-white') : 'border border-hairline dark:border-dark-outline text-transparent')}>
        <CheckCircle2 className="h-3 w-3" />
      </span>
      <span className={'text-label-sm ' + (hit ? 'text-charcoal dark:text-dark-on-surface' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant')}>{label}</span>
    </div>
  )
}

function ChecklistRow({ item, checked, onToggle, expanded, onToggleExpand, answer, onAddLink, onRemoveLink, onUploadFiles, onRemoveFile, onSaveNote }) {
  const [linkUrl, setLinkUrl] = useState('')
  const [linkLabel, setLinkLabel] = useState('')
  const [note, setNote] = useState(answer?.note || '')
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const hasPreview = !!item.url || !!item.detail
  const answerCount = (answer?.links?.length || 0) + (answer?.files?.length || 0) + (answer?.note ? 1 : 0)

  useEffect(() => { setNote(answer?.note || '') }, [answer?.note])

  const run = async (label, fn) => {
    setErr(''); setBusy(label)
    try { await fn() } catch (e) { setErr(e?.message || 'Action failed') } finally { setBusy('') }
  }

  const submitLink = async () => {
    const url = linkUrl.trim()
    if (!url) return
    await run('link', async () => { await onAddLink({ url, label: linkLabel.trim() }); setLinkUrl(''); setLinkLabel('') })
  }

  const submitFiles = async (e) => {
    const files = e.target.files
    if (!files?.length) return
    await run('upload', async () => { await onUploadFiles(files); e.target.value = '' })
  }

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
            {answerCount > 0 && <span className="rounded-full bg-electric-indigo/10 px-2 py-0.5 text-[10px] font-headline text-electric-indigo">{answerCount} answer{answerCount===1?'':'s'}</span>}
          </div>
          <p className={`mt-1 text-label-sm sm:text-body-md leading-snug ${checked ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant' : 'text-charcoal dark:text-dark-on-surface'}`}>{item.title}</p>
          {item.practicalExample && <p className="mt-1 text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant"><span className="font-medium text-charcoal dark:text-dark-on-surface">Practical example:</span> {item.practicalExample}</p>}
          {item.pass && <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-300">Pass: {item.pass}</p>}
        </div>
        <button type="button" onClick={onToggleExpand} className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-2 text-[11px] font-headline text-light-on-surface-variant hover:bg-black/5 dark:text-dark-on-surface-variant dark:hover:bg-white/5" aria-label={expanded ? 'Hide details' : 'Show details'} aria-expanded={expanded}>
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          <span className="hidden sm:inline">{expanded ? 'Hide' : 'Answer / Details'}</span>
        </button>
      </div>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="pt-3 pl-0 sm:pl-8 space-y-3">
              {hasPreview && (item.url ? (
                <SmartLink url={item.url} title={item.title} source={item.source} kind={item.kind} mode="embed" compact />
              ) : item.detail ? (
                <div className="rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant p-3 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.detail}
                </div>
              ) : null)}

              <div className="rounded-xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3">
                <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Your answer</p>
                <p className="mt-0.5 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Paste a URL and/or upload files as proof of work.</p>

          <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_180px_auto]">
            <input value={linkUrl} onChange={(e)=>setLinkUrl(e.target.value)} placeholder="https://..." className="w-full rounded-lg border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant px-3 py-2 text-label-sm" />
            <input value={linkLabel} onChange={(e)=>setLinkLabel(e.target.value)} placeholder="Label (optional)" className="w-full rounded-lg border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant px-3 py-2 text-label-sm" />
            <button type="button" disabled={busy==='link' || !linkUrl.trim()} onClick={submitLink} className="rounded-lg bg-electric-indigo px-3 py-2 text-label-sm font-headline text-white disabled:opacity-50">{busy==='link'?'Adding...':'Add URL'}</button>
          </div>
          {linkUrl && !/^https?:\/\/.+/i.test(linkUrl.trim()) && <p className="mt-1 text-[11px] text-amber-700">Use a full URL starting with http:// or https://</p>}

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <label className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-hairline dark:border-dark-outline px-3 py-2 text-label-sm ${busy==='upload'?'opacity-50':''}`}>
                    <input type="file" multiple className="hidden" onChange={submitFiles} disabled={busy==='upload'} />
                    <span className="font-headline text-charcoal dark:text-dark-on-surface">{busy==='upload' ? 'Uploading...' : 'Upload files'}</span>
                  </label>
                  <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">PDF, image, doc, zip (max 10MB each)</span>
                </div>

                {(answer?.links?.length > 0) && (
                  <div className="mt-3 space-y-2">
                    {answer.links.map((l, idx) => (
                      <div key={l._id || idx} className="flex items-center justify-between gap-2 rounded-lg bg-shell-surface dark:bg-dark-surface-variant px-3 py-2">
                        <a href={l.url} target="_blank" rel="noreferrer" className="min-w-0 truncate text-label-sm text-electric-indigo hover:underline">{l.label ? `${l.label} - ${l.url}` : l.url}</a>
                        <button type="button" onClick={() => run('remove', () => onRemoveLink(l._id || idx))} className="shrink-0 text-[11px] text-red-600 hover:underline">Remove</button>
                      </div>
                    ))}
                  </div>
                )}

                {(answer?.files?.length > 0) && (
                  <div className="mt-3 space-y-2">
                    {answer.files.map((f, idx) => (
                      <div key={f._id || idx} className="flex items-center justify-between gap-2 rounded-lg bg-shell-surface dark:bg-dark-surface-variant px-3 py-2">
                        <button type="button" onClick={() => openApiFile(f.url)} className="min-w-0 truncate text-left text-label-sm text-charcoal dark:text-dark-on-surface hover:text-electric-indigo">{f.originalName || f.name}</button>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] text-light-on-surface-variant">{formatBytes(f.size)}</span>
                          <button type="button" onClick={() => run('remove', () => onRemoveFile(f._id || idx))} className="text-[11px] text-red-600 hover:underline">Remove</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-3">
                  <textarea value={note} onChange={(e)=>setNote(e.target.value)} rows={2} placeholder="Optional note..." className="w-full rounded-lg border border-hairline dark:border-dark-outline bg-shell-surface dark:bg-dark-surface-variant px-3 py-2 text-label-sm" />
                  <div className="mt-2 flex items-center gap-2">
                    <button type="button" disabled={busy==='note'} onClick={() => run('note', () => onSaveNote(note))} className="rounded-lg border border-hairline dark:border-dark-outline px-3 py-1.5 text-[11px] font-headline text-charcoal dark:text-dark-on-surface hover:border-electric-indigo disabled:opacity-50">{busy==='note'?'Saving...':'Save note'}</button>
                    {err && <span className="text-[11px] text-red-600">{err}</span>}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function formatDuration(min) {
  const n = Number(min || 0)
  if (!n) return ''
  if (n < 60) return `${n}m`
  const h = Math.floor(n / 60)
  const m = n % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

// Open an authenticated answer file via a blob + Authorization header.
// (Previously the JWT was appended as ?token= to the URL, leaking it into
// browser history and server logs; the backend no longer accepts that.)
async function openApiFile(url) {
  try {
    const blob = await fetchApiFileBlob(url)
    const objUrl = URL.createObjectURL(blob)
    window.open(objUrl, '_blank')
    setTimeout(() => URL.revokeObjectURL(objUrl), 60000)
  } catch { /* surfaced by the API error path; leave the list unchanged */ }
}

function formatBytes(bytes) {
  const n = Number(bytes || 0)
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n/1024).toFixed(1)} KB`
  return `${(n/(1024*1024)).toFixed(1)} MB`
}



