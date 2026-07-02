import type { LocationSuggestion } from '../types/weather.ts'

interface FavoriteCitiesProps {
  favorites: LocationSuggestion[]
  currentLocationId?: string
  onSelect: (location: LocationSuggestion) => void | Promise<void>
  onRemove: (locationId: string) => void
  disabled?: boolean
}

export const FavoriteCities = ({ favorites, currentLocationId, onSelect, onRemove, disabled = false }: FavoriteCitiesProps) => (
  <section
    aria-labelledby="favorite-cities-title"
    className="mt-4 rounded-3xl border border-white/40 bg-white/70 p-5 shadow-panel dark:border-white/10 dark:bg-slate-900/65"
  >
    <h2 id="favorite-cities-title" className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300">
      Favorite cities
    </h2>
    {favorites.length === 0 ? (
      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Star a city to save it here.</p>
    ) : (
      <ul className="mt-3 flex flex-wrap gap-2">
        {favorites.map((location) => {
          const isActive = location.id === currentLocationId

          return (
            <li key={location.id}>
              <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/90 p-1 dark:border-white/10 dark:bg-slate-900/80">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => void onSelect(location)}
                  aria-pressed={isActive}
                  aria-current={isActive ? 'location' : undefined}
                  className={`rounded-full px-3 py-1.5 text-sm transition ${
                    isActive
                      ? 'bg-sky-100 font-semibold text-sky-700 dark:bg-sky-500/20 dark:text-sky-200'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {location.name}
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={`Remove ${location.name} from favorites`}
                  onClick={() => onRemove(location.id)}
                  className="rounded-full px-2 py-1 text-sm text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-70 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  ×
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    )}
  </section>
)
