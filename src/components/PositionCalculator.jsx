import { useState } from 'react';
import { fetchQuote } from '../utils/stockApi';
import {
  calculatePositionSize,
  calculatePyramidBuys,
  calculateStopLoss,
  calculatePositionRisk,
} from '../utils/positionSizing';

export default function PositionCalculator({
  totalCash,
  maxPositions,
  currentPositionCount,
  allocatedCash,
  apiKey,
  onAddPosition,
}) {
  const [ticker, setTicker] = useState('');
  const [fetchedPrice, setFetchedPrice] = useState(null);
  const [buyPoint, setBuyPoint] = useState('');
  const [stopLossPercent, setStopLossPercent] = useState('7');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const remainingCash = totalCash - allocatedCash;
  const positionsFull = currentPositionCount >= maxPositions;
  const fullPositionSize = calculatePositionSize(totalCash, maxPositions);
  const insufficientCash = remainingCash < fullPositionSize * 0.1;

  const handleFetchPrice = async () => {
    if (!ticker.trim()) return;
    setLoading(true);
    setError('');
    setFetchedPrice(null);
    try {
      const quote = await fetchQuote(ticker, apiKey);
      setFetchedPrice(quote);
      setBuyPoint(quote.price.toFixed(2));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleFetchPrice();
  };

  const handleAdd = () => {
    const price = parseFloat(buyPoint);
    const stopPct = parseFloat(stopLossPercent);
    if (!price || price <= 0) {
      setError('Enter a valid buy point price');
      return;
    }
    if (!stopPct || stopPct <= 0 || stopPct > 50) {
      setError('Stop loss must be between 0.1% and 50%');
      return;
    }

    const pyramidBuys = calculatePyramidBuys(fullPositionSize, price);
    const stopLoss = calculateStopLoss(price, stopPct);
    const risk = calculatePositionRisk(pyramidBuys, stopLoss.stopPrice);

    onAddPosition({
      id: Date.now(),
      ticker: ticker.trim().toUpperCase(),
      fetchedPrice: fetchedPrice?.price ?? null,
      buyPoint: price,
      stopLossPercent: stopPct,
      pyramidBuys,
      stopLoss,
      risk,
      fullPositionSize,
    });

    // Reset form
    setTicker('');
    setFetchedPrice(null);
    setBuyPoint('');
    setStopLossPercent('7');
    setError('');
  };

  return (
    <section className="card position-calculator">
      <h2>Add New Position</h2>
      {positionsFull && (
        <p className="warning">Maximum positions reached ({maxPositions}/{maxPositions})</p>
      )}
      {insufficientCash && !positionsFull && (
        <p className="warning">Insufficient remaining cash for a full position</p>
      )}
      <div className="form-row">
        <label className="form-label">
          Ticker Symbol
          <div className="input-group">
            <input
              type="text"
              value={ticker}
              onChange={(e) => setTicker(e.target.value.toUpperCase())}
              onKeyDown={handleKeyDown}
              placeholder="AAPL"
              className="form-input"
              disabled={positionsFull}
            />
            <button
              className="btn btn-primary"
              onClick={handleFetchPrice}
              disabled={!ticker.trim() || loading || positionsFull}
            >
              {loading ? 'Fetching...' : 'Fetch Price'}
            </button>
          </div>
        </label>
      </div>

      {fetchedPrice && (
        <div className="fetched-price">
          <span className="price-label">{fetchedPrice.symbol} Current Price:</span>
          <span className="price-value">${fetchedPrice.price.toFixed(2)}</span>
          <span className={`price-change ${fetchedPrice.change >= 0 ? 'positive' : 'negative'}`}>
            {fetchedPrice.change >= 0 ? '+' : ''}{fetchedPrice.change.toFixed(2)} ({fetchedPrice.changePercent.toFixed(2)}%)
          </span>
        </div>
      )}

      {error && <p className="error">{error}</p>}

      {fetchedPrice && (
        <>
          <div className="form-row">
            <label className="form-label">
              Buy Point (Pivot Price)
              <input
                type="number"
                value={buyPoint}
                onChange={(e) => setBuyPoint(e.target.value)}
                step="0.01"
                min="0.01"
                className="form-input"
              />
              <span className="hint">Override with your chart's pivot price</span>
            </label>
            <label className="form-label">
              Stop Loss %
              <input
                type="number"
                value={stopLossPercent}
                onChange={(e) => setStopLossPercent(e.target.value)}
                step="0.5"
                min="0.1"
                max="50"
                className="form-input"
              />
              <span className="hint">Default 7% (O'Neil rule)</span>
            </label>
          </div>
          <button
            className="btn btn-success add-btn"
            onClick={handleAdd}
            disabled={positionsFull || insufficientCash}
          >
            Add Position
          </button>
        </>
      )}
    </section>
  );
}
