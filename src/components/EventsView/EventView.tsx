import { HOUR_HEIGHT } from '@/constants/layout'
import { MouseEventHandler, useCallback, useEffect, useRef, useState } from 'react'
import { formatTime } from './utils/formatTime'
import { cn } from '@/utils/cn'
import EventButton from './EventButton'
import EventTitleInput from './EventTitleInput'
import type { CalendarEvent } from '@/types/event'
import {
  timestampToTop,
  durationToHeight,
  topToTimestamp,
  heightToDuration,
} from '@/utils/eventStorage'

type EventViewProps = {
  event: CalendarEvent
  onUpdate: (updated: CalendarEvent) => void
  isSelected: boolean
  onSelect: (id: string) => void
  onSave: (event: CalendarEvent) => void
  onDelete: (id: string) => void
  initialLeft?: number
  initialGutter?: number
}

const EventView = ({
  event,
  onUpdate,
  isSelected,
  onSelect,
  onSave,
  onDelete,
  initialLeft = 0,
  initialGutter = 15,
}: EventViewProps) => {
  const [left] = useState(initialLeft)
  const [top, setTop] = useState(() => timestampToTop(event.startTime))
  const [gutter, setGutter] = useState(initialGutter)
  const [eventViewHeight, setEventViewHeight] = useState(() =>
    durationToHeight(event.endTime - event.startTime)
  )
  const [eventTitle, setEventTitle] = useState(event.title)
  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)

  const initialTop = timestampToTop(event.startTime)
  const initialHeight = durationToHeight(event.endTime - event.startTime)

  const dragSession = useRef({
    isDragging: false,
    isResizing: false,
    initTop: initialTop,
    initY: 0,
    initialGutter: initialGutter,
    initHeight: initialHeight,
    updatedHeight: 0,
  })

  const calculateTimeRange = (clientY: number, clientHeight = HOUR_HEIGHT): string => {
    // Each HOUR_HEIGHT is 1 hour
    const startMinutes = Math.round((clientY / HOUR_HEIGHT) * 60)
    const endMinutes = startMinutes + Math.floor(clientHeight * (60 / HOUR_HEIGHT))
    const ampm = Math.floor(endMinutes / 60) < 12 ? 'AM' : 'PM'

    return `${formatTime(startMinutes)} - ${formatTime(endMinutes)} ${ampm}`
  }

  const getCurrentEvent = useCallback((): CalendarEvent => {
    const startTime = topToTimestamp(top)
    const endTime = startTime + heightToDuration(eventViewHeight)
    return { ...event, title: eventTitle, startTime, endTime }
  }, [event, eventTitle, top, eventViewHeight])

  const startDragging: MouseEventHandler = (e) => {
    e.stopPropagation()

    onSelect(event.id)

    dragSession.current.isDragging = true
    dragSession.current.isResizing = false
    dragSession.current.initTop = top
    dragSession.current.initY = e.clientY
    dragSession.current.initHeight = eventViewHeight

    setIsDragging(true)
    setGutter(0)
  }

  const startResizing: MouseEventHandler = (e) => {
    e.stopPropagation()

    dragSession.current.isDragging = false
    dragSession.current.isResizing = true
    dragSession.current.initTop = top
    dragSession.current.initY = e.clientY
    dragSession.current.initHeight = eventViewHeight

    setIsResizing(true)
    setGutter(0)
  }

  const handleTitleChange = useCallback(
    (newValue: string) => {
      setEventTitle(newValue)
      const startTime = topToTimestamp(top)
      const endTime = startTime + heightToDuration(eventViewHeight)
      onUpdate({ ...event, title: newValue, startTime, endTime })
    },
    [event, onUpdate, top, eventViewHeight]
  )

  useEffect(() => {
    const mouseMoveHandler = (e: MouseEvent) => {
      if (dragSession.current.isDragging) {
        const { initY, initTop, initHeight } = dragSession.current

        // 1. Calculate the raw total height
        const deltaY = e.clientY - initY
        const newTop = initTop + deltaY
        const snapStep = HOUR_HEIGHT / 4
        const snappedTop = Math.floor(newTop / snapStep) * snapStep

        setTop(() => {
          // Upper Boundary: Can't go below (Container Height - Event Top Position)
          const maxTop = HOUR_HEIGHT * 24 - (initHeight ?? 0)

          return Math.min(Math.max(snappedTop, 0), maxTop)
        })
      } else if (dragSession.current.isResizing) {
        const { initY, initTop, initHeight } = dragSession.current

        // 1. Calculate the raw total height
        const deltaY = e.clientY - initY
        const rawHeight = initHeight + deltaY

        // 2. Define your snap increment (15 mins)
        const snapStep = HOUR_HEIGHT / 4

        // 3. Apply the snap and the minimum height
        const snappedHeight = Math.max(HOUR_HEIGHT, Math.round(rawHeight / snapStep) * snapStep)

        // Upper Boundary: Can't go below (Container Height - Event Top Position)
        const maxTop = HOUR_HEIGHT * 24 - initTop

        // Ensure it doesn't get smaller than 15 mins (or 1 hour, per your code)
        dragSession.current.updatedHeight = Math.min(Math.max(snapStep, snappedHeight), maxTop)

        setEventViewHeight(() => dragSession.current.updatedHeight)
      }
    }

    const mouseUpHandler = () => {
      if (dragSession.current.isDragging || dragSession.current.isResizing) {
        dragSession.current.isDragging = false
        dragSession.current.isResizing = false

        setIsDragging(false)
        setIsResizing(false)
        setGutter(dragSession.current.initialGutter)

        // Persist position/size changes after drag or resize ends
        setTop((currentTop) => {
          setEventViewHeight((currentHeight) => {
            const startTime = topToTimestamp(currentTop)
            const endTime = startTime + heightToDuration(currentHeight)
            onUpdate({ ...event, title: eventTitle, startTime, endTime })
            return currentHeight
          })
          return currentTop
        })
      }
    }

    window.addEventListener('mousemove', mouseMoveHandler)
    window.addEventListener('mouseup', mouseUpHandler)

    return () => {
      window.removeEventListener('mousemove', mouseMoveHandler)
      window.removeEventListener('mouseup', mouseUpHandler)
    }
  }, [event, eventTitle, onUpdate])

  // Defer showing the button tray by one frame so the CSS transition plays
  const [showButtons, setShowButtons] = useState(false)
  useEffect(() => {
    if (isSelected) {
      const frame = requestAnimationFrame(() => setShowButtons(true))
      return () => cancelAnimationFrame(frame)
    }
    setShowButtons(false)
  }, [isSelected])

  const isActive = isDragging || isResizing
  const isNewEvent = event.title === '' && isSelected

  return (
    <>
      {isDragging && <div className="w-full h-full fixed inset-0 z-1" />}

      {/* Shadow component */}
      <EventButton
        className={cn('pointer-events-none select-none', isActive ? 'opacity-15' : 'opacity-0')}
        style={{
          top: dragSession.current.initTop,
          left,
          width: `calc(100% - ${left}px - ${dragSession.current.initialGutter}px)`,
          height: dragSession.current.initHeight,
        }}
      >
        <span className="w-full text-xs text-white focus:outline-none">{eventTitle}</span>
        <div className="w-full text-xs text-white">
          {calculateTimeRange(dragSession.current.initTop, dragSession.current.initHeight)}
        </div>
      </EventButton>

      <EventButton
        className={cn(
          'cursor-grab border border-white',
          isActive
            ? 'transition-none shadow-md border-slate-300/50 bg-blue-600 z-1'
            : 'transition-[width]'
        )}
        style={{
          top,
          left,
          width: `calc(100% - ${left}px - ${gutter}px)`,
          height: eventViewHeight,
        }}
        onMouseDown={startDragging}
      >
        <EventTitleInput
          value={eventTitle}
          onChange={handleTitleChange}
          autoFocus={isNewEvent}
        />

        <div className="w-full text-xs text-white/75 select-none">
          {calculateTimeRange(top, eventViewHeight)}
        </div>

        {isResizing && <div className="w-full h-full fixed inset-0 cursor-row-resize " />}

        <div
          className="w-full h-2 hover:bg-blue-900/15 active:bg-blue-900/25 cursor-row-resize absolute left-0 bottom-0 rounded-full"
          onMouseDown={startResizing}
        />
      </EventButton>

      {/* Save/Delete button tray */}
      <div
        className={cn(
          'absolute flex gap-1 transition-all duration-200 ease-out',
          showButtons
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 -translate-y-2 pointer-events-none'
        )}
        style={{
          top: top + eventViewHeight + 4,
          left,
        }}
      >
        <button
          className="px-3 py-1 text-xs font-medium bg-green-500 hover:bg-green-600 text-white rounded-md cursor-pointer transition-colors"
          onMouseDown={(e) => {
            e.stopPropagation()
            onSave(getCurrentEvent())
          }}
        >
          Save
        </button>
        <button
          className="px-3 py-1 text-xs font-medium bg-red-500 hover:bg-red-600 text-white rounded-md cursor-pointer transition-colors"
          onMouseDown={(e) => {
            e.stopPropagation()
            onDelete(event.id)
          }}
        >
          Delete
        </button>
      </div>
    </>
  )
}

export default EventView
