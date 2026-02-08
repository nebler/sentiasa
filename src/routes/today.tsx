import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { getSessionState } from '@/lib/auth/actions'
import { AppShell } from '@/components/AppShell'
import {
  completeTask,
  getTodayTask,
  saveUserProfile,
  skipTask,
} from '@/lib/tasks/actions'

type OnboardingFormState = {
  timezone: string
  focusAreas: string
  energyPattern: string
  scheduleWindow: string
  motivationStyle: string
  constraints: string
}

export const Route = createFileRoute('/today')({
  loader: async () => {
    const session = await getSessionState()

    if (!session.authenticated) {
      return {
        session,
        today: null,
      }
    }

    if (!session.hasProfile) {
      return {
        session,
        today: null,
      }
    }

    const today = await getTodayTask()

    return {
      session,
      today,
    }
  },
  component: TodayPage,
})

function TodayPage() {
  const { session, today } = Route.useLoaderData()
  const router = useRouter()
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [isCompleting, setIsCompleting] = useState(false)
  const [isSkipping, setIsSkipping] = useState(false)
  const [note, setNote] = useState('')

  const defaultTimezone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Los_Angeles',
    [],
  )

  const [profileForm, setProfileForm] = useState<OnboardingFormState>({
    timezone: defaultTimezone,
    focusAreas: 'focus, organization, movement',
    energyPattern: 'More energy in late morning',
    scheduleWindow: 'Weekday evenings and quick midday breaks',
    motivationStyle: 'Small wins and visible progress',
    constraints: 'Short apartment space and occasional busy evenings',
  })

  if (!session.authenticated) {
    return (
      <main className="app-shell">
        <section className="journal-card page-intro">
          <h1 className="text-3xl text-[var(--cedar-700)]">Sign in first</h1>
          <p className="mt-2 text-[#694a36]">
            You need a Google session to load your daily task.
          </p>
          <Link to="/" className="cta-button mt-4">
            Go to login
          </Link>
        </section>
      </main>
    )
  }

  const onSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSavingProfile(true)

    try {
      await saveUserProfile({
        data: {
          timezone: profileForm.timezone,
          focusAreas: profileForm.focusAreas
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
          energyPattern: profileForm.energyPattern,
          scheduleWindow: profileForm.scheduleWindow,
          motivationStyle: profileForm.motivationStyle,
          constraints: profileForm.constraints,
        },
      })

      await router.invalidate()
    } finally {
      setIsSavingProfile(false)
    }
  }

  const onCompleteTask = async () => {
    if (!today?.task) {
      return
    }

    setIsCompleting(true)
    try {
      await completeTask({
        data: {
          taskId: today.task.id,
          reflection: note || undefined,
        },
      })

      await router.invalidate()
      setNote('')
    } finally {
      setIsCompleting(false)
    }
  }

  const onSkipTask = async () => {
    if (!today?.task) {
      return
    }

    setIsSkipping(true)
    try {
      await skipTask({
        data: {
          taskId: today.task.id,
          reason: note || undefined,
        },
      })
      await router.invalidate()
      setNote('')
    } finally {
      setIsSkipping(false)
    }
  }

  if (!today) {
    return (
      <AppShell>
        <section className="journal-card page-intro">
          <p className="label">Onboarding</p>
          <h1 className="mt-2 text-3xl text-[var(--cedar-700)]">
            Tune your cozy daily task flow
          </h1>
          <p className="mt-3 text-sm text-[#674a36]">
            Share quick context so your tasks feel relevant and doable in your
            real life.
          </p>

          <form onSubmit={onSaveProfile} className="mt-4 space-y-3">
            <label className="block">
              <span className="label">Timezone</span>
              <input
                className="input mt-1"
                value={profileForm.timezone}
                onChange={(event) =>
                  setProfileForm((prev) => ({ ...prev, timezone: event.target.value }))
                }
                required
              />
            </label>

            <label className="block">
              <span className="label">Focus areas (comma separated)</span>
              <input
                className="input mt-1"
                value={profileForm.focusAreas}
                onChange={(event) =>
                  setProfileForm((prev) => ({ ...prev, focusAreas: event.target.value }))
                }
                required
              />
            </label>

            <label className="block">
              <span className="label">Energy pattern</span>
              <input
                className="input mt-1"
                value={profileForm.energyPattern}
                onChange={(event) =>
                  setProfileForm((prev) => ({ ...prev, energyPattern: event.target.value }))
                }
                required
              />
            </label>

            <label className="block">
              <span className="label">Schedule window</span>
              <input
                className="input mt-1"
                value={profileForm.scheduleWindow}
                onChange={(event) =>
                  setProfileForm((prev) => ({ ...prev, scheduleWindow: event.target.value }))
                }
                required
              />
            </label>

            <label className="block">
              <span className="label">Motivation style</span>
              <input
                className="input mt-1"
                value={profileForm.motivationStyle}
                onChange={(event) =>
                  setProfileForm((prev) => ({ ...prev, motivationStyle: event.target.value }))
                }
                required
              />
            </label>

            <label className="block">
              <span className="label">Constraints</span>
              <textarea
                className="textarea mt-1"
                value={profileForm.constraints}
                onChange={(event) =>
                  setProfileForm((prev) => ({ ...prev, constraints: event.target.value }))
                }
                required
              />
            </label>

            <button className="cta-button w-full" type="submit" disabled={isSavingProfile}>
              {isSavingProfile ? 'Saving profile...' : 'Save and generate today\'s task'}
            </button>
          </form>
        </section>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <section className="journal-card page-intro">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="label">Today</p>
            <h1 className="mt-1 text-2xl text-[var(--cedar-700)]">{today.task.title}</h1>
          </div>
          <div className="rounded-2xl bg-[#f3e3c8] px-3 py-2 text-right">
            <p className="text-xs font-bold uppercase tracking-wide text-[#705339]">
              Streak
            </p>
            <p className="text-lg font-bold text-[#4f3425]">{today.streak.current}</p>
          </div>
        </div>

        <p className="mt-3 text-sm text-[#5f4331]">{today.task.description}</p>

        <div className="mt-3 rounded-xl bg-[#fff8ea] p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-[#78563f]">
            {today.task.category} • {today.task.estimatedMinutes} min
          </p>
          <ul className="mt-2 space-y-2 text-sm text-[#553b2d]">
            {today.task.steps.map((step, index) => (
              <li key={step} className="flex gap-2">
                <span className="font-bold text-[#8a5a3d]">{index + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-3 text-xs text-[#6c4c37]">Why this fits: {today.task.reasoning}</p>

        <label className="mt-4 block">
          <span className="label">Reflection or skip reason (optional)</span>
          <textarea
            className="textarea mt-1"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="A short note about how this went..."
          />
        </label>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            className="cta-button secondary flex-1"
            onClick={onCompleteTask}
            disabled={isCompleting || today.task.status === 'completed'}
          >
            {today.task.status === 'completed'
              ? 'Completed'
              : isCompleting
                ? 'Saving...'
                : 'Mark complete'}
          </button>

          <button
            type="button"
            className="cta-button ghost flex-1"
            onClick={onSkipTask}
            disabled={isSkipping || today.task.status === 'skipped'}
          >
            {today.task.status === 'skipped'
              ? 'Skipped'
              : isSkipping
                ? 'Saving...'
                : 'Skip today'}
          </button>
        </div>
      </section>
    </AppShell>
  )
}
