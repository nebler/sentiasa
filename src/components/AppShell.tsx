import { Link, useRouterState } from '@tanstack/react-router'
import { useMemo } from 'react'
import type { ReactNode } from 'react'

export function AppShell(props: { children: ReactNode }) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })

  const navItems = useMemo(
    () => [
      { label: 'Today', href: '/today' },
      { label: 'History', href: '/history' },
      { label: 'Profile', href: '/profile' },
    ],
    [],
  )

  return (
    <main className="app-shell">
      {props.children}
      <nav className="bottom-nav" aria-label="Primary">
        {navItems.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            data-active={pathname.startsWith(item.href) ? 'true' : 'false'}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </main>
  )
}
