import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { LocationSuggestion } from '../../types/weather.ts'
import { FAVORITES_STORAGE_KEY, FavoritesProvider, MAX_FAVORITES, useFavorites } from '../../context/FavoritesContext.tsx'

const makeLocation = (id: string): LocationSuggestion => ({
  id,
  name: `City ${id}`,
  country: 'Country',
  admin1: 'State',
  latitude: 40,
  longitude: -70,
  timezone: 'UTC',
})

const FavoritesHarness = ({ locations }: { locations: LocationSuggestion[] }) => {
  const { favorites, addFavorite, removeFavorite, isFavorite } = useFavorites()

  return (
    <div>
      {locations.map((location) => (
        <button key={location.id} type="button" onClick={() => addFavorite(location)}>
          add-{location.id}
        </button>
      ))}
      {locations.map((location) => (
        <button key={`${location.id}-remove`} type="button" onClick={() => removeFavorite(location.id)}>
          remove-{location.id}
        </button>
      ))}
      <div data-testid="favorite-ids">{favorites.map((location) => location.id).join(',')}</div>
      <div data-testid="first-is-favorite">{locations[0] && isFavorite(locations[0].id) ? 'yes' : 'no'}</div>
    </div>
  )
}

const renderHarness = (locations: LocationSuggestion[]) =>
  render(
    <FavoritesProvider>
      <FavoritesHarness locations={locations} />
    </FavoritesProvider>,
  )

describe('FavoritesContext', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('adds and removes favorites', async () => {
    const locations = [makeLocation('one')]
    renderHarness(locations)

    await userEvent.click(screen.getByRole('button', { name: 'add-one' }))
    expect(screen.getByTestId('favorite-ids')).toHaveTextContent('one')
    expect(screen.getByTestId('first-is-favorite')).toHaveTextContent('yes')

    await userEvent.click(screen.getByRole('button', { name: 'remove-one' }))
    expect(screen.getByTestId('favorite-ids')).toHaveTextContent('')
    expect(screen.getByTestId('first-is-favorite')).toHaveTextContent('no')
  })

  it('deduplicates favorites by location id', async () => {
    const locations = [makeLocation('dupe')]
    renderHarness(locations)

    await userEvent.click(screen.getByRole('button', { name: 'add-dupe' }))
    await userEvent.click(screen.getByRole('button', { name: 'add-dupe' }))

    expect(screen.getByTestId('favorite-ids')).toHaveTextContent('dupe')
  })

  it('caps favorites and evicts oldest cities', async () => {
    const locations = Array.from({ length: MAX_FAVORITES + 1 }, (_, index) => makeLocation(`city-${index + 1}`))
    renderHarness(locations)

    for (const location of locations) {
      await userEvent.click(screen.getByRole('button', { name: `add-${location.id}` }))
    }

    const ids = screen.getByTestId('favorite-ids').textContent?.split(',') ?? []
    expect(ids).toHaveLength(MAX_FAVORITES)
    expect(ids).not.toContain('city-1')
    expect(ids.at(-1)).toBe(`city-${MAX_FAVORITES + 1}`)
  })

  it('persists favorites to localStorage and loads them on next render', async () => {
    const location = makeLocation('persisted')
    const { unmount } = renderHarness([location])

    await userEvent.click(screen.getByRole('button', { name: 'add-persisted' }))
    await waitFor(() => {
      expect(localStorage.getItem(FAVORITES_STORAGE_KEY)).toContain('persisted')
    })

    unmount()
    renderHarness([location])

    expect(screen.getByTestId('favorite-ids')).toHaveTextContent('persisted')
  })

  it('falls back to an empty list when stored favorites JSON is corrupt', () => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, '{not-json')

    renderHarness([makeLocation('city')])

    expect(screen.getByTestId('favorite-ids')).toHaveTextContent('')
  })
})
