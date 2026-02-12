import { useEffect, useRef, useState } from 'react'
import { HOUR_HEIGHT, TIME_INDICATOR_LEFT_PADDING } from '@/constants/layout'
import { cn } from '@/utils/cn'

const CurrentTimeIndicator = ({ className, ...props }: { className?: string }) => {
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const [top, setTop] = useState(0)
  const [leftPadding] = useState(TIME_INDICATOR_LEFT_PADDING)

  const calculateTop = () => {
    const now = new Date()
    // now.setHours(0, 0, 0, 0) // Simulate midnight
    const hours = now.getHours()
    const minutes = now.getMinutes()
    const seconds = now.getSeconds()

    // Each hour is 40px, so calculate position based on current time
    return (hours + minutes / 60 + seconds / (60 * 60)) * HOUR_HEIGHT
  }

  useEffect(() => {
    // Set initial position
    setTop(calculateTop())

    // Update every second
    timerRef.current = setInterval(() => {
      setTop(calculateTop())
    }, 1000 * 60)

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  return (
    <div className={cn('absolute top-0 left-0 w-full h-full', className)} {...props}>
      {/* Track */}
      <div
        className={`absolute top-0 left-0 h-full border-r border-slate-200`}
        style={{ width: leftPadding }}
      />
      {/* Pin */}
      <div
        className="w-[12px] h-[12px] rounded-full bg-red-500"
        style={{
          position: 'absolute',
          left: leftPadding - 6,
          top: top - 6,
        }}
      />
      {/* Indicator */}
      <div
        className="border-b-2 border-red-500 z-2"
        style={{
          position: 'absolute',
          left: leftPadding,
          top: top - 1,
          width: `calc(100% - ${leftPadding}px)`,
        }}
      />
    </div>
  )
}

export default CurrentTimeIndicator
