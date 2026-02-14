import { cn } from '@/utils/cn'
import { useCallback, useRef, useState } from 'react'
import EventView from './EventView'
import { HOUR_HEIGHT } from '@/constants/layout'
import type { CalendarEvent } from '@/types/event'
import { loadEvents, saveEvents, topToTimestamp, heightToDuration } from '@/utils/eventStorage'

const EventsView = ({ className }: { className?: string }) => {
  const createEventLayerRef = useRef<HTMLDivElement>(null)
  const [events, setEvents] = useState<CalendarEvent[]>(() => loadEvents())
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)

  const discardEmptySelected = useCallback(() => {
    if (selectedEventId) {
      setEvents((prev) => {
        const selected = prev.find((ev) => ev.id === selectedEventId)
        if (selected && !selected.title.trim()) {
          const next = prev.filter((ev) => ev.id !== selectedEventId)
          saveEvents(next)
          return next
        }
        return prev
      })
      setSelectedEventId(null)
    }
  }, [selectedEventId])

  const createEvent = (e: React.MouseEvent) => {
    e.stopPropagation()

    // Discard any currently selected empty event first
    if (selectedEventId) {
      setEvents((prev) => {
        const selected = prev.find((ev) => ev.id === selectedEventId)
        if (selected && !selected.title.trim()) {
          return prev.filter((ev) => ev.id !== selectedEventId)
        }
        return prev
      })
    }

    if (createEventLayerRef.current) {
      const rect = createEventLayerRef.current.getBoundingClientRect()
      const y = e.clientY - rect.top
      const halfHourHeight = HOUR_HEIGHT / 4
      const snappedY = Math.floor(y / halfHourHeight) * halfHourHeight

      const maxContainerHeight = HOUR_HEIGHT * 24
      const maxTop = maxContainerHeight - HOUR_HEIGHT

      const clampedTop = Math.min(snappedY, maxTop)
      const startTime = topToTimestamp(clampedTop)
      const endTime = startTime + heightToDuration(HOUR_HEIGHT)

      const newEvent: CalendarEvent = {
        id: crypto.randomUUID(),
        title: '',
        startTime,
        endTime,
      }

      setEvents((prev) => [...prev, newEvent])
      setSelectedEventId(newEvent.id)
    }
  }

  const handleUpdateEvent = useCallback((updated: CalendarEvent) => {
    setEvents((prev) => prev.map((ev) => (ev.id === updated.id ? updated : ev)))
  }, [])

  const handleSelectEvent = useCallback(
    (id: string) => {
      if (selectedEventId && selectedEventId !== id) {
        // Discard previously selected empty event
        setEvents((prev) => {
          const selected = prev.find((ev) => ev.id === selectedEventId)
          if (selected && !selected.title.trim()) {
            return prev.filter((ev) => ev.id !== selectedEventId)
          }
          return prev
        })
      }
      setSelectedEventId(id)
    },
    [selectedEventId]
  )

  const handleSaveEvent = useCallback((event: CalendarEvent) => {
    if (!event.title.trim()) {
      // Discard empty-title events
      setEvents((prev) => {
        const next = prev.filter((ev) => ev.id !== event.id)
        saveEvents(next)
        return next
      })
    } else {
      // Update in-memory state with latest data, then persist
      setEvents((prev) => {
        const next = prev.map((ev) => (ev.id === event.id ? event : ev))
        saveEvents(next)
        return next
      })
    }
    setSelectedEventId(null)
  }, [])

  const handleDeleteEvent = useCallback((eventId: string) => {
    setEvents((prev) => {
      const next = prev.filter((ev) => ev.id !== eventId)
      saveEvents(next)
      return next
    })
    setSelectedEventId(null)
  }, [])

  const handleBackgroundClick = (e: React.MouseEvent) => {
    // If clicking the background and there's a selected event, handle discard logic
    if (selectedEventId) {
      discardEmptySelected()
      // Don't create a new event when deselecting
      return
    }
    createEvent(e)
  }

  return (
    <div className={cn(`relative w-full h-full overflow-hidden ${className}`)}>
      <div
        className="absolute top-0 left-0 w-full h-full"
        onClick={handleBackgroundClick}
        ref={createEventLayerRef}
      />
      {events.map((event) => (
        <EventView
          key={event.id}
          event={event}
          onUpdate={handleUpdateEvent}
          isSelected={selectedEventId === event.id}
          onSelect={handleSelectEvent}
          onSave={handleSaveEvent}
          onDelete={handleDeleteEvent}
          initialLeft={0}
          initialGutter={15}
        />
      ))}
    </div>
  )
}

export default EventsView
