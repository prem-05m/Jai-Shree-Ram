import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowBackIcon, PlayArrowIcon } from '../components/Icons';
import type { God, Song } from '../types/god';

interface GodDetailScreenProps {
  gods: God[];
}

export const GodDetailScreen: React.FC<GodDetailScreenProps> = ({ gods }) => {
  const { godId } = useParams<{ godId: string }>();
  const navigate = useNavigate();

  const god = gods.find((g) => g.id === godId);

  if (!god) {
    return (
      <main className="detail-screen detail-screen-fallback">
        <header className="detail-topbar">
          <button
            type="button"
            className="detail-back-btn"
            onClick={() => navigate('/')}
            aria-label="Back"
          >
            <ArrowBackIcon size={24} color="#000042" />
          </button>
          <h1 className="detail-topbar-title" style={{ color: '#000042' }}>
            Not Found
          </h1>
        </header>
      </main>
    );
  }

  const hasRawBg = Boolean(god.rawBgSrc);
  const bgImage = god.rawBgSrc || god.imageUrl || null;
  const hasBg = Boolean(bgImage);
  const headerColor = hasBg ? '#FFFFFF' : '#000042';
  const overlayOpacity = hasRawBg ? 0.25 : 0.4;

  const handleSongClick = (song: Song) => {
    if (song.isFolder) {
      navigate(`/folder/${god.id}/${song.id}`);
    } else {
      navigate(`/player/${god.id}/${song.id}`);
    }
  };

  return (
    <main
      className="detail-screen"
      style={{ backgroundColor: hasBg ? '#000000' : '#F5F5F7' }}
    >
      {bgImage && (
        <>
          <img src={bgImage} alt="" className="detail-bg-image" />
          <div
            className="detail-bg-overlay"
            style={{ backgroundColor: `rgba(0, 0, 0, ${overlayOpacity})` }}
          />
        </>
      )}

      <div className="detail-content">
        <header className="detail-topbar">
          <button
            type="button"
            className="detail-back-btn"
            onClick={() => navigate('/')}
            aria-label="Back"
          >
            <ArrowBackIcon size={24} color={headerColor} />
          </button>
          <h1
            className="detail-topbar-title"
            style={{ color: headerColor }}
          >
            {god.name}
          </h1>
        </header>

        <div className="detail-body">
          <h2 className="detail-section-title">Songs</h2>

          <ul className="song-list">
            {god.songs.map((song) => (
              <li key={song.id}>
                <button
                  type="button"
                  className="song-card"
                  onClick={() => handleSongClick(song)}
                >
                  <PlayArrowIcon
                    size={24}
                    color="#000042"
                    className="song-card-icon"
                  />
                  <span className="song-card-title">{song.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
};
