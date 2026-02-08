import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { getSessionState } from '@/lib/auth/actions'
import { AppShell } from '@/components/AppShell'
import { getTaskHistory } from '@/lib/tasks/actions'

export const Route = createFileRoute('/history')({
  loader: async () => {
    const session = await getSessionState()
    if (!session.authenticated || !session.hasProfile) {
      return {
        session,
        page: null,
      }
    }

    const page = await getTaskHistory({ data: { limit: 15 } })

    return {
      session,
      page,
    }
  },
  component: HistoryPage,
})

function statusLabel(status: string) {
  if (status === 'completed') {
    return 'Done'
  }

  if (status === 'skipped') {
    return 'Skipped'
  }

  return 'Pending'
}

function statusChip(status: string) {
  if (status === 'completed') {
    return 'bg-[#dcebd5] text-[#35522b]'
  }

  if (status === 'skipped') {
    return 'bg-[#f3dfd2] text-[#70412a]'
  }

  return 'bg-[#ede3cf] text-[#684b37]'
}

function HistoryPage() {
  const { session, page } = Route.useLoaderData()
  const router = useRouter()
  const [cursor, setCursor] = useState<string | null>(page?.nextCursor ?? null)
  const [entries, setEntries] = useState(page?.items ?? [])
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  if (!session.authenticated) {
    return (
      <main className="app-shell">
        <section className="journal-card">
          <h1 className="text-2xl text-[var(--cedar-700)]">Sign in to view history</h1>
        </section>
      </main>
    )
  }

  if (!session.hasProfile) {
    return (
      <AppShell>
        <section className="journal-card page-intro">
          <h1 className="text-2xl text-[var(--cedar-700)]">No history yet</h1>
          <p className="mt-2 text-sm text-[#614633]">
            Complete onboarding first and generate your first daily task.
          </p>
          <button
            type="button"
            className="cta-button mt-4"
            onClick={() => router.navigate({ to: '/today' })}
          >
            Go to today
          </button>
        </section>
      </AppShell>
    )
  }

  const loadMore = async () => {
    if (!cursor) {
      return
    }

    setIsLoadingMore(true)
    try {
      const next = await getTaskHistory({
        data: {
          cursor,
          limit: 15,
        },
      })

      setEntries((prev) => [...prev, ...next.items])
      setCursor(next.nextCursor)
    } finally {
      setIsLoadingMore(false)
    }
  }

  return (
    <AppShell>
      <section className="journal-card page-intro">
        <p className="label">Timeline</p>
        <h1 className="mt-1 text-3xl text-[var(--cedar-700)]">Your journal history</h1>
        <p className="mt-2 text-sm text-[#654735]">
          Track consistency and review what you completed or skipped.
        </p>
      </section>

      <section className="mt-3 space-y-3">
        {entries.length === 0 ? (
          <article className="journal-card fade-in">
            <p className="text-sm text-[#6a4b37]">
              No entries yet. Your first generated task will appear here.
            </p>
          </article>
        ) : (
          entries.map((entry, index) => (
            <article
              key={`${entry.id}-${entry.localDate}`}
              className="journal-card fade-in"
              style={{ animationDelay: `${index * 45}ms` }}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg text-[var(--cedar-700)]">{entry.title}</h2>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-bold ${statusChip(entry.status)}`}
                >
                  {statusLabel(entry.status)}
                </span>
              </div>

              <p className="mt-1 text-xs uppercase tracking-wide text-[#72533d]">
                {entry.localDate} • {entry.estimatedMinutes} min • {entry.category}
              </p>

              {entry.note ? (
                <p className="mt-2 text-sm text-[#604536]">Note: {entry.note}</p>
              ) : null}
            </article>
          ))
        )}
      </section>

      {cursor ? (
        <button
          type="button"
          className="cta-button ghost mt-4 w-full"
          disabled={isLoadingMore}
          onClick={loadMore}
        >
          {isLoadingMore ? 'Loading...' : 'Load more'}
        </button>
      ) : null}
    </AppShell>
  )
}
