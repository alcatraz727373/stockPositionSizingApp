export default function Header({ onSettingsClick }) {
  return (
    <header className="header">
      <h1>CAN SLIM Position Sizer</h1>
      <button className="settings-btn" onClick={onSettingsClick} title="Settings">
        &#9881;
      </button>
    </header>
  );
}
