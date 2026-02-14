import { HOUR_HEIGHT } from '@/constants/layout'
import type { CalendarEvent } from '@/types/event'

const STORAGE_KEY = 'calendar-events'

export function loadEvents(): CalendarEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as CalendarEvent[]
  } catch {
    return []
  }
}

export function saveEvents(events: CalendarEvent[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events))
}

/** Convert pixel top position to epoch ms timestamp for today */
export function topToTimestamp(top: number): number {
  const minutes = (top / HOUR_HEIGHT) * 60
  const now = new Date()
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  return midnight + minutes * 60 * 1000
}

/** Convert epoch ms timestamp to pixel top position */
export function timestampToTop(timestamp: number): number {
  const date = new Date(timestamp)
  const midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
  const minutes = (timestamp - midnight) / 60 / 1000
  return (minutes / 60) * HOUR_HEIGHT
}

/** Convert pixel height to duration in ms */
export function heightToDuration(height: number): number {
  const minutes = (height / HOUR_HEIGHT) * 60
  return minutes * 60 * 1000
}

/** Convert ms duration to pixel height */
export function durationToHeight(durationMs: number): number {
  const minutes = durationMs / 60 / 1000
  return (minutes / 60) * HOUR_HEIGHT
}
