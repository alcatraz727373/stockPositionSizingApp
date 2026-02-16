export default function PositionCard({ position, onDelete }) {
  const { ticker, fetchedPrice, buyPoint, stopLoss, pyramidBuys, risk } = position;

  return (
    <div className="card position-card">
      <div className="position-header">
        <div>
          <h3 className="ticker">{ticker}</h3>
          {fetchedPrice && (
            <span className="current-price">Last: ${fetchedPrice.toFixed(2)}</span>
          )}
        </div>
        <button className="btn btn-danger btn-sm" onClick={() => onDelete(position.id)}>
          Delete
        </button>
      </div>

      <div className="buy-point-info">
        <span>Buy Point: <strong>${buyPoint.toFixed(2)}</strong></span>
      </div>

      <table className="pyramid-table">
        <thead>
          <tr>
            <th>Tranche</th>
            <th>Buy Price</th>
            <th>Shares</th>
            <th>$ Amount</th>
            <th>% of Position</th>
          </tr>
        </thead>
        <tbody>
          {pyramidBuys.map((tranche, i) => (
            <tr key={i} className="buy-row">
              <td>{tranche.label}</td>
              <td>${tranche.price.toFixed(2)}</td>
              <td>{tranche.shares}</td>
              <td>${tranche.dollarAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td>{tranche.percentOfPosition}%</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="total-row">
            <td>Total</td>
            <td></td>
            <td>{risk.totalShares}</td>
            <td>${risk.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            <td>100%</td>
          </tr>
        </tfoot>
      </table>

      <div className="stop-loss-info">
        <div className="stop-loss-row">
          <span className="stop-label">Stop Loss ({stopLoss.stopPercent}%):</span>
          <span className="stop-price">${stopLoss.stopPrice.toFixed(2)}</span>
        </div>
        <div className="stop-loss-row">
          <span className="stop-label">Max Loss:</span>
          <span className="stop-price">
            -${Math.abs(risk.maxLossDollars).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="stop-loss-row">
          <span className="stop-label">Avg Cost/Share:</span>
          <span>${risk.avgCost.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
