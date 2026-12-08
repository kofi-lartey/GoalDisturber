export default function FilterChip({ label, active = false, onClick }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`px-3.5 py-1.5 rounded-full font-headline text-label-lg transition-colors duration-state-change ease-state-change ${
        active
          ? 'bg-electric-indigo text-light-on-primary shadow-[0_6px_14px_-4px_rgba(91,75,255,0.4)]'
          : 'bg-soft-lavender hover:bg-hairline text-light-on-primary-container dark:text-dark-on-primary-container'
      }`}
    >
      {label}
    </button>
  )
}
