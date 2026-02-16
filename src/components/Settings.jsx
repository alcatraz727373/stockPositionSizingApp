import { useState } from 'react';

export default function Settings({ apiKey, onSave, onClose }) {
  const [key, setKey] = useState(apiKey || '');

  const handleSave = () => {
    onSave(key.trim());
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Settings</h2>
        <label className="form-label">
          Alpha Vantage API Key
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Enter your API key"
            className="form-input"
          />
        </label>
        <p className="hint">
          Used as a fallback when Yahoo Finance is unavailable.
          Get a free key at alphavantage.co
        </p>
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>Save</button>
        </div>
      </div>
    </div>
  );
}
