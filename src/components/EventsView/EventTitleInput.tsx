import { cn } from '@/utils/cn'
import { memo, useEffect, useRef, useState } from 'react'

type EventTitleInputProps = {
  className?: string
  value: string
  onChange: (value: string) => void
  autoFocus?: boolean
}

const EventTitleInput = ({ value, onChange, autoFocus }: EventTitleInputProps) => {
  const inputRef = useRef<HTMLInputElement>(null)

  const [inputValue, setInputValue] = useState(value)
  const [isEditing, setIsEditing] = useState(!!autoFocus)

  useEffect(() => {
    if (autoFocus) {
      setIsEditing(true)
      setTimeout(() => inputRef.current?.focus(), 0)
    }
  }, [autoFocus])

  const handleTitleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsEditing(true)
    setTimeout(() => {
      inputRef.current?.focus()
    }, 0)
  }

  const handleBlur = () => {
    setIsEditing(false)
    // Only trigger parent update if the value actually changed
    if (inputValue !== value) {
      onChange(inputValue)
    }
  }

  useEffect(() => {
    if (!isEditing) {
      setInputValue(value)
    }
  }, [isEditing, value])

  return (
    <div className="relative flex flex-col w-full">
      {/* 1. THE NATIVE INPUT 
          We use 'text-transparent' so the user doesn't see double text,
          but 'caret-white' so the native browser cursor is visible.
      */}
      <input
        ref={inputRef}
        type="text"
        className={cn(
          'absolute inset-0 w-full bg-transparent outline-none text-xs',
          'text-transparent caret-white px-0 border-none', // Reset defaults
          isEditing ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onBlur={handleBlur}
      />

      {/* 2. THE VISUAL TEXT (Always visible or rendered underneath) */}
      <p
        className={cn('text-xs text-white truncate w-full', !isEditing && 'cursor-text')}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={handleTitleClick}
      >
        {inputValue || <span className="opacity-50 italic">(No title)</span>}
      </p>
    </div>
  )
}

export default memo(EventTitleInput)
