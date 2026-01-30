import { createFileRoute } from '@tanstack/react-router'
import EventsView from '@/components/EventsView'
import CurrentTimeIndicator from '@/components/CurrentTimeIndicator'
import { HOUR_HEIGHT, HOUR_LABEL_WIDTH } from '@/constants/layout'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/utils/cn'

export const Route = createFileRoute('/today')({
  component: RouteComponent,
})

function RouteComponent() {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const [isScrolled, setIsScrolled] = useState(false)

  const [dateFormater] = useState(new Intl.DateTimeFormat('en-US', { weekday: 'short' }))
  const [today] = useState(new Date())
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsScrolled(!entry.isIntersecting)
      },
      {
        // threshold: 1 means "triggered when 100% of the sentinel is visible"
        threshold: [1],
        // 64px is the global header height
        rootMargin: '64px 0px 0px 0px',
      }
    )

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <div className="flex flex-col">
      {/* 1. The Sentinel: Invisible div at the very top */}
      <div ref={sentinelRef} className="h-px w-full absolute top-0" />

      {/* The sticky header */}
      <div
        className={cn(
          'flex flex-col items-start w-full sticky top-0 bg-white/30 backdrop-blur-md transition-shadow duration-300 border-b',
          // Only show border and shadow when scrolled
          isScrolled ? 'border-slate-300/15 shadow-sm' : 'border-slate-300'
        )}
        style={{ paddingLeft: HOUR_LABEL_WIDTH, zIndex: 1 }}
      >
        <div className="flex flex-col gap-1 items-center mb-2 mt-4 ml-2">
          <div className="text-xs text-blue-500 uppercase">{dateFormater.format(today)}</div>
          <div className="w-12 h-12 rounded-full bg-blue-500 text-center text-2xl text-white leading-12">
            {today.getDate()}
          </div>
        </div>
      </div>
      <div className="flex flex-row relative">
        <div className="flex flex-col">
          {Array.from({ length: 24 }, (_, hour) => (
            <div
              key={hour}
              className="relative text-right pr-2"
              style={{ height: HOUR_HEIGHT, width: HOUR_LABEL_WIDTH }}
            >
              <span className="relative block text-[11px] leading-[16px]" style={{ top: -8 }}>
                {hour === 0 ? '' : `${hour % 12 === 0 ? 12 : hour % 12} ${hour < 12 ? 'AM' : 'PM'}`}
              </span>
            </div>
          ))}
        </div>
        <div className="relative flex flex-col flex-1">
          {Array.from({ length: 23 }, (_, hour) => (
            <div
              key={hour}
              className="relative border-b border-slate-300"
              style={{ height: HOUR_HEIGHT }}
            />
          ))}
          <CurrentTimeIndicator />
          <div className="absolute top-0 left-0 pl-2 w-full h-full">
            <EventsView />
          </div>
        </div>
      </div>
    </div>
  )
}
