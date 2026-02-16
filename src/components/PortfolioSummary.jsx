export default function PortfolioSummary({ totalCash, maxPositions, positions }) {
  const allocatedCash = positions.reduce((sum, p) => sum + p.risk.totalCost, 0);
  const remainingCash = totalCash - allocatedCash;
  const totalRisk = positions.reduce((sum, p) => sum + Math.abs(p.risk.maxLossDollars), 0);
  const riskPercent = totalCash > 0 ? (totalRisk / totalCash) * 100 : 0;
  const allocationPercent = totalCash > 0 ? (allocatedCash / totalCash) * 100 : 0;

  return (
    <section className="card portfolio-summary">
      <h2>Portfolio Summary</h2>
      <div className="summary-grid">
        <div className="summary-item">
          <span className="summary-label">Total Cash</span>
          <span className="summary-value">${totalCash.toLocaleString()}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Allocated</span>
          <span className="summary-value">${allocatedCash.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Remaining</span>
          <span className="summary-value">${remainingCash.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Positions</span>
          <span className="summary-value">{positions.length} / {maxPositions}</span>
        </div>
        <div className="summary-item risk">
          <span className="summary-label">Total Risk at Stop</span>
          <span className="summary-value">-${totalRisk.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({riskPercent.toFixed(1)}%)</span>
        </div>
      </div>
      <div className="progress-bar-container">
        <div className="progress-bar" style={{ width: `${Math.min(allocationPercent, 100)}%` }} />
        <span className="progress-label">{allocationPercent.toFixed(1)}% allocated</span>
      </div>
    </section>
  );
}
