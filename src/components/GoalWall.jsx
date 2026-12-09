import { FEATURED_GOALS as featuredGoals } from '../data/goals.unified'
import GoalCard from './GoalCard'
import { Link } from 'react-router-dom'

export default function GoalWall() {
  return (
    <section
      id="goal-wall-preview"
      aria-label="Active community goals"
      className="flex w-full max-w-[980px] flex-col items-center gap-4 pt-3"
    >
      <div className="grid w-full grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
        {featuredGoals.map((goal) => (
          <GoalCard key={goal.id} goal={goal} />
        ))}
      </div>
      <Link
        to="/goal-wall"
        className="inline-flex items-center gap-1.5 rounded bg-electric-indigo px-4 py-2 font-headline text-label-lg text-light-on-primary shadow-[0_8px_18px_-6px_rgba(91,75,255,0.5)] transition-colors duration-[120ms] ease-out hover:bg-slate-navy"
      >
        Open the full Goal Wall
      </Link>
    </section>
  )
}