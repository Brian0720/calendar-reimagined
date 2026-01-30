export function formatTime(minutes: number): string {
  const hours24 = Math.floor(minutes / 60)
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12
  const mins = minutes % 60

  if (mins === 0) {
    return hours12.toString()
  }

  return `${hours12}:${mins.toString().padStart(2, '0')}`
}
