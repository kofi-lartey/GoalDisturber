export default function FilterChips({ categories, selected, onSelect }) {
  return (
    <div role="tablist" aria-label="Goal categories" className="flex flex-wrap items-center gap-gutter-sm">
      {categories.map((cat) => {
        const active = selected === cat
        return (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(cat)}
            className={`px-3.5 py-1.5 rounded-full font-headline text-label-lg transition-colors duration-state-change ease-state-change ${
              active
                ? 'bg-electric-indigo text-light-on-primary shadow-[0_6px_14px_-4px_rgba(91,75,255,0.4)]'
                : 'bg-soft-lavender hover:bg-hairline text-light-on-primary-container dark:text-dark-on-primary-container'
            }`}
          >
            {cat}
          </button>
        )
      })}
    </div>
  )
}
