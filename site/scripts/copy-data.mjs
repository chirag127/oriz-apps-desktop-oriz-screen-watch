import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

// Only the public ranked snapshot belongs in the static site. Resolve paths
// from this script so the export is independent of the caller's directory.
const stocks = readFileSync(new URL('../../data/stocks.json', import.meta.url))
const output = new URL('../dist/data/', import.meta.url)
rmSync(output, { recursive: true, force: true })
mkdirSync(output, { recursive: true })
writeFileSync(new URL('stocks.json', output), stocks)
