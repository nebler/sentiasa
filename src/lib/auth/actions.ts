import { createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export const getSessionState = createServerFn({ method: 'GET' }).handler(async () => {
  const headers = getRequestHeaders()
  const session = await auth.api.getSession({ headers })

  if (!session?.user || !session?.session) {
    return {
      authenticated: false as const,
      user: null,
      hasProfile: false,
    }
  }

  const profile = await db
    .selectFrom('user_profiles')
    .select('user_id')
    .where('user_id', '=', session.user.id)
    .executeTakeFirst()

  return {
    authenticated: true as const,
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      image: session.user.image,
    },
    hasProfile: Boolean(profile),
  }
})
