import { describe, it, expect, vi, afterEach } from 'vitest'
import { formatRelativeTime } from './date'

describe('formatRelativeTime', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns "just now" for very recent dates', () => {
    const now = new Date()
    expect(formatRelativeTime(now.toISOString())).toBe('just now')
  })

  it('returns minutes ago', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-06-15T12:05:00Z'))
    expect(formatRelativeTime('2024-06-15T12:00:00Z')).toBe('5m ago')
    vi.useRealTimers()
  })

  it('returns hours ago', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-06-15T15:00:00Z'))
    expect(formatRelativeTime('2024-06-15T12:00:00Z')).toBe('3h ago')
    vi.useRealTimers()
  })

  it('returns days ago', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-06-18T12:00:00Z'))
    expect(formatRelativeTime('2024-06-15T12:00:00Z')).toBe('3d ago')
    vi.useRealTimers()
  })

  it('returns months ago', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-09-15T12:00:00Z'))
    expect(formatRelativeTime('2024-06-15T12:00:00Z')).toBe('3mo ago')
    vi.useRealTimers()
  })

  it('returns years ago', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-15T12:00:00Z'))
    expect(formatRelativeTime('2024-06-15T12:00:00Z')).toBe('2y ago')
    vi.useRealTimers()
  })

  it('returns "just now" for future dates', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-06-15T12:00:00Z'))
    expect(formatRelativeTime('2024-06-15T13:00:00Z')).toBe('just now')
    vi.useRealTimers()
  })
})
