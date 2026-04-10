const MINUTE = 60
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const MONTH = 30 * DAY
const YEAR = 365 * DAY

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 0) return 'just now'
  if (diffInSeconds < MINUTE) return 'just now'
  if (diffInSeconds < HOUR) {
    const minutes = Math.floor(diffInSeconds / MINUTE)
    return `${minutes}m ago`
  }
  if (diffInSeconds < DAY) {
    const hours = Math.floor(diffInSeconds / HOUR)
    return `${hours}h ago`
  }
  if (diffInSeconds < MONTH) {
    const days = Math.floor(diffInSeconds / DAY)
    return `${days}d ago`
  }
  if (diffInSeconds < YEAR) {
    const months = Math.floor(diffInSeconds / MONTH)
    return `${months}mo ago`
  }

  const years = Math.floor(diffInSeconds / YEAR)
  return `${years}y ago`
}
