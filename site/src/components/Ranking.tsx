import { Badge, Button, Card, Input, Label, Tabs, TabsList, TabsTrigger } from '@chirag127/oriz-shell';
import { useMemo, useState } from 'react';
import {
  activeRank,
  activeScore,
  filterStocks,
  fmt,
  type RankMode,
  type SortKey,
  type Stock,
  sortStocks,
} from '~/lib/stocks';

const cols: [SortKey, string, boolean][] = [
  ['rank', '#', true],
  ['ticker', 'Ticker', false],
  ['name', 'Company', false],
  ['current_price', 'Price ₹', true],
  ['pe', 'P/E', true],
  ['pb', 'P/B', true],
  ['dividend_yield', 'Div %', true],
  ['roce', 'ROCE %', true],
  ['roe', 'ROE %', true],
  ['value_score', 'Value', true],
];

const Num = ({ v, nd }: { v: number | null; nd: number }) => (
  <td className={`num px-3 py-2 text-right${v == null ? ' text-muted-foreground' : ''}`}>{fmt(v, nd)}</td>
);

export default function Ranking({ stocks }: { stocks: Stock[] }) {
  const [mode, setMode] = useState<RankMode>('primary');
  const [key, setKey] = useState<SortKey>('value_score');
  const [asc, setAsc] = useState(false);
  const [query, setQuery] = useState('');
  const list = useMemo(() => sortStocks(filterStocks(stocks, query), key, asc, mode), [stocks, query, key, asc, mode]);

  const sortBy = (k: SortKey) => {
    if (key === k) setAsc(!asc);
    else {
      setKey(k);
      setAsc(k === 'rank' || k === 'ticker' || k === 'name');
    }
  };

  return (
    <>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Label htmlFor="q" className="sr-only">
          Filter ticker or name
        </Label>
        <Input
          id="q"
          type="search"
          placeholder="Filter ticker or name"
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="h-11 flex-1 sm:max-w-sm"
        />
        <Tabs value={mode} onValueChange={v => setMode(v as RankMode)}>
          <TabsList aria-label="Ranking method" className="h-11">
            <TabsTrigger value="primary" className="px-4">
              Value 50 (4-factor)
            </TabsTrigger>
            <TabsTrigger value="alt" className="px-4">
              Enhanced (3-factor)
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Card className="mt-4 gap-0 overflow-x-auto py-0">
        <table className="w-full text-sm" id="grid">
          <thead>
            <tr className="text-left text-muted-foreground">
              {cols.map(([k, l, n]) => (
                <th
                  key={k}
                  scope="col"
                  aria-sort={key === k ? (asc ? 'ascending' : 'descending') : 'none'}
                  className={`px-1 py-1 font-medium${n ? ' text-right' : ''}${k === 'name' ? ' hidden md:table-cell' : ''}`}
                >
                  <Button type="button" variant="ghost" size="sm" onClick={() => sortBy(k)}>
                    {l}
                    <span aria-hidden="true">{key === k ? (asc ? '▴' : '▾') : ''}</span>
                  </Button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map(s => {
              const rank = activeRank(s, mode);
              return (
                <tr key={s.ticker} className="border-t hover:bg-muted">
                  <td className="num px-3 py-2 text-right">
                    {rank != null && rank <= 10 ? (
                      <Badge variant="secondary">{rank}</Badge>
                    ) : (
                      <span className="text-muted-foreground">{rank ?? '—'}</span>
                    )}
                  </td>
                  <td className="px-3 py-2 font-semibold">
                    <a
                      className="underline"
                      href={`https://www.screener.in/company/${encodeURIComponent(s.ticker)}/`}
                      target="_blank"
                      rel="noopener"
                    >
                      {s.ticker}
                    </a>
                  </td>
                  <td
                    className="hidden max-w-64 truncate px-3 py-2 text-muted-foreground md:table-cell"
                    title={s.name ?? ''}
                  >
                    {s.name || '—'}
                  </td>
                  <Num v={s.current_price} nd={0} />
                  <Num v={s.pe} nd={2} />
                  <Num v={s.pb} nd={2} />
                  <Num v={s.dividend_yield} nd={2} />
                  <Num v={s.roce} nd={1} />
                  <Num v={s.roe} nd={1} />
                  <td className="num px-3 py-2 text-right font-semibold">{fmt(activeScore(s, mode), 3)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {list.length === 0 && <p className="p-6 text-center text-muted-foreground">No stocks match.</p>}
      </Card>
    </>
  );
}
