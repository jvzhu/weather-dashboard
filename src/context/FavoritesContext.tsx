/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { LocationSuggestion } from '../types/weather.ts'

interface FavoritesContextValue {
  favorites: LocationSuggestion[]
  addFavorite: (location: LocationSuggestion) => void
  removeFavorite: (locationId: string) => void
  isFavorite: (locationId: string) => boolean
}

export const FAVORITES_STORAGE_KEY = 'weather-dashboard-favorites'
export const MAX_FAVORITES = 8

const FavoritesContext = createContext<FavoritesContextValue | undefined>(undefined)

const isLocationSuggestion = (value: unknown): value is LocationSuggestion => {
  if (!value || typeof value !== 'object') {
    return false
  }

  const location = value as Record<string, unknown>
  return (
    typeof location.id === 'string' &&
    typeof location.name === 'string' &&
    typeof location.country === 'string' &&
    typeof location.latitude === 'number' &&
    typeof location.longitude === 'number'
  )
}

const getInitialFavorites = (): LocationSuggestion[] => {
  const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY)
  if (!raw) {
    return []
  }

  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }

    const seen = new Set<string>()
    const result: LocationSuggestion[] = []

    for (let index = parsed.length - 1; index >= 0 && result.length < MAX_FAVORITES; index -= 1) {
      const entry = parsed[index]
      if (!isLocationSuggestion(entry) || seen.has(entry.id)) {
        continue
      }

      seen.add(entry.id)
      result.unshift(entry)
    }

    return result
  } catch {
    return []
  }
}

export const FavoritesProvider = ({ children }: { children: ReactNode }) => {
  const [favorites, setFavorites] = useState<LocationSuggestion[]>(getInitialFavorites)

  useEffect(() => {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites))
  }, [favorites])

  const addFavorite = useCallback((location: LocationSuggestion) => {
    setFavorites((current) => {
      if (current.some((item) => item.id === location.id)) {
        return current
      }

      const next = [...current, location]
      return next.length > MAX_FAVORITES ? next.slice(next.length - MAX_FAVORITES) : next
    })
  }, [])

  const removeFavorite = useCallback((locationId: string) => {
    setFavorites((current) => current.filter((item) => item.id !== locationId))
  }, [])

  const isFavorite = useCallback((locationId: string) => favorites.some((item) => item.id === locationId), [favorites])

  const value = useMemo(
    () => ({
      favorites,
      addFavorite,
      removeFavorite,
      isFavorite,
    }),
    [addFavorite, favorites, isFavorite, removeFavorite],
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export const useFavorites = () => {
  const context = useContext(FavoritesContext)
  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider')
  }
  return context
}
