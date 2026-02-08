import { shiftDateString } from './date'

export interface StreakValue {
  current: number
  longest: number
}

export function calculateCurrentStreak(completedDates: string[], anchorDate: string): number {
  const completed = new Set(completedDates)
  let streak = 0
  let cursor = anchorDate

  while (completed.has(cursor)) {
    streak += 1
    cursor = shiftDateString(cursor, -1)
  }

  return streak
}

export function calculateLongestStreak(completedDates: string[]): number {
  if (!completedDates.length) {
    return 0
  }

  const ordered = [...completedDates].sort()
  let longest = 1
  let current = 1

  for (let index = 1; index < ordered.length; index += 1) {
    const previous = ordered[index - 1]
    const expectedNext = shiftDateString(previous, 1)

    if (ordered[index] === expectedNext) {
      current += 1
      longest = Math.max(longest, current)
      continue
    }

    current = 1
  }

  return longest
}

export function deriveStreak(completedDates: string[], anchorDate: string): StreakValue {
  return {
    current: calculateCurrentStreak(completedDates, anchorDate),
    longest: calculateLongestStreak(completedDates),
  }
}
