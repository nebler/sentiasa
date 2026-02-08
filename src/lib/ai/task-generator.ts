import { chat } from '@tanstack/ai'
import { createOpenaiChat } from '@tanstack/ai-openai'
import { z } from 'zod'
import type { UserProfile } from '@/lib/db'

export const generatedTaskSchema = z.object({
  title: z.string().min(6).max(120),
  description: z.string().min(20).max(600),
  steps: z.array(z.string().min(4).max(180)).min(3).max(6),
  estimatedMinutes: z.number().int().min(15).max(20),
  category: z.string().min(3).max(60),
  whyThisFits: z.string().min(12).max(250),
})

export type GeneratedTask = z.infer<typeof generatedTaskSchema>

interface GeneratorInput {
  profile: UserProfile
  recentTaskTitles: string[]
}

const fallbackByFocusArea: Record<string, Omit<GeneratedTask, 'whyThisFits'>> = {
  mindfulness: {
    title: 'Reset your desk and breathing cadence',
    description:
      'Spend 18 minutes doing a two-part reset: declutter your primary workspace, then do a slow breathing cycle to settle your attention.',
    steps: [
      'Set a timer for 8 minutes and clear all non-essential items from your workspace.',
      'Set a timer for 5 minutes and write a one-line intention for your next focused block.',
      'Finish with 5 minutes of slow inhale/exhale breathing while seated upright.',
    ],
    estimatedMinutes: 18,
    category: 'Mindfulness',
  },
  movement: {
    title: 'Warm mobility micro-routine',
    description:
      'Do a light, low-impact body reset to improve energy and posture using a short mobility sequence.',
    steps: [
      'Spend 6 minutes on neck, shoulder, and wrist mobility in slow controlled reps.',
      'Spend 6 minutes alternating bodyweight squats and standing hip openers.',
      'Spend 5 minutes walking indoors or outside while maintaining relaxed breathing.',
    ],
    estimatedMinutes: 17,
    category: 'Movement',
  },
  default: {
    title: 'Tiny progress session on your most important goal',
    description:
      'Run a focused 20-minute session to move one meaningful piece of your current priority forward.',
    steps: [
      'Write down the single smallest meaningful outcome you can finish today.',
      'Focus for 14 uninterrupted minutes on only that outcome.',
      'Use the last 6 minutes to clean up and decide your next tiny step for tomorrow.',
    ],
    estimatedMinutes: 20,
    category: 'Focus',
  },
}

function pickFallback(profile: UserProfile): GeneratedTask {
  const focusAreas = safelyParseJson<string[]>(profile.focus_areas)
  const primary = (focusAreas[0] ?? '').toLowerCase()
  const match =
    Object.keys(fallbackByFocusArea).find((key) => primary.includes(key)) ??
    'default'

  const chosen = fallbackByFocusArea[match]
  return {
    ...chosen,
    whyThisFits: `This matches your ${profile.energy_pattern} energy pattern and your ${profile.schedule_window} availability.`,
  }
}

function safelyParseJson<T>(value: string): T {
  try {
    return JSON.parse(value) as T
  } catch {
    return [] as T
  }
}

function buildPrompt(input: GeneratorInput): string {
  const focusAreas = safelyParseJson<string[]>(input.profile.focus_areas)

  return [
    'Generate exactly one daily task for this user.',
    'The task must take between 15 and 20 minutes inclusive.',
    'Keep it practical, actionable, and safe (no medical, legal, or risky instructions).',
    'Avoid repetition from recent task titles when possible.',
    '',
    'User profile:',
    `- Timezone: ${input.profile.timezone}`,
    `- Focus areas: ${focusAreas.join(', ') || 'General personal growth'}`,
    `- Energy pattern: ${input.profile.energy_pattern}`,
    `- Schedule window: ${input.profile.schedule_window}`,
    `- Motivation style: ${input.profile.motivation_style}`,
    `- Constraints: ${input.profile.constraints}`,
    `- Recent tasks to avoid repeating: ${input.recentTaskTitles.join(' | ') || 'None'}`,
    '',
    'Return output matching the schema exactly.',
  ].join('\n')
}

export async function generateTask(input: GeneratorInput): Promise<GeneratedTask> {
  try {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      return pickFallback(input.profile)
    }

    const adapter = createOpenaiChat('gpt-4.1-mini', apiKey)
    const result = await chat({
      adapter,
      stream: false,
      outputSchema: generatedTaskSchema,
      messages: [
        {
          role: 'user',
          content: `You generate short personalized daily tasks that are concrete, encouraging, and finishable in one session.\n\n${buildPrompt(input)}`,
        },
      ],
    })

    const parsed = generatedTaskSchema.safeParse(result)
    if (!parsed.success) {
      return pickFallback(input.profile)
    }

    return parsed.data
  } catch {
    return pickFallback(input.profile)
  }
}
