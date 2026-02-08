const baseUrl = process.env.APP_BASE_URL
const cronSecret = process.env.CRON_SECRET

if (!baseUrl) {
  console.error('Missing APP_BASE_URL')
  process.exit(1)
}

if (!cronSecret) {
  console.error('Missing CRON_SECRET')
  process.exit(1)
}

const url = `${baseUrl.replace(/\/+$/, '')}/api/jobs/pregenerate-daily`

const response = await fetch(url, {
  method: 'POST',
  headers: {
    'x-cron-secret': cronSecret,
  },
})

if (!response.ok) {
  const body = await response.text()
  console.error(`Pregeneration failed with ${response.status}: ${body}`)
  process.exit(1)
}

const payload = await response.text()
console.log(payload || 'ok')

