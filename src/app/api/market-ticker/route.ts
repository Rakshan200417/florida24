import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export interface MarketQuote {
  symbol: string;
  name: string;
  price: string;
  changePercent: string;
  isPositive: boolean;
}

const DEFAULT_QUOTES: MarketQuote[] = [
  { symbol: '^N225', name: 'Nikkei', price: '39,452.19', changePercent: '+1.08%', isPositive: true },
  { symbol: '^HSI', name: 'Hang Seng', price: '20,094.83', changePercent: '+0.23%', isPositive: true },
  { symbol: '000001.SS', name: 'Shanghai', price: '3,381.47', changePercent: '+0.91%', isPositive: true },
  { symbol: '^GSPC', name: 'S&P 500', price: '6,043.98', changePercent: '+0.28%', isPositive: true },
  { symbol: '^IXIC', name: 'NASDAQ', price: '19,549.85', changePercent: '+0.27%', isPositive: true },
  { symbol: '^BSESN', name: 'BSE Sensex', price: '78,246.03', changePercent: '-0.48%', isPositive: false },
  { symbol: '^DJI', name: 'Dow Jones', price: '43,828.06', changePercent: '+0.15%', isPositive: true },
  { symbol: '^FTSE', name: 'FTSE 100', price: '8,300.33', changePercent: '-0.14%', isPositive: false },
];

const SYMBOLS: { symbol: string; name: string }[] = [
  { symbol: '^N225', name: 'Nikkei' },
  { symbol: '^HSI', name: 'Hang Seng' },
  { symbol: '000001.SS', name: 'Shanghai' },
  { symbol: '^GSPC', name: 'S&P 500' },
  { symbol: '^IXIC', name: 'NASDAQ' },
  { symbol: '^BSESN', name: 'BSE Sensex' },
  { symbol: '^DJI', name: 'Dow Jones' },
  { symbol: '^FTSE', name: 'FTSE 100' },
];

let cachedQuotes: MarketQuote[] | null = null;
let cachedAt = 0;
const CACHE_TTL_MS = 60_000;

async function fetchSingleYahooQuote(symbol: string, name: string): Promise<MarketQuote | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`,
      {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: controller.signal,
        cache: 'no-store',
      }
    );
    clearTimeout(timeout);
    if (!res.ok) return null;
    const data = await res.json();
    const meta = data?.chart?.result?.[0]?.meta;
    if (!meta || typeof meta.regularMarketPrice !== 'number') return null;

    const priceNum: number = meta.regularMarketPrice;
    const prevClose: number =
      typeof meta.chartPreviousClose === 'number'
        ? meta.chartPreviousClose
        : typeof meta.previousClose === 'number'
          ? meta.previousClose
          : priceNum;

    const pct = prevClose > 0 ? ((priceNum - prevClose) / prevClose) * 100 : 0;
    const isPositive = pct >= 0;

    return {
      symbol,
      name,
      price: priceNum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      changePercent: `${isPositive ? '+' : ''}${pct.toFixed(2)}%`,
      isPositive,
    };
  } catch {
    return null;
  }
}

export async function GET() {
  const now = Date.now();
  if (cachedQuotes && now - cachedAt < CACHE_TTL_MS) {
    return NextResponse.json({ quotes: cachedQuotes, live: true });
  }

  try {
    const results = await Promise.all(SYMBOLS.map((s) => fetchSingleYahooQuote(s.symbol, s.name)));
    const valid = results.filter((q): q is MarketQuote => q !== null);
    if (valid.length >= 4) {
      cachedQuotes = valid;
      cachedAt = now;
      return NextResponse.json({ quotes: valid, live: true });
    }
  } catch {
    // fall through to defaults
  }

  return NextResponse.json({ quotes: cachedQuotes || DEFAULT_QUOTES, live: false });
}
