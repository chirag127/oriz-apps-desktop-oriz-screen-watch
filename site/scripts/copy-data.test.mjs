import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

const source = new URL('./copy-data.mjs', import.meta.url)

for (const fromSite of [true, false]) {
  test(`publishes only stocks and removes stale private exports (site cwd: ${fromSite})`, () => {
    const root = mkdtempSync(join(tmpdir(), 'screen-watch-export-'))
    try {
      const site = join(root, 'site')
      const scripts = join(site, 'scripts')
      const data = join(root, 'data')
      const dest = join(site, 'dist', 'data')
      mkdirSync(scripts, { recursive: true })
      mkdirSync(data)
      mkdirSync(dest, { recursive: true })
      const stocks = JSON.stringify({ ts: '2026-01-01T00:00:00Z', count: 0, stocks: [] })
      writeFileSync(join(data, 'stocks.json'), stocks)
      writeFileSync(join(data, 'notify-state.json'), '{"topIds":["PRIVATE"]}')
      writeFileSync(join(data, 'watchlist.json'), '{"tickers":["PRIVATE"]}')
      writeFileSync(join(data, '.env.local'), 'SYNTHETIC_SECRET=not-for-export')
      writeFileSync(join(dest, 'old-private.json'), 'synthetic stale export')
      copyFileSync(source, join(scripts, 'copy-data.mjs'))
      const run = spawnSync(process.execPath, [join(scripts, 'copy-data.mjs')], {
        cwd: fromSite ? site : root,
        encoding: 'utf8',
      })
      assert.equal(run.status, 0, run.stderr)
      assert.deepEqual(readdirSync(dest), ['stocks.json'])
      assert.equal(readFileSync(join(dest, 'stocks.json'), 'utf8'), stocks)
      assert.equal(existsSync(join(data, '.env.local')), true)
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
}
