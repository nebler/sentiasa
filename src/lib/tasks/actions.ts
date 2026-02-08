import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { requireSession } from '@/lib/auth'
import { db } from '@/lib/db'
import {
  completeTaskForUser,
  completeTaskInputSchema,
  ensureTodayTaskForUser,
  getTaskHistoryForUser,
  saveUserProfileForUser,
  skipTaskForUser,
  skipTaskInputSchema,
  userProfileInputSchema,
} from '@/lib/tasks/service'

export const saveUserProfile = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => userProfileInputSchema.parse(input))
  .handler(async ({ data }) => {
    const headers = getRequestHeaders()
    const session = await requireSession(headers)
    return saveUserProfileForUser(session.user.id, data)
  })

export const getTodayTask = createServerFn({ method: 'GET' }).handler(async () => {
  const headers = getRequestHeaders()
  const session = await requireSession(headers)
  return ensureTodayTaskForUser(session.user.id)
})

export const completeTask = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => completeTaskInputSchema.parse(input))
  .handler(async ({ data }) => {
    const headers = getRequestHeaders()
    const session = await requireSession(headers)
    return completeTaskForUser(session.user.id, data)
  })

export const skipTask = createServerFn({ method: 'POST' })
  .inputValidator((input: unknown) => skipTaskInputSchema.parse(input))
  .handler(async ({ data }) => {
    const headers = getRequestHeaders()
    const session = await requireSession(headers)
    return skipTaskForUser(session.user.id, data)
  })

export const getTaskHistory = createServerFn({ method: 'GET' })
  .inputValidator((input: unknown) => {
    const normalized = input as { cursor?: string; limit?: number }

    return {
      cursor: normalized.cursor,
      limit: Math.max(1, Math.min(31, normalized.limit ?? 14)),
    }
  })
  .handler(async ({ data }) => {
    const headers = getRequestHeaders()
    const session = await requireSession(headers)
    return getTaskHistoryForUser(session.user.id, data)
  })

export const getUserProfile = createServerFn({ method: 'GET' }).handler(async () => {
  const headers = getRequestHeaders()
  const session = await requireSession(headers)

  const profile = await db
    .selectFrom('user_profiles')
    .selectAll()
    .where('user_id', '=', session.user.id)
    .executeTakeFirst()

  if (!profile) {
    return null
  }

  let focusAreas: string[] = []
  try {
    focusAreas = JSON.parse(profile.focus_areas) as string[]
  } catch {
    focusAreas = []
  }

  return {
    timezone: profile.timezone,
    focusAreas,
    energyPattern: profile.energy_pattern,
    scheduleWindow: profile.schedule_window,
    motivationStyle: profile.motivation_style,
    constraints: profile.constraints,
  }
})
