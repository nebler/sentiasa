import { describe, expect, it } from 'vitest'
import { generatedTaskSchema } from '@/lib/ai/task-generator'

describe('generated task schema', () => {
  it('accepts valid 15-20 minute tasks', () => {
    const parsed = generatedTaskSchema.safeParse({
      title: 'Ten-minute prep plus focused action sprint',
      description: 'Set up your space and complete one meaningful action with a clear stopping point.',
      steps: ['Pick one tiny goal', 'Work for 12 minutes', 'Review and note next step'],
      estimatedMinutes: 18,
      category: 'Focus',
      whyThisFits: 'Matches your available evening window and preference for visible progress.',
    })

    expect(parsed.success).toBe(true)
  })

  it('rejects out-of-range duration', () => {
    const parsed = generatedTaskSchema.safeParse({
      title: 'Too short task',
      description: 'A task that violates duration constraints.',
      steps: ['Step one', 'Step two', 'Step three'],
      estimatedMinutes: 9,
      category: 'Focus',
      whyThisFits: 'Should fail validation.',
    })

    expect(parsed.success).toBe(false)
  })
})
