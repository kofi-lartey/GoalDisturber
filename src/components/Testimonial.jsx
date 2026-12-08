const PORTRAIT =
  'https://ui-avatars.com/api/?name=Akosua+Mensah&background=EAE8FF&color=5B4BFF&bold=true&size=128&rounded=true'

export default function Testimonial() {
  return (
    <>
      <p className="font-headline text-label-lg tabular-nums text-electric-indigo-hover">
        1,204 goals in progress · 8,930 tasks completed · 312 people disturbed today
      </p>

      <div className="flex max-w-[560px] flex-col items-center gap-2">
        <img
          src={PORTRAIT}
          alt="Akosua Mensah portrait"
          loading="lazy"
          className="h-14 w-14 rounded-full border-2 border-soft-lavender object-cover shadow-[0_8px_18px_-6px_rgba(36,33,69,0.2)]"
        />
        <h2 className="pt-1 font-headline text-headline-md text-charcoal">
          Daily Nudges That Actually Stick
        </h2>
        <blockquote className="text-pretty font-body text-body-md italic text-light-on-surface-variant">
          &ldquo;GoalDisturber broke my 6-month plan into clear monthly tasks and kept me moving
          every single morning without overwhelm.&rdquo;
        </blockquote>
        <cite className="font-body text-label-sm not-italic text-light-on-surface-variant">
          — Akosua Mensah, Software &amp; Product Learner
        </cite>
      </div>
    </>
  )
}
