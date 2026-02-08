import { describe, expect, it } from 'vitest'
import { getLocalDateString, shiftDateString } from '@/lib/tasks/date'

describe('date helpers', () => {
  it('builds local date in YYYY-MM-DD format', () => {
    const value = getLocalDateString('America/New_York', new Date('2026-02-08T05:30:00.000Z'))
    expect(value).toBe('2026-02-08')
  })

  it('rolls over by days', () => {
    expect(shiftDateString('2026-03-01', -1)).toBe('2026-02-28')
    expect(shiftDateString('2026-12-31', 1)).toBe('2027-01-01')
  })
})
