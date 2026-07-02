import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { LocationSuggestion } from '../../types/weather.ts'
import { FavoriteCities } from '../../components/FavoriteCities.tsx'

const favorites: LocationSuggestion[] = [
  {
    id: 'london',
    name: 'London',
    country: 'United Kingdom',
    admin1: 'England',
    latitude: 51.5072,
    longitude: -0.1276,
    timezone: 'Europe/London',
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    country: 'Japan',
    admin1: 'Tokyo',
    latitude: 35.6762,
    longitude: 139.6503,
    timezone: 'Asia/Tokyo',
  },
]

describe('FavoriteCities', () => {
  it('renders favorite city chips', () => {
    render(<FavoriteCities favorites={favorites} onSelect={vi.fn()} onRemove={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'London' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tokyo' })).toBeInTheDocument()
  })

  it('calls onSelect when a city chip is clicked', async () => {
    const onSelect = vi.fn()
    render(<FavoriteCities favorites={favorites} onSelect={onSelect} onRemove={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'London' }))
    expect(onSelect).toHaveBeenCalledWith(favorites[0])
  })

  it('calls onRemove when remove button is clicked', async () => {
    const onRemove = vi.fn()
    const onSelect = vi.fn()
    render(<FavoriteCities favorites={favorites} onSelect={onSelect} onRemove={onRemove} />)

    await userEvent.click(screen.getByRole('button', { name: 'Remove London from favorites' }))
    expect(onRemove).toHaveBeenCalledWith('london')
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('renders an empty state hint when there are no favorites', () => {
    render(<FavoriteCities favorites={[]} onSelect={vi.fn()} onRemove={vi.fn()} />)

    expect(screen.getByText('Star a city to save it here.')).toBeInTheDocument()
  })

  it('marks the active favorite city', () => {
    render(<FavoriteCities favorites={favorites} currentLocationId="tokyo" onSelect={vi.fn()} onRemove={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Tokyo' })).toHaveAttribute('aria-current', 'location')
    expect(screen.getByRole('button', { name: 'Tokyo' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'London' })).toHaveAttribute('aria-pressed', 'false')
  })
})
