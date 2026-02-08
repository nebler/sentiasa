import { describe, expect, it } from 'vitest'
import {
  calculateCurrentStreak,
  calculateLongestStreak,
  deriveStreak,
} from '@/lib/tasks/streaks'

describe('streak calculations', () => {
  it('calculates current streak from anchor date', () => {
    const completed = ['2026-02-05', '2026-02-06', '2026-02-07', '2026-02-08']
    expect(calculateCurrentStreak(completed, '2026-02-08')).toBe(4)
  })

  it('finds longest streak', () => {
    const completed = ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-05', '2026-01-06']
    expect(calculateLongestStreak(completed)).toBe(3)
  })

  it('returns combined values', () => {
    const completed = ['2026-01-01', '2026-01-02', '2026-01-05']
    expect(deriveStreak(completed, '2026-01-05')).toEqual({
      current: 1,
      longest: 2,
    })
  })
})
