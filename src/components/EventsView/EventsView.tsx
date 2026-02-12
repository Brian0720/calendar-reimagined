import { cn } from '@/utils/cn'
import { useRef, useState } from 'react'
import EventView from './EventView'
import { HOUR_HEIGHT } from '@/constants/layout'

const EventsView = ({ className }: { className?: string }) => {
  const createEventLayerRef = useRef<HTMLDivElement>(null)

  const [eventData, setEventData] = useState<{
    top: number
    height: number
  } | null>(null)

  const createEvent = (e: React.MouseEvent) => {
    e.stopPropagation()

    if (!eventData && createEventLayerRef.current) {
      const rect = createEventLayerRef.current.getBoundingClientRect()
      const y = e.clientY - rect.top
      const halfHourHeight = HOUR_HEIGHT / 4
      const snappedY = Math.floor(y / halfHourHeight) * halfHourHeight

      // Lower Boundary: Can't go above 0
      // Upper Boundary: Can't go below (Container Height - Event Height)
      const maxContainerHeight = HOUR_HEIGHT * 24
      const maxTop = maxContainerHeight - HOUR_HEIGHT

      setEventData({
        top: Math.min(snappedY, maxTop),
        height: HOUR_HEIGHT,
      })
    } else {
      setEventData(null)
    }
  }

  return (
    <div className={cn(`relative w-full h-full overflow-hidden ${className}`)}>
      <div
        className="absolute top-0 left-0 w-full h-full"
        onClick={createEvent}
        ref={createEventLayerRef}
      />
      {eventData && <EventView initialTop={eventData.top} initialLeft={0} initialGutter={15} />}
    </div>
  )
}

export default EventsView
