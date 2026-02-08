import path from 'node:path'
import Database from 'better-sqlite3'
import { Kysely, SqliteDialect, type ColumnType, type Generated, type Insertable, type Selectable, type Updateable } from 'kysely'

export type TaskStatus = 'pending' | 'completed' | 'skipped'
export type TaskEventType = 'generated' | 'completed' | 'skipped'

interface UserTable {
  id: string
  name: string | null
  email: string
  emailVerified: number
  image: string | null
  createdAt: string
  updatedAt: string
}

interface SessionTable {
  id: string
  expiresAt: string
  token: string
  createdAt: string
  updatedAt: string
  ipAddress: string | null
  userAgent: string | null
  userId: string
}

interface AccountTable {
  id: string
  accountId: string
  providerId: string
  userId: string
  accessToken: string | null
  refreshToken: string | null
  idToken: string | null
  accessTokenExpiresAt: string | null
  refreshTokenExpiresAt: string | null
  scope: string | null
  password: string | null
  createdAt: string
  updatedAt: string
}

interface VerificationTable {
  id: string
  identifier: string
  value: string
  expiresAt: string
  createdAt: string | null
  updatedAt: string | null
}

interface UserProfilesTable {
  user_id: string
  timezone: string
  focus_areas: string
  energy_pattern: string
  schedule_window: string
  motivation_style: string
  constraints: string
  created_at: ColumnType<string, string | undefined, never>
  updated_at: ColumnType<string, string | undefined, string>
}

interface DailyTasksTable {
  id: Generated<number>
  user_id: string
  local_date: string
  title: string
  description: string
  steps: string
  estimated_minutes: number
  category: string
  reasoning: string
  status: TaskStatus
  created_at: ColumnType<string, string | undefined, never>
  updated_at: ColumnType<string, string | undefined, string>
}

interface TaskEventsTable {
  id: Generated<number>
  task_id: number
  event_type: TaskEventType
  note: string | null
  created_at: ColumnType<string, string | undefined, never>
}

interface StreakSnapshotsTable {
  user_id: string
  current_streak: number
  longest_streak: number
  updated_at: ColumnType<string, string | undefined, string>
}

interface DatabaseSchema {
  user: UserTable
  session: SessionTable
  account: AccountTable
  verification: VerificationTable
  user_profiles: UserProfilesTable
  daily_tasks: DailyTasksTable
  task_events: TaskEventsTable
  streak_snapshots: StreakSnapshotsTable
}

const dbPath = process.env.DATABASE_URL ?? path.resolve(process.cwd(), 'daily-goals.db')
const sqlite = new Database(dbPath)
sqlite.pragma('journal_mode = WAL')

export const db = new Kysely<DatabaseSchema>({
  dialect: new SqliteDialect({ database: sqlite }),
})

export const rawSqlite = sqlite

export type UserProfile = Selectable<UserProfilesTable>
export type NewUserProfile = Insertable<UserProfilesTable>
export type UserProfilePatch = Updateable<UserProfilesTable>

export type DailyTask = Selectable<DailyTasksTable>
export type NewDailyTask = Insertable<DailyTasksTable>
export type DailyTaskPatch = Updateable<DailyTasksTable>

export type TaskEvent = Selectable<TaskEventsTable>
export type NewTaskEvent = Insertable<TaskEventsTable>

export type StreakSnapshot = Selectable<StreakSnapshotsTable>
