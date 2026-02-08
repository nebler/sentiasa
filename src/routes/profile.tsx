import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { getSessionState } from '@/lib/auth/actions'
import { authClient } from '@/lib/auth-client'
import { AppShell } from '@/components/AppShell'
import { getUserProfile, saveUserProfile } from '@/lib/tasks/actions'

export const Route = createFileRoute('/profile')({
  loader: async () => {
    const session = await getSessionState()

    if (!session.authenticated) {
      return {
        session,
        profile: null,
      }
    }

    const profile = await getUserProfile()

    return {
      session,
      profile,
    }
  },
  component: ProfilePage,
})

function ProfilePage() {
  const { session, profile } = Route.useLoaderData()
  const router = useRouter()

  const [form, setForm] = useState({
    timezone: profile?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
    focusAreas: profile?.focusAreas.join(', ') ?? '',
    energyPattern: profile?.energyPattern ?? '',
    scheduleWindow: profile?.scheduleWindow ?? '',
    motivationStyle: profile?.motivationStyle ?? '',
    constraints: profile?.constraints ?? '',
  })

  const [isSaving, setIsSaving] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  if (!session.authenticated) {
    return (
      <main className="app-shell">
        <section className="journal-card page-intro">
          <h1 className="text-2xl text-[var(--cedar-700)]">You&apos;re signed out</h1>
          <p className="mt-2 text-sm text-[#6a4a35]">
            Sign in to set your personalization profile.
          </p>
          <Link to="/" className="cta-button mt-4">
            Back to login
          </Link>
        </section>
      </main>
    )
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)

    try {
      await saveUserProfile({
        data: {
          timezone: form.timezone,
          focusAreas: form.focusAreas
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
          energyPattern: form.energyPattern,
          scheduleWindow: form.scheduleWindow,
          motivationStyle: form.motivationStyle,
          constraints: form.constraints,
        },
      })

      await router.invalidate()
    } finally {
      setIsSaving(false)
    }
  }

  const onSignOut = async () => {
    setIsSigningOut(true)
    try {
      await authClient.signOut()
      await router.navigate({ to: '/' })
      await router.invalidate()
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <AppShell>
      <section className="journal-card page-intro">
        <p className="label">Profile</p>
        <h1 className="mt-1 text-3xl text-[var(--cedar-700)]">Personalization prompts</h1>
        <p className="mt-2 text-sm text-[#634533]">
          Edit the profile that shapes your daily AI-generated tasks.
        </p>

        <form className="mt-4 space-y-3" onSubmit={onSubmit}>
          <label className="block">
            <span className="label">Timezone</span>
            <input
              className="input mt-1"
              value={form.timezone}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, timezone: event.target.value }))
              }
              required
            />
          </label>

          <label className="block">
            <span className="label">Focus areas</span>
            <input
              className="input mt-1"
              value={form.focusAreas}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, focusAreas: event.target.value }))
              }
              required
            />
          </label>

          <label className="block">
            <span className="label">Energy pattern</span>
            <input
              className="input mt-1"
              value={form.energyPattern}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, energyPattern: event.target.value }))
              }
              required
            />
          </label>

          <label className="block">
            <span className="label">Schedule window</span>
            <input
              className="input mt-1"
              value={form.scheduleWindow}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, scheduleWindow: event.target.value }))
              }
              required
            />
          </label>

          <label className="block">
            <span className="label">Motivation style</span>
            <input
              className="input mt-1"
              value={form.motivationStyle}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, motivationStyle: event.target.value }))
              }
              required
            />
          </label>

          <label className="block">
            <span className="label">Constraints</span>
            <textarea
              className="textarea mt-1"
              value={form.constraints}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, constraints: event.target.value }))
              }
              required
            />
          </label>

          <button className="cta-button w-full" type="submit" disabled={isSaving}>
            {isSaving ? 'Saving profile...' : 'Update profile'}
          </button>
        </form>

        <button
          type="button"
          className="cta-button ghost mt-3 w-full"
          onClick={onSignOut}
          disabled={isSigningOut}
        >
          {isSigningOut ? 'Signing out...' : 'Sign out'}
        </button>
      </section>
    </AppShell>
  )
}
