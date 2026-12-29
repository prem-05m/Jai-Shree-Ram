import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SettingsIcon } from '../components/Icons';
import { SettingsModal } from '../components/SettingsModal';
import { SongDownloadsDialog } from '../components/SongDownloadsDialog';
import {
  DEFAULT_REMOTE_CONFIG,
  fetchRemoteConfig,
  type AppRemoteConfig,
} from '../services/remoteConfig';
import { trackEvent } from '../services/analytics';
import type { God } from '../types/god';

interface HomeScreenProps {
  gods: God[];
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ gods }) => {
  const navigate = useNavigate();
  const [showInfoDialog, setShowInfoDialog] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [remoteConfig, setRemoteConfig] = useState<AppRemoteConfig>(
    DEFAULT_REMOTE_CONFIG
  );

  useEffect(() => {
    let cancelled = false;
    fetchRemoteConfig().then((cfg) => {
      if (!cancelled) setRemoteConfig(cfg);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleGodClick = (god: God) => {
    trackEvent('god_click', god.name, { god_id: god.id });
    if (god.introVideoUrl && god.introVideoUrl.trim().length > 0) {
      navigate(`/intro/${god.id}`);
    } else if (god.songs.length === 1 && god.songs[0].isFolder) {
      navigate(`/folder/${god.id}/${god.songs[0].id}`);
    } else {
      navigate(`/god/${god.id}`);
    }
  };

  const { announcement } = remoteConfig;

  return (
    <main className="home-screen">
      <header className="home-header">
        <button
          type="button"
          className="home-settings-btn"
          aria-label="Open Settings"
          onClick={() => {
            trackEvent('settings_open', 'Settings Modal');
            setShowSettings(true);
          }}
        >
          <SettingsIcon size={24} color="#ffffff" />
        </button>

        <h1 className="home-title">{remoteConfig.homeTitle}</h1>

        {/* Invisible top-right hotspot matching Android's secret Song Downloads dialog */}
        <button
          type="button"
          className="home-secret-hotspot"
          aria-label="Song Downloads info"
          onClick={() => setShowInfoDialog(true)}
        />
      </header>

      {announcement.enabled && (announcement.title || announcement.message) && (
        <section className="home-announcement-wrap" aria-label="Announcement">
          <div className="home-announcement-card">
            {announcement.title && (
              <div className="home-announcement-title">{announcement.title}</div>
            )}
            {announcement.message && (
              <div className="home-announcement-msg">{announcement.message}</div>
            )}
            {announcement.actionUrl && announcement.actionText && (
              <a
                href={announcement.actionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="home-announcement-btn"
              >
                {announcement.actionText}
              </a>
            )}
          </div>
        </section>
      )}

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
        <SettingsModal
          gods={gods}
          remoteConfig={remoteConfig}
          onClose={() => setShowSettings(false)}
        />
      )}
    </main>
  );
};
