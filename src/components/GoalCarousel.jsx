import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import GoalCard from './GoalCard'

export default function GoalCarousel({ slides, interval = 4500 }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || paused || slides.length <= 1) return
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % slides.length)
    }, interval)
    return () => clearInterval(timer)
  }, [paused, slides.length, interval])

  if (slides.length === 0) return null

  const active = slides[index]
  const go = (direction) =>
    setIndex((current) => (current + direction + slides.length) % slides.length)

  return (
    <div
      className="relative flex flex-col items-center gap-5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative w-full max-w-[340px]">
        {active.label && (
          <span className="absolute -top-3 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-hairline bg-soft-lavender px-2.5 py-0.5 font-headline text-label-sm uppercase tracking-wider text-electric-indigo shadow-sm">
            {active.label}
          </span>
        )}
        <div key={index} className="carousel-in">
          <GoalCard goal={active.goal} />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous goal"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-light-surface text-charcoal shadow-sm transition-colors duration-[120ms] hover:bg-soft-lavender"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1.5">
          {slides.map((slide, dotIndex) => (
            <button
              key={slide.goal.id + dotIndex}
              type="button"
              onClick={() => setIndex(dotIndex)}
              aria-label={`Go to slide ${dotIndex + 1}`}
              className={`h-2 rounded-full transition-all duration-[220ms] ${
                dotIndex === index ? 'w-5 bg-electric-indigo' : 'w-2 bg-dashed-border'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next goal"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-light-surface text-charcoal shadow-sm transition-colors duration-[120ms] hover:bg-soft-lavender"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}