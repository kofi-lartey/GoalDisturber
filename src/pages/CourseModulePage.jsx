import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, BookOpen, GraduationCap, Hammer, CheckCircle2, ChevronRight, Clock, ListChecks } from 'lucide-react'
import { Sidebar, TopNav } from '../components/dashboard'
import { Link, useSearchParams } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { curricula } from '../data/curriculum.ai-ml'
import { useCurriculumProgress, getMonthById } from '../hooks/useCurriculumProgress'
import { useResolvedCurriculum } from '../hooks/useResolvedCurriculum'
import { ProgressBar, ProgressRing } from '../components/curriculum/Progress'
import { SmartLink } from '../components/curriculum/SmartLink'
import { TypeBadge } from '../components/curriculum/TypeBadge'
import { RewardCard } from '../components/curriculum/RewardCard'
import { ClimaxTaskCard } from '../components/curriculum/ClimaxTaskCard'
import { QuizCard } from '../components/curriculum/QuizCard'
import { fetchApiFileBlob } from '../lib/api'

export default function CourseModulePage({ monthId: monthIdProp, curriculumId: curriculumIdProp }) {
  const [searchParams] = useSearchParams()
  const monthId = monthIdProp || searchParams.get('month') || 'm1'
  const curriculumId = curriculumIdProp || searchParams.get('curriculum') || ''
  const { isDark } = useTheme()
  const { curriculum: resolvedCurriculum, loading: curriculumLoading, error: curriculumError, isDbGoal, goalId } = useResolvedCurriculum(curriculumId)
  const { curriculum, month } = useMemo(() => (resolvedCurriculum ? getMonthById(monthId || 'm1', curriculumId, resolvedCurriculum) : { curriculum: null, month: null }), [resolvedCurriculum, monthId, curriculumId])
  const { isDone, toggle, monthProgress, claimReward, weeksConcluded } = useCurriculumProgress(curriculum || { id: 'none', months: [] }, goalId)
  const mp = monthProgress(month)

  const defaultWeek = useMemo(() => {
    const found = month?.weeks?.find((w) => w.resources.some((r) => !isDone(r.id)))
    return found?.id || month?.weeks?.[0]?.id
  }, [month, isDone])
  const [weekId, setWeekId] = useState(defaultWeek)
  useEffect(() => { setWeekId(defaultWeek) }, [defaultWeek, month?.id])

  const week = month?.weeks?.find((w) => w.id === weekId) || month?.weeks?.[0]
  const learn = week?.resources.filter((r) => r.type === 'learn') || []
  const read = week?.resources.filter((r) => r.type === 'read') || []
  const task = week?.resources.filter((r) => r.type === 'task') || []

  const handleClaim = () => {
    claimReward(month)
  }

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
              <Link to={`/curriculum?curriculum=${encodeURIComponent(curriculum.id)}`} aria-label="Back to curriculum" className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline dark:border-dark-outline hover:bg-soft-lavender dark:hover:bg-dark-primary-container transition">
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center rounded-full bg-soft-lavender dark:bg-dark-primary-container px-2.5 py-1 text-label-xs font-headline text-electric-indigo dark:text-dark-primary">Month {month.number} of {curriculum.months.length}</span>
                  <span className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{mp.done}/{mp.total} items complete</span>
                </div>
                <h1 className="mt-2 font-headline text-xl sm:text-2xl font-semibold text-charcoal dark:text-dark-on-surface">{month.title}</h1>
                <p className="mt-1 text-label-sm sm:text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-3xl"><span className="font-medium text-charcoal dark:text-dark-on-surface">Goal:</span> {month.goal}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <ProgressRing value={mp.pct} size={64} stroke={6} />
              <div className="min-w-[140px]">
                <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">{mp.pct}% month progress</p>
                <ProgressBar value={mp.pct} className="mt-2" />
              </div>
            </div>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
            {month.weeks.map((w) => {
              const wDone = w.resources.every((r) => isDone(r.id))
              const active = w.id === week.id
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWeekId(w.id)}
                  className={`shrink-0 rounded-xl border px-3 py-2 text-left transition min-w-[140px] ${active ? 'border-electric-indigo bg-electric-indigo/5 dark:bg-dark-primary-container/30' : 'border-hairline dark:border-dark-outline hover:border-electric-indigo/50 bg-shell-surface/50 dark:bg-dark-surface-variant/40'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-headline text-label-xs uppercase tracking-wide ${active ? 'text-electric-indigo dark:text-dark-primary' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>Week {w.number}</span>
                    {wDone && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                  </div>
                  <p className="mt-1 font-headline text-label-sm text-charcoal dark:text-dark-on-surface line-clamp-2">{w.title}</p>
                </button>
              )
            })}
          </div>
        </motion.header>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,.8fr)] items-start">
          <main className="flex flex-col gap-4 min-w-0">
            <SectionHeader icon={GraduationCap} title="Learn" subtitle="Watch and study the core material" color="text-blue-600 dark:text-blue-300" count={learn.length} />
            <div className="flex flex-col gap-3">
              {learn.map((item) => (
                <ResourceRow key={item.id} item={item} checked={isDone(item.id)} onToggle={() => toggle(item.id)} />
              ))}
            </div>

            <SectionHeader icon={BookOpen} title="Read" subtitle="Deepen understanding with reference material" color="text-violet-600 dark:text-violet-300" count={read.length} />
            <div className="flex flex-col gap-3">
              {read.map((item) => (
                <ResourceRow key={item.id} item={item} checked={isDone(item.id)} onToggle={() => toggle(item.id)} />
              ))}
            </div>

            <SectionHeader icon={ListChecks} title="Task" subtitle="Build it yourself - this is where skill sticks" color="text-emerald-600 dark:text-emerald-300" count={task.length} />
            <div className="flex flex-col gap-3">
              {task.map((item) => (
                <ResourceRow key={item.id} item={item} checked={isDone(item.id)} onToggle={() => toggle(item.id)} />
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 rounded-2xl border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-4">
              <div>
                <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Week {week.number} checklist</p>
                <p className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Mark learn/read/task done as you go.</p>
              </div>
              <Link to={`/curriculum-checklist?month=${month.id}&curriculum=${encodeURIComponent(curriculum.id)}`} className="inline-flex items-center gap-1.5 rounded-full border border-hairline dark:border-dark-outline px-3 py-2 font-headline text-label-xs text-electric-indigo hover:border-electric-indigo">
                Open month checklist <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </main>

          <aside className="flex flex-col gap-4 min-w-0">
            {week?.quiz && (
              <QuizCard quiz={week.quiz} done={isDone(week.quiz.id)} onToggle={() => toggle(week.quiz.id)} />
            )}
            {weeksConcluded(month, isDone) && (
              <>
                <QuizCard quiz={month.quiz} done={isDone(month.quiz.id)} onToggle={() => toggle(month.quiz.id)} />
                <ClimaxTaskCard climax={month.climaxTask} done={isDone(month.climaxTask.id)} onToggle={() => toggle(month.climaxTask.id)} />
                <RewardCard reward={month.reward} unlocked={mp.rewardUnlocked} claimed={mp.rewardClaimed} onClaim={handleClaim} />
              </>
            )}
          </aside>
        </div>
        </div>
      </div>
    </div>
  )
}

function SectionHeader({ icon: Icon, title, subtitle, color, count }) {
  return (
    <div className="flex items-start gap-3 pt-2">
      <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline ${color}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">{title}</h2>
          <span className="rounded-full bg-shell-surface dark:bg-dark-surface-variant px-2 py-0.5 text-[11px] font-headline text-light-on-surface-variant dark:text-dark-on-surface-variant">{count}</span>
        </div>
        <p className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">{subtitle}</p>
      </div>
    </div>
  )
}

function ResourceRow({ item, checked, onToggle, answer, onAddLink, onRemoveLink, onUploadFiles, onRemoveFile, onSaveNote }) {
  const [showMedia, setShowMedia] = useState(item.type !== 'task')
  const [showAnswer, setShowAnswer] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [linkLabel, setLinkLabel] = useState('')
  const [note, setNote] = useState(answer?.note || '')
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const answerCount = (answer?.links?.length || 0) + (answer?.files?.length || 0) + (answer?.note ? 1 : 0)
  useEffect(() => { setNote(answer?.note || '') }, [answer?.note])
  const run = async (label, fn) => { setErr(''); setBusy(label); try { await fn() } catch (e) { setErr(e?.message || 'Action failed') } finally { setBusy('') } }
  const submitLink = async () => { const url = linkUrl.trim(); if (!url) return; await run('link', async () => { await onAddLink({ url, label: linkLabel.trim() }); setLinkUrl(''); setLinkLabel('') }) }
  const submitFiles = async (e) => { const files = e.target.files; if (!files?.length) return; await run('upload', async () => { await onUploadFiles(files); e.target.value = '' }) }

  return (
    <div className={`rounded-2xl border bg-light-surface dark:bg-dark-surface p-3 sm:p-4 ${checked ? 'border-emerald-200 dark:border-emerald-500/30' : 'border-hairline dark:border-dark-outline'}`}>
      <div className="flex items-start gap-3">
        <label className="mt-0.5 inline-flex shrink-0 cursor-pointer">
          <input type="checkbox" checked={checked} onChange={onToggle} className="h-4 w-4 sm:h-5 sm:w-5 rounded text-electric-indigo touch-manipulation" aria-label={`Mark ${item.title} complete`} />
        </label>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <TypeBadge type={item.type} />
            {item.durationMin ? <span className="inline-flex items-center gap-1 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"><Clock className="h-3 w-3" />{formatDuration(item.durationMin)}</span> : null}
            {item.source && <span className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">· {item.source}</span>}
            {answerCount > 0 && <span className="rounded-full bg-electric-indigo/10 px-2 py-0.5 text-[10px] font-headline text-electric-indigo">{answerCount} answer{answerCount===1?'':'s'}</span>}
          </div>
          <p className={`mt-1 font-headline text-sm sm:text-label-lg leading-snug text-charcoal dark:text-dark-on-surface ${checked ? 'line-through opacity-70' : ''}`}>{item.title}</p>
          {item.practicalExample && <p className="mt-2 text-[12px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant"><span className="font-semibold text-charcoal dark:text-dark-on-surface">Practical example:</span> {item.practicalExample}</p>}
          <div className="mt-2 flex flex-wrap gap-3">
            {item.url && item.type !== 'task' && (
              <button type="button" onClick={() => setShowMedia((v) => !v)} className="text-label-xs font-headline text-electric-indigo hover:underline">
                {showMedia ? 'Hide preview' : 'Show preview / player'}
              </button>
            )}
            <button type="button" onClick={() => setShowAnswer((v) => !v)} className="text-label-xs font-headline text-electric-indigo hover:underline">
              {showAnswer ? 'Hide answer' : (answerCount > 0 ? `Answer (${answerCount})` : 'Add answer')}
            </button>
          </div>
        </div>
      </div>
      {item.url && (showMedia || item.type === 'task') && (
        <div className="mt-3 pl-0 sm:pl-8">
          <SmartLink url={item.url} title={item.title} source={item.source} kind={item.kind} mode={item.type === 'task' ? 'preview' : 'embed'} />
        </div>
      )}
      {!item.url && item.type === 'task' && !showAnswer && (
        <p className="mt-2 pl-8 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Hands-on task - complete it locally, then check it off.</p>
      )}
      {showAnswer && (
        <div className="mt-3 pl-0 sm:pl-8 rounded-xl border border-hairline dark:border-dark-outline bg-shell-surface/60 dark:bg-dark-surface-variant/40 p-3">
          <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Your answer</p>
          <p className="mt-0.5 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Paste a URL and/or upload files as proof of work.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_180px_auto]">
            <input value={linkUrl} onChange={(e)=>setLinkUrl(e.target.value)} placeholder="https://..." className="w-full rounded-lg border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-label-sm" />
            <input value={linkLabel} onChange={(e)=>setLinkLabel(e.target.value)} placeholder="Label (optional)" className="w-full rounded-lg border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-label-sm" />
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
                <div key={l._id || idx} className="flex items-center justify-between gap-2 rounded-lg bg-light-surface dark:bg-dark-surface px-3 py-2">
                  <a href={l.url} target="_blank" rel="noreferrer" className="min-w-0 truncate text-label-sm text-electric-indigo hover:underline">{l.label ? `${l.label} - ${l.url}` : l.url}</a>
                  <button type="button" onClick={() => run('remove', () => onRemoveLink(l._id || idx))} className="shrink-0 text-[11px] text-red-600 hover:underline">Remove</button>
                </div>
              ))}
            </div>
          )}
          {(answer?.files?.length > 0) && (
            <div className="mt-3 space-y-2">
              {answer.files.map((f, idx) => (
                <div key={f._id || idx} className="flex items-center justify-between gap-2 rounded-lg bg-light-surface dark:bg-dark-surface px-3 py-2">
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
            <textarea value={note} onChange={(e)=>setNote(e.target.value)} rows={2} placeholder="Optional note..." className="w-full rounded-lg border border-hairline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-3 py-2 text-label-sm" />
            <div className="mt-2 flex items-center gap-2">
              <button type="button" disabled={busy==='note'} onClick={() => run('note', () => onSaveNote(note))} className="rounded-lg border border-hairline dark:border-dark-outline px-3 py-1.5 text-[11px] font-headline text-charcoal dark:text-dark-on-surface hover:border-electric-indigo disabled:opacity-50">{busy==='note'?'Saving...':'Save note'}</button>
              {err && <span className="text-[11px] text-red-600">{err}</span>}
            </div>
          </div>
        </div>
      )}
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
