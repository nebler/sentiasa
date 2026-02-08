import { betterAuth } from 'better-auth'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { rawSqlite } from './db'

export const auth = betterAuth({
  database: rawSqlite,
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
      scope: ['openid', 'email', 'profile'],
    },
  },
  plugins: [tanstackStartCookies()],
})

export class AuthError extends Error {
  constructor(message = 'Unauthorized') {
    super(message)
    this.name = 'AuthError'
  }
}

export async function requireSession(headers: Headers) {
  const session = await auth.api.getSession({ headers })
  if (!session?.session || !session?.user) {
    throw new AuthError('Sign in required')
  }

  return session
}
