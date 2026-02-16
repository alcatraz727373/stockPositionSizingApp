# Stock Position Sizing App - CAN SLIM System

## Context
Build a React + Vite single-page app that helps a trader position-size stock entries following O'Neil's CAN SLIM pyramid buying system. The user enters a ticker symbol, the app fetches the current price, and then calculates pyramid buy levels, share counts, and stop-loss levels. The app is a **planning calculator** (not an execution tracker). Data persists via localStorage.

## Tech Stack
- **React 18** + **Vite**
- **Plain CSS** (dark trader-friendly theme)
- **localStorage** for persistence (portfolio settings, positions, API key)

## User Flow
1. **Set portfolio**: Enter total cash (up to $1M), choose max positions (3-5)
2. **Add position**: Enter ticker symbol → app fetches last price → auto-fills as buy point
3. **Optional override**: User can change buy point to a custom pivot price
4. **Optional**: Adjust stop-loss % (default 7%)
5. **Calculate**: App shows full pyramid plan (3 tranches), stop-loss, and risk
6. **Portfolio view**: See all planned positions, total allocation, remaining cash, total risk

## Stock Price Fetching Strategy
- **Primary (free)**: Yahoo Finance quote endpoint via Vite dev proxy (`/api/yahoo/` → `query1.finance.yahoo.com`). No API key needed.
- **Fallback**: Alpha Vantage `GLOBAL_QUOTE` endpoint (user stores their API key in app settings, saved to localStorage). Supports CORS — works directly from browser.
- **API layer** (`src/utils/stockApi.js`): Tries Yahoo first, falls back to Alpha Vantage. Returns `{ symbol, price, change, changePercent }` or throws error.
- Settings panel lets user enter/update their Alpha Vantage API key.

## Core CAN SLIM Position Sizing Rules
- **Max positions**: 4-5 concentrated positions
- **Pyramid buying** (3 tranches per position):
  - **Initial buy**: 50% of intended position size at the buy point
  - **First add**: 30% more when stock rises ~2.5% above buy point
  - **Second add**: 20% more when stock rises ~2.5% above first add
- **Stop loss**: 7-8% below the buy point
- **Each full position** = portfolio cash / max positions

## App Structure

```
stockPositionSizingApp/
├── index.html
├── package.json
├── vite.config.js              # Includes Yahoo Finance proxy config
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── components/
│   │   ├── Header.jsx              # App title
│   │   ├── PortfolioSetup.jsx      # Cash + max positions inputs
│   │   ├── PositionCalculator.jsx  # Ticker input → fetch price → calculate
│   │   ├── PositionCard.jsx        # Single position pyramid table
│   │   ├── PortfolioSummary.jsx    # Allocation overview + risk
│   │   └── Settings.jsx            # Alpha Vantage API key input
│   ├── hooks/
│   │   └── useLocalStorage.js
│   └── utils/
│       ├── positionSizing.js       # Pure CAN SLIM calculation functions
│       └── stockApi.js             # Price fetching (Yahoo → Alpha Vantage)
```

## Implementation Steps

### Step 1: Project scaffolding
- `npm create vite@latest . -- --template react`
- Clean up default boilerplate
- Configure Vite proxy for Yahoo Finance in `vite.config.js`

### Step 2: Stock price API layer (`src/utils/stockApi.js`)
- `fetchQuote(symbol)` — tries Yahoo Finance first, then Alpha Vantage
- Yahoo: GET `/api/yahoo/v8/finance/chart/{SYMBOL}?interval=1d&range=1d` (via Vite proxy)
- Alpha Vantage: GET `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol={SYMBOL}&apikey={KEY}`
- Returns `{ symbol, price, change, changePercent }` or throws with user-friendly error message

### Step 3: Core calculation engine (`src/utils/positionSizing.js`)
- `calculatePositionSize(totalCash, maxPositions)` → full position $ amount
- `calculatePyramidBuys(fullPositionSize, buyPointPrice)` → array of 3 tranches: `{ label, price, shares, dollarAmount, percentOfPosition }`
- `calculateStopLoss(buyPointPrice, stopPercent)` → `{ stopPrice, maxLossPerShare, maxLossDollars }`
- Shares are always rounded down to whole numbers

### Step 4: localStorage hook (`src/hooks/useLocalStorage.js`)
- `useLocalStorage(key, defaultValue)` — returns `[value, setValue]`, syncs to localStorage

### Step 5: PortfolioSetup component
- Cash input: validated $1 – $1,000,000, formatted with commas and $ prefix
- Max positions: selector (3, 4, or 5 — default 4)
- Shows calculated per-position allocation

### Step 6: PositionCalculator component
- Ticker input field + "Fetch Price" button
- On fetch: shows current price, auto-fills buy point field
- Buy point field: editable (user can override with custom pivot price)
- Stop-loss %: editable (default 7%)
- "Add Position" button: validates and adds to positions list
- Disables if max positions already reached or insufficient cash

### Step 7: PositionCard component
- Ticker name + current fetched price
- Pyramid table:
  | Tranche | Buy Price | Shares | $ Amount | % of Position |
  |---------|-----------|--------|----------|---------------|
  | Initial Buy | $150.00 | 83 | $12,450 | 50% |
  | 1st Add (+2.5%) | $153.75 | 48 | $7,380 | 30% |
  | 2nd Add (+5.1%) | $157.59 | 31 | $4,885 | 20% |
- Stop loss: price, max $ loss per position
- Delete button to remove position

### Step 8: PortfolioSummary component
- Total cash / allocated / remaining
- Positions: current / max
- Total risk at stop-loss ($ and % of portfolio)
- Visual progress bar for allocation

### Step 9: Settings component
- Alpha Vantage API key input (masked, saved to localStorage)
- Accessible from a gear icon in the header

### Step 10: Styling
- Dark theme with professional trader aesthetic
- Green for buy levels, red for stop-loss, amber for warnings
- Responsive layout (works on desktop and tablet)

## Verification
1. `npm run dev` — app loads, no console errors
2. Enter ticker "AAPL" → price fetches and appears
3. Set $100,000 cash, 4 positions → per-position = $25,000
4. Add AAPL at $150 buy point → pyramid table shows correct math
5. Override buy point to $160 → table recalculates
6. Add 4 positions → "Add Position" disables, summary shows full allocation
7. Reload page → all data persists from localStorage
8. Enter Alpha Vantage key in settings → falls back correctly if Yahoo fails
