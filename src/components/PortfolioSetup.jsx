export default function PortfolioSetup({ totalCash, maxPositions, onCashChange, onMaxPositionsChange }) {
  const perPosition = maxPositions > 0 ? totalCash / maxPositions : 0;

  const handleCashInput = (e) => {
    const raw = e.target.value.replace(/[^0-9]/g, '');
    const num = parseInt(raw, 10) || 0;
    onCashChange(Math.min(num, 1000000));
  };

  const formatCash = (val) => {
    return val > 0 ? `$${val.toLocaleString()}` : '';
  };

  return (
    <section className="card portfolio-setup">
      <h2>Portfolio Setup</h2>
      <div className="form-row">
        <label className="form-label">
          Total Cash
          <input
            type="text"
            value={formatCash(totalCash)}
            onChange={handleCashInput}
            placeholder="$0"
            className="form-input"
          />
          <span className="hint">Max $1,000,000</span>
        </label>
        <label className="form-label">
          Max Positions
          <select
            value={maxPositions}
            onChange={(e) => onMaxPositionsChange(parseInt(e.target.value, 10))}
            className="form-input"
          >
            <option value={3}>3</option>
            <option value={4}>4</option>
            <option value={5}>5</option>
          </select>
        </label>
      </div>
      {totalCash > 0 && (
        <p className="allocation-info">
          Per-position allocation: <strong>${perPosition.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong>
        </p>
      )}
    </section>
  );
}
