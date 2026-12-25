import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SettingsIcon } from '../components/Icons';
import { SettingsModal } from '../components/SettingsModal';
import { SongDownloadsDialog } from '../components/SongDownloadsDialog';
import type { God } from '../types/god';

interface HomeScreenProps {
  gods: God[];
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ gods }) => {
  const navigate = useNavigate();
  const [showInfoDialog, setShowInfoDialog] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const handleGodClick = (god: God) => {
    if (god.introVideoUrl && god.introVideoUrl.trim().length > 0) {
      navigate(`/intro/${god.id}`);
    } else if (god.songs.length === 1 && god.songs[0].isFolder) {
      navigate(`/folder/${god.id}/${god.songs[0].id}`);
    } else {
      navigate(`/god/${god.id}`);
    }
  };

  return (
    <main className="home-screen">
      <header className="home-header">
        <button
          type="button"
          className="home-settings-btn"
          aria-label="Open Settings"
          onClick={() => setShowSettings(true)}
        >
          <SettingsIcon size={24} color="#ffffff" />
        </button>

        <h1 className="home-title">Jai Shree Ram Community</h1>

        {/* Invisible top-right hotspot matching Android's secret Song Downloads dialog */}
        <button
          type="button"
          className="home-secret-hotspot"
          aria-label="Song Downloads info"
          onClick={() => setShowInfoDialog(true)}
        />
      </header>

      <section className="home-grid" aria-label="Deities">
        {gods.map((god) => (
          <button
            key={god.id}
            type="button"
            className="god-card"
            onClick={() => handleGodClick(god)}
          >
            <div className="god-card-image-wrap">
              <img
                src={god.imageSrc || god.imageUrl || ''}
                alt={god.name}
                className="god-card-image"
                loading="eager"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (god.imageUrl && target.src !== god.imageUrl) {
                    target.src = god.imageUrl;
                  }
                }}
              />
            </div>
            <span className="god-card-name">{god.name}</span>
          </button>
        ))}
      </section>

      {showInfoDialog && (
        <SongDownloadsDialog
          gods={gods}
          onClose={() => setShowInfoDialog(false)}
        />
      )}

      {showSettings && (
        <SettingsModal gods={gods} onClose={() => setShowSettings(false)} />
      )}
    </main>
  );
};
