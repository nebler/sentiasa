import { z } from 'zod'
import { generateTask } from '@/lib/ai/task-generator'
import { db, type DailyTask, type TaskStatus } from '@/lib/db'
import { getLocalDateString } from '@/lib/tasks/date'
import { deriveStreak } from '@/lib/tasks/streaks'

export const userProfileInputSchema = z.object({
  timezone: z.string().min(2),
  focusAreas: z.array(z.string().min(2)).min(1).max(6),
  energyPattern: z.string().min(3).max(140),
  scheduleWindow: z.string().min(3).max(140),
  motivationStyle: z.string().min(3).max(160),
  constraints: z.string().min(2).max(240),
})

export type UserProfileInput = z.infer<typeof userProfileInputSchema>

export const completeTaskInputSchema = z.object({
  taskId: z.number().int().positive(),
  reflection: z.string().max(300).optional(),
})

export type CompleteTaskInput = z.infer<typeof completeTaskInputSchema>

export const skipTaskInputSchema = z.object({
  taskId: z.number().int().positive(),
  reason: z.string().max(220).optional(),
})

export type SkipTaskInput = z.infer<typeof skipTaskInputSchema>

export interface DailyTaskView {
  task: {
    id: number
    localDate: string
    title: string
    description: string
    steps: string[]
    estimatedMinutes: number
    category: string
    status: TaskStatus
    reasoning: string
  }
  streak: {
    current: number
    longest: number
  }
  generatedAtLocal: string
}

export interface TaskHistoryPage {
  items: Array<{
    id: number
    localDate: string
    title: string
    status: TaskStatus
    estimatedMinutes: number
    category: string
    note: string | null
  }>
  nextCursor: string | null
}

export class MissingProfileError extends Error {
  constructor() {
    super('Onboarding must be completed before generating tasks')
    this.name = 'MissingProfileError'
  }
}

function nowIso() {
  return new Date().toISOString()
}

function parseSteps(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.map((entry) => String(entry))
    }
  } catch {
    // noop
  }

  return []
}

async function getProfile(userId: string) {
  return db
    .selectFrom('user_profiles')
    .selectAll()
    .where('user_id', '=', userId)
    .executeTakeFirst()
}

async function getStreak(userId: string, anchorDate: string) {
  const completed = await db
    .selectFrom('daily_tasks')
    .select('local_date')
    .where('user_id', '=', userId)
    .where('status', '=', 'completed')
    .where('local_date', '<=', anchorDate)
    .orderBy('local_date', 'asc')
    .execute()

  const streak = deriveStreak(
    completed.map((row) => row.local_date),
    anchorDate,
  )

  await db
    .insertInto('streak_snapshots')
    .values({
      user_id: userId,
      current_streak: streak.current,
      longest_streak: streak.longest,
      updated_at: nowIso(),
    })
    .onConflict((oc) =>
      oc.column('user_id').doUpdateSet({
        current_streak: streak.current,
        longest_streak: streak.longest,
        updated_at: nowIso(),
      }),
    )
    .execute()

  return streak
}

function toView(task: DailyTask, streak: { current: number; longest: number }): DailyTaskView {
  return {
    task: {
      id: task.id,
      localDate: task.local_date,
      title: task.title,
      description: task.description,
      steps: parseSteps(task.steps),
      estimatedMinutes: task.estimated_minutes,
      category: task.category,
      status: task.status,
      reasoning: task.reasoning,
    },
    streak,
    generatedAtLocal: task.created_at,
  }
}

export async function saveUserProfileForUser(userId: string, input: UserProfileInput) {
  const parsed = userProfileInputSchema.parse(input)

  await db
    .insertInto('user_profiles')
    .values({
      user_id: userId,
      timezone: parsed.timezone,
      focus_areas: JSON.stringify(parsed.focusAreas),
      energy_pattern: parsed.energyPattern,
      schedule_window: parsed.scheduleWindow,
      motivation_style: parsed.motivationStyle,
      constraints: parsed.constraints,
      created_at: nowIso(),
      updated_at: nowIso(),
    })
    .onConflict((oc) =>
      oc.column('user_id').doUpdateSet({
        timezone: parsed.timezone,
        focus_areas: JSON.stringify(parsed.focusAreas),
        energy_pattern: parsed.energyPattern,
        schedule_window: parsed.scheduleWindow,
        motivation_style: parsed.motivationStyle,
        constraints: parsed.constraints,
        updated_at: nowIso(),
      }),
    )
    .execute()

  return { ok: true as const }
}

async function fetchExistingTask(userId: string, localDate: string) {
  return db
    .selectFrom('daily_tasks')
    .selectAll()
    .where('user_id', '=', userId)
    .where('local_date', '=', localDate)
    .executeTakeFirst()
}

export async function ensureTodayTaskForUser(userId: string): Promise<DailyTaskView> {
  const profile = await getProfile(userId)
  if (!profile) {
    throw new MissingProfileError()
  }

  const localDate = getLocalDateString(profile.timezone)
  const existing = await fetchExistingTask(userId, localDate)

  if (existing) {
    const streak = await getStreak(userId, localDate)
    return toView(existing, streak)
  }

  const recentTitles = await db
    .selectFrom('daily_tasks')
    .select('title')
    .where('user_id', '=', userId)
    .orderBy('local_date', 'desc')
    .limit(7)
    .execute()

  const generated = await generateTask({
    profile,
    recentTaskTitles: recentTitles.map((row) => row.title),
  })

  await db
    .insertInto('daily_tasks')
    .values({
      user_id: userId,
      local_date: localDate,
      title: generated.title,
      description: generated.description,
      steps: JSON.stringify(generated.steps),
      estimated_minutes: generated.estimatedMinutes,
      category: generated.category,
      reasoning: generated.whyThisFits,
      status: 'pending',
      created_at: nowIso(),
      updated_at: nowIso(),
    })
    .onConflict((oc) => oc.columns(['user_id', 'local_date']).doNothing())
    .execute()

  const task = await fetchExistingTask(userId, localDate)
  if (!task) {
    throw new Error('Failed to create or load daily task')
  }

  if (task.status === 'pending') {
    await db
      .insertInto('task_events')
      .values({
        task_id: task.id,
        event_type: 'generated',
        note: null,
        created_at: nowIso(),
      })
      .execute()
  }

  const streak = await getStreak(userId, localDate)
  return toView(task, streak)
}

async function setTaskStatusForUser(
  userId: string,
  taskId: number,
  status: 'completed' | 'skipped',
  note: string | undefined,
) {
  const task = await db
    .selectFrom('daily_tasks')
    .selectAll()
    .where('id', '=', taskId)
    .where('user_id', '=', userId)
    .executeTakeFirst()

  if (!task) {
    throw new Error('Task not found')
  }

  await db
    .updateTable('daily_tasks')
    .set({
      status,
      updated_at: nowIso(),
    })
    .where('id', '=', taskId)
    .execute()

  await db
    .insertInto('task_events')
    .values({
      task_id: taskId,
      event_type: status,
      note: note ?? null,
      created_at: nowIso(),
    })
    .execute()

  const streak = await getStreak(userId, task.local_date)
  return { ok: true as const, streak: streak.current }
}

export async function completeTaskForUser(userId: string, input: CompleteTaskInput) {
  const parsed = completeTaskInputSchema.parse(input)
  return setTaskStatusForUser(userId, parsed.taskId, 'completed', parsed.reflection)
}

export async function skipTaskForUser(userId: string, input: SkipTaskInput) {
  const parsed = skipTaskInputSchema.parse(input)
  return setTaskStatusForUser(userId, parsed.taskId, 'skipped', parsed.reason)
}

export async function getTaskHistoryForUser(
  userId: string,
  options: { cursor?: string; limit: number },
): Promise<TaskHistoryPage> {
  const limit = Math.max(1, Math.min(31, options.limit))

  let query = db
    .selectFrom('daily_tasks as task')
    .leftJoin('task_events as event', (join) =>
      join
        .onRef('event.task_id', '=', 'task.id')
        .on('event.event_type', 'in', ['completed', 'skipped']),
    )
    .select([
      'task.id as id',
      'task.local_date as local_date',
      'task.title as title',
      'task.status as status',
      'task.estimated_minutes as estimated_minutes',
      'task.category as category',
      'event.note as note',
    ])
    .where('task.user_id', '=', userId)

  if (options.cursor) {
    query = query.where('task.local_date', '<', options.cursor)
  }

  const rows = await query
    .orderBy('task.local_date', 'desc')
    .orderBy('task.id', 'desc')
    .limit(limit + 1)
    .execute()

  const page = rows.slice(0, limit)
  const nextCursor = rows.length > limit ? rows[limit].local_date : null

  return {
    items: page.map((row) => ({
      id: row.id,
      localDate: row.local_date,
      title: row.title,
      status: row.status,
      estimatedMinutes: row.estimated_minutes,
      category: row.category,
      note: row.note,
    })),
    nextCursor,
  }
}

export async function preGenerateTasksForEligibleUsers() {
  const profiles = await db.selectFrom('user_profiles').selectAll().execute()

  let generated = 0

  for (const profile of profiles) {
    const localDate = getLocalDateString(profile.timezone)
    const existing = await fetchExistingTask(profile.user_id, localDate)

    if (existing) {
      continue
    }

    await ensureTodayTaskForUser(profile.user_id)
    generated += 1
  }

  return { generated }
}
