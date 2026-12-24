import React from 'react';
import { RefreshIcon, WifiIcon, WifiOffIcon } from './Icons';

interface ConnectionLostPopupProps {
  onRetry: () => void;
}

export const ConnectionLostPopup: React.FC<ConnectionLostPopupProps> = ({
  onRetry,
}) => {
  const handleCheckSettings = () => {
    // Web browsers cannot open OS Wi-Fi settings directly; retry & alert user gently
    onRetry();
  };

  return (
    <div
      className="connection-overlay"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="connection-lost-title"
    >
      <div className="connection-card">
        <div className="connection-icon-wrap">
          <WifiOffIcon size={36} color="#FF6B6B" />
        </div>

        <h2 id="connection-lost-title" className="connection-title">
          Connection Lost
        </h2>

        <p className="connection-desc">
          Jai Shree Ram Community requires an active internet connection to
          stream devotional songs and lyrics.
        </p>

        <button
          type="button"
          className="connection-btn-primary"
          onClick={handleCheckSettings}
        >
          <WifiIcon size={20} color="#000000" />
          <span>Connect Internet</span>
        </button>

        <button
          type="button"
          className="connection-btn-secondary"
          onClick={onRetry}
        >
          <RefreshIcon size={18} color="rgba(255,255,255,0.85)" />
          <span>Retry</span>
        </button>
      </div>
    </div>
  );
};
