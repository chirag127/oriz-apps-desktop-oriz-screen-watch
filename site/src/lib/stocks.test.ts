import { describe, expect, it } from 'vitest'
import { filterStocks, fmt, median, rowsHtml, sortStocks, tileStats, type Stock } from './stocks.js'

const mk = (o: Partial<Stock>): Stock => ({
  ticker: 'X', name: 'X Ltd', current_price: 100, pe: 10, pb: 1, dividend_yield: 2, roce: 10, roe: 10,
  value_score: 1, alt_value_score: 1, rank: 1, alt_rank: 1, ...o,
})
const data = [
  mk({ ticker: 'AAA', name: 'Alpha <b>', pe: 5, value_score: 2, rank: 1, alt_value_score: 1, alt_rank: 2 }),
  mk({ ticker: 'BBB', name: 'Beta', pe: null, value_score: 1, rank: 2, alt_value_score: 3, alt_rank: 1 }),
  mk({ ticker: 'CCC', name: 'Gamma', pe: 15, value_score: 0.5, rank: 3, alt_value_score: 0.5, alt_rank: 3 }),
]

describe('stocks', () => {
  it('formats numbers and nulls', () => {
    expect(fmt(1234.5, 1)).toBe('1,234.5')
    expect(fmt(null)).toBe('—')
  })
  it('median ignores nulls', () => {
    expect(median([1, null, 3])).toBe(2)
    expect(median([null])).toBeNull()
  })
  it('filters by ticker or name', () => {
    expect(filterStocks(data, 'beta').map((s) => s.ticker)).toEqual(['BBB'])
    expect(filterStocks(data, '').length).toBe(3)
  })
  it('sorts by active score and puts nulls last', () => {
    expect(sortStocks(data, 'value_score', false, 'alt').map((s) => s.ticker)).toEqual(['BBB', 'AAA', 'CCC'])
    expect(sortStocks(data, 'pe', true, 'primary').map((s) => s.ticker)).toEqual(['AAA', 'CCC', 'BBB'])
  })
  it('computes tiles', () => {
    expect(tileStats(data)).toEqual({ count: '3', cheapest: 'AAA', pe: '10', dy: '2%' })
    expect(tileStats([]).count).toBe('—')
  })
  it('escapes html in rows', () => {
    const html = rowsHtml(data, 'primary')
    expect(html).toContain('Alpha &lt;b&gt;')
    expect(html).not.toContain('<b>')
  })
})
