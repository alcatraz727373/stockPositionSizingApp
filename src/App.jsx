import { useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import Header from './components/Header';
import Settings from './components/Settings';
import PortfolioSetup from './components/PortfolioSetup';
import PositionCalculator from './components/PositionCalculator';
import PositionCard from './components/PositionCard';
import PortfolioSummary from './components/PortfolioSummary';
import './App.css';

function App() {
  const [totalCash, setTotalCash] = useLocalStorage('canslim-cash', 100000);
  const [maxPositions, setMaxPositions] = useLocalStorage('canslim-maxPositions', 4);
  const [positions, setPositions] = useLocalStorage('canslim-positions', []);
  const [apiKey, setApiKey] = useLocalStorage('canslim-alphaVantageKey', '');
  const [showSettings, setShowSettings] = useState(false);

  const allocatedCash = positions.reduce((sum, p) => sum + p.risk.totalCost, 0);

  const handleAddPosition = (position) => {
    setPositions((prev) => [...prev, position]);
  };

  const handleDeletePosition = (id) => {
    setPositions((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="app">
      <Header onSettingsClick={() => setShowSettings(true)} />

      {showSettings && (
        <Settings
          apiKey={apiKey}
          onSave={setApiKey}
          onClose={() => setShowSettings(false)}
        />
      )}

      <main className="main">
        <div className="top-section">
          <PortfolioSetup
            totalCash={totalCash}
            maxPositions={maxPositions}
            onCashChange={setTotalCash}
            onMaxPositionsChange={setMaxPositions}
          />
          <PortfolioSummary
            totalCash={totalCash}
            maxPositions={maxPositions}
            positions={positions}
          />
        </div>

        <PositionCalculator
          totalCash={totalCash}
          maxPositions={maxPositions}
          currentPositionCount={positions.length}
          allocatedCash={allocatedCash}
          apiKey={apiKey}
          onAddPosition={handleAddPosition}
        />

        {positions.length > 0 && (
          <section className="positions-list">
            <h2>Planned Positions</h2>
            <div className="positions-grid">
              {positions.map((pos) => (
                <PositionCard
                  key={pos.id}
                  position={pos}
                  onDelete={handleDeletePosition}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
