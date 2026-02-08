import path from 'node:path'

function must(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }

  return value
}

export function env() {
  return {
    betterAuthSecret: must('BETTER_AUTH_SECRET'),
    betterAuthUrl: must('BETTER_AUTH_URL'),
    googleClientId: must('GOOGLE_CLIENT_ID'),
    googleClientSecret: must('GOOGLE_CLIENT_SECRET'),
    openaiApiKey: must('OPENAI_API_KEY'),
    cronSecret: must('CRON_SECRET'),
    databaseUrl: process.env.DATABASE_URL ?? path.resolve(process.cwd(), 'daily-goals.db'),
  }
}

export function dbPathOrThrow() {
  return process.env.DATABASE_URL ?? path.resolve(process.cwd(), 'daily-goals.db')
}
