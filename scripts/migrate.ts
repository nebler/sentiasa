import fs from 'node:fs/promises'
import path from 'node:path'
import Database from 'better-sqlite3'

const dbPath = process.env.DATABASE_URL ?? path.resolve(process.cwd(), 'daily-goals.db')
const migrationsDir = path.resolve(process.cwd(), 'migrations')

async function run() {
  const db = new Database(dbPath)

  db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      filename TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `)

  const appliedRows = db
    .prepare('SELECT filename FROM _migrations ORDER BY filename ASC')
    .all() as Array<{ filename: string }>
  const applied = new Set<string>(appliedRows.map((row) => row.filename))

  const files = (await fs.readdir(migrationsDir))
    .filter((file) => file.endsWith('.sql'))
    .sort((a, b) => a.localeCompare(b))

  for (const file of files) {
    if (applied.has(file)) {
      continue
    }

    const sql = await fs.readFile(path.join(migrationsDir, file), 'utf8')

    const tx = db.transaction(() => {
      db.exec(sql)
      db.prepare('INSERT INTO _migrations (filename, applied_at) VALUES (?, ?)').run(
        file,
        new Date().toISOString(),
      )
    })

    tx()
    console.log(`applied migration: ${file}`)
  }

  db.close()
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
