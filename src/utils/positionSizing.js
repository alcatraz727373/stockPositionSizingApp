const PYRAMID_ADD_PERCENT = 2.5; // each add triggers when price rises 2.5%

export function calculatePositionSize(totalCash, maxPositions) {
  return totalCash / maxPositions;
}

export function calculatePyramidBuys(fullPositionSize, buyPointPrice) {
  const tranches = [
    { label: 'Initial Buy', percentOfPosition: 0.5, priceMultiplier: 1 },
    { label: '1st Add (+2.5%)', percentOfPosition: 0.3, priceMultiplier: 1 + PYRAMID_ADD_PERCENT / 100 },
    { label: '2nd Add (+5.1%)', percentOfPosition: 0.2, priceMultiplier: (1 + PYRAMID_ADD_PERCENT / 100) ** 2 },
  ];

  return tranches.map(({ label, percentOfPosition, priceMultiplier }) => {
    const price = buyPointPrice * priceMultiplier;
    const dollarAmount = fullPositionSize * percentOfPosition;
    const shares = Math.floor(dollarAmount / price);
    const actualCost = shares * price;
    return {
      label,
      price: Math.round(price * 100) / 100,
      shares,
      dollarAmount: Math.round(actualCost * 100) / 100,
      percentOfPosition: Math.round(percentOfPosition * 100),
    };
  });
}

export function calculateStopLoss(buyPointPrice, stopPercent = 7) {
  const stopPrice = buyPointPrice * (1 - stopPercent / 100);
  const maxLossPerShare = buyPointPrice - stopPrice;
  return {
    stopPrice: Math.round(stopPrice * 100) / 100,
    stopPercent,
    maxLossPerShare: Math.round(maxLossPerShare * 100) / 100,
  };
}

export function calculatePositionRisk(pyramidBuys, stopPrice) {
  const totalShares = pyramidBuys.reduce((sum, t) => sum + t.shares, 0);
  const totalCost = pyramidBuys.reduce((sum, t) => sum + t.dollarAmount, 0);
  const avgCost = totalShares > 0 ? totalCost / totalShares : 0;
  const maxLossDollars = totalShares * (avgCost - stopPrice);
  return {
    totalShares,
    totalCost: Math.round(totalCost * 100) / 100,
    avgCost: Math.round(avgCost * 100) / 100,
    maxLossDollars: Math.round(maxLossDollars * 100) / 100,
  };
}
