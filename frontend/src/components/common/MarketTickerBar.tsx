"use client";

import React, { useEffect, useState } from "react";

interface MarketQuote {
  symbol: string;
  name: string;
  price: string;
  changePercent: string;
  isPositive: boolean;
}

const INITIAL_QUOTES: MarketQuote[] = [
  { symbol: "^N225", name: "Nikkei", price: "39,452.19", changePercent: "+1.08%", isPositive: true },
  { symbol: "^HSI", name: "Hang Seng", price: "20,094.83", changePercent: "+0.23%", isPositive: true },
  { symbol: "000001.SS", name: "Shanghai", price: "3,381.47", changePercent: "+0.91%", isPositive: true },
  { symbol: "^GSPC", name: "S&P 500", price: "6,043.98", changePercent: "+0.28%", isPositive: true },
  { symbol: "^IXIC", name: "NASDAQ", price: "19,549.85", changePercent: "+0.27%", isPositive: true },
  { symbol: "^BSESN", name: "BSE Sensex", price: "78,246.03", changePercent: "-0.48%", isPositive: false },
  { symbol: "^DJI", name: "Dow Jones", price: "43,828.06", changePercent: "+0.15%", isPositive: true },
  { symbol: "^FTSE", name: "FTSE 100", price: "8,300.33", changePercent: "-0.14%", isPositive: false },
];

export default function MarketTickerBar() {
  const [quotes, setQuotes] = useState<MarketQuote[]>(INITIAL_QUOTES);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchQuotes = async () => {
      try {
        const res = await fetch("/api/market-ticker", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.quotes) && data.quotes.length > 0) {
          setQuotes(data.quotes);
        }
      } catch {
        // Keep initial quotes silently
      }
    };
    fetchQuotes();
    const interval = setInterval(fetchQuotes, 60_000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Duplicate list for seamless continuous right-to-left loop
  const scrollingItems = [...quotes, ...quotes];

  return (
    <div
      className="w-full bg-white border-b border-gray-200 text-[11px] font-sans select-none overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="w-full h-[28px] flex items-center overflow-hidden">
        <div className="w-full overflow-hidden relative">
          <div
            className="flex items-center whitespace-nowrap market-ticker-track"
            style={{
              animationPlayState: paused ? "paused" : "running",
            }}
          >
            {scrollingItems.map((q, idx) => (
              <div
                key={`${q.symbol}-${idx}`}
                className="inline-flex items-center gap-1.5 pr-7 shrink-0"
              >
                <span className="font-bold text-[#111111] tracking-tight">{q.name}</span>
                <span
                  className={`font-semibold tabular-nums ${
                    q.isPositive ? "text-[#0f8a5f]" : "text-[#ce1126]"
                  }`}
                >
                  {q.price}
                </span>
                <span
                  className={`text-[10.5px] font-semibold tabular-nums ${
                    q.isPositive ? "text-[#0f8a5f]" : "text-[#ce1126]"
                  }`}
                >
                  {q.changePercent} {q.isPositive ? "↑" : "↓"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
