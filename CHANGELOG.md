# Changelog

## v1.0.0 — 2026-02-16

### Initial Release
- CAN SLIM position sizing calculator with O'Neil pyramid buying system
- Stock price fetching: Yahoo Finance (free, primary) with Alpha Vantage fallback
- Pyramid buying: 3 tranches (50% initial, 30% first add at +2.5%, 20% second add at +5.1%)
- Stop-loss calculation (default 7%, adjustable)
- Portfolio setup: total cash (up to $1M), max positions (3-5)
- Portfolio summary with allocation progress bar and total risk display
- Settings modal for Alpha Vantage API key
- Dark trader-friendly theme with responsive layout
- localStorage persistence across sessions
- Built with React 18 + Vite
