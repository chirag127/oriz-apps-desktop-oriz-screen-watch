export type Stock = {
  ticker: string
  name: string | null
  current_price: number | null
  pe: number | null
  pb: number | null
  dividend_yield: number | null
  roce: number | null
  roe: number | null
  value_score: number | null
  alt_value_score: number | null
  rank: number | null
  alt_rank: number | null
}
export type RankMode = 'primary' | 'alt'
export type SortKey = keyof Stock

export const fmt = (v: unknown, nd = 2): string =>
  typeof v === 'number' ? v.toLocaleString('en-IN', { maximumFractionDigits: nd }) : '—'

export const esc = (s: unknown): string =>
  s == null ? '' : String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function median(values: (number | null | undefined)[]): number | null {
  const a = values.filter((x): x is number => typeof x === 'number').sort((x, y) => x - y)
  if (!a.length) return null
  const m = Math.floor(a.length / 2)
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2
}

export const activeRank = (s: Stock, mode: RankMode) => (mode === 'alt' ? s.alt_rank : s.rank)
export const activeScore = (s: Stock, mode: RankMode) => (mode === 'alt' ? s.alt_value_score : s.value_score)

export function filterStocks(stocks: Stock[], query: string): Stock[] {
  const q = query.trim().toLowerCase()
  return stocks.filter((s) => !q || s.ticker.toLowerCase().includes(q) || (s.name ?? '').toLowerCase().includes(q))
}

export function sortStocks(stocks: Stock[], key: SortKey, asc: boolean, mode: RankMode): Stock[] {
  const pick = (s: Stock) => (key === 'rank' ? activeRank(s, mode) : key === 'value_score' ? activeScore(s, mode) : s[key])
  return [...stocks].sort((a, b) => {
    const va = pick(a)
    const vb = pick(b)
    if (va == null && vb == null) return 0
    if (va == null) return 1
    if (vb == null) return -1
    if (typeof va === 'string' && typeof vb === 'string') return asc ? va.localeCompare(vb) : vb.localeCompare(va)
    return asc ? Number(va) - Number(vb) : Number(vb) - Number(va)
  })
}

export function tileStats(stocks: Stock[]) {
  const first = [...stocks].sort((a, b) => (a.rank ?? 1e9) - (b.rank ?? 1e9))[0]
  const pe = median(stocks.map((s) => s.pe))
  const dy = median(stocks.map((s) => s.dividend_yield))
  return {
    count: stocks.length ? String(stocks.length) : '—',
    cheapest: first ? first.ticker : '—',
    pe: pe != null ? fmt(pe, 1) : '—',
    dy: dy != null ? `${fmt(dy, 2)}%` : '—',
  }
}

const cell = (v: number | null, nd: number) =>
  `<td class="num px-3 py-2 text-right${v == null ? ' text-muted-foreground' : ''}">${fmt(v, nd)}</td>`

export function rowsHtml(stocks: Stock[], mode: RankMode): string {
  return stocks
    .map((s) => {
      const rank = activeRank(s, mode)
      const top = rank != null && rank <= 10 ? ' font-semibold text-foreground' : ' text-muted-foreground'
      const url = `https://www.screener.in/company/${encodeURIComponent(s.ticker)}/`
      return `<tr class="border-t hover:bg-muted">
<td class="num px-3 py-2 text-right${top}">${rank ?? '—'}</td>
<td class="px-3 py-2 font-semibold"><a class="underline" href="${esc(url)}" target="_blank" rel="noopener">${esc(s.ticker)}</a></td>
<td class="hidden max-w-64 truncate px-3 py-2 text-muted-foreground md:table-cell" title="${esc(s.name)}">${esc(s.name) || '—'}</td>
${cell(s.current_price, 0)}${cell(s.pe, 2)}${cell(s.pb, 2)}${cell(s.dividend_yield, 2)}${cell(s.roce, 1)}${cell(s.roe, 1)}
<td class="num px-3 py-2 text-right font-semibold">${fmt(activeScore(s, mode), 3)}</td>
</tr>`
    })
    .join('')
}
