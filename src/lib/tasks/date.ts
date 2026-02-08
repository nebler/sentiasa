const localDateFormatterCache = new Map<string, Intl.DateTimeFormat>()

function getFormatter(timezone: string) {
  if (!localDateFormatterCache.has(timezone)) {
    localDateFormatterCache.set(
      timezone,
      new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }),
    )
  }

  return localDateFormatterCache.get(timezone)!
}

export function getLocalDateString(timezone: string, now = new Date()): string {
  const parts = getFormatter(timezone).formatToParts(now)
  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value

  if (!year || !month || !day) {
    throw new Error(`Failed to resolve local date for timezone: ${timezone}`)
  }

  return `${year}-${month}-${day}`
}

export function shiftDateString(localDate: string, offsetDays: number): string {
  const [year, month, day] = localDate.split('-').map(Number)
  const value = new Date(Date.UTC(year, month - 1, day))
  value.setUTCDate(value.getUTCDate() + offsetDays)
  return value.toISOString().slice(0, 10)
}

export function dayKeyFromIso(localDate: string): number {
  return Number(localDate.replace(/-/g, ''))
}
