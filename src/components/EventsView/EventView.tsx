import { HOUR_HEIGHT } from '@/constants/layout'
import { MouseEventHandler, useEffect, useRef, useState } from 'react'
import { formatTime } from './utils/formatTime'
import { cn } from '@/utils/cn'

type EventViewProps = Pick<React.CSSProperties, 'height'> & {
  top: number
  left?: number
  onMouseDown?: MouseEventHandler
  onResize?: (newHeight: number) => void
}

const EventView = ({ top = 0, left = 0, onMouseDown, onResize }: EventViewProps) => {
  const dragSession = useRef({
    isDragging: false,
    initTop: top,
    initY: 0,
    initHeight: HOUR_HEIGHT,
    updatedHeight: 0,
  })

  const [eventTitle, setEventTitle] = useState('(No title)')
  const [eventViewHeight, setEventViewHeight] = useState(HOUR_HEIGHT)
  const [isDragging, setIsDragging] = useState(false)
  const [showShadow, setShowShadow] = useState(false)

  const calculateTimeRange = (clientY: number, clientHeight = HOUR_HEIGHT): string => {
    // Each HOUR_HEIGHT is 1 hour
    const startMinutes = Math.round((clientY / HOUR_HEIGHT) * 60)
    const endMinutes = startMinutes + Math.floor(clientHeight * (60 / HOUR_HEIGHT))
    const ampm = Math.floor(endMinutes / 60) < 12 ? 'AM' : 'PM'

    return `${formatTime(startMinutes)} - ${formatTime(endMinutes)} ${ampm}`
  }

  const handleMouseDown: MouseEventHandler = (e) => {
    console.log('>> start dragging')
    setIsDragging(true)
    setShowShadow(true)

    if (onMouseDown) {
      onMouseDown(e)
    }
  }

  const handleMouseUp: MouseEventHandler = () => {
    setIsDragging(false)
    dragSession.current.initTop = top
    dragSession.current.initHeight = eventViewHeight
  }

  useEffect(() => {
    const mouseMoveHandler = (e: MouseEvent) => {
      if (dragSession.current.isDragging) {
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
      if (dragSession.current.isDragging) {
        dragSession.current.isDragging = false

        setIsDragging(false)
        setTimeout(() => setShowShadow(false), 1000)

        if (onResize) {
          onResize(dragSession.current.updatedHeight)
        }
      }
    }

    window.addEventListener('mousemove', mouseMoveHandler)
    window.addEventListener('mouseup', mouseUpHandler)

    return () => {
      window.removeEventListener('mousemove', mouseMoveHandler)
      window.removeEventListener('mouseup', mouseUpHandler)
    }
  }, [onResize])

  return (
    <>
      {/* Shadow component */}
      {showShadow && (
        <div
          className={cn(
            'bg-blue-500 rounded-lg xoverflow-hidden cursor-grab px-2 box-border pointer-events-none transition-all duration-500 ease-out',
            isDragging ? 'opacity-15 scale-100' : 'opacity-0 scale-95'
          )}
          style={{
            position: 'absolute',
            left,
            top: dragSession.current.initTop,
            width: `calc(100% - ${left}px)`,
            height: dragSession.current.initHeight,
          }}
        >
          <span className="w-full text-xs text-white focus:outline-none">{eventTitle}</span>
          <div className="w-full text-xs text-white select-none">
            {calculateTimeRange(dragSession.current.initTop, dragSession.current.initHeight)}
          </div>
        </div>
      )}

      <div
        className={cn(
          'bg-blue-500 rounded-lg xoverflow-hidden cursor-grab px-2 box-border',
          isDragging ? 'shadow-md border border-slate-300/50' : 'border border-transparent'
        )}
        style={{
          position: 'absolute',
          left,
          top,
          width: `calc(100% - ${left}px)`,
          height: eventViewHeight,
        }}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        role="button"
      >
        <input
          type="text"
          name="enter_event_title"
          className="w-full text-xs text-white focus:outline-none"
          value={eventTitle}
          onFocus={() => {
            if (eventTitle === '(No title)') {
              setEventTitle('')
            }
          }}
          onBlur={(e) => {
            if (e.currentTarget.value === '') {
              setEventTitle('(No title)')
            }
          }}
          onChange={(e) => {
            setEventTitle(e.currentTarget.value)
          }}
          onMouseDown={(e) => e.stopPropagation()}
        />

        <div className="w-full text-xs text-white/75 select-none">
          {calculateTimeRange(top, eventViewHeight)}
        </div>

        <div
          className="w-full h-2 hover:bg-blue-900/15 active:bg-blue-900/25 cursor-row-resize absolute left-0 bottom-0 rounded-full"
          onMouseDown={(e) => {
            e.stopPropagation()

            dragSession.current.isDragging = true
            dragSession.current.initTop = top
            dragSession.current.initY = e.clientY
            dragSession.current.initHeight = eventViewHeight

            setIsDragging(true)
            setShowShadow(true)
          }}
        />
      </div>
    </>
  )
}

export default EventView
