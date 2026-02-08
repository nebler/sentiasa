import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { getSessionState } from '@/lib/auth/actions'
import { authClient } from '@/lib/auth-client'

export const Route = createFileRoute('/')({
  loader: () => getSessionState(),
  component: LandingPage,
})

function LandingPage() {
  const session = Route.useLoaderData()
  const [isSigningIn, setIsSigningIn] = useState(false)

  const startGoogleLogin = async () => {
    setIsSigningIn(true)
    try {
      await authClient.signIn.social({
        provider: 'google',
        callbackURL: '/today',
      })
    } finally {
      setIsSigningIn(false)
    }
  }

  return (
    <main className="app-shell">
      <section className="journal-card page-intro">
        <p className="label">Cozy Daily Goals</p>
        <h1 className="mt-2 text-4xl leading-tight text-[var(--cedar-700)]">
          A tiny warm ritual for your day.
        </h1>
        <p className="mt-3 text-[0.98rem] text-[#5e4333]">
          Get one AI-guided task each day that fits your energy, schedule, and
          focus. Every task is intentionally scoped for a calm 15-20 minute win.
        </p>

        <div className="mt-5 flex flex-col gap-2">
          {session.authenticated ? (
            <Link to="/today" className="cta-button">
              Open today&apos;s journal
            </Link>
          ) : (
            <button
              type="button"
              className="cta-button"
              onClick={startGoogleLogin}
              disabled={isSigningIn}
            >
              {isSigningIn ? 'Connecting...' : 'Continue with Google'}
            </button>
          )}
          <p className="text-xs text-[#725542]">
            Google-only sign in for v1. Your profile helps tailor each daily task.
          </p>
        </div>
      </section>

      <section className="journal-card mt-4 fade-in" style={{ animationDelay: '80ms' }}>
        <h2 className="text-xl text-[var(--cedar-700)]">How it works</h2>
        <ol className="mt-3 space-y-2 text-sm text-[#624532]">
          <li>1. Sign in with Google.</li>
          <li>2. Answer five quick personalization prompts.</li>
          <li>3. Receive one cozy, realistic task for today.</li>
          <li>4. Mark complete or skip and build your streak over time.</li>
        </ol>
      </section>
    </main>
  )
}
