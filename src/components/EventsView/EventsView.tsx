import { cn } from '@/utils/cn'
import { useEffect, useRef, useState } from 'react'
import EventView from './EventView'
import { HOUR_HEIGHT } from '@/constants/layout'

const CreateEventView = ({ className }: { className?: string }) => {
  const createEventLayerRef = useRef<HTMLDivElement>(null)

  // Ref to track dragging data without re-renders
  const dragSession = useRef({
    isDragging: false,
    startY: 0,
    initialTop: 0,
  })

  const [eventData, setEventData] = useState<{
    top: number
    height: number
  } | null>(null)

  const createEvent = (e: React.MouseEvent) => {
    e.stopPropagation()

    if (!createEventLayerRef.current) return

    if (eventData) {
      setEventData(null)
    } else {
      const rect = createEventLayerRef.current.getBoundingClientRect()
      const y = e.clientY - rect.top
      const halfHourHeight = HOUR_HEIGHT / 2
      const snappedY = Math.floor(y / halfHourHeight) * halfHourHeight

      // Lower Boundary: Can't go above 0
      // Upper Boundary: Can't go below (Container Height - Event Height)
      const maxContainerHeight = HOUR_HEIGHT * 24
      const maxTop = maxContainerHeight - HOUR_HEIGHT

      // Example usage:
      // const timeRange = getTimeRangeFromSnappedY(snappedY)

      setEventData({
        top: Math.min(snappedY, maxTop),
        height: HOUR_HEIGHT,
      })
    }
  }

  const updateEventHeight = (newHeight: number) => {
    setEventData((prev) =>
      prev
        ? {
            ...prev,
            height: newHeight,
          }
        : prev
    )
  }

  useEffect(() => {
    const handleMouseUp = () => {
      dragSession.current.isDragging = false
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!dragSession.current?.isDragging) return

      const { startY, initialTop } = dragSession.current

      const deltaY = e.clientY - startY
      const newTop = initialTop + deltaY
      const quarterOfAnHour = HOUR_HEIGHT / 4

      // Snapping logic
      setEventData((prev) => {
        if (!prev) return prev

        // Lower Boundary: Can't go above 0
        // Upper Boundary: Can't go below (Container Height - Event Height)
        const maxContainerHeight = HOUR_HEIGHT * 24
        const maxTop = maxContainerHeight - prev.height

        return {
          ...prev,
          top: Math.min(
            Math.max(Math.floor(newTop / quarterOfAnHour) * quarterOfAnHour, 0),
            maxTop
          ),
        }
      })
    }

    // Attach to window so we don't "lose" the element if mouse moves fast
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])

  return (
    <div className={cn(`relative w-full h-full overflow-hidden ${className}`)}>
      <div
        className="absolute top-0 left-0 w-full h-full"
        onClick={createEvent}
        ref={createEventLayerRef}
      />
      {eventData && (
        <EventView
          top={eventData.top}
          left={0}
          onMouseDown={(e: React.MouseEvent) => {
            e.stopPropagation() // Stop bubbling to onClick={createEvent}
            dragSession.current = {
              isDragging: true,
              startY: e.clientY,
              initialTop: eventData.top,
            }
          }}
          onResize={updateEventHeight}
        />
      )}
    </div>
  )
}

export default CreateEventView
