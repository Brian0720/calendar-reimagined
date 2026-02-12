import { cn } from '@/utils/cn'

type EventButtonProps = {
  className?: string
  children?: React.ReactNode
  style?: Pick<React.CSSProperties, 'position' | 'left' | 'width' | 'top' | 'height'>
  onMouseDown?: React.MouseEventHandler<HTMLDivElement>
}

const EventButton = ({ className, style, children, onMouseDown }: EventButtonProps) => {
  return (
    <div
      className={cn(
        'bg-blue-500 rounded-lg xoverflow-hidden py-1 px-2 box-border transition-opacity duration-500 ease-out flex flex-col gap-0.5',
        className
      )}
      style={{
        position: 'absolute',
        ...style,
      }}
      role="button"
      onMouseDown={onMouseDown}
    >
      {children}
    </div>
  )
}

export default EventButton
