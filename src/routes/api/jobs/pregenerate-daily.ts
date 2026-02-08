import { createFileRoute } from '@tanstack/react-router'
import { preGenerateTasksForEligibleUsers } from '@/lib/tasks/service'

export const Route = createFileRoute('/api/jobs/pregenerate-daily')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get('x-cron-secret')
        const expected = process.env.CRON_SECRET

        if (!token || !expected || token !== expected) {
          return Response.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const result = await preGenerateTasksForEligibleUsers()
        return Response.json(result)
      },
    },
  },
})
