const YAHOO_BASE = '/api/yahoo/v8/finance/chart';

async function fetchFromYahoo(symbol) {
  const url = `${YAHOO_BASE}/${encodeURIComponent(symbol)}?interval=1d&range=1d`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Yahoo Finance request failed');
  const data = await res.json();
  const meta = data.chart?.result?.[0]?.meta;
  if (!meta) throw new Error('No data returned from Yahoo Finance');
  const price = meta.regularMarketPrice;
  const prevClose = meta.chartPreviousClose ?? meta.previousClose ?? price;
  const change = price - prevClose;
  const changePercent = prevClose ? (change / prevClose) * 100 : 0;
  return {
    symbol: symbol.toUpperCase(),
    price,
    change,
    changePercent,
  };
}

async function fetchFromAlphaVantage(symbol, apiKey) {
  if (!apiKey) throw new Error('No Alpha Vantage API key configured');
  const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(symbol)}&apikey=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Alpha Vantage request failed');
  const data = await res.json();
  const quote = data['Global Quote'];
  if (!quote || !quote['05. price']) {
    if (data['Note']) throw new Error('Alpha Vantage rate limit reached. Try again in a minute.');
    throw new Error('No data found for this symbol');
  }
  return {
    symbol: quote['01. symbol'],
    price: parseFloat(quote['05. price']),
    change: parseFloat(quote['09. change']),
    changePercent: parseFloat(quote['10. change percent']),
  };
}

export async function fetchQuote(symbol, alphaVantageKey) {
  const trimmed = symbol.trim().toUpperCase();
  if (!trimmed) throw new Error('Please enter a ticker symbol');

  // Try Yahoo Finance first (free, no key needed)
  try {
    return await fetchFromYahoo(trimmed);
  } catch {
    // Fall through to Alpha Vantage
  }

  // Fallback to Alpha Vantage
  try {
    return await fetchFromAlphaVantage(trimmed, alphaVantageKey);
  } catch (err) {
    if (!alphaVantageKey) {
      throw new Error(
        `Could not fetch price for "${trimmed}". Add an Alpha Vantage API key in Settings for a fallback source.`
      );
    }
    throw new Error(`Could not fetch price for "${trimmed}": ${err.message}`);
  }
}
