import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Check, Save, Globe, Lock, Info, Loader2, Plus, Trash2 } from 'lucide-react'
import { Button } from '../components/ui'

const STORAGE = { answer: 'goal-disturber-ai-answer', draft: 'goal-disturber-parse-draft', saved: 'goal-disturber-saved-goal' }
const FALLBACK = `MONTH 1 - Foundations\nTASK: Set up your workspace (45m)\nTASK: Learn the basics (60m)\nTASK: Build a small exercise (45m)\nQUIZ: Explain the core concepts\nPROJECT: Complete a starter project`

function uid(p) { return `${p}-${Math.random().toString(36).slice(2, 8)}` }
function parsePlan(text) {
  const out = []; let month = null
  text.split('\n').forEach((raw) => {
    const line = raw.trim()
    const m = line.match(/^MONTH\s+(\d+)\s*[-–:]\s*(.+)$/i)
    if (m) { month = { id: uid('m'), number: Number(m[1]), title: m[2].trim(), tasks: [], quizzes: [], projects: [] }; out.push(month); return }
    if (!month) return
    const t = line.match(/^TASK\s*[:-]\s*(.+)$/i); const q = line.match(/^QUIZ\s*[:-]\s*(.+)$/i); const p = line.match(/^PROJECT\s*[:-]\s*(.+)$/i)
    if (t) month.tasks.push({ id: uid('t'), text: t[1].trim() })
    else if (q) month.quizzes.push({ id: uid('q'), text: q[1].trim() })
    else if (p) month.projects.push({ id: uid('p'), text: p[1].trim() })
  })
  return out
}

export default function ParsePage() {
  const initial = useMemo(() => {
    if (typeof window === 'undefined') return { plan: [], fellBack: false, meta: {} }
    const draft = sessionStorage.getItem(STORAGE.draft)
    if (draft) { try { const p = JSON.parse(draft); if (Array.isArray(p)) return { plan: p, fellBack: false, meta: {} }; return { plan: Array.isArray(p?.plan) ? p.plan : [], fellBack: false, meta: p?.meta || {} } } catch {} }
    const answer = sessionStorage.getItem(STORAGE.answer) || ''
    let meta = {}; try { meta = JSON.parse(sessionStorage.getItem('goal-disturber-description') || '{}') } catch {}
    if (!answer.trim()) return { plan: parsePlan(FALLBACK), fellBack: true, meta }
    return { plan: parsePlan(answer), fellBack: false, meta }
  }, [])

  const [plan, setPlan] = useState(initial.plan)
  const [visibility, setVisibility] = useState(initial.meta?.visibility === 'private' ? 'private' : 'public')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => { try { sessionStorage.setItem(STORAGE.draft, JSON.stringify({ plan, meta: { ...(initial.meta || {}), visibility } })) } catch {} }, [plan, visibility, initial.meta])

  const startLabel = useMemo(() => {
    const m = initial.meta || {}
    const month = typeof m.startMonth === 'number' ? m.startMonth : null
    const day = typeof m.startDay === 'number' ? m.startDay : null
    const names = ['January','February','March','April','May','June','July','August','September','October','November','December']
    return month !== null && day !== null ? `${names[month]} ${day}` : null
  }, [initial.meta])

  const totals = useMemo(() => ({
    months: plan.length,
    tasks: plan.reduce((n, m) => n + m.tasks.length, 0),
    quizzes: plan.reduce((n, m) => n + m.quizzes.length, 0),
    projects: plan.reduce((n, m) => n + m.projects.length, 0),
  }), [plan])

  const updateItem = (mid, type, id, text) => { if (saved) return; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, [type]: m[type].map((i) => i.id === id ? { ...i, text } : i) })) }
  const addItem = (mid, type) => { if (saved) return; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, [type]: [...m[type], { id: uid(type[0]), text: '' }] })) }
  const removeItem = (mid, type, id) => { if (saved) return; setPlan((prev) => prev.map((m) => m.id !== mid ? m : { ...m, [type]: m[type].filter((i) => i.id !== id) })) }

  const saveGoal = useCallback(async () => {
    if (!plan.length || saving || saved) return
    setSaving(true)
    await new Promise((r) => setTimeout(r, 400))
    try {
      const meta = { ...(initial.meta || {}), visibility }
      sessionStorage.setItem(STORAGE.saved, JSON.stringify({ plan, meta, savedAt: new Date().toISOString() }))
      sessionStorage.removeItem(STORAGE.draft)
    } catch {}
    setSaving(false); setSaved(true)
  }, [plan, saving, saved, initial.meta, visibility])

  return (
    <div className="min-h-screen w-full bg-[#f5f6fb] text-charcoal antialiased dark:bg-dark-surface-variant dark:text-dark-on-surface">
      <main className="mx-auto w-full max-w-6xl px-4 py-8 lg:px-8 lg:py-12">
        <a href="#import" className="inline-flex items-center gap-2 font-headline text-label-sm text-light-on-surface-variant hover:text-charcoal dark:text-dark-on-surface-variant"><ArrowLeft className="h-4 w-4" /> Back</a>
        <h1 className="mt-4 font-display text-display-lg-mobile text-charcoal dark:text-dark-on-surface">Review your plan</h1>
        <p className="mt-2 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Edit items, choose privacy, then save. Privacy is set at creation and cannot be changed after saving.</p>

        {initial.fellBack && <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-label-sm text-amber-800"><Info className="mt-0.5 h-4 w-4 shrink-0" /><span>No AI answer found — showing a demo plan.</span></div>}

        <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="flex flex-col gap-4">
            {plan.map((month) => (
              <div key={month.id} className="rounded-2xl border border-hairline bg-light-surface p-4 dark:border-dark-outline dark:bg-dark-surface">
                <h2 className="font-headline text-title-md text-charcoal dark:text-dark-on-surface">Month {month.number}: {month.title || 'Untitled'}</h2>
                {['tasks', 'quizzes', 'projects'].map((type) => (
                  <div key={type} className="mt-3">
                    <div className="flex items-center justify-between"><p className="font-headline text-label-sm uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">{type}</p>{!saved && <button type="button" onClick={() => addItem(month.id, type)} className="inline-flex items-center gap-1 text-label-sm text-electric-indigo"><Plus className="h-3.5 w-3.5" />Add</button>}</div>
                    <div className="mt-2 space-y-2">
                      {month[type].map((item) => (
                        <div key={item.id} className="flex items-center gap-2">
                          <input value={item.text} disabled={saved} onChange={(e) => updateItem(month.id, type, item.id, e.target.value)} className="w-full rounded-lg border border-hairline bg-shell-surface px-3 py-2 font-body text-body-sm text-charcoal outline-none focus:border-electric-indigo disabled:opacity-70 dark:border-dark-outline dark:bg-dark-surface-variant dark:text-dark-on-surface" />
                          {!saved && <button type="button" onClick={() => removeItem(month.id, type, item.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-light-on-surface-variant hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </section>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-8">
            <div className="rounded-2xl bg-slate-navy p-5 text-white">
              <p className="font-headline text-lg">{saved ? 'Goal saved' : 'Ready to save'}</p>
              <p className="mt-1 text-label-sm text-white/70">{totals.months} months · {totals.tasks} tasks · {totals.quizzes} quizzes · {totals.projects} projects</p>
              {startLabel && <p className="mt-2 text-label-xs text-white/60">Starts {startLabel}</p>}
            </div>

            <div className="rounded-2xl border border-hairline bg-light-surface p-4 dark:border-dark-outline dark:bg-dark-surface">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Goal privacy</p>
                  <p className="mt-1 text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Choose now. This cannot be changed after the goal is created.</p>
                </div>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-headline text-label-xs ${visibility === 'public' ? 'bg-mint-fill text-mint-text' : 'bg-shell-surface text-light-on-surface-variant dark:bg-dark-surface-variant dark:text-dark-on-surface-variant border border-hairline dark:border-dark-outline'}`}>
                  {visibility === 'public' ? <Globe className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                  {visibility === 'public' ? 'Public' : 'Private'}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setVisibility('public')} disabled={saved} aria-pressed={visibility === 'public'} className={`rounded-xl border px-3 py-2 text-left transition ${visibility === 'public' ? 'border-electric-indigo bg-electric-indigo/5 text-electric-indigo' : 'border-hairline text-light-on-surface-variant dark:border-dark-outline dark:text-dark-on-surface-variant'} disabled:opacity-60`}>
                  <span className="flex items-center gap-1.5 font-headline text-label-sm"><Globe className="h-3.5 w-3.5" /> Public</span>
                  <span className="mt-1 block text-[11px] leading-4">Shown on Goal Wall.</span>
                </button>
                <button type="button" onClick={() => setVisibility('private')} disabled={saved} aria-pressed={visibility === 'private'} className={`rounded-xl border px-3 py-2 text-left transition ${visibility === 'private' ? 'border-electric-indigo bg-electric-indigo/5 text-electric-indigo' : 'border-hairline text-light-on-surface-variant dark:border-dark-outline dark:text-dark-on-surface-variant'} disabled:opacity-60`}>
                  <span className="flex items-center gap-1.5 font-headline text-label-sm"><Lock className="h-3.5 w-3.5" /> Private</span>
                  <span className="mt-1 block text-[11px] leading-4">Hidden from Goal Wall.</span>
                </button>
              </div>
              {saved && <p className="mt-2 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Privacy is locked because this goal was saved.</p>}
            </div>

            <Button variant="primary" onClick={saveGoal} disabled={saving || saved || !plan.length} className="w-full gap-2">
              {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : saved ? <><Check className="h-4 w-4" /> Goal saved</> : <><Save className="h-4 w-4" /> Save goal</>}
            </Button>
            {saved && <a href="#wall" className="inline-flex items-center justify-center rounded-full px-4 py-2.5 font-headline text-label-sm text-electric-indigo hover:bg-electric-indigo/5">View Goal Wall</a>}
          </aside>
        </div>
      </main>
    </div>
  )
}


