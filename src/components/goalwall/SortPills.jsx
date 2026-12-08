export default function SortPills({ options, selected, onSelect }) {
  return (
    <div className="inline-flex items-center gap-1 p-1 rounded-full bg-light-surface dark:bg-dark-surface border border-hairline dark:border-dark-outline">
      {options.map((opt) => {
        const active = selected === opt
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onSelect(opt)}
            className={`px-3 py-1 rounded-full font-headline text-label-sm transition-colors duration-state-change ease-state-change ${
              active
                ? 'bg-soft-lavender text-light-on-primary-container dark:text-dark-on-primary-container'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-charcoal dark:hover:text-dark-on-surface'
            }`}
          >
            {opt}
          </button>
        )
      })}
    </div>
  )
}
