import { HOUR_HEIGHT } from '@/constants/layout'
import { MouseEventHandler, useCallback, useEffect, useRef, useState } from 'react'
import { formatTime } from './utils/formatTime'
import { cn } from '@/utils/cn'
import EventButton from './EventButton'
import EventTitleInput from './EventTitleInput'

type EventViewProps = Pick<React.CSSProperties, 'height'> & {
  initialTop: number
  initialLeft?: number
  initialGutter?: number
}

const EventView = ({ initialTop = 0, initialLeft = 0, initialGutter = 15 }: EventViewProps) => {
  const [left] = useState(initialLeft)
  const [top, setTop] = useState(initialTop)
  const [gutter, setGutter] = useState(initialGutter)
  const [eventViewHeight, setEventViewHeight] = useState(HOUR_HEIGHT)
  const [eventTitle, setEventTitle] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)

  const dragSession = useRef({
    isDragging: false,
    isResizing: false,
    initTop: top,
    initY: 0,
    initialGutter: gutter,
    initHeight: HOUR_HEIGHT,
    updatedHeight: 0,
    updatedTop: 0,
  })

  const calculateTimeRange = (clientY: number, clientHeight = HOUR_HEIGHT): string => {
    // Each HOUR_HEIGHT is 1 hour
    const startMinutes = Math.round((clientY / HOUR_HEIGHT) * 60)
    const endMinutes = startMinutes + Math.floor(clientHeight * (60 / HOUR_HEIGHT))
    const ampm = Math.floor(endMinutes / 60) < 12 ? 'AM' : 'PM'

    return `${formatTime(startMinutes)} - ${formatTime(endMinutes)} ${ampm}`
  }

  const startDragging: MouseEventHandler = (e) => {
    console.log('start dragging')
    e.stopPropagation()

    dragSession.current.isDragging = true
    dragSession.current.isResizing = false
    dragSession.current.initTop = top
    dragSession.current.initY = e.clientY
    dragSession.current.initHeight = eventViewHeight

    setIsDragging(true)
    setGutter(0)
  }

  const startResizing: MouseEventHandler = (e) => {
    console.log('start resizing')
    e.stopPropagation()

    dragSession.current.isDragging = false
    dragSession.current.isResizing = true
    dragSession.current.initTop = top
    dragSession.current.initY = e.clientY
    dragSession.current.initHeight = eventViewHeight

    setIsResizing(true)
    setGutter(0)
  }

  const handleTitleChange = useCallback((newValue: string) => {
    setEventTitle(newValue)
  }, [])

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

          // Ensure it doesn't get smaller than 15 mins (or 1 hour, per your code)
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
      }
    }

    window.addEventListener('mousemove', mouseMoveHandler)
    window.addEventListener('mouseup', mouseUpHandler)

    return () => {
      window.removeEventListener('mousemove', mouseMoveHandler)
      window.removeEventListener('mouseup', mouseUpHandler)
    }
  }, [])

  return (
    <>
      {isDragging && <div className="w-full h-full fixed inset-0 z-1" />}

      {/* Shadow component */}
      <EventButton
        className={cn(
          'pointer-events-none select-none',
          isDragging || isResizing ? 'opacity-15' : 'opacity-0'
        )}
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
          'cursor-grab',
          isDragging || isResizing
            ? 'transition-none shadow-md border-slate-300/50 z-2'
            : 'transition-[width] border-transparent'
        )}
        style={{
          top,
          left,
          width: `calc(100% - ${left}px - ${gutter}px)`,
          height: eventViewHeight,
        }}
        onMouseDown={startDragging}
      >
        <EventTitleInput value={eventTitle} onChange={handleTitleChange} />

        <div className="w-full text-xs text-white/75 select-none">
          {calculateTimeRange(top, eventViewHeight)}
        </div>

        {isResizing && <div className="w-full h-full fixed inset-0 z-2 cursor-row-resize " />}

        <div
          className="w-full h-2 hover:bg-blue-900/15 active:bg-blue-900/25 cursor-row-resize absolute left-0 bottom-0 rounded-full z-2"
          onMouseDown={startResizing}
        />
      </EventButton>
    </>
  )
}

export default EventView
